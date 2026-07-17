export type ModuloId = 'comercial' | 'marketing' | 'plataforma'

export interface ModuloConfig {
  id: ModuloId
  nome: string
  subtitulo: string
  descricao: string
  rota: string
  icone: string
  corIcone: string
  papeisPermitidos: string[]
  emBreve?: boolean
}

export const MODULOS_DISPONIVEIS: ModuloConfig[] = [
  {
    id: 'comercial',
    nome: 'Comercial',
    subtitulo: 'Prospecção e Vendas',
    descricao:
      'Prospecção assistida por IA, captação de leads, qualificação, funil de vendas e analytics comercial.',
    rota: '/comercial',
    icone: '◎',
    corIcone: 'azul',
    papeisPermitidos: [
      'admin_tenant',
      'gestor_comercial',
      'vendedor',
    ],
  },
  {
    id: 'marketing',
    nome: 'Marketing',
    subtitulo: 'Posicionamento e Conteúdo',
    descricao:
      'Análise de posicionamento, conteúdo publicado e performance nas redes sociais.',
    rota: '/marketing',
    icone: '◈',
    corIcone: 'accent',
    papeisPermitidos: [
      'admin_tenant',
      'gestor_marketing',
      'marketing',
    ],
    emBreve: true,
  },
  {
    id: 'plataforma',
    nome: 'Plataforma',
    subtitulo: 'Administração',
    descricao:
      'Gestão de tenants, usuários e configurações do ecossistema Pescou.',
    rota: '/',
    icone: '◉',
    corIcone: 'escuro',
    papeisPermitidos: ['admin_plataforma'],
  },
]

export function resolverModulosDoUsuario(
  papel: string,
  modulosHabilitados?: string[] | null,
): string[] {
  if (papel === 'admin_plataforma') {
    return ['plataforma']
  }

  if (modulosHabilitados?.length) {
    return modulosHabilitados
  }

  switch (papel) {
    case 'admin_tenant':
      return ['comercial', 'marketing']
    case 'gestor_comercial':
    case 'vendedor':
      return ['comercial']
    case 'gestor_marketing':
    case 'marketing':
      return ['marketing']
    default:
      return []
  }
}

export function filtrarModulosVisiveis(
  papel: string,
  modulosHabilitados?: string[] | null,
): ModuloConfig[] {
  const habilitados = resolverModulosDoUsuario(papel, modulosHabilitados)

  return MODULOS_DISPONIVEIS.filter((modulo) => {
    const habilitadoNoTenant =
      modulo.id === 'plataforma' || habilitados.includes(modulo.id)

    const papelPermitido = modulo.papeisPermitidos.includes(papel)

    return habilitadoNoTenant && papelPermitido
  })
}
