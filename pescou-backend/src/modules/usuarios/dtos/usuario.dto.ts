import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PapelUsuario } from '../../../common/enums/papel-usuario.enum';

export class CriarUsuarioDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  senha: string;

  @IsString()
  @MinLength(2)
  @MaxLength(150)
  nome: string;

  @IsEnum(PapelUsuario)
  papel: PapelUsuario;

  @IsOptional()
  @IsUUID()
  tenantId?: string;
}

export class AtualizarUsuarioDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  nome?: string;

  @IsOptional()
  @IsEnum(PapelUsuario)
  papel?: PapelUsuario;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  senha?: string;
}
