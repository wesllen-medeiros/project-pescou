-- Alinha core.tenants com a entidade TypeORM Tenant.
-- Sem essas colunas, login de usuários com tenant (ex.: gestor) falha com 500.

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS modulos_habilitados jsonb NOT NULL DEFAULT '["comercial"]'::jsonb;

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS ativo boolean NOT NULL DEFAULT true;

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE core.tenants
SET modulos_habilitados = '["comercial"]'::jsonb
WHERE modulos_habilitados IS NULL
   OR modulos_habilitados = '[]'::jsonb;
