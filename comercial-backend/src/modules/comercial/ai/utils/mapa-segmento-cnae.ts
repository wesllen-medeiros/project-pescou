/**
 * Mapeia texto livre (legado) para prefixos de CNAE Receita.
 * Preferir ramos curados em ramos-prospeccao.ts.
 */
const REGRAS: Array<{ termos: string[]; cnaes: string[] }> = [
  {
    termos: [
      'software',
      'saas',
      'ti',
      'tecnologia',
      'tech',
      'sistema',
      'dev',
      'desenvolvimento',
      'informatica',
      'informática',
    ],
    cnaes: ['62'],
  },
  {
    termos: ['internet', 'portal', 'marketplace', 'ecommerce', 'e-commerce'],
    cnaes: ['63'],
  },
  {
    termos: [
      'banco',
      'fintech',
      'pagamento',
      'financeiro',
      'financeira',
      'credito',
      'crédito',
    ],
    cnaes: ['64', '66'],
  },
  {
    termos: ['telecom', 'telefonia', 'operadora'],
    cnaes: ['61'],
  },
  {
    termos: ['atacado', 'atacadista', 'atacadistas', 'wholesaler'],
    cnaes: ['46'],
  },
  {
    termos: [
      'mercado',
      'mercados',
      'supermercado',
      'supermercados',
      'hipermercado',
      'minimercado',
    ],
    cnaes: ['4711', '4712'],
  },
  {
    termos: ['varejo', 'comercio', 'comércio', 'loja', 'magazine'],
    cnaes: ['47'],
  },
  {
    termos: ['farmacia', 'farmácia', 'drogaria', 'farma'],
    cnaes: ['4771'],
  },
  {
    termos: [
      'marketing',
      'publicidade',
      'agencia',
      'agência',
      'propaganda',
    ],
    cnaes: ['73'],
  },
  {
    termos: [
      'contabil',
      'contábil',
      'contabilidade',
      'contador',
      'escritorio contabil',
      'escritório contábil',
    ],
    cnaes: ['6920'],
  },
  {
    termos: ['advocacia', 'advogado', 'juridico', 'jurídico', 'direito'],
    cnaes: ['6910'],
  },
  {
    termos: [
      'saude',
      'saúde',
      'clinica',
      'clínica',
      'hospital',
      'medico',
      'médico',
      'odont',
    ],
    cnaes: ['86'],
  },
  {
    termos: ['educacao', 'educação', 'escola', 'curso', 'ensino'],
    cnaes: ['85'],
  },
  {
    termos: [
      'restaurante',
      'alimentacao',
      'alimentação',
      'food',
      'bar',
      'delivery',
    ],
    cnaes: ['56'],
  },
  {
    termos: ['construcao', 'construção', 'obra', 'engenharia civil'],
    cnaes: ['41', '42', '43'],
  },
  {
    termos: ['imobiliaria', 'imobiliária', 'imovel', 'imóvel', 'real estate'],
    cnaes: ['68'],
  },
  {
    termos: ['transporte', 'logistica', 'logística', 'frota', 'aluguel carro'],
    cnaes: ['49', '77'],
  },
  {
    termos: ['industria', 'indústria', 'manufatura', 'fabrica', 'fábrica'],
    cnaes: [
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
      '33',
    ],
  },
];

export function resolverCnaesDoSegmento(segmento: string): string[] {
  const texto = segmento
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();

  if (!texto) return [];

  const encontrados = new Set<string>();
  for (const regra of REGRAS) {
    const bate = regra.termos.some((termo) => {
      const t = termo
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase();
      return texto.includes(t);
    });
    if (bate) {
      for (const cnae of regra.cnaes) encontrados.add(cnae);
    }
  }

  return [...encontrados];
}
