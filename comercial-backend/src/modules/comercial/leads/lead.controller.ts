import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import {
  AprovarContatoLeadDto,
  AtualizarLeadDto,
  CriarLeadDto,
  ListarLeadsQueryDto,
  MoverLeadEstagioDto,
  QualificarLeadDto,
} from './dtos/lead.dto';
import { LeadService } from './lead.service';

@Controller('comercial/leads')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @Get()
  listar(
    @Query() query: ListarLeadsQueryDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.leadService.listar(query, usuario);
  }

  @Get(':id')
  buscarPorId(
    @Param('id', ParseUUIDPipe) id: string,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.leadService.buscarPorId(id, usuario);
  }

  @Post()
  criar(@Body() dto: CriarLeadDto, @UsuarioAtual() usuario: UsuarioJwt) {
    return this.leadService.criar(dto, usuario);
  }

  @Patch(':id')
  atualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AtualizarLeadDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.leadService.atualizar(id, dto, usuario);
  }

  @Patch(':id/estagio')
  moverEstagio(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MoverLeadEstagioDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.leadService.moverEstagio(id, dto, usuario);
  }

  @Patch(':id/qualificar')
  qualificar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: QualificarLeadDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.leadService.qualificar(id, dto, usuario);
  }

  @Patch(':id/aprovar-contato')
  aprovarContato(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AprovarContatoLeadDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.leadService.aprovarContato(id, dto, usuario);
  }
}
