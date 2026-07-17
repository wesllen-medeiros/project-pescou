import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CriarExemploDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  titulo: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descricao?: string;
}
