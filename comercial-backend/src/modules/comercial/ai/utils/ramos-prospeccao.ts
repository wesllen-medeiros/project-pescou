/**
 * Ramos curados para prospecção — cenários comerciais comuns no BR.
 * Cada item aponta para prefixos de CNAE da Receita.
 */
export interface RamoProspeccao {
  id: string;
  nome: string;
  descricao: string;
  /** Agrupa chips na UI (Comércio, Serviços, Tech…). */
  grupo: string;
  cnaes: string[];
}

export const RAMOS_PROSPECCAO: RamoProspeccao[] = [
  // —— Comércio ——
  {
    id: 'mercados',
    nome: 'Mercados e supermercados',
    descricao: 'Hipermercados, supermercados e minimercados',
    grupo: 'Comércio',
    cnaes: ['4711', '4712'],
  },
  {
    id: 'atacado',
    nome: 'Atacadistas',
    descricao: 'Comércio atacadista de mercadorias',
    grupo: 'Comércio',
    cnaes: ['46'],
  },
  {
    id: 'farmacias',
    nome: 'Farmácias e drogarias',
    descricao: 'Produtos farmacêuticos',
    grupo: 'Comércio',
    cnaes: ['4771'],
  },
  {
    id: 'postos',
    nome: 'Postos de combustível',
    descricao: 'Revenda de combustíveis',
    grupo: 'Comércio',
    cnaes: ['4731'],
  },
  {
    id: 'material_construcao',
    nome: 'Material de construção',
    descricao: 'Lojas de material de construção',
    grupo: 'Comércio',
    cnaes: ['4744'],
  },
  {
    id: 'autopecas',
    nome: 'Autopeças e oficinas',
    descricao: 'Comércio e manutenção de veículos',
    grupo: 'Comércio',
    cnaes: ['45'],
  },
  {
    id: 'moda',
    nome: 'Moda e vestuário',
    descricao: 'Roupas, calçados e acessórios',
    grupo: 'Comércio',
    cnaes: ['4781', '4782'],
  },
  {
    id: 'eletronicos',
    nome: 'Eletro e eletrônicos',
    descricao: 'Informática, celulares e eletrodomésticos',
    grupo: 'Comércio',
    cnaes: ['4752', '4751'],
  },
  {
    id: 'moveis',
    nome: 'Móveis e decoração',
    descricao: 'Lojas de móveis e artigos de decoração',
    grupo: 'Comércio',
    cnaes: ['4754', '4759'],
  },
  {
    id: 'cosmeticos',
    nome: 'Cosméticos e perfumaria',
    descricao: 'Perfumes, cosméticos e higiene pessoal',
    grupo: 'Comércio',
    cnaes: ['4772'],
  },
  {
    id: 'pet',
    nome: 'Pet shops',
    descricao: 'Comércio de animais e pet shops',
    grupo: 'Comércio',
    cnaes: ['4789'],
  },
  {
    id: 'padarias',
    nome: 'Padarias e confeitarias',
    descricao: 'Padarias, confeitarias e comércio de panificados',
    grupo: 'Comércio',
    cnaes: ['4721', '1091'],
  },
  {
    id: 'acougues',
    nome: 'Açougues e peixarias',
    descricao: 'Carnes, aves e pescados',
    grupo: 'Comércio',
    cnaes: ['4722', '4723'],
  },
  {
    id: 'varejo',
    nome: 'Varejo em geral',
    descricao: 'Comércio varejista amplo',
    grupo: 'Comércio',
    cnaes: ['47'],
  },

  // —— Alimentação e hospedagem ——
  {
    id: 'alimentacao',
    nome: 'Restaurantes e bars',
    descricao: 'Alimentação fora do lar',
    grupo: 'Alimentação',
    cnaes: ['56'],
  },
  {
    id: 'delivery_food',
    nome: 'Delivery e dark kitchen',
    descricao: 'Serviços de alimentação para entrega',
    grupo: 'Alimentação',
    cnaes: ['5620', '5611'],
  },
  {
    id: 'hoteis',
    nome: 'Hotéis e pousadas',
    descricao: 'Hospedagem e meios de acolhimento',
    grupo: 'Alimentação',
    cnaes: ['55'],
  },

  // —— Saúde e bem-estar ——
  {
    id: 'saude',
    nome: 'Clínicas e hospitais',
    descricao: 'Serviços de saúde humana',
    grupo: 'Saúde',
    cnaes: ['86'],
  },
  {
    id: 'odontologia',
    nome: 'Odontologia',
    descricao: 'Clínicas odontológicas',
    grupo: 'Saúde',
    cnaes: ['8630'],
  },
  {
    id: 'laboratorios',
    nome: 'Laboratórios',
    descricao: 'Análises clínicas e diagnósticos',
    grupo: 'Saúde',
    cnaes: ['8640'],
  },
  {
    id: 'veterinaria',
    nome: 'Veterinárias',
    descricao: 'Atividades veterinárias',
    grupo: 'Saúde',
    cnaes: ['75'],
  },
  {
    id: 'academias',
    nome: 'Academias e esportes',
    descricao: 'Atividades de condicionamento físico',
    grupo: 'Saúde',
    cnaes: ['9313', '93'],
  },
  {
    id: 'beleza',
    nome: 'Salões e estética',
    descricao: 'Cabeleireiros, estética e bem-estar',
    grupo: 'Saúde',
    cnaes: ['9602'],
  },

  // —— Serviços profissionais ——
  {
    id: 'contabilidade',
    nome: 'Contabilidade',
    descricao: 'Escritórios contábeis e auditoria',
    grupo: 'Serviços',
    cnaes: ['6920'],
  },
  {
    id: 'advocacia',
    nome: 'Advocacia',
    descricao: 'Atividades jurídicas',
    grupo: 'Serviços',
    cnaes: ['6910'],
  },
  {
    id: 'consultoria',
    nome: 'Consultoria empresarial',
    descricao: 'Consultoria em gestão empresarial',
    grupo: 'Serviços',
    cnaes: ['7020'],
  },
  {
    id: 'rh',
    nome: 'RH e recrutamento',
    descricao: 'Seleção e agenciamento de mão de obra',
    grupo: 'Serviços',
    cnaes: ['78'],
  },
  {
    id: 'arquitetura',
    nome: 'Arquitetura e engenharia',
    descricao: 'Serviços de arquitetura e engenharia',
    grupo: 'Serviços',
    cnaes: ['71'],
  },
  {
    id: 'marketing',
    nome: 'Marketing e publicidade',
    descricao: 'Agências, propaganda e pesquisa',
    grupo: 'Serviços',
    cnaes: ['73'],
  },
  {
    id: 'eventos',
    nome: 'Eventos e feiras',
    descricao: 'Organização de eventos comerciais',
    grupo: 'Serviços',
    cnaes: ['8230'],
  },
  {
    id: 'limpeza',
    nome: 'Limpeza e facilities',
    descricao: 'Limpeza predial e conservação',
    grupo: 'Serviços',
    cnaes: ['8121', '81'],
  },
  {
    id: 'seguranca',
    nome: 'Segurança privada',
    descricao: 'Vigilância e segurança',
    grupo: 'Serviços',
    cnaes: ['80'],
  },
  {
    id: 'educacao',
    nome: 'Educação e cursos',
    descricao: 'Escolas, cursos e ensino',
    grupo: 'Serviços',
    cnaes: ['85'],
  },

  // —— Tech e telecom ——
  {
    id: 'software',
    nome: 'Software e TI',
    descricao: 'Sistemas, SaaS e consultoria em TI',
    grupo: 'Tecnologia',
    cnaes: ['62'],
  },
  {
    id: 'internet',
    nome: 'Internet e portais',
    descricao: 'Portais, hosting e informação',
    grupo: 'Tecnologia',
    cnaes: ['63'],
  },
  {
    id: 'telecom',
    nome: 'Telecomunicações',
    descricao: 'Operadoras e serviços de telecom',
    grupo: 'Tecnologia',
    cnaes: ['61'],
  },

  // —— Financeiro ——
  {
    id: 'financeiro',
    nome: 'Bancos e fintech',
    descricao: 'Bancos, pagamentos e aux. financeiras',
    grupo: 'Financeiro',
    cnaes: ['64', '66'],
  },
  {
    id: 'seguros',
    nome: 'Seguros e corretoras',
    descricao: 'Seguros e corretores',
    grupo: 'Financeiro',
    cnaes: ['65'],
  },

  // —— Imóveis, obras e logistica ——
  {
    id: 'construcao',
    nome: 'Construção e obras',
    descricao: 'Construção civil e obras de infraestrutura',
    grupo: 'Imóveis e obras',
    cnaes: ['41', '42', '43'],
  },
  {
    id: 'imobiliario',
    nome: 'Imobiliárias',
    descricao: 'Compra, venda e administração de imóveis',
    grupo: 'Imóveis e obras',
    cnaes: ['68'],
  },
  {
    id: 'logistica',
    nome: 'Logística e frete',
    descricao: 'Transporte de cargas e frota',
    grupo: 'Imóveis e obras',
    cnaes: ['49'],
  },
  {
    id: 'aluguel_veiculos',
    nome: 'Aluguel de veículos',
    descricao: 'Locação de automóveis e frotas',
    grupo: 'Imóveis e obras',
    cnaes: ['7711', '77'],
  },
  {
    id: 'courier',
    nome: 'Courier e encomendas',
    descricao: 'Atividades de correio e malote',
    grupo: 'Imóveis e obras',
    cnaes: ['53'],
  },

  // —— Indústria e agro ——
  {
    id: 'industria',
    nome: 'Indústria / manufatura',
    descricao: 'Fábricas e transformação',
    grupo: 'Indústria',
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
  {
    id: 'agronegocio',
    nome: 'Agronegócio',
    descricao: 'Agricultura, pecuária e serviços agro',
    grupo: 'Indústria',
    cnaes: ['01', '02', '03'],
  },
  {
    id: 'energia',
    nome: 'Energia e utilities',
    descricao: 'Eletricidade, gás e utilidades',
    grupo: 'Indústria',
    cnaes: ['35'],
  },
  {
    id: 'grafica',
    nome: 'Gráficas',
    descricao: 'Impressão e atividades gráficas',
    grupo: 'Indústria',
    cnaes: ['18'],
  },
];

export function buscarRamosPorIds(ids: string[]): RamoProspeccao[] {
  const set = new Set(ids.map((id) => id.trim().toLowerCase()));
  return RAMOS_PROSPECCAO.filter((r) => set.has(r.id));
}

export function resolverCnaesDosRamos(ids: string[]): string[] {
  const cnaes = new Set<string>();
  for (const ramo of buscarRamosPorIds(ids)) {
    for (const cnae of ramo.cnaes) cnaes.add(cnae);
  }
  return [...cnaes];
}

export function rotuloDosRamos(ids: string[]): string {
  const nomes = buscarRamosPorIds(ids).map((r) => r.nome);
  return nomes.length ? nomes.join(' + ') : 'Sem ramo';
}
