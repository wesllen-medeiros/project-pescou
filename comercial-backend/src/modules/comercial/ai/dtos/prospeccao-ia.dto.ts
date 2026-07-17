import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class ProspeccaoIaDto {
  /** IDs de ramos curados (preferencial). Ex.: ["mercados","atacado"] */
  @ValidateIf((o: ProspeccaoIaDto) => !o.segmento?.trim())
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  ramosIds?: string[];

  /** Texto livre legado — use ramosIds quando possível. */
  @ValidateIf((o: ProspeccaoIaDto) => !o.ramosIds?.length)
  @IsString()
  @MinLength(3)
  segmento?: string;

  @IsOptional()
  @IsString()
  regiao?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  quantidade?: number;
}
