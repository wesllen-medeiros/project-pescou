import {
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrigemEmpresaProspectada } from '../../../common/enums/origem-empresa-prospectada.enum';
import { OrigemLead } from '../../../common/enums/origem-lead.enum';
import { StatusEnriquecimento } from '../../../common/enums/status-enriquecimento.enum';
import { StatusQualificacao } from '../../../common/enums/status-qualificacao.enum';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import {
  CATALOGO_EMPRESAS_REPOSITORY,
  type CatalogoEmpresasRepositoryPort,
} from '../catalogo-empresas-br/catalogo-empresas.tokens';
import {
  mapearPorteReceita,
  nomeExibicaoCatalogo,
} from '../catalogo-empresas-br/helpers/mapear-porte-receita.helper';
import { EmpresaProspectada } from '../empresas-prospectadas/entities/empresa-prospectada.entity';
import { EmpresaProspectadaRepository } from '../empresas-prospectadas/empresa-prospectada.repository';
import { EmpresaProspectadaMapper } from '../empresas-prospectadas/mappers/empresa-prospectada.mapper';
import { EnriquecimentoService } from '../enriquecimento/enriquecimento.service';
import { EstagioFunilRepository } from '../estagios-funil/estagio-funil.repository';
import { LeadRepository } from '../leads/lead.repository';
import { ProspeccaoIaDto } from './dtos/prospeccao-ia.dto';
import { resolverCnaesDoSegmento } from './utils/mapa-segmento-cnae';
import {
  RAMOS_PROSPECCAO,
  resolverCnaesDosRamos,
  rotuloDosRamos,
} from './utils/ramos-prospeccao';

@Injectable()
export class AiComercialService {
  private readonly logger = new Logger(AiComercialService.name);

  constructor(
    private readonly leadRepository: LeadRepository,
    private readonly estagioFunilRepository: EstagioFunilRepository,
    private readonly empresaProspectadaRepository: EmpresaProspectadaRepository,
    private readonly enriquecimentoService: EnriquecimentoService,
    private readonly configService: ConfigService,
    @Inject(CATALOGO_EMPRESAS_REPOSITORY)
    private readonly catalogoRepository: CatalogoEmpresasRepositoryPort,
  ) {}

  listarRamosProspeccao() {
    return RAMOS_PROSPECCAO.map((r) => ({
      id: r.id,
      nome: r.nome,
      descricao: r.descricao,
      grupo: r.grupo,
    }));
  }

  async prospecao(dto: ProspeccaoIaDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const quantidade = dto.quantidade ?? 5;
    const uf = this.extrairUf(dto.regiao);
    const ramosIds = dto.ramosIds ?? [];
    const rotuloRamo = ramosIds.length
      ? rotuloDosRamos(ramosIds)
      : (dto.segmento ?? '').trim();
    const cnaePrefixos = ramosIds.length
      ? resolverCnaesDosRamos(ramosIds)
      : resolverCnaesDoSegmento(rotuloRamo);

    this.logger.log(
      `Prospecção: ramo="${rotuloRamo}", CNAEs=${cnaePrefixos.join(',') || '-'}, região=${dto.regiao ?? 'BR'}, qtd=${quantidade}`,
    );

    const estagio =
      await this.estagioFunilRepository.buscarPrimeiroPorTenant(tenantId);

    const jaNoTenant =
      await this.empresaProspectadaRepository.listarIdentificadoresPorTenant(
        tenantId,
      );

    const candidatosCatalogo = await this.buscarCandidatosCatalogo(
      cnaePrefixos,
      rotuloRamo,
      uf,
      quantidade,
      jaNoTenant.cnpjs,
    );

    const empresasSalvas: EmpresaProspectada[] = [];
    let usadasDoCatalogo = 0;

    for (const item of candidatosCatalogo) {
      if (empresasSalvas.length >= quantidade) break;

      const nome = nomeExibicaoCatalogo(item).slice(0, 200);
      if (jaNoTenant.nomes.has(nome.toLowerCase())) continue;
      if (jaNoTenant.cnpjs.has(item.cnpj)) continue;

      const empresa = this.empresaProspectadaRepository.create({
        tenantId,
        cnpj: item.cnpj,
        nome,
        email: item.email,
        telefone: item.telefone,
        cidade: item.municipio,
        estado: item.uf,
        regiao: dto.regiao ?? item.uf ?? 'Brasil',
        ramo: rotuloRamo,
        porte: mapearPorteReceita(item.porte),
        origem: OrigemEmpresaProspectada.PROSPECCAO_IA,
        statusEnriquecimento: StatusEnriquecimento.CATALOGO,
        dadosRedes: {},
        dadosEnriquecimento: {
          catalogo: {
            razaoSocial: item.razaoSocial,
            cnaePrincipal: item.cnaePrincipal,
          },
        },
        fontesConsultadas: ['cnpj_receita'],
      });
      const salva = await this.empresaProspectadaRepository.save(empresa);
      empresasSalvas.push(salva);
      usadasDoCatalogo++;
      jaNoTenant.cnpjs.add(item.cnpj);
      jaNoTenant.nomes.add(nome.toLowerCase());

      await this.tentarEnriquecerSeHabilitado(salva.id, usuario);
    }

    const atualizadas = await Promise.all(
      empresasSalvas.map((e) =>
        this.empresaProspectadaRepository.buscarPorIdETenant(e.id, tenantId),
      ),
    );

    const mensagem = this.montarMensagemProspecao(
      empresasSalvas.length,
      quantidade,
      usadasDoCatalogo,
      rotuloRamo,
    );

    return {
      mensagem,
      empresas: EmpresaProspectadaMapper.toResponseList(
        atualizadas.filter(Boolean) as EmpresaProspectada[],
      ),
      estagioInicialId: estagio?.id ?? null,
      origemCatalogo: usadasDoCatalogo,
    };
  }

  private montarMensagemProspecao(
    encontradas: number,
    pedidas: number,
    doCatalogo: number,
    segmento: string,
  ): string {
    if (encontradas === 0) {
      return `Nenhuma empresa nova para "${segmento}" — já estão no seu catálogo ou o ramo não está no sample local (modo local).`;
    }
    if (encontradas < pedidas) {
      return `${encontradas} empresa(s) do ramo "${segmento}" (${doCatalogo} do catálogo). Pediu ${pedidas}; no modo local o volume ainda é limitado — com BigQuery/Receita o pool cresce.`;
    }
    return `${encontradas} empresa(s) nova(s) adicionada(s) (${doCatalogo} do catálogo nacional).`;
  }

  private async tentarEnriquecerSeHabilitado(
    empresaId: string,
    usuario: UsuarioJwt,
  ): Promise<void> {
    // Desligado por padrão para não estourar OpenAI 429 em lote.
    const habilitado =
      this.configService.get<string>('PROSPECCAO_AUTO_ENRIQUECER') === 'true';
    if (!habilitado) return;

    try {
      await this.enriquecimentoService.enriquecerEmpresa(empresaId, usuario);
    } catch (erro) {
      this.logger.warn(
        `Enriquecimento automático falhou para ${empresaId}: ${erro instanceof Error ? erro.message : erro}`,
      );
    }
  }

  private async buscarCandidatosCatalogo(
    cnaePrefixos: string[],
    rotuloRamo: string,
    uf: string | undefined,
    quantidade: number,
    cnpjsJaUsados: Set<string>,
  ) {
    const limite = Math.min(Math.max(quantidade * 5, 50), 500);

    let porCnae =
      cnaePrefixos.length > 0
        ? await this.catalogoRepository.buscar({
            cnaePrefixos,
            uf,
            limite,
          })
        : [];

    if (cnaePrefixos.length > 0 && uf && porCnae.length < quantidade) {
      porCnae = await this.catalogoRepository.buscar({
        cnaePrefixos,
        limite,
      });
    }

    const primeiroTermo = rotuloRamo.split(/\s+/)[0] ?? '';
    const porNome =
      cnaePrefixos.length === 0 && primeiroTermo.length >= 3
        ? await this.catalogoRepository.buscar({
            busca: primeiroTermo,
            limite,
          })
        : [];

    const unicos = new Map<string, (typeof porCnae)[0]>();
    for (const item of [...porCnae, ...porNome]) {
      if (cnpjsJaUsados.has(item.cnpj)) continue;
      if (!unicos.has(item.cnpj)) unicos.set(item.cnpj, item);
    }

    this.logger.log(
      `Candidatos catálogo: ${unicos.size} novas (após dedupe do tenant)`,
    );

    return this.embaralhar([...unicos.values()]);
  }

  private embaralhar<T>(itens: T[]): T[] {
    const copia = [...itens];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  async importarSugeridos(
    empresaIds: string[],
    usuario: UsuarioJwt,
  ) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const estagio =
      await this.estagioFunilRepository.buscarPrimeiroPorTenant(tenantId);

    if (!estagio) {
      return { importados: 0 };
    }

    let importados = 0;
    for (const empresaId of empresaIds) {
      const empresa =
        await this.empresaProspectadaRepository.buscarPorIdETenant(
          empresaId,
          tenantId,
        );
      if (!empresa || empresa.leadId) continue;

      const lead = this.leadRepository.create({
        tenantId,
        estagioFunilId: estagio.id,
        empresaProspectadaId: empresa.id,
        nomeEmpresa: empresa.nome,
        email: empresa.email,
        telefone: empresa.telefone,
        origem: OrigemLead.PROSPECCAO_IA,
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
        responsavelId: usuario.userId,
        aprovadoContato: false,
      });

      const salvo = await this.leadRepository.save(lead);
      empresa.leadId = salvo.id;
      await this.empresaProspectadaRepository.save(empresa);
      importados++;
    }

    return { importados };
  }

  async importarLeadsLegado(
    leads: { nomeEmpresa: string; nomeContato?: string; email?: string }[],
    usuario: UsuarioJwt,
  ) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const estagio =
      await this.estagioFunilRepository.buscarPrimeiroPorTenant(tenantId);

    if (!estagio) {
      return { importados: 0 };
    }

    const entidades = leads.map((item) =>
      this.leadRepository.create({
        tenantId,
        estagioFunilId: estagio.id,
        nomeEmpresa: item.nomeEmpresa,
        nomeContato: item.nomeContato ?? null,
        email: item.email ?? null,
        origem: OrigemLead.PROSPECCAO_IA,
        responsavelId: usuario.userId,
        dadosRedes: {},
        dadosEnriquecimento: {},
        statusEnriquecimento: StatusEnriquecimento.PENDENTE,
        statusQualificacao: StatusQualificacao.PENDENTE,
        aprovadoContato: false,
      }),
    );

    const salvos = await this.leadRepository.save(entidades);
    return { importados: salvos.length };
  }

  private extrairUf(regiao?: string): string | undefined {
    if (!regiao) return undefined;
    const limpa = regiao.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(limpa)) return limpa;
    const mapa: Record<string, string> = {
      SAO_PAULO: 'SP',
      'SÃO PAULO': 'SP',
      RIO: 'RJ',
      'RIO DE JANEIRO': 'RJ',
      MINAS: 'MG',
      'MINAS GERAIS': 'MG',
      PARANA: 'PR',
      PARANÁ: 'PR',
      BRASILIA: 'DF',
      BRASÍLIA: 'DF',
    };
    return mapa[limpa.replace(/\s+/g, ' ')] ?? undefined;
  }
}
