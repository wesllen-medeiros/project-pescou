import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity({ schema: 'core', name: 'tenants' })
export class Tenant {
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

  @OneToMany(() => Usuario, (usuario) => usuario.tenant)
  usuarios: Usuario[];

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
