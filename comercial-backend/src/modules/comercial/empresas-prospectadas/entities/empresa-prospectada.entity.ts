import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrigemEmpresaProspectada } from '../../../../common/enums/origem-empresa-prospectada.enum';
import { PorteEmpresa } from '../../../../common/enums/porte-empresa.enum';
import { StatusEnriquecimento } from '../../../../common/enums/status-enriquecimento.enum';
import { TipoEmpresa } from '../../../../common/enums/tipo-empresa.enum';

@Entity({ schema: 'comercial', name: 'empresas_prospectadas' })
export class EmpresaProspectada {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ type: 'varchar', length: 14, nullable: true })
  cnpj: string | null;

  @Column({ length: 200 })
  nome: string;

  @Column({ name: 'site_url', type: 'varchar', length: 500, nullable: true })
  siteUrl: string | null;

  @Column({ type: 'varchar', length: 180, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefone: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  cidade: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  estado: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  regiao: string | null;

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

  @Column({ name: 'dados_redes', type: 'jsonb', default: {} })
  dadosRedes: Record<string, unknown>;

  @Column({ name: 'dados_enriquecimento', type: 'jsonb', default: {} })
  dadosEnriquecimento: Record<string, unknown>;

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

  @Column({ name: 'fontes_consultadas', type: 'jsonb', default: [] })
  fontesConsultadas: string[];

  @Column({ type: 'enum', enum: OrigemEmpresaProspectada })
  origem: OrigemEmpresaProspectada;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId: string | null;

  @Column({ name: 'enriquecido_em', type: 'timestamptz', nullable: true })
  enriquecidoEm: Date | null;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
