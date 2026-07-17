import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CriarEstagioFunilDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nome: string;

  @IsInt()
  @Min(1)
  ordem: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  cor?: string;

  @IsOptional()
  @IsBoolean()
  estagioFinal?: boolean;
}

export class AtualizarEstagioFunilDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nome?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  ordem?: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  cor?: string;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;

  @IsOptional()
  @IsBoolean()
  estagioFinal?: boolean;
}
