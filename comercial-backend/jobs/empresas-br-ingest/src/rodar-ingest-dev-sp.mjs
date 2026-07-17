#!/usr/bin/env node
/**
 * Preset GCP dev: Receita (UF=SP) → curated → GCS → BigQuery.
 * Funciona no Windows/macOS/Linux sem export manual de variáveis.
 *
 * Pré-requisitos:
 *   - gcloud + bq autenticados
 *   - CSVs da Receita em data/empresas-br-sample/testdata/
 *     (ou RECEITA_ESTABELECIMENTOS_PATH / RECEITA_EMPRESAS_PATH)
 *
 * Uso (na raiz do comercial-backend):
 *   npm run ingest:empresas-br:receita-sp-dev
 *
 * Override pontual ainda funciona:
 *   set FILTRO_UF=RJ  (PowerShell: $env:FILTRO_UF="RJ")
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const env = {
  ...process.env,
  FONTE: process.env.FONTE ?? 'receita',
  FILTRO_UF: process.env.FILTRO_UF ?? 'SP',
  UPLOAD_GCS: process.env.UPLOAD_GCS ?? 'true',
  LOAD_BQ: process.env.LOAD_BQ ?? 'true',
  GCS_BUCKET: process.env.GCS_BUCKET ?? 'pescou-empresas-br-dev',
  BQ_DATASET: process.env.BQ_DATASET ?? 'empresas_br_dev',
  BQ_TABLE: process.env.BQ_TABLE ?? 'estabelecimentos_ativos',
};

console.log(
  `[preset] FONTE=${env.FONTE} UF=${env.FILTRO_UF} bucket=${env.GCS_BUCKET} dataset=${env.BQ_DATASET}`,
);

const resultado = spawnSync(process.execPath, [join(__dirname, 'ingest.mjs')], {
  env,
  stdio: 'inherit',
});

process.exit(resultado.status ?? 1);
