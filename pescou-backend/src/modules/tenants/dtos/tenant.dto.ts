import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CriarTenantDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  nome: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  ramo: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modulosHabilitados?: string[];
}

export class AtualizarTenantDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  nome?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  ramo?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modulosHabilitados?: string[];

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}
