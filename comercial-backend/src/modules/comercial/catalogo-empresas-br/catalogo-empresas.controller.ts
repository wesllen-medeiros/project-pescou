import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import {
  BuscarCatalogoEmpresasQueryDto,
  PromoverCatalogoEmpresaDto,
  PromoverCatalogoLoteDto,
} from './dtos/catalogo-empresas.dto';
import { CatalogoEmpresasService } from './catalogo-empresas.service';

@Controller('comercial/catalogo-empresas')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class CatalogoEmpresasController {
  constructor(private readonly catalogoEmpresasService: CatalogoEmpresasService) {}

  @Get()
  buscar(
    @Query() query: BuscarCatalogoEmpresasQueryDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.catalogoEmpresasService.buscar(query, usuario);
  }

  @Post('promover')
  promover(
    @Body() dto: PromoverCatalogoEmpresaDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.catalogoEmpresasService.promover(dto, usuario);
  }

  @Post('promover/lote')
  promoverLote(
    @Body() dto: PromoverCatalogoLoteDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.catalogoEmpresasService.promoverLote(dto, usuario);
  }
}
