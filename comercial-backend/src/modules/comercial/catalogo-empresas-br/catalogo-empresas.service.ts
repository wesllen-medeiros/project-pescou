import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrigemEmpresaProspectada } from '../../../common/enums/origem-empresa-prospectada.enum';
import { StatusEnriquecimento } from '../../../common/enums/status-enriquecimento.enum';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { EmpresaProspectadaRepository } from '../empresas-prospectadas/empresa-prospectada.repository';
import { EmpresaProspectadaMapper } from '../empresas-prospectadas/mappers/empresa-prospectada.mapper';
import {
  BuscarCatalogoEmpresasQueryDto,
  PromoverCatalogoEmpresaDto,
  PromoverCatalogoLoteDto,
} from './dtos/catalogo-empresas.dto';
import {
  mapearPorteReceita,
  nomeExibicaoCatalogo,
} from './helpers/mapear-porte-receita.helper';
import {
  CATALOGO_EMPRESAS_REPOSITORY,
  type CatalogoEmpresasRepositoryPort,
} from './catalogo-empresas.tokens';
import { CatalogoEmpresasMapper } from './mappers/catalogo-empresas.mapper';

@Injectable()
export class CatalogoEmpresasService {
  private readonly logger = new Logger(CatalogoEmpresasService.name);

  constructor(
    @Inject(CATALOGO_EMPRESAS_REPOSITORY)
    private readonly catalogoRepository: CatalogoEmpresasRepositoryPort,
    private readonly empresaProspectadaRepository: EmpresaProspectadaRepository,
    private readonly configService: ConfigService,
  ) {}

  async buscar(query: BuscarCatalogoEmpresasQueryDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const empresas = await this.catalogoRepository.buscar({
      uf: query.uf,
      cnae: query.cnae,
      porte: query.porte,
      municipio: query.municipio,
      busca: query.busca,
      limite: query.limite,
      offset: query.offset,
    });

    this.logger.debug(
      `Catálogo busca: ${empresas.length} resultados (modo=${this.configService.get('CATALOGO_EMPRESAS_MODE') ?? 'local'})`,
    );

    return {
      total: empresas.length,
      empresas: CatalogoEmpresasMapper.toResponseList(empresas),
    };
  }

  async promover(dto: PromoverCatalogoEmpresaDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const cnpj = dto.cnpj.replace(/\D/g, '');

    const existente =
      await this.empresaProspectadaRepository.buscarPorCnpjETenant(
        cnpj,
        tenantId,
      );
    if (existente) {
      throw new ConflictException(
        'Este CNPJ já está no catálogo de prospecção do tenant.',
      );
    }

    const doCatalogo = await this.catalogoRepository.buscarPorCnpj(cnpj);
    if (!doCatalogo) {
      throw new NotFoundException(
        'CNPJ não encontrado no catálogo nacional (ou não está ativo).',
      );
    }
    if (doCatalogo.situacaoCadastral !== '02') {
      throw new BadRequestException(
        'Somente estabelecimentos com situação ATIVA podem ser promovidos.',
      );
    }

    const empresa = this.empresaProspectadaRepository.create({
      tenantId,
      cnpj,
      nome: nomeExibicaoCatalogo(doCatalogo).slice(0, 200),
      email: doCatalogo.email,
      telefone: doCatalogo.telefone,
      cidade: doCatalogo.municipio,
      estado: doCatalogo.uf,
      regiao: doCatalogo.uf,
      ramo: doCatalogo.cnaePrincipal,
      porte: mapearPorteReceita(doCatalogo.porte),
      origem: OrigemEmpresaProspectada.CNPJ_RECEITA,
      statusEnriquecimento: StatusEnriquecimento.CATALOGO,
      dadosRedes: {},
      dadosEnriquecimento: {
        catalogo: {
          razaoSocial: doCatalogo.razaoSocial,
          nomeFantasia: doCatalogo.nomeFantasia,
          cnaePrincipal: doCatalogo.cnaePrincipal,
          porteReceita: doCatalogo.porte,
          endereco: {
            logradouro: doCatalogo.logradouro,
            numero: doCatalogo.numero,
            bairro: doCatalogo.bairro,
            cep: doCatalogo.cep,
          },
        },
      },
      fontesConsultadas: ['cnpj_receita'],
    });

    const salva = await this.empresaProspectadaRepository.save(empresa);
    this.logger.log(`CNPJ ${cnpj} promovido para tenant ${tenantId}`);
    return EmpresaProspectadaMapper.toResponse(salva);
  }

  async promoverLote(dto: PromoverCatalogoLoteDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const promovidos = [];
    const falhas: { cnpj: string; erro: string }[] = [];

    for (const cnpj of dto.cnpjs) {
      try {
        const empresa = await this.promover({ cnpj }, usuario);
        promovidos.push(empresa);
      } catch (erro) {
        falhas.push({
          cnpj,
          erro: erro instanceof Error ? erro.message : String(erro),
        });
      }
    }

    return {
      promovidos: promovidos.length,
      falhas,
      empresas: promovidos,
    };
  }
}
