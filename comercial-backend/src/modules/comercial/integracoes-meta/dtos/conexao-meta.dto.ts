import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ConectarMetaDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  metaAdAccountId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  metaPageId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  accessToken?: string;
}

export class MetaOAuthCallbackDto {
  @IsString()
  @MaxLength(500)
  code: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  redirectUri?: string;
}
