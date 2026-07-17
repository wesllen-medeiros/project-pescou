/** Código Receita Federal: estabelecimento ATIVO */
export const SITUACAO_ATIVA = '02';

/** Situações descartadas na ingestão curated */
export const SITUACOES_DESCARTADAS = new Set([
  '01', // nula
  '03', // suspensa
  '04', // inapta
  '08', // baixada
]);

/**
 * Layout Estabelecimentos (CSV sem header, ; como separador).
 * Ref: dados abertos CNPJ / Receita Federal.
 */
export const INDICES_ESTABELECIMENTO = {
  cnpjBasico: 0,
  cnpjOrdem: 1,
  cnpjDv: 2,
  identificadorMatrizFilial: 3,
  nomeFantasia: 4,
  situacaoCadastral: 5,
  dataSituacaoCadastral: 6,
  cnaePrincipal: 11,
  cnaeSecundarios: 12,
  tipoLogradouro: 13,
  logradouro: 14,
  numero: 15,
  complemento: 16,
  bairro: 17,
  cep: 18,
  uf: 19,
  municipio: 20,
  ddd1: 21,
  telefone1: 22,
  ddd2: 23,
  telefone2: 24,
  email: 27,
};

export const INDICES_EMPRESA = {
  cnpjBasico: 0,
  razaoSocial: 1,
  naturezaJuridica: 2,
  qualificacaoResponsavel: 3,
  capitalSocial: 4,
  porte: 5,
};
