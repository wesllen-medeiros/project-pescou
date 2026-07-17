export interface EstagioFunil {
  id: string
  tenantId: string
  nome: string
  ordem: number
  cor: string | null
  ativo: boolean
  estagioFinal: boolean
}

export interface Lead {
  id: string
  tenantId: string
  estagioFunilId: string
  estagioFunil?: { id: string; nome: string; ordem: number; cor: string | null }
  nomeEmpresa: string
  nomeContato: string | null
  email: string | null
  telefone: string | null
  cargo: string | null
  origem: string
  scoreQualificacao: number | null
  statusQualificacao: string
  responsavelId: string | null
  observacoes: string | null
  aprovadoContato: boolean
  empresaProspectadaId: string | null
  categoria: string | null
  subcategoria: string | null
  ramo: string | null
  tipoEmpresa: string | null
  porte: string | null
  cidade: string | null
  estado: string | null
  regiao: string | null
  siteUrl: string | null
  scoreFit: number | null
  justificativaFit: string | null
  statusEnriquecimento: string
  enriquecidoEm: string | null
  criadoEm: string
  atualizadoEm: string
}

export interface EmpresaProspectada {
  id: string
  tenantId: string
  nome: string
  siteUrl: string | null
  email: string | null
  telefone: string | null
  cidade: string | null
  estado: string | null
  regiao: string | null
  categoria: string | null
  subcategoria: string | null
  ramo: string | null
  tipoEmpresa: string | null
  porte: string | null
  scoreFit: number | null
  justificativaFit: string | null
  statusEnriquecimento: string
  fontesConsultadas: string[]
  origem: string
  leadId: string | null
  enriquecidoEm: string | null
  criadoEm: string
  atualizadoEm: string
}

export interface CategoriaComercial {
  id: string
  nome: string
  subcategorias: { id: string; nome: string }[]
}

export interface ResumoComercial {
  totalLeads: number
  leadsPorEstagio: {
    estagioId: string
    estagioNome: string
    total: number
    cor: string | null
  }[]
  leadsPorOrigem: Record<string, number>
  leadsPorQualificacao: Record<string, number>
  leadsPorCategoria: Record<string, number>
  distribuicaoScoreFit: {
    alto: number
    medio: number
    baixo: number
    semScore: number
  }
  followUpsPendentes: number
}

export interface CriarLeadPayload {
  nomeEmpresa: string
  nomeContato?: string
  email?: string
  telefone?: string
  cargo?: string
  origem: string
  observacoes?: string
}

export interface FiltrosComercial {
  busca?: string
  categoria?: string
  subcategoria?: string
  ramo?: string
  tipoEmpresa?: string
  regiao?: string
  scoreFitMin?: string
  statusEnriquecimento?: string
  origem?: string
}

export interface ProspeccaoIaPayload {
  ramosIds?: string[]
  segmento?: string
  regiao?: string
  quantidade?: number
}

export interface RamoProspeccao {
  id: string
  nome: string
  descricao: string
  grupo?: string
}

export interface ConexaoMeta {
  id: string
  tenantId: string
  status: string
  metaAdAccountId: string | null
  metaPageId: string | null
  expiraEm: string | null
  conectado: boolean
}

export interface MetaOAuthUrl {
  url: string | null
  redirectUri?: string
  mensagem?: string
}
