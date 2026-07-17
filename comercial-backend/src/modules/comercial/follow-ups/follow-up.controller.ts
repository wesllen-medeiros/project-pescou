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
import { AtualizarFollowUpDto, CriarFollowUpDto } from './dtos/follow-up.dto';
import { FollowUpService } from './follow-up.service';

@Controller('comercial/follow-ups')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class FollowUpController {
  constructor(private readonly followUpService: FollowUpService) {}

  @Get()
  listar(@UsuarioAtual() usuario: UsuarioJwt) {
    return this.followUpService.listar(usuario);
  }

  @Get('lead/:leadId')
  listarPorLead(
    @Param('leadId', ParseUUIDPipe) leadId: string,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.followUpService.listarPorLead(leadId, usuario);
  }

  @Post()
  criar(@Body() dto: CriarFollowUpDto, @UsuarioAtual() usuario: UsuarioJwt) {
    return this.followUpService.criar(dto, usuario);
  }

  @Patch(':id')
  atualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AtualizarFollowUpDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.followUpService.atualizar(id, dto, usuario);
  }
}
