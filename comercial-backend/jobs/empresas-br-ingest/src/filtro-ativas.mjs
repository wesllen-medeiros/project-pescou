import { SITUACAO_ATIVA, SITUACOES_DESCARTADAS } from './constantes.mjs';

/**
 * Mantém apenas estabelecimentos com situação cadastral ATIVA (02).
 * @param {string} situacao
 * @returns {boolean}
 */
export function ehSituacaoAtiva(situacao) {
  const codigo = String(situacao ?? '').trim().padStart(2, '0');
  if (codigo === SITUACAO_ATIVA) return true;
  if (SITUACOES_DESCARTADAS.has(codigo)) return false;
  return false;
}

/**
 * Monta CNPJ 14 dígitos a partir das partes do arquivo Estabelecimentos.
 */
export function montarCnpj(basico, ordem, dv) {
  const b = String(basico ?? '').replace(/\D/g, '').padStart(8, '0');
  const o = String(ordem ?? '').replace(/\D/g, '').padStart(4, '0');
  const d = String(dv ?? '').replace(/\D/g, '').padStart(2, '0');
  return `${b}${o}${d}`;
}

/**
 * Parse simples de linha CSV com separador `;` e aspas opcionais.
 * @param {string} linha
 * @returns {string[]}
 */
export function parsearLinhaCsv(linha) {
  const campos = [];
  let atual = '';
  let emAspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (c === '"') {
      emAspas = !emAspas;
      continue;
    }
    if (c === ';' && !emAspas) {
      campos.push(atual);
      atual = '';
      continue;
    }
    atual += c;
  }
  campos.push(atual);
  return campos;
}

/**
 * Normaliza registro curated a partir de partes Estabelecimento + Empresa.
 */
export function montarRegistroCurated({ estabelecimento, empresa, anoMes }) {
  const situacao = String(estabelecimento.situacaoCadastral ?? '').padStart(2, '0');
  if (!ehSituacaoAtiva(situacao)) return null;

  const cnpj = montarCnpj(
    estabelecimento.cnpjBasico,
    estabelecimento.cnpjOrdem,
    estabelecimento.cnpjDv,
  );

  const telefone1 =
    estabelecimento.ddd1 && estabelecimento.telefone1
      ? `${estabelecimento.ddd1}${estabelecimento.telefone1}`
      : estabelecimento.telefone1 || null;

  return {
    cnpj,
    cnpj_basico: String(estabelecimento.cnpjBasico ?? '').padStart(8, '0'),
    cnpj_ordem: String(estabelecimento.cnpjOrdem ?? '').padStart(4, '0'),
    cnpj_dv: String(estabelecimento.cnpjDv ?? '').padStart(2, '0'),
    razao_social: empresa?.razaoSocial ?? null,
    nome_fantasia: estabelecimento.nomeFantasia || null,
    situacao_cadastral: situacao,
    data_situacao_cadastral: estabelecimento.dataSituacaoCadastral || null,
    cnae_principal: estabelecimento.cnaePrincipal || null,
    cnae_secundarios: estabelecimento.cnaeSecundarios || null,
    tipo_logradouro: estabelecimento.tipoLogradouro || null,
    logradouro: estabelecimento.logradouro || null,
    numero: estabelecimento.numero || null,
    complemento: estabelecimento.complemento || null,
    bairro: estabelecimento.bairro || null,
    cep: estabelecimento.cep || null,
    uf: (estabelecimento.uf || '').toUpperCase() || null,
    municipio: estabelecimento.municipio || null,
    ddd_1: estabelecimento.ddd1 || null,
    telefone_1: telefone1,
    ddd_2: estabelecimento.ddd2 || null,
    telefone_2: estabelecimento.telefone2 || null,
    email: estabelecimento.email || null,
    porte: empresa?.porte ?? null,
    capital_social: empresa?.capitalSocial ?? null,
    ano_mes: anoMes,
  };
}
