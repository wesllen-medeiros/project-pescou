import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Espelho somente-leitura de core.tenants.
 * IMPORTANTE: deve declarar as mesmas colunas físicas da entidade Tenant
 * do pescou-backend. Com DB_SYNCHRONIZE=true, colunas ausentes aqui são
 * removidas do Postgres e quebram o login de gestores/tenants.
 */
@Entity({ schema: 'core', name: 'tenants', synchronize: false })
export class TenantLeitura {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  nome: string;

  @Column({ length: 120 })
  ramo: string;

  @Column({
    name: 'modulos_habilitados',
    type: 'jsonb',
    default: ['comercial'],
  })
  modulosHabilitados: string[];

  @Column({ default: true })
  ativo: boolean;
}
