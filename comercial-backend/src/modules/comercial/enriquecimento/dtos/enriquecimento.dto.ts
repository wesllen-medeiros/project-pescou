import {
  IsBoolean,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

export class EnriquecimentoLoteDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  limite?: number;

  @IsOptional()
  @IsBoolean()
  reenriquecer?: boolean;
}
