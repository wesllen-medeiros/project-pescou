import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import {
  ConectarMetaDto,
  MetaOAuthCallbackDto,
} from './dtos/conexao-meta.dto';
import { IntegracaoMetaService } from './integracao-meta.service';

@Controller('comercial/integracoes/meta')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class IntegracaoMetaController {
  constructor(private readonly integracaoMetaService: IntegracaoMetaService) {}

  @Get('status')
  obterStatus(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.integracaoMetaService.obterStatus(usuario);
  }

  @Get('oauth/url')
  obterUrlOAuth() {
    return this.integracaoMetaService.obterUrlOAuth();
  }

  @Post('oauth/callback')
  processarOAuthCallback(
    @Body() dto: MetaOAuthCallbackDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.integracaoMetaService.processarOAuthCallback(dto, usuario);
  }

  @Post('conectar')
  conectar(@Body() dto: ConectarMetaDto, @UsuarioAtual() usuario: UsuarioJwt) {
    return this.integracaoMetaService.conectar(dto, usuario);
  }

  @Post('desconectar')
  desconectar(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.integracaoMetaService.desconectar(usuario);
  }
}
