#!/usr/bin/env node
/**
 * Fixture local: data/empresas-br-sample/empresas-ativas.json
 * Nomes realistas; CNPJs sintéticos. Não é base Receita.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const comercialRoot = join(__dirname, '../../..');
const outDir = join(comercialRoot, 'data/empresas-br-sample');
const outFile = join(outDir, 'empresas-ativas.json');

const UFS = [
  { uf: 'SP', municipio: 'SAO PAULO' },
  { uf: 'SP', municipio: 'CAMPINAS' },
  { uf: 'SP', municipio: 'SANTOS' },
  { uf: 'RJ', municipio: 'RIO DE JANEIRO' },
  { uf: 'MG', municipio: 'BELO HORIZONTE' },
  { uf: 'PR', municipio: 'CURITIBA' },
  { uf: 'RS', municipio: 'PORTO ALEGRE' },
  { uf: 'SC', municipio: 'FLORIANOPOLIS' },
  { uf: 'BA', municipio: 'SALVADOR' },
  { uf: 'PE', municipio: 'RECIFE' },
  { uf: 'CE', municipio: 'FORTALEZA' },
  { uf: 'GO', municipio: 'GOIANIA' },
  { uf: 'DF', municipio: 'BRASILIA' },
];

const SOBRENOMES = [
  'Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Costa',
  'Ferreira', 'Rodrigues', 'Almeida', 'Nascimento', 'Araujo', 'Melo',
  'Barbosa', 'Ribeiro', 'Martins', 'Rocha', 'Carvalho', 'Gomes', 'Moreira',
];

const MARCAS = [
  'Apex', 'Norte', 'Sul', 'Planalto', 'Atlântico', 'Horizonte', 'Prime',
  'Vista', 'Capital', 'Metro', 'Pioneiro', 'Integral', 'Foco', 'Aurora',
  'Brisa', 'Cerrado', 'Iguaçu', 'Serra', 'Litoral', 'Central', 'Orion',
  'Vertex', 'Nexus', 'Trilha', 'Domínio', 'Essência', 'Alto', 'Pátio',
];

const POR_GRUPO = 25;

const GRUPOS = [
  {
    cnaes: ['6201501', '6202300', '6203100', '6204000'],
    montar: (i) => {
      const m = MARCAS[i % MARCAS.length];
      const t = ['Soluções', 'Sistemas', 'Tecnologia', 'Softwares'][i % 4];
      return { razao: `${m} ${t} Ltda`, fantasia: `${m} ${t}` };
    },
  },
  {
    cnaes: ['6421200', '6619302', '6499900'],
    montar: (i) => {
      const m = MARCAS[(i + 3) % MARCAS.length];
      return { razao: `${m} Pagamentos S.A.`, fantasia: `${m} Pay` };
    },
  },
  {
    cnaes: ['6110801', '6120501'],
    montar: (i) => {
      const m = MARCAS[(i + 5) % MARCAS.length];
      return { razao: `${m} Telecomunicações Ltda`, fantasia: `${m} Telecom` };
    },
  },
  {
    cnaes: ['4711301', '4711302', '4712100'],
    montar: (i) => {
      const m = MARCAS[(i + 7) % MARCAS.length];
      const t = ['Supermercado', 'Mercado', 'Minimercado', 'Hipermercado'][i % 4];
      return { razao: `${t} ${m} Ltda`, fantasia: `${t} ${m}` };
    },
  },
  {
    cnaes: ['4639701', '4641901', '4691500', '4693100'],
    montar: (i) => {
      const m = MARCAS[(i + 9) % MARCAS.length];
      const t = ['Atacado', 'Distribuidora', 'Atacadista'][i % 3];
      return { razao: `${t} ${m} Ltda`, fantasia: `${t} ${m}` };
    },
  },
  {
    cnaes: ['4781400', '4751201', '4744001'],
    montar: (i) => {
      const m = MARCAS[(i + 11) % MARCAS.length];
      return { razao: `Loja ${m} Ltda`, fantasia: `Loja ${m}` };
    },
  },
  {
    cnaes: ['4771701', '4771702'],
    montar: (i) => {
      const s = SOBRENOMES[i % SOBRENOMES.length];
      const t = ['Farmácia', 'Drogaria'][i % 2];
      return { razao: `${t} ${s} Ltda`, fantasia: `${t} ${s}` };
    },
  },
  {
    cnaes: ['7311400', '7319002'],
    montar: (i) => {
      const m = MARCAS[(i + 2) % MARCAS.length];
      return { razao: `${m} Comunicação Ltda`, fantasia: `${m} Marketing` };
    },
  },
  {
    cnaes: ['6920601', '6920602'],
    montar: (i) => {
      const a = SOBRENOMES[i % SOBRENOMES.length];
      const b = SOBRENOMES[(i + 5) % SOBRENOMES.length];
      const formas = [
        `Escritório Contábil ${a} & ${b}`,
        `${a} Contabilidade`,
        `Contadores ${a} Associados`,
        `Assessoria Contábil ${a}`,
      ];
      const forma = formas[i % formas.length];
      return { razao: `${forma} Ltda`, fantasia: forma };
    },
  },
  {
    cnaes: ['6911701'],
    montar: (i) => {
      const a = SOBRENOMES[i % SOBRENOMES.length];
      const b = SOBRENOMES[(i + 3) % SOBRENOMES.length];
      return { razao: `${a} & ${b} Advogados`, fantasia: `${a} Advocacia` };
    },
  },
  {
    cnaes: ['8630501', '8610101', '8630503'],
    montar: (i) => {
      const m = MARCAS[(i + 4) % MARCAS.length];
      const t = ['Clínica', 'Centro Médico', 'Odontologia'][i % 3];
      return { razao: `${t} ${m} Ltda`, fantasia: `${t} ${m}` };
    },
  },
  {
    cnaes: ['8513900', '8599604'],
    montar: (i) => {
      const m = MARCAS[(i + 6) % MARCAS.length];
      return { razao: `Centro Educacional ${m} Ltda`, fantasia: `Colégio ${m}` };
    },
  },
  {
    cnaes: ['5611201', '5611203'],
    montar: (i) => {
      const m = MARCAS[(i + 8) % MARCAS.length];
      return { razao: `Restaurante ${m} Ltda`, fantasia: `Restaurante ${m}` };
    },
  },
  {
    cnaes: ['4120400', '4213800'],
    montar: (i) => {
      const m = MARCAS[(i + 1) % MARCAS.length];
      return { razao: `Construtora ${m} Ltda`, fantasia: `Construtora ${m}` };
    },
  },
  {
    cnaes: ['6821801', '6810201'],
    montar: (i) => {
      const m = MARCAS[(i + 10) % MARCAS.length];
      return { razao: `Imobiliária ${m} Ltda`, fantasia: `Imobiliária ${m}` };
    },
  },
  {
    cnaes: ['4930202', '7711000'],
    montar: (i) => {
      const m = MARCAS[(i + 12) % MARCAS.length];
      return { razao: `${m} Transportes Ltda`, fantasia: `${m} Logística` };
    },
  },
  {
    cnaes: ['6311900', '6319400'],
    montar: (i) => {
      const m = MARCAS[(i + 14) % MARCAS.length];
      return { razao: `${m} Portais Digitais Ltda`, fantasia: `${m} Digital` };
    },
  },
  {
    cnaes: ['4731800'],
    montar: (i) => {
      const m = MARCAS[(i + 1) % MARCAS.length];
      return { razao: `Posto ${m} Ltda`, fantasia: `Posto ${m}` };
    },
  },
  {
    cnaes: ['4744001'],
    montar: (i) => {
      const m = MARCAS[(i + 2) % MARCAS.length];
      return { razao: `${m} Materiais de Construção Ltda`, fantasia: `${m} Construção` };
    },
  },
  {
    cnaes: ['4530701', '4520001'],
    montar: (i) => {
      const m = MARCAS[(i + 3) % MARCAS.length];
      const t = ['Auto Peças', 'Oficina'][i % 2];
      return { razao: `${t} ${m} Ltda`, fantasia: `${t} ${m}` };
    },
  },
  {
    cnaes: ['4781400', '4782201'],
    montar: (i) => {
      const m = MARCAS[(i + 4) % MARCAS.length];
      return { razao: `Moda ${m} Ltda`, fantasia: `Boutique ${m}` };
    },
  },
  {
    cnaes: ['4752100', '4751201'],
    montar: (i) => {
      const m = MARCAS[(i + 5) % MARCAS.length];
      return { razao: `${m} Eletro Ltda`, fantasia: `${m} Tech Store` };
    },
  },
  {
    cnaes: ['4754701'],
    montar: (i) => {
      const m = MARCAS[(i + 6) % MARCAS.length];
      return { razao: `Móveis ${m} Ltda`, fantasia: `Móveis ${m}` };
    },
  },
  {
    cnaes: ['4772500'],
    montar: (i) => {
      const m = MARCAS[(i + 7) % MARCAS.length];
      return { razao: `Perfumaria ${m} Ltda`, fantasia: `${m} Beauty` };
    },
  },
  {
    cnaes: ['4789004'],
    montar: (i) => {
      const m = MARCAS[(i + 8) % MARCAS.length];
      return { razao: `Pet Shop ${m} Ltda`, fantasia: `Pet ${m}` };
    },
  },
  {
    cnaes: ['4721102', '1091101'],
    montar: (i) => {
      const m = MARCAS[(i + 9) % MARCAS.length];
      return { razao: `Padaria ${m} Ltda`, fantasia: `Padaria ${m}` };
    },
  },
  {
    cnaes: ['4722901', '4723700'],
    montar: (i) => {
      const m = MARCAS[(i + 10) % MARCAS.length];
      const t = ['Açougue', 'Peixaria'][i % 2];
      return { razao: `${t} ${m} Ltda`, fantasia: `${t} ${m}` };
    },
  },
  {
    cnaes: ['5510801', '5590601'],
    montar: (i) => {
      const m = MARCAS[(i + 11) % MARCAS.length];
      const t = ['Hotel', 'Pousada'][i % 2];
      return { razao: `${t} ${m} Ltda`, fantasia: `${t} ${m}` };
    },
  },
  {
    cnaes: ['8640202'],
    montar: (i) => {
      const m = MARCAS[(i + 12) % MARCAS.length];
      return { razao: `Laboratório ${m} Ltda`, fantasia: `Lab ${m}` };
    },
  },
  {
    cnaes: ['7500100'],
    montar: (i) => {
      const m = MARCAS[(i + 13) % MARCAS.length];
      return { razao: `Clínica Veterinária ${m} Ltda`, fantasia: `Vet ${m}` };
    },
  },
  {
    cnaes: ['9313100'],
    montar: (i) => {
      const m = MARCAS[(i + 15) % MARCAS.length];
      return { razao: `Academia ${m} Ltda`, fantasia: `Academia ${m}` };
    },
  },
  {
    cnaes: ['9602501'],
    montar: (i) => {
      const m = MARCAS[(i + 16) % MARCAS.length];
      return { razao: `Salão ${m} Ltda`, fantasia: `Salão ${m}` };
    },
  },
  {
    cnaes: ['7020400'],
    montar: (i) => {
      const m = MARCAS[(i + 17) % MARCAS.length];
      return { razao: `${m} Consultoria Ltda`, fantasia: `${m} Consulting` };
    },
  },
  {
    cnaes: ['7810800', '7820500'],
    montar: (i) => {
      const m = MARCAS[(i + 18) % MARCAS.length];
      return { razao: `${m} RH Ltda`, fantasia: `${m} Talentos` };
    },
  },
  {
    cnaes: ['7112000'],
    montar: (i) => {
      const m = MARCAS[(i + 19) % MARCAS.length];
      return { razao: `${m} Engenharia Ltda`, fantasia: `${m} Engenharia` };
    },
  },
  {
    cnaes: ['8230001'],
    montar: (i) => {
      const m = MARCAS[(i + 20) % MARCAS.length];
      return { razao: `${m} Eventos Ltda`, fantasia: `${m} Eventos` };
    },
  },
  {
    cnaes: ['8121400'],
    montar: (i) => {
      const m = MARCAS[(i + 21) % MARCAS.length];
      return { razao: `${m} Limpeza Ltda`, fantasia: `${m} Facilities` };
    },
  },
  {
    cnaes: ['8011101'],
    montar: (i) => {
      const m = MARCAS[(i + 22) % MARCAS.length];
      return { razao: `${m} Segurança Ltda`, fantasia: `${m} Security` };
    },
  },
  {
    cnaes: ['6511101', '6622300'],
    montar: (i) => {
      const m = MARCAS[(i + 23) % MARCAS.length];
      return { razao: `${m} Seguros Ltda`, fantasia: `${m} Seguros` };
    },
  },
  {
    cnaes: ['5320201'],
    montar: (i) => {
      const m = MARCAS[(i + 24) % MARCAS.length];
      return { razao: `${m} Courier Ltda`, fantasia: `${m} Entregas` };
    },
  },
  {
    cnaes: ['0111301', '0151201'],
    montar: (i) => {
      const m = MARCAS[(i + 25) % MARCAS.length];
      return { razao: `Agro ${m} Ltda`, fantasia: `Fazenda ${m}` };
    },
  },
  {
    cnaes: ['3511501'],
    montar: (i) => {
      const m = MARCAS[(i + 26) % MARCAS.length];
      return { razao: `${m} Energia Ltda`, fantasia: `${m} Energy` };
    },
  },
  {
    cnaes: ['1811301'],
    montar: (i) => {
      const m = MARCAS[(i + 27) % MARCAS.length];
      return { razao: `Gráfica ${m} Ltda`, fantasia: `Gráfica ${m}` };
    },
  },
];

function cnpjSintetico(seq) {
  return String(30000000000000 + seq).padStart(14, '0').slice(0, 14);
}

function gerar() {
  const empresas = [];
  let seq = 1;
  const vistos = new Set();

  for (const grupo of GRUPOS) {
    for (let i = 0; i < POR_GRUPO; i++) {
      const { razao, fantasia } = grupo.montar(i);
      const chave = razao.toLowerCase();
      if (vistos.has(chave)) continue;
      vistos.add(chave);

      const loc = UFS[seq % UFS.length];
      const cnae = grupo.cnaes[i % grupo.cnaes.length];
      empresas.push({
        cnpj: cnpjSintetico(seq),
        razao_social: razao.toUpperCase(),
        nome_fantasia: fantasia,
        situacao_cadastral: '02',
        cnae_principal: cnae,
        uf: loc.uf,
        municipio: loc.municipio,
        email: `contato@emp${seq}.local`,
        telefone_1: `11${String(50000000 + seq).slice(0, 8)}`,
        porte: i % 5 === 0 ? '05' : i % 3 === 0 ? '03' : '01',
        logradouro: 'RUA DAS EMPRESAS',
        numero: String(100 + (seq % 800)),
        bairro: 'CENTRO',
        cep: '01001000',
        ano_mes: '2026-07',
      });
      seq++;
    }
  }
  return empresas;
}

const empresas = gerar();
mkdirSync(outDir, { recursive: true });
writeFileSync(
  outFile,
  JSON.stringify(
    {
      gerado_em: new Date().toISOString(),
      situacao_filtro: '02',
      fonte: 'sample-local-ramos',
      aviso: 'Sample local de desenvolvimento — não é Receita Federal.',
      total: empresas.length,
      empresas,
    },
    null,
    2,
  ),
);

const mercado = empresas.filter((e) => e.cnae_principal.startsWith('471')).length;
const atacado = empresas.filter((e) => e.cnae_principal.startsWith('46')).length;
console.log(`Fixture: ${outFile} (${empresas.length} empresas)`);
console.log(`Mercados(471*): ${mercado} | Atacado(46*): ${atacado}`);
console.log('Ex.:', empresas.find((e) => e.cnae_principal.startsWith('471'))?.nome_fantasia);
