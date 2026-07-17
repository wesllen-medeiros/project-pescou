import { Controller, Get, UseGuards } from '@nestjs/common';
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { AnalyticsComercialService } from './analytics-comercial.service';

@Controller('comercial/analytics')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class AnalyticsComercialController {
  constructor(
    private readonly analyticsComercialService: AnalyticsComercialService,
  ) {}

  @Get('resumo')
  obterResumo(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.analyticsComercialService.obterResumo(usuario);
  }
}
