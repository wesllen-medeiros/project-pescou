import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PapelUsuario } from '../../../common/enums/papel-usuario.enum';
import { StatusEnriquecimento } from '../../../common/enums/status-enriquecimento.enum';
import { descriptografarToken } from '../../../common/helpers/criptografia-token.helper';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { TenantLeituraRepository } from '../../core/tenant-leitura.repository';
import { EmpresaProspectada } from '../empresas-prospectadas/entities/empresa-prospectada.entity';
import { EmpresaProspectadaRepository } from '../empresas-prospectadas/empresa-prospectada.repository';
import { EmpresaProspectadaMapper } from '../empresas-prospectadas/mappers/empresa-prospectada.mapper';
import { ConexaoMetaRepository } from '../integracoes-meta/conexao-meta.repository';
import { StatusConexaoMeta } from '../../../common/enums/status-conexao-meta.enum';
import { Lead } from '../leads/entities/lead.entity';
import { LeadRepository } from '../leads/lead.repository';
import { LeadMapper } from '../leads/mappers/lead.mapper';
import { ClassificacaoIaService } from './classificacao/classificacao-ia.service';
import { GoogleSiteConector } from './conectores/google-site.conector';
import { MetaConector } from './conectores/meta.conector';
import type { ResultadoExtracao } from './conectores/conector-extracao.interface';
import { SiteInstitucionalConector } from './conectores/site-institucional.conector';
import { EnriquecimentoFilaService } from './jobs/enriquecimento-fila.service';
import { EnriquecimentoQuotaService } from './jobs/enriquecimento-quota.service';

@Injectable()
export class EnriquecimentoService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EnriquecimentoService.name);
  private intervaloReenriquecimento?: NodeJS.Timeout;

  constructor(
    private readonly empresaProspectadaRepository: EmpresaProspectadaRepository,
    private readonly leadRepository: LeadRepository,
    private readonly tenantLeituraRepository: TenantLeituraRepository,
    private readonly conexaoMetaRepository: ConexaoMetaRepository,
    private readonly classificacaoIaService: ClassificacaoIaService,
    private readonly metaConector: MetaConector,
    private readonly siteConector: SiteInstitucionalConector,
    private readonly googleSiteConector: GoogleSiteConector,
    private readonly quotaService: EnriquecimentoQuotaService,
    private readonly filaService: EnriquecimentoFilaService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    const habilitado =
      this.configService.get<string>('ENRIQUECIMENTO_CRON_HABILITADO') !==
      'false';
    if (!habilitado) return;

    const intervaloMs = Number(
      this.configService.get<string>('ENRIQUECIMENTO_CRON_MS') ??
        String(6 * 60 * 60 * 1000),
    );

    this.intervaloReenriquecimento = setInterval(() => {
      void this.executarReenriquecimentoAgendado();
    }, intervaloMs);
    this.logger.log(
      `Reenriquecimento agendado a cada ${intervaloMs / 1000 / 60} minutos.`,
    );
  }

  onModuleDestroy(): void {
    if (this.intervaloReenriquecimento) {
      clearInterval(this.intervaloReenriquecimento);
    }
  }

  async enriquecerEmpresa(id: string, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    this.quotaService.validarQuota(tenantId);

    const empresa = await this.empresaProspectadaRepository.buscarPorIdETenant(
      id,
      tenantId,
    );
    if (!empresa) {
      throw new NotFoundException('Empresa prospectada não encontrada.');
    }

    await this.filaService.publicar({
      tipo: 'empresa',
      id: empresa.id,
      tenantId,
    });
    const atualizada =
      await this.empresaProspectadaRepository.buscarPorIdETenant(id, tenantId);
    return EmpresaProspectadaMapper.toResponse(atualizada!);
  }

  async enriquecerLead(id: string, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    this.quotaService.validarQuota(tenantId);

    const lead = await this.leadRepository.buscarPorIdETenant(id, tenantId);
    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    await this.filaService.publicar({
      tipo: 'lead',
      id: lead.id,
      tenantId,
    });
    const atualizado = await this.leadRepository.buscarPorIdETenant(id, tenantId);
    return LeadMapper.toResponse(atualizado!);
  }

  /** Usado pelo worker da fila (inline/Pub/Sub). */
  async processarEmpresaInterno(
    empresa: EmpresaProspectada,
    tenantId: string,
  ): Promise<void> {
    return this.processarEmpresa(empresa, tenantId);
  }

  async processarLeadInterno(lead: Lead, tenantId: string): Promise<void> {
    return this.processarLead(lead, tenantId);
  }

  async enriquecerLote(
    limite: number,
    reenriquecer: boolean,
    usuario: UsuarioJwt,
  ) {
    this.validarGestao(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    this.quotaService.validarQuota(tenantId, limite);

    const diasReenriquecimento = Number(
      this.configService.get<string>('ENRIQUECIMENTO_REDIAS') ?? '30',
    );

    const empresas = reenriquecer
      ? await this.empresaProspectadaRepository.buscarParaReenriquecimento(
          tenantId,
          limite,
          diasReenriquecimento,
        )
      : await this.empresaProspectadaRepository.buscarPendentesPorTenant(
          tenantId,
          limite,
        );

    const leads = reenriquecer
      ? await this.leadRepository.buscarParaReenriquecimento(
          tenantId,
          limite,
          diasReenriquecimento,
        )
      : await this.leadRepository.buscarPendentesEnriquecimento(
          tenantId,
          limite,
        );

    let processados = 0;
    let falhas = 0;

    for (const empresa of empresas) {
      try {
        await this.filaService.publicar({
          tipo: 'empresa',
          id: empresa.id,
          tenantId,
        });
        processados++;
      } catch {
        falhas++;
      }
    }

    for (const lead of leads) {
      try {
        await this.filaService.publicar({
          tipo: 'lead',
          id: lead.id,
          tenantId,
        });
        processados++;
      } catch {
        falhas++;
      }
    }

    return { processados, falhas, limite };
  }

  private async processarEmpresa(
    empresa: EmpresaProspectada,
    tenantId: string,
  ): Promise<void> {
    empresa.statusEnriquecimento = StatusEnriquecimento.PROCESSANDO;
    await this.empresaProspectadaRepository.save(empresa);

    try {
      const resultado = await this.executarPipeline(
        tenantId,
        empresa.nome,
        empresa.siteUrl,
      );
      this.aplicarResultadoEmpresa(empresa, resultado);
      await this.empresaProspectadaRepository.save(empresa);
    } catch (erro) {
      empresa.statusEnriquecimento = StatusEnriquecimento.FALHA;
      await this.empresaProspectadaRepository.save(empresa);
      throw erro;
    }
  }

  private async processarLead(lead: Lead, tenantId: string): Promise<void> {
    lead.statusEnriquecimento = StatusEnriquecimento.PROCESSANDO;
    await this.leadRepository.save(lead);

    try {
      const resultado = await this.executarPipeline(
        tenantId,
        lead.nomeEmpresa,
        lead.siteUrl,
      );
      this.aplicarResultadoLead(lead, resultado);
      await this.leadRepository.save(lead);
    } catch (erro) {
      lead.statusEnriquecimento = StatusEnriquecimento.FALHA;
      await this.leadRepository.save(lead);
      throw erro;
    }
  }

  private async executarPipeline(
    tenantId: string,
    nome: string,
    siteUrl: string | null,
  ) {
    const ramoTenant =
      (await this.tenantLeituraRepository.buscarRamoPorId(tenantId)) ??
      'Geral';

    const metaContexto = await this.obterContextoMeta(tenantId);
    const contextoBase = {
      tenantId,
      nome,
      siteUrl,
      metaPageId: metaContexto.pageId,
      metaAccessToken: metaContexto.token,
    };

    const google = await this.googleSiteConector.extrair(contextoBase);
    const siteDescoberto =
      (google.sucesso && (google.dados.siteUrl as string | null)) || siteUrl;

    const contextoComSite = {
      ...contextoBase,
      siteUrl: siteDescoberto,
    };

    const [meta, site] = await Promise.all([
      this.metaConector.extrair(contextoComSite),
      this.siteConector.extrair(contextoComSite),
    ]);

    const resultados: ResultadoExtracao[] = [google, meta, site];

    const dadosConsolidados = this.consolidarExtracoes(resultados, nome);
    const classificacao = await this.classificacaoIaService.classificar({
      nome,
      ramoTenant,
      dadosConsolidados,
    });

    const fontesSucesso = resultados
      .filter((r) => r.sucesso)
      .map((r) => r.fonte);

    const status =
      fontesSucesso.length === resultados.length
        ? StatusEnriquecimento.COMPLETO
        : fontesSucesso.length > 0
          ? StatusEnriquecimento.PARCIAL
          : StatusEnriquecimento.PARCIAL;

    return {
      classificacao,
      dadosEnriquecimento: Object.fromEntries(
        resultados.map((r) => [r.fonte, r.dados]),
      ),
      fontesConsultadas: resultados.map((r) => r.fonte),
      fontesSucesso,
      status,
      contato: this.extrairContato(dadosConsolidados),
      dadosRedes: this.extrairDadosRedes(resultados),
    };
  }

  private aplicarResultadoEmpresa(
    empresa: EmpresaProspectada,
    resultado: Awaited<ReturnType<EnriquecimentoService['executarPipeline']>>,
  ): void {
    empresa.categoria = resultado.classificacao.categoria;
    empresa.subcategoria = resultado.classificacao.subcategoria;
    empresa.ramo = resultado.classificacao.ramo;
    empresa.tipoEmpresa = resultado.classificacao.tipoEmpresa;
    empresa.porte = resultado.classificacao.porte;
    empresa.scoreFit = resultado.classificacao.scoreFit;
    empresa.justificativaFit = resultado.classificacao.justificativaFit;
    empresa.dadosEnriquecimento = resultado.dadosEnriquecimento;
    empresa.fontesConsultadas = resultado.fontesConsultadas;
    empresa.dadosRedes = {
      ...empresa.dadosRedes,
      ...resultado.dadosRedes,
    };
    empresa.statusEnriquecimento = resultado.status;
    empresa.enriquecidoEm = new Date();

    if (!empresa.email && resultado.contato.email) {
      empresa.email = resultado.contato.email;
    }
    if (!empresa.telefone && resultado.contato.telefone) {
      empresa.telefone = resultado.contato.telefone;
    }
    if (!empresa.siteUrl && resultado.contato.site) {
      empresa.siteUrl = resultado.contato.site;
    }
  }

  private aplicarResultadoLead(
    lead: Lead,
    resultado: Awaited<ReturnType<EnriquecimentoService['executarPipeline']>>,
  ): void {
    lead.categoria = resultado.classificacao.categoria;
    lead.subcategoria = resultado.classificacao.subcategoria;
    lead.ramo = resultado.classificacao.ramo;
    lead.tipoEmpresa = resultado.classificacao.tipoEmpresa;
    lead.porte = resultado.classificacao.porte;
    lead.scoreFit = resultado.classificacao.scoreFit;
    lead.justificativaFit = resultado.classificacao.justificativaFit;
    lead.dadosEnriquecimento = resultado.dadosEnriquecimento;
    lead.dadosRedes = { ...lead.dadosRedes, ...resultado.dadosRedes };
    lead.statusEnriquecimento = resultado.status;
    lead.enriquecidoEm = new Date();

    if (!lead.email && resultado.contato.email) {
      lead.email = resultado.contato.email;
    }
    if (!lead.telefone && resultado.contato.telefone) {
      lead.telefone = resultado.contato.telefone;
    }
    if (!lead.siteUrl && resultado.contato.site) {
      lead.siteUrl = resultado.contato.site;
    }
  }

  private consolidarExtracoes(
    resultados: ResultadoExtracao[],
    nome: string,
  ): Record<string, unknown> {
    const consolidado: Record<string, unknown> = { nome };
    for (const resultado of resultados) {
      if (resultado.sucesso) {
        consolidado[resultado.fonte] = resultado.dados;
      }
    }
    return consolidado;
  }

  private extrairContato(dados: Record<string, unknown>): {
    email: string | null;
    telefone: string | null;
    site: string | null;
  } {
    const meta = (dados.meta as Record<string, unknown>) ?? {};
    const site = (dados.site as Record<string, unknown>) ?? {};
    const google = (dados.google_site as Record<string, unknown>) ?? {};
    const emailsMeta = (meta.emails as string[]) ?? [];
    const emailsSite = (site.emails as string[]) ?? [];

    return {
      email: emailsMeta[0] ?? emailsSite[0] ?? null,
      telefone:
        (meta.telefone as string) ??
        ((site.telefones as string[]) ?? [])[0] ??
        null,
      site:
        (meta.site as string) ??
        (site.url as string) ??
        (google.siteUrl as string) ??
        null,
    };
  }

  private extrairDadosRedes(
    resultados: ResultadoExtracao[],
  ): Record<string, unknown> {
    const meta = resultados.find((r) => r.fonte === 'meta' && r.sucesso);
    if (!meta) return {};
    return { meta: meta.dados };
  }

  private async obterContextoMeta(
    tenantId: string,
  ): Promise<{ pageId: string | null; token: string | null }> {
    const conexao = await this.conexaoMetaRepository
      .createQueryBuilder('conexao')
      .addSelect('conexao.tokenCriptografado')
      .where('conexao.tenant_id = :tenantId', { tenantId })
      .getOne();

    if (
      !conexao ||
      conexao.status !== StatusConexaoMeta.CONECTADO ||
      !conexao.tokenCriptografado
    ) {
      return { pageId: conexao?.metaPageId ?? null, token: null };
    }

    const segredo = this.configService.get<string>('JWT_SECRET');
    if (!segredo) {
      return { pageId: conexao.metaPageId, token: null };
    }

    try {
      const token = descriptografarToken(conexao.tokenCriptografado, segredo);
      return { pageId: conexao.metaPageId, token };
    } catch {
      return { pageId: conexao.metaPageId, token: null };
    }
  }

  private async executarReenriquecimentoAgendado(): Promise<void> {
    const limite = Number(
      this.configService.get<string>('ENRIQUECIMENTO_CRON_LIMITE') ?? '10',
    );
    this.logger.log('Iniciando reenriquecimento agendado.');

    const empresas = await this.empresaProspectadaRepository
      .createQueryBuilder('empresa')
      .where('empresa.status_enriquecimento IN (:...status)', {
        status: [
          StatusEnriquecimento.COMPLETO,
          StatusEnriquecimento.PARCIAL,
        ],
      })
      .andWhere(
        'empresa.enriquecido_em < NOW() - INTERVAL \'30 days\' OR empresa.enriquecido_em IS NULL',
      )
      .take(limite)
      .getMany();

    for (const empresa of empresas) {
      try {
        await this.processarEmpresa(empresa, empresa.tenantId);
      } catch (erro) {
        this.logger.warn(
          `Falha reenriquecimento empresa ${empresa.id}: ${erro instanceof Error ? erro.message : erro}`,
        );
      }
    }
  }

  private validarGestao(usuario: UsuarioJwt): void {
    const papeis = [PapelUsuario.ADMIN_TENANT, PapelUsuario.GESTOR_COMERCIAL];
    if (!papeis.includes(usuario.papel)) {
      throw new ForbiddenException(
        'Sem permissão para enriquecimento em lote.',
      );
    }
  }
}
