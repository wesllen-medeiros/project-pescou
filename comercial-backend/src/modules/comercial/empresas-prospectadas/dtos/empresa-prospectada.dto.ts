import {
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OrigemEmpresaProspectada } from '../../../../common/enums/origem-empresa-prospectada.enum';
import { PorteEmpresa } from '../../../../common/enums/porte-empresa.enum';
import { StatusEnriquecimento } from '../../../../common/enums/status-enriquecimento.enum';
import { TipoEmpresa } from '../../../../common/enums/tipo-empresa.enum';

export class CriarEmpresaProspectadaDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  nome: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  siteUrl?: string;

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
  cidade?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  estado?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  regiao?: string;

  @IsOptional()
  @IsEnum(OrigemEmpresaProspectada)
  origem?: OrigemEmpresaProspectada;
}

export class AtualizarEmpresaProspectadaDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  nome?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  siteUrl?: string;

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
  cidade?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  estado?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  regiao?: string;
}

export class ListarEmpresasProspectadasQueryDto {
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
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  scoreFitMin?: number;

  @IsOptional()
  @IsEnum(StatusEnriquecimento)
  statusEnriquecimento?: StatusEnriquecimento;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  busca?: string;

  @IsOptional()
  @IsEnum(OrigemEmpresaProspectada)
  origem?: OrigemEmpresaProspectada;
}

export class ConverterEmpresaLeadDto {
  @IsOptional()
  @IsUUID()
  estagioFunilId?: string;

  @IsOptional()
  @IsUUID()
  responsavelId?: string;
}
