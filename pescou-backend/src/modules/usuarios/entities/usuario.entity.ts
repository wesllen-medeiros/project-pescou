import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PapelUsuario } from '../../../common/enums/papel-usuario.enum';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ schema: 'core', name: 'usuarios' })
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid', nullable: true })
  tenantId: string | null;

  @ManyToOne(() => Tenant, (tenant) => tenant.usuarios, { nullable: true })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant | null;

  @Column({ length: 180, unique: true })
  email: string;

  @Column({ name: 'senha_hash', select: false })
  senhaHash: string;

  @Column({ length: 150 })
  nome: string;

  @Column({ type: 'enum', enum: PapelUsuario })
  papel: PapelUsuario;

  @Column({ default: true })
  ativo: boolean;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
