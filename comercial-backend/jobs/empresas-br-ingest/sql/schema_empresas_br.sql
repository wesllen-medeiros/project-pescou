-- BigQuery: estabelecimentos ativos (só situacao_cadastral = '02')
-- Substitua `projeto.empresas_br` pelo projeto/dataset desejado.
-- UF é string: use CLUSTER (não PARTITION) para controle de custo.

CREATE TABLE IF NOT EXISTS `projeto.empresas_br.estabelecimentos_ativos` (
  cnpj STRING NOT NULL,
  cnpj_basico STRING,
  cnpj_ordem STRING,
  cnpj_dv STRING,
  razao_social STRING,
  nome_fantasia STRING,
  situacao_cadastral STRING NOT NULL,
  data_situacao_cadastral STRING,
  cnae_principal STRING,
  cnae_secundarios STRING,
  tipo_logradouro STRING,
  logradouro STRING,
  numero STRING,
  complemento STRING,
  bairro STRING,
  cep STRING,
  uf STRING,
  municipio STRING,
  ddd_1 STRING,
  telefone_1 STRING,
  ddd_2 STRING,
  telefone_2 STRING,
  email STRING,
  porte STRING,
  capital_social STRING,
  ano_mes STRING
)
CLUSTER BY uf, cnae_principal
OPTIONS (
  description = 'Estabelecimentos CNPJ com situacao_cadastral = 02 (ATIVA) apenas'
);

CREATE OR REPLACE VIEW `projeto.empresas_br.v_empresas_ativas` AS
SELECT *
FROM `projeto.empresas_br.estabelecimentos_ativos`
WHERE situacao_cadastral = '02';
