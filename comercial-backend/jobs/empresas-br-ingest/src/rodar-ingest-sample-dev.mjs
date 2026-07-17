#!/usr/bin/env node
/**
 * Preset GCP dev com sample local (sem CSV Receita) → GCS → BigQuery.
 * Útil para validar upload/load antes de ter o dump da Receita.
 *
 * Uso: npm run ingest:empresas-br:sample-dev
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const env = {
  ...process.env,
  FONTE: process.env.FONTE ?? 'sample',
  FILTRO_UF: process.env.FILTRO_UF ?? '',
  UPLOAD_GCS: process.env.UPLOAD_GCS ?? 'true',
  LOAD_BQ: process.env.LOAD_BQ ?? 'true',
  GCS_BUCKET: process.env.GCS_BUCKET ?? 'pescou-empresas-br-dev',
  BQ_DATASET: process.env.BQ_DATASET ?? 'empresas_br_dev',
  BQ_TABLE: process.env.BQ_TABLE ?? 'estabelecimentos_ativos',
};

console.log(
  `[preset] FONTE=${env.FONTE} bucket=${env.GCS_BUCKET} dataset=${env.BQ_DATASET}`,
);

const resultado = spawnSync(process.execPath, [join(__dirname, 'ingest.mjs')], {
  env,
  stdio: 'inherit',
});

process.exit(resultado.status ?? 1);
