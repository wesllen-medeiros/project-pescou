import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { OrigemLead } from '../../../../common/enums/origem-lead.enum';
import { StatusEnriquecimento } from '../../../../common/enums/status-enriquecimento.enum';
import { StatusQualificacao } from '../../../../common/enums/status-qualificacao.enum';
import { TipoEmpresa } from '../../../../common/enums/tipo-empresa.enum';

export class CriarLeadDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  nomeEmpresa: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  nomeContato?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(180)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  cargo?: string;

  @IsEnum(OrigemLead)
  origem: OrigemLead;

  @IsOptional()
  @IsUUID()
  estagioFunilId?: string;

  @IsOptional()
  @IsUUID()
  responsavelId?: string;

  @IsOptional()
  @IsObject()
  dadosRedes?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class AtualizarLeadDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  nomeEmpresa?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  nomeContato?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(180)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  cargo?: string;

  @IsOptional()
  @IsUUID()
  responsavelId?: string;

  @IsOptional()
  @IsObject()
  dadosRedes?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class MoverLeadEstagioDto {
  @IsUUID()
  estagioFunilId: string;
}

export class QualificarLeadDto {
  @IsInt()
  @Min(0)
  @Max(100)
  scoreQualificacao: number;

  @IsEnum(StatusQualificacao)
  statusQualificacao: StatusQualificacao;
}

export class AprovarContatoLeadDto {
  @IsBoolean()
  aprovadoContato: boolean;
}

export class ListarLeadsQueryDto {
  @IsOptional()
  @IsUUID()
  estagioFunilId?: string;

  @IsOptional()
  @IsEnum(OrigemLead)
  origem?: OrigemLead;

  @IsOptional()
  @IsEnum(StatusQualificacao)
  statusQualificacao?: StatusQualificacao;

  @IsOptional()
  @IsUUID()
  responsavelId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  busca?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoria?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  subcategoria?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  ramo?: string;

  @IsOptional()
  @IsEnum(TipoEmpresa)
  tipoEmpresa?: TipoEmpresa;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  regiao?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  scoreFitMin?: number;

  @IsOptional()
  @IsEnum(StatusEnriquecimento)
  statusEnriquecimento?: StatusEnriquecimento;
}
