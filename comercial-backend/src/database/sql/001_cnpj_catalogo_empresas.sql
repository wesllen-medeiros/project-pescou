-- Schema SQL: coluna CNPJ + enums catálogo em empresas_prospectadas / leads
-- Executar no Postgres (schema comercial) quando DB_SYNCHRONIZE=false.

ALTER TABLE comercial.empresas_prospectadas
  ADD COLUMN IF NOT EXISTS cnpj varchar(14) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_empresas_prospectadas_tenant_cnpj
  ON comercial.empresas_prospectadas (tenant_id, cnpj)
  WHERE cnpj IS NOT NULL;

DO $$
BEGIN
  BEGIN
    ALTER TYPE comercial.empresas_prospectadas_origem_enum ADD VALUE IF NOT EXISTS 'cnpj_receita';
  EXCEPTION WHEN undefined_object THEN
    BEGIN
      ALTER TYPE empresas_prospectadas_origem_enum ADD VALUE IF NOT EXISTS 'cnpj_receita';
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Enum origem: ajuste manual se necessário (%).', SQLERRM;
    END;
  END;

  BEGIN
    ALTER TYPE comercial.empresas_prospectadas_status_enriquecimento_enum ADD VALUE IF NOT EXISTS 'catalogo';
  EXCEPTION WHEN undefined_object THEN
    BEGIN
      ALTER TYPE empresas_prospectadas_status_enriquecimento_enum ADD VALUE IF NOT EXISTS 'catalogo';
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Enum status_enriquecimento (empresas): %.', SQLERRM;
    END;
  END;

  BEGIN
    ALTER TYPE comercial.leads_status_enriquecimento_enum ADD VALUE IF NOT EXISTS 'catalogo';
  EXCEPTION WHEN undefined_object THEN
    BEGIN
      ALTER TYPE leads_status_enriquecimento_enum ADD VALUE IF NOT EXISTS 'catalogo';
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Enum status_enriquecimento (leads): %.', SQLERRM;
    END;
  END;
END $$;
