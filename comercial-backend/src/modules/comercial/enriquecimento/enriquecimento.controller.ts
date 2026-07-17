import {
  Body,
  Controller,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { EnriquecimentoLoteDto } from './dtos/enriquecimento.dto';
import { EnriquecimentoService } from './enriquecimento.service';

@Controller('comercial/enriquecimento')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class EnriquecimentoController {
  constructor(private readonly enriquecimentoService: EnriquecimentoService) {}

  @Post('empresas/:id')
  enriquecerEmpresa(
    @Param('id') id: string,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.enriquecimentoService.enriquecerEmpresa(id, usuario);
  }

  @Post('leads/:id')
  enriquecerLead(
    @Param('id') id: string,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.enriquecimentoService.enriquecerLead(id, usuario);
  }

  @Post('lote')
  enriquecerLote(
    @Body() dto: EnriquecimentoLoteDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.enriquecimentoService.enriquecerLote(
      dto.limite ?? 10,
      dto.reenriquecer ?? false,
      usuario,
    );
  }
}
