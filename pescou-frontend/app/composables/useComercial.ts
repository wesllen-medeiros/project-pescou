import type {
  CategoriaComercial,
  ConexaoMeta,
  CriarLeadPayload,
  EmpresaProspectada,
  EstagioFunil,
  FiltrosComercial,
  Lead,
  MetaOAuthUrl,
  ProspeccaoIaPayload,
  RamoProspeccao,
  ResumoComercial,
} from '~/types/comercial'

export function useComercial() {
  const { apiComercial } = useApi()

  function listarEstagios() {
    return apiComercial<EstagioFunil[]>('/comercial/estagios-funil')
  }

  function listarRamosProspeccao() {
    return apiComercial<RamoProspeccao[]>('/comercial/ai/prospeccao/ramos')
  }

  function listarLeads(params?: FiltrosComercial) {
    return apiComercial<Lead[]>('/comercial/leads', { query: params })
  }

  function criarLead(payload: CriarLeadPayload) {
    return apiComercial<Lead>('/comercial/leads', { method: 'POST', body: payload })
  }

  function moverLeadEstagio(leadId: string, estagioFunilId: string) {
    return apiComercial<Lead>(`/comercial/leads/${leadId}/estagio`, {
      method: 'PATCH',
      body: { estagioFunilId },
    })
  }

  function enriquecerLead(leadId: string) {
    return apiComercial<Lead>(`/comercial/enriquecimento/leads/${leadId}`, {
      method: 'POST',
    })
  }

  function obterResumo() {
    return apiComercial<ResumoComercial>('/comercial/analytics/resumo')
  }

  function listarTaxonomia() {
    return apiComercial<CategoriaComercial[]>('/comercial/empresas-prospectadas/taxonomia')
  }

  function listarEmpresasProspectadas(params?: FiltrosComercial) {
    return apiComercial<EmpresaProspectada[]>('/comercial/empresas-prospectadas', {
      query: params,
    })
  }

  function criarEmpresaProspectada(payload: {
    nome: string
    siteUrl?: string
    email?: string
    telefone?: string
    regiao?: string
  }) {
    return apiComercial<EmpresaProspectada>('/comercial/empresas-prospectadas', {
      method: 'POST',
      body: payload,
    })
  }

  function enriquecerEmpresa(empresaId: string) {
    return apiComercial<EmpresaProspectada>(
      `/comercial/enriquecimento/empresas/${empresaId}`,
      { method: 'POST' },
    )
  }

  function converterEmpresaEmLead(empresaId: string) {
    return apiComercial<{ leadId: string }>(
      `/comercial/empresas-prospectadas/${empresaId}/converter-lead`,
      { method: 'POST', body: {} },
    )
  }

  function enriquecerLote(limite = 10, reenriquecer = false) {
    return apiComercial<{ processados: number; falhas: number }>(
      '/comercial/enriquecimento/lote',
      { method: 'POST', body: { limite, reenriquecer } },
    )
  }

  function executarProspeccaoIa(payload: ProspeccaoIaPayload) {
    return apiComercial<{ empresas: EmpresaProspectada[]; mensagem: string }>(
      '/comercial/ai/prospeccao',
      { method: 'POST', body: payload },
    )
  }

  function importarEmpresasProspeccao(empresaIds: string[]) {
    return apiComercial<{ importados: number }>('/comercial/ai/prospeccao/importar', {
      method: 'POST',
      body: { empresaIds },
    })
  }

  function obterStatusMeta() {
    return apiComercial<ConexaoMeta>('/comercial/integracoes/meta/status')
  }

  function obterUrlOAuthMeta() {
    return apiComercial<MetaOAuthUrl>('/comercial/integracoes/meta/oauth/url')
  }

  function processarCallbackMeta(code: string, redirectUri?: string) {
    return apiComercial<ConexaoMeta>('/comercial/integracoes/meta/oauth/callback', {
      method: 'POST',
      body: { code, redirectUri },
    })
  }

  function conectarMetaManual(payload: {
    accessToken: string
    metaPageId?: string
    metaAdAccountId?: string
  }) {
    return apiComercial<ConexaoMeta>('/comercial/integracoes/meta/conectar', {
      method: 'POST',
      body: payload,
    })
  }

  function desconectarMeta() {
    return apiComercial<ConexaoMeta>('/comercial/integracoes/meta/desconectar', {
      method: 'POST',
    })
  }

  return {
    listarEstagios,
    listarLeads,
    criarLead,
    moverLeadEstagio,
    enriquecerLead,
    obterResumo,
    listarTaxonomia,
    listarEmpresasProspectadas,
    criarEmpresaProspectada,
    enriquecerEmpresa,
    converterEmpresaEmLead,
    enriquecerLote,
    executarProspeccaoIa,
    listarRamosProspeccao,
    importarEmpresasProspeccao,
    obterStatusMeta,
    obterUrlOAuthMeta,
    processarCallbackMeta,
    conectarMetaManual,
    desconectarMeta,
  }
}
