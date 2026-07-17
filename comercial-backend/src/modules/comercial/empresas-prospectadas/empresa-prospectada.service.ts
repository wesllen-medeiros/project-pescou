import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrigemEmpresaProspectada } from '../../../common/enums/origem-empresa-prospectada.enum';
import { OrigemLead } from '../../../common/enums/origem-lead.enum';
import { StatusEnriquecimento } from '../../../common/enums/status-enriquecimento.enum';
import { StatusQualificacao } from '../../../common/enums/status-qualificacao.enum';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { EstagioFunilRepository } from '../estagios-funil/estagio-funil.repository';
import { LeadRepository } from '../leads/lead.repository';
import {
  AtualizarEmpresaProspectadaDto,
  ConverterEmpresaLeadDto,
  CriarEmpresaProspectadaDto,
  ListarEmpresasProspectadasQueryDto,
} from './dtos/empresa-prospectada.dto';
import { EmpresaProspectadaRepository } from './empresa-prospectada.repository';
import { EmpresaProspectadaMapper } from './mappers/empresa-prospectada.mapper';

@Injectable()
export class EmpresaProspectadaService {
  constructor(
    private readonly empresaProspectadaRepository: EmpresaProspectadaRepository,
    private readonly leadRepository: LeadRepository,
    private readonly estagioFunilRepository: EstagioFunilRepository,
  ) {}

  async listar(
    query: ListarEmpresasProspectadasQueryDto,
    usuario: UsuarioJwt,
  ) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const empresas = await this.empresaProspectadaRepository.buscarPorTenant(
      tenantId,
      query,
    );
    return EmpresaProspectadaMapper.toResponseList(empresas);
  }

  async buscarPorId(id: string, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const empresa = await this.empresaProspectadaRepository.buscarPorIdETenant(
      id,
      tenantId,
    );

    if (!empresa) {
      throw new NotFoundException('Empresa prospectada não encontrada.');
    }

    return EmpresaProspectadaMapper.toResponse(empresa);
  }

  async criar(dto: CriarEmpresaProspectadaDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const empresa = this.empresaProspectadaRepository.create({
      tenantId,
      nome: dto.nome,
      siteUrl: dto.siteUrl ?? null,
      email: dto.email ?? null,
      telefone: dto.telefone ?? null,
      cidade: dto.cidade ?? null,
      estado: dto.estado ?? null,
      regiao: dto.regiao ?? null,
      origem: dto.origem ?? OrigemEmpresaProspectada.MANUAL,
      statusEnriquecimento: StatusEnriquecimento.PENDENTE,
      dadosRedes: {},
      dadosEnriquecimento: {},
      fontesConsultadas: [],
    });

    const salva = await this.empresaProspectadaRepository.save(empresa);
    return EmpresaProspectadaMapper.toResponse(salva);
  }

  async atualizar(
    id: string,
    dto: AtualizarEmpresaProspectadaDto,
    usuario: UsuarioJwt,
  ) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const empresa = await this.empresaProspectadaRepository.buscarPorIdETenant(
      id,
      tenantId,
    );

    if (!empresa) {
      throw new NotFoundException('Empresa prospectada não encontrada.');
    }

    Object.assign(empresa, {
      nome: dto.nome ?? empresa.nome,
      siteUrl: dto.siteUrl ?? empresa.siteUrl,
      email: dto.email ?? empresa.email,
      telefone: dto.telefone ?? empresa.telefone,
      cidade: dto.cidade ?? empresa.cidade,
      estado: dto.estado ?? empresa.estado,
      regiao: dto.regiao ?? empresa.regiao,
    });

    const salva = await this.empresaProspectadaRepository.save(empresa);
    return EmpresaProspectadaMapper.toResponse(salva);
  }

  async converterEmLead(
    id: string,
    dto: ConverterEmpresaLeadDto,
    usuario: UsuarioJwt,
  ) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const empresa = await this.empresaProspectadaRepository.buscarPorIdETenant(
      id,
      tenantId,
    );

    if (!empresa) {
      throw new NotFoundException('Empresa prospectada não encontrada.');
    }

    if (empresa.leadId) {
      throw new BadRequestException('Esta empresa já foi convertida em lead.');
    }

    let estagioFunilId = dto.estagioFunilId;
    if (estagioFunilId) {
      const estagio = await this.estagioFunilRepository.buscarPorIdETenant(
        estagioFunilId,
        tenantId,
      );
      if (!estagio) {
        throw new NotFoundException('Estágio do funil não encontrado.');
      }
    } else {
      const primeiro =
        await this.estagioFunilRepository.buscarPrimeiroPorTenant(tenantId);
      if (!primeiro) {
        throw new NotFoundException(
          'Nenhum estágio configurado. Configure o funil antes de converter.',
        );
      }
      estagioFunilId = primeiro.id;
    }

    const origemLead = this.mapearOrigemLead(empresa.origem);

    const lead = this.leadRepository.create({
      tenantId,
      estagioFunilId,
      empresaProspectadaId: empresa.id,
      nomeEmpresa: empresa.nome,
      email: empresa.email,
      telefone: empresa.telefone,
      origem: origemLead,
      categoria: empresa.categoria,
      subcategoria: empresa.subcategoria,
      ramo: empresa.ramo,
      tipoEmpresa: empresa.tipoEmpresa,
      porte: empresa.porte,
      cidade: empresa.cidade,
      estado: empresa.estado,
      regiao: empresa.regiao,
      siteUrl: empresa.siteUrl,
      scoreFit: empresa.scoreFit,
      justificativaFit: empresa.justificativaFit,
      statusEnriquecimento: empresa.statusEnriquecimento,
      dadosRedes: empresa.dadosRedes ?? {},
      dadosEnriquecimento: empresa.dadosEnriquecimento ?? {},
      enriquecidoEm: empresa.enriquecidoEm,
      responsavelId: dto.responsavelId ?? usuario.userId,
      statusQualificacao: StatusQualificacao.PENDENTE,
      aprovadoContato: false,
    });

    const leadSalvo = await this.leadRepository.save(lead);
    empresa.leadId = leadSalvo.id;
    await this.empresaProspectadaRepository.save(empresa);

    const completo = await this.leadRepository.buscarPorIdETenant(
      leadSalvo.id,
      tenantId,
    );

    return {
      leadId: leadSalvo.id,
      empresaId: empresa.id,
      lead: completo,
    };
  }

  private mapearOrigemLead(origem: OrigemEmpresaProspectada): OrigemLead {
    if (origem === OrigemEmpresaProspectada.PROSPECCAO_IA) {
      return OrigemLead.PROSPECCAO_IA;
    }
    if (origem === OrigemEmpresaProspectada.META) {
      return OrigemLead.INBOUND;
    }
    return OrigemLead.OUTBOUND;
  }
}
