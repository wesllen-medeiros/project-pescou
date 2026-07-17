export interface SubcategoriaComercial {
  id: string;
  nome: string;
}

export interface CategoriaComercial {
  id: string;
  nome: string;
  subcategorias: SubcategoriaComercial[];
}

export const TAXONOMIA_COMERCIAL: CategoriaComercial[] = [
  {
    id: 'tecnologia',
    nome: 'Tecnologia',
    subcategorias: [
      { id: 'saas_b2b', nome: 'SaaS B2B' },
      { id: 'software_house', nome: 'Software House' },
      { id: 'ti_infra', nome: 'TI e Infraestrutura' },
      { id: 'ecommerce_tech', nome: 'E-commerce Tech' },
    ],
  },
  {
    id: 'saude',
    nome: 'Saúde',
    subcategorias: [
      { id: 'clinica', nome: 'Clínica' },
      { id: 'laboratorio', nome: 'Laboratório' },
      { id: 'farmacia', nome: 'Farmácia' },
      { id: 'saude_digital', nome: 'Saúde Digital' },
    ],
  },
  {
    id: 'varejo',
    nome: 'Varejo',
    subcategorias: [
      { id: 'loja_fisica', nome: 'Loja Física' },
      { id: 'ecommerce', nome: 'E-commerce' },
      { id: 'atacado', nome: 'Atacado' },
      { id: 'franquia', nome: 'Franquia' },
    ],
  },
  {
    id: 'servicos',
    nome: 'Serviços',
    subcategorias: [
      { id: 'consultoria', nome: 'Consultoria' },
      { id: 'marketing', nome: 'Marketing e Publicidade' },
      { id: 'contabilidade', nome: 'Contabilidade' },
      { id: 'juridico', nome: 'Jurídico' },
    ],
  },
  {
    id: 'industria',
    nome: 'Indústria',
    subcategorias: [
      { id: 'manufatura', nome: 'Manufatura' },
      { id: 'alimentos', nome: 'Alimentos e Bebidas' },
      { id: 'construcao', nome: 'Construção' },
      { id: 'logistica', nome: 'Logística' },
    ],
  },
  {
    id: 'educacao',
    nome: 'Educação',
    subcategorias: [
      { id: 'escola', nome: 'Escola' },
      { id: 'curso_livre', nome: 'Curso Livre' },
      { id: 'edtech', nome: 'EdTech' },
      { id: 'treinamento_corporativo', nome: 'Treinamento Corporativo' },
    ],
  },
  {
    id: 'outros',
    nome: 'Outros',
    subcategorias: [{ id: 'nao_classificado', nome: 'Não classificado' }],
  },
];

export const CATEGORIAS_IDS = TAXONOMIA_COMERCIAL.map((c) => c.id);

export function listarSubcategoriasPorCategoria(
  categoriaId: string,
): SubcategoriaComercial[] {
  return (
    TAXONOMIA_COMERCIAL.find((c) => c.id === categoriaId)?.subcategorias ?? []
  );
}
