import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Papeis } from '../../common/decorators/papeis.decorator';
import { UsuarioAtual } from '../../common/decorators/usuario-atual.decorator';
import { PapelUsuario } from '../../common/enums/papel-usuario.enum';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../common/interfaces/usuario-jwt.interface';
import { AtualizarUsuarioDto, CriarUsuarioDto } from './dtos/usuario.dto';
import { UsuarioService } from './usuario.service';

@Controller('usuarios')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class UsuarioController {
  constructor(private readonly usuarioService: UsuarioService) {}

  @Get()
  @Papeis(
    PapelUsuario.ADMIN_PLATAFORMA,
    PapelUsuario.ADMIN_TENANT,
    PapelUsuario.GESTOR_COMERCIAL,
    PapelUsuario.GESTOR_MARKETING,
  )
  listar(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.usuarioService.listar(usuario);
  }

  @Get(':id')
  buscarPorId(
    @Param('id', ParseUUIDPipe) id: string,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.usuarioService.buscarPorId(id, usuario);
  }

  @Post()
  @Papeis(PapelUsuario.ADMIN_PLATAFORMA, PapelUsuario.ADMIN_TENANT)
  criar(@Body() dto: CriarUsuarioDto, @UsuarioAtual() usuario: UsuarioJwt) {
    return this.usuarioService.criar(dto, usuario);
  }

  @Patch(':id')
  @Papeis(PapelUsuario.ADMIN_PLATAFORMA, PapelUsuario.ADMIN_TENANT)
  atualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AtualizarUsuarioDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.usuarioService.atualizar(id, dto, usuario);
  }
}
