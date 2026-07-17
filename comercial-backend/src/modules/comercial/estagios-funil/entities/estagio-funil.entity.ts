import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Lead } from '../../leads/entities/lead.entity';

@Entity({ schema: 'comercial', name: 'estagios_funil' })
export class EstagioFunil {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ length: 80 })
  nome: string;

  @Column({ type: 'int' })
  ordem: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  cor: string | null;

  @Column({ default: true })
  ativo: boolean;

  @Column({ name: 'estagio_final', default: false })
  estagioFinal: boolean;

  @OneToMany(() => Lead, (lead) => lead.estagioFunil)
  leads: Lead[];

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
