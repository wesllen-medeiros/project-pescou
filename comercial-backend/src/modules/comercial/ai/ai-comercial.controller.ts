import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { AiComercialService } from './ai-comercial.service';
import { ProspeccaoIaDto } from './dtos/prospeccao-ia.dto';

@Controller('comercial/ai')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class AiComercialController {
  constructor(private readonly aiComercialService: AiComercialService) {}

  @Get('prospeccao/ramos')
  listarRamos() {
    return this.aiComercialService.listarRamosProspeccao();
  }

  @Post('prospeccao')
  prospecao(@Body() dto: ProspeccaoIaDto, @UsuarioAtual() usuario: UsuarioJwt) {
    return this.aiComercialService.prospecao(dto, usuario);
  }

  @Post('prospeccao/importar')
  importarSugeridos(
    @Body()
    body: {
      empresaIds?: string[];
      leads?: { nomeEmpresa: string; nomeContato?: string; email?: string }[];
    },
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    if (body.empresaIds?.length) {
      return this.aiComercialService.importarSugeridos(body.empresaIds, usuario);
    }

    if (body.leads?.length) {
      return this.aiComercialService.importarLeadsLegado(body.leads, usuario);
    }

    return this.aiComercialService.importarSugeridos([], usuario);
  }
}
