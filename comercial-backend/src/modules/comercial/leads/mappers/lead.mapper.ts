import { Lead } from '../entities/lead.entity';

export interface LeadResponse {
  id: string;
  tenantId: string;
  estagioFunilId: string;
  estagioFunil?: {
    id: string;
    nome: string;
    ordem: number;
    cor: string | null;
  };
  nomeEmpresa: string;
  nomeContato: string | null;
  email: string | null;
  telefone: string | null;
  cargo: string | null;
  origem: string;
  scoreQualificacao: number | null;
  statusQualificacao: string;
  responsavelId: string | null;
  dadosRedes: Record<string, unknown>;
  observacoes: string | null;
  aprovadoContato: boolean;
  empresaProspectadaId: string | null;
  categoria: string | null;
  subcategoria: string | null;
  ramo: string | null;
  tipoEmpresa: string | null;
  porte: string | null;
  cidade: string | null;
  estado: string | null;
  regiao: string | null;
  siteUrl: string | null;
  scoreFit: number | null;
  justificativaFit: string | null;
  statusEnriquecimento: string;
  enriquecidoEm: Date | null;
  criadoEm: Date;
  atualizadoEm: Date;
}

export class LeadMapper {
  static toResponse(lead: Lead): LeadResponse {
    return {
      id: lead.id,
      tenantId: lead.tenantId,
      estagioFunilId: lead.estagioFunilId,
      estagioFunil: lead.estagioFunil
        ? {
            id: lead.estagioFunil.id,
            nome: lead.estagioFunil.nome,
            ordem: lead.estagioFunil.ordem,
            cor: lead.estagioFunil.cor,
          }
        : undefined,
      nomeEmpresa: lead.nomeEmpresa,
      nomeContato: lead.nomeContato,
      email: lead.email,
      telefone: lead.telefone,
      cargo: lead.cargo,
      origem: lead.origem,
      scoreQualificacao: lead.scoreQualificacao,
      statusQualificacao: lead.statusQualificacao,
      responsavelId: lead.responsavelId,
      dadosRedes: lead.dadosRedes ?? {},
      observacoes: lead.observacoes,
      aprovadoContato: lead.aprovadoContato,
      empresaProspectadaId: lead.empresaProspectadaId,
      categoria: lead.categoria,
      subcategoria: lead.subcategoria,
      ramo: lead.ramo,
      tipoEmpresa: lead.tipoEmpresa,
      porte: lead.porte,
      cidade: lead.cidade,
      estado: lead.estado,
      regiao: lead.regiao,
      siteUrl: lead.siteUrl,
      scoreFit: lead.scoreFit,
      justificativaFit: lead.justificativaFit,
      statusEnriquecimento: lead.statusEnriquecimento,
      enriquecidoEm: lead.enriquecidoEm,
      criadoEm: lead.criadoEm,
      atualizadoEm: lead.atualizadoEm,
    };
  }

  static toResponseList(leads: Lead[]): LeadResponse[] {
    return leads.map((lead) => this.toResponse(lead));
  }
}
