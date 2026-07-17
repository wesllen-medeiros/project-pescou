#!/usr/bin/env node
/**
 * Ingestão CNPJ → curated (somente ativas) → JSON/NDJSON → opcional GCS/BQ.
 *
 * Env:
 *   FONTE=sample|receita (default sample)
 *   FILTRO_UF=SP (opcional; receita)
 *   ANO_MES=2026-07
 *   OUT_DIR=../data/empresas-br-sample  (relativo ao job; default = comercial-backend/data/…)
 *   UPLOAD_GCS=true
 *   LOAD_BQ=true
 *   GCS_BUCKET=pescou-empresas-br-dev
 *   BQ_DATASET=empresas_br_dev
 *   BQ_TABLE=estabelecimentos_ativos
 *   BQ_PROJECT= (opcional)
 *   RECEITA_ESTABELECIMENTOS_URL= (CSV/ZIP remoto — opcional)
 *   RECEITA_EMPRESAS_URL=
 */
import { spawnSync } from 'node:child_process';
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { createInterface } from 'node:readline';
import { dirname, join, resolve } from 'node:path';
import { createGunzip } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { INDICES_EMPRESA, INDICES_ESTABELECIMENTO } from './constantes.mjs';
import {
  montarRegistroCurated,
  parsearLinhaCsv,
} from './filtro-ativas.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const jobRoot = join(__dirname, '..');
/** jobs/empresas-br-ingest → ../.. = comercial-backend */
const comercialRoot = join(jobRoot, '../..');

const FONTE = (process.env.FONTE ?? 'sample').toLowerCase();
const FILTRO_UF = (process.env.FILTRO_UF ?? '').toUpperCase() || null;
const ANO_MES =
  process.env.ANO_MES ??
  `${new Date().getUTCFullYear()}-${String(new Date().getUTCMonth() + 1).padStart(2, '0')}`;
const OUT_DIR = resolve(
  process.env.OUT_DIR ?? join(comercialRoot, 'data/empresas-br-sample'),
);
const UPLOAD_GCS = process.env.UPLOAD_GCS === 'true';
const LOAD_BQ = process.env.LOAD_BQ === 'true';
const GCS_BUCKET = process.env.GCS_BUCKET ?? 'pescou-empresas-br-dev';
const BQ_DATASET = process.env.BQ_DATASET ?? 'empresas_br_dev';
const BQ_TABLE = process.env.BQ_TABLE ?? 'estabelecimentos_ativos';
const BQ_PROJECT = process.env.BQ_PROJECT ?? null;

mkdirSync(OUT_DIR, { recursive: true });

async function carregarSample() {
  const samplePath = join(OUT_DIR, 'empresas-ativas.json');
  if (!existsSync(samplePath)) {
    spawnSync(process.execPath, [join(__dirname, 'gerar-sample.mjs')], {
      stdio: 'inherit',
    });
  }
  const payload = JSON.parse(readFileSync(samplePath, 'utf8'));
  let empresas = payload.empresas ?? [];
  if (FILTRO_UF) {
    empresas = empresas.filter((e) => e.uf === FILTRO_UF);
  }
  return empresas.map((e) => ({
    ...e,
    situacao_cadastral: '02',
    ano_mes: e.ano_mes ?? ANO_MES,
  }));
}

async function lerCsvLinhas(caminho) {
  const stream = caminho.endsWith('.gz')
    ? createReadStream(caminho).pipe(createGunzip())
    : createReadStream(caminho);
  const rl = createInterface({ input: stream, crlfDelay: Infinity });
  const linhas = [];
  for await (const linha of rl) {
    if (linha.trim()) linhas.push(linha);
  }
  return linhas;
}

function mapearEstabelecimento(campos) {
  const i = INDICES_ESTABELECIMENTO;
  return {
    cnpjBasico: campos[i.cnpjBasico],
    cnpjOrdem: campos[i.cnpjOrdem],
    cnpjDv: campos[i.cnpjDv],
    nomeFantasia: campos[i.nomeFantasia],
    situacaoCadastral: campos[i.situacaoCadastral],
    dataSituacaoCadastral: campos[i.dataSituacaoCadastral],
    cnaePrincipal: campos[i.cnaePrincipal],
    cnaeSecundarios: campos[i.cnaeSecundarios],
    tipoLogradouro: campos[i.tipoLogradouro],
    logradouro: campos[i.logradouro],
    numero: campos[i.numero],
    complemento: campos[i.complemento],
    bairro: campos[i.bairro],
    cep: campos[i.cep],
    uf: campos[i.uf],
    municipio: campos[i.municipio],
    ddd1: campos[i.ddd1],
    telefone1: campos[i.telefone1],
    ddd2: campos[i.ddd2],
    telefone2: campos[i.telefone2],
    email: campos[i.email],
  };
}

function mapearEmpresa(campos) {
  const i = INDICES_EMPRESA;
  return {
    cnpjBasico: campos[i.cnpjBasico],
    razaoSocial: campos[i.razaoSocial],
    capitalSocial: campos[i.capitalSocial],
    porte: campos[i.porte],
  };
}

async function carregarReceitaLocal() {
  const estPath =
    process.env.RECEITA_ESTABELECIMENTOS_PATH ??
    join(OUT_DIR, 'testdata', 'Estabelecimentos.csv');
  const empPath =
    process.env.RECEITA_EMPRESAS_PATH ??
    join(OUT_DIR, 'testdata', 'Empresas.csv');

  if (!existsSync(estPath)) {
    throw new Error(
      `Arquivo de estabelecimentos não encontrado: ${estPath}. ` +
        'Use FONTE=sample ou defina RECEITA_ESTABELECIMENTOS_PATH.',
    );
  }

  const empresasPorBasico = new Map();
  if (existsSync(empPath)) {
    for (const linha of await lerCsvLinhas(empPath)) {
      const campos = parsearLinhaCsv(linha);
      const emp = mapearEmpresa(campos);
      empresasPorBasico.set(String(emp.cnpjBasico).padStart(8, '0'), emp);
    }
  }

  const curated = [];
  let lidos = 0;
  let descartados = 0;
  for (const linha of await lerCsvLinhas(estPath)) {
    lidos++;
    const campos = parsearLinhaCsv(linha);
    const est = mapearEstabelecimento(campos);
    if (FILTRO_UF && String(est.uf).toUpperCase() !== FILTRO_UF) {
      continue;
    }
    const basico = String(est.cnpjBasico).padStart(8, '0');
    const reg = montarRegistroCurated({
      estabelecimento: est,
      empresa: empresasPorBasico.get(basico) ?? null,
      anoMes: ANO_MES,
    });
    if (!reg) {
      descartados++;
      continue;
    }
    curated.push(reg);
  }

  console.log(
    `Receita local: lidos=${lidos}, ativas=${curated.length}, descartadas=${descartados}`,
  );
  return curated;
}

function escreverSaidas(empresas) {
  const jsonPath = join(OUT_DIR, 'empresas-ativas.json');
  const ndjsonPath = join(OUT_DIR, 'empresas-ativas.ndjson');

  writeFileSync(
    jsonPath,
    JSON.stringify(
      {
        gerado_em: new Date().toISOString(),
        situacao_filtro: '02',
        fonte: FONTE,
        filtro_uf: FILTRO_UF,
        ano_mes: ANO_MES,
        total: empresas.length,
        empresas,
      },
      null,
      2,
    ),
  );

  writeFileSync(
    ndjsonPath,
    empresas.map((e) => JSON.stringify(e)).join('\n') + (empresas.length ? '\n' : ''),
  );

  console.log(`Curated JSON: ${jsonPath}`);
  console.log(`Curated NDJSON: ${ndjsonPath} (${empresas.length} linhas)`);
  return { jsonPath, ndjsonPath };
}

function rodar(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) {
    throw new Error(`Falha: ${cmd} ${args.join(' ')}`);
  }
}

function uploadGcs(ndjsonPath) {
  const dest = `gs://${GCS_BUCKET}/curated/${ANO_MES}/empresas-ativas.ndjson`;
  console.log(`Upload GCS → ${dest}`);
  rodar('gcloud', ['storage', 'cp', ndjsonPath, dest]);
  return dest;
}

function loadBigQuery(gcsUri) {
  const table = BQ_PROJECT
    ? `${BQ_PROJECT}:${BQ_DATASET}.${BQ_TABLE}`
    : `${BQ_DATASET}.${BQ_TABLE}`;
  console.log(`Load BigQuery → ${table}`);
  rodar('bq', [
    'load',
    '--source_format=NEWLINE_DELIMITED_JSON',
    '--replace',
    '--autodetect',
    table,
    gcsUri,
  ]);
}

async function main() {
  console.log(`Ingestão FONTE=${FONTE} UF=${FILTRO_UF ?? '*'} ANO_MES=${ANO_MES}`);

  let empresas;
  if (FONTE === 'sample') {
    empresas = await carregarSample();
  } else if (FONTE === 'receita') {
    empresas = await carregarReceitaLocal();
  } else {
    throw new Error(`FONTE inválida: ${FONTE}`);
  }

  const soAtivas = empresas.filter((e) => String(e.situacao_cadastral) === '02');
  if (soAtivas.length !== empresas.length) {
    console.warn(
      `Removidas ${empresas.length - soAtivas.length} linhas não ativas antes do curated.`,
    );
  }

  const { ndjsonPath } = escreverSaidas(soAtivas);

  let gcsUri = null;
  if (UPLOAD_GCS) {
    gcsUri = uploadGcs(ndjsonPath);
  }
  if (LOAD_BQ) {
    if (!gcsUri) {
      gcsUri = uploadGcs(ndjsonPath);
    }
    loadBigQuery(gcsUri);
  }

  console.log('Ingestão concluída.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
