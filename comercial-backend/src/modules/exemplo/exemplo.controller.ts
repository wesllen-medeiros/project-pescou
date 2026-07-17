import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsuarioAtual } from '../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../common/interfaces/usuario-jwt.interface';
import { CriarExemploDto } from './dtos/exemplo.dto';
import { ExemploService } from './exemplo.service';

@Controller('exemplo')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class ExemploController {
  constructor(private readonly exemploService: ExemploService) {}

  @Get()
  listar(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.exemploService.listar(usuario);
  }

  @Get(':id')
  buscarPorId(
    @Param('id', ParseUUIDPipe) id: string,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.exemploService.buscarPorId(id, usuario);
  }

  @Post()
  criar(@Body() dto: CriarExemploDto, @UsuarioAtual() usuario: UsuarioJwt) {
    return this.exemploService.criar(dto, usuario);
  }
}
