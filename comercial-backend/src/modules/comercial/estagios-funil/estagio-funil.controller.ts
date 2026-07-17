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
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import {
  AtualizarEstagioFunilDto,
  CriarEstagioFunilDto,
} from './dtos/estagio-funil.dto';
import { EstagioFunilService } from './estagio-funil.service';

@Controller('comercial/estagios-funil')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class EstagioFunilController {
  constructor(private readonly estagioFunilService: EstagioFunilService) {}

  @Get()
  listar(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.estagioFunilService.listar(usuario);
  }

  @Post()
  criar(
    @Body() dto: CriarEstagioFunilDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.estagioFunilService.criar(dto, usuario);
  }

  @Patch(':id')
  atualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AtualizarEstagioFunilDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.estagioFunilService.atualizar(id, dto, usuario);
  }
}
