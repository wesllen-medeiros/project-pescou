import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrigemLead } from '../../../../common/enums/origem-lead.enum';
import { PorteEmpresa } from '../../../../common/enums/porte-empresa.enum';
import { StatusEnriquecimento } from '../../../../common/enums/status-enriquecimento.enum';
import { StatusQualificacao } from '../../../../common/enums/status-qualificacao.enum';
import { TipoEmpresa } from '../../../../common/enums/tipo-empresa.enum';
import { FollowUp } from '../../follow-ups/entities/follow-up.entity';
import { EstagioFunil } from '../../estagios-funil/entities/estagio-funil.entity';

@Entity({ schema: 'comercial', name: 'leads' })
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ name: 'estagio_funil_id', type: 'uuid' })
  estagioFunilId: string;

  @ManyToOne(() => EstagioFunil, (estagio) => estagio.leads)
  @JoinColumn({ name: 'estagio_funil_id' })
  estagioFunil: EstagioFunil;

  @Column({ name: 'nome_empresa', length: 200 })
  nomeEmpresa: string;

  @Column({
    name: 'nome_contato',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  nomeContato: string | null;

  @Column({ type: 'varchar', length: 180, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefone: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  cargo: string | null;

  @Column({ type: 'enum', enum: OrigemLead })
  origem: OrigemLead;

  @Column({ name: 'score_qualificacao', type: 'int', nullable: true })
  scoreQualificacao: number | null;

  @Column({
    name: 'status_qualificacao',
    type: 'enum',
    enum: StatusQualificacao,
    default: StatusQualificacao.PENDENTE,
  })
  statusQualificacao: StatusQualificacao;

  @Column({ name: 'responsavel_id', type: 'uuid', nullable: true })
  responsavelId: string | null;

  @Column({ name: 'dados_redes', type: 'jsonb', default: {} })
  dadosRedes: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  observacoes: string | null;

  @Column({ name: 'aprovado_contato', default: false })
  aprovadoContato: boolean;

  @Column({ name: 'empresa_prospectada_id', type: 'uuid', nullable: true })
  empresaProspectadaId: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  categoria: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  subcategoria: string | null;

  @Column({ type: 'text', nullable: true })
  ramo: string | null;

  @Column({
    name: 'tipo_empresa',
    type: 'enum',
    enum: TipoEmpresa,
    nullable: true,
  })
  tipoEmpresa: TipoEmpresa | null;

  @Column({
    type: 'enum',
    enum: PorteEmpresa,
    nullable: true,
  })
  porte: PorteEmpresa | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  cidade: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  estado: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  regiao: string | null;

  @Column({ name: 'site_url', type: 'varchar', length: 500, nullable: true })
  siteUrl: string | null;

  @Column({ name: 'score_fit', type: 'int', nullable: true })
  scoreFit: number | null;

  @Column({ name: 'justificativa_fit', type: 'text', nullable: true })
  justificativaFit: string | null;

  @Column({
    name: 'status_enriquecimento',
    type: 'enum',
    enum: StatusEnriquecimento,
    default: StatusEnriquecimento.PENDENTE,
  })
  statusEnriquecimento: StatusEnriquecimento;

  @Column({ name: 'dados_enriquecimento', type: 'jsonb', default: {} })
  dadosEnriquecimento: Record<string, unknown>;

  @Column({ name: 'enriquecido_em', type: 'timestamptz', nullable: true })
  enriquecidoEm: Date | null;

  @OneToMany(() => FollowUp, (followUp) => followUp.lead)
  followUps: FollowUp[];

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
