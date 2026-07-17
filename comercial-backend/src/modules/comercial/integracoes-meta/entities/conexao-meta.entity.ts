import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { StatusConexaoMeta } from '../../../../common/enums/status-conexao-meta.enum';

@Entity({ schema: 'comercial', name: 'conexoes_meta' })
export class ConexaoMeta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid', unique: true })
  tenantId: string;

  @Column({
    type: 'enum',
    enum: StatusConexaoMeta,
    default: StatusConexaoMeta.PENDENTE,
  })
  status: StatusConexaoMeta;

  @Column({
    name: 'token_criptografado',
    type: 'text',
    nullable: true,
    select: false,
  })
  tokenCriptografado: string | null;

  @Column({
    name: 'meta_ad_account_id',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  metaAdAccountId: string | null;

  @Column({
    name: 'meta_page_id',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  metaPageId: string | null;

  @Column({ name: 'expira_em', type: 'timestamptz', nullable: true })
  expiraEm: Date | null;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
