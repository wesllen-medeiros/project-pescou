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
import { AtualizarTenantDto, CriarTenantDto } from './dtos/tenant.dto';
import { TenantService } from './tenant.service';

@Controller('tenants')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get()
  listar(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.tenantService.listar(usuario);
  }

  @Get(':id')
  buscarPorId(
    @Param('id', ParseUUIDPipe) id: string,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.tenantService.buscarPorId(id, usuario);
  }

  @Post()
  @Papeis(PapelUsuario.ADMIN_PLATAFORMA)
  criar(@Body() dto: CriarTenantDto) {
    return this.tenantService.criar(dto);
  }

  @Patch(':id')
  @Papeis(PapelUsuario.ADMIN_PLATAFORMA, PapelUsuario.ADMIN_TENANT)
  atualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AtualizarTenantDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.tenantService.atualizar(id, dto, usuario);
  }
}
