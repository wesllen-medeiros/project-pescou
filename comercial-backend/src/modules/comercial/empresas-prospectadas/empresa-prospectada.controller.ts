import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsuarioAtual } from '../../../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PapeisGuard } from '../../../common/guards/papeis.guard';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { TAXONOMIA_COMERCIAL } from '../../../database/taxonomia-comercial';
import {
  AtualizarEmpresaProspectadaDto,
  ConverterEmpresaLeadDto,
  CriarEmpresaProspectadaDto,
  ListarEmpresasProspectadasQueryDto,
} from './dtos/empresa-prospectada.dto';
import { EmpresaProspectadaService } from './empresa-prospectada.service';

@Controller('comercial/empresas-prospectadas')
@UseGuards(JwtAuthGuard, PapeisGuard)
export class EmpresaProspectadaController {
  constructor(
    private readonly empresaProspectadaService: EmpresaProspectadaService,
  ) {}

  @Get('taxonomia')
  listarTaxonomia() {
    return TAXONOMIA_COMERCIAL;
  }

  @Get()
  listar(
    @Query() query: ListarEmpresasProspectadasQueryDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.empresaProspectadaService.listar(query, usuario);
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string, @UsuarioAtual() usuario: UsuarioJwt) {
    return this.empresaProspectadaService.buscarPorId(id, usuario);
  }

  @Post()
  criar(
    @Body() dto: CriarEmpresaProspectadaDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.empresaProspectadaService.criar(dto, usuario);
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dto: AtualizarEmpresaProspectadaDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.empresaProspectadaService.atualizar(id, dto, usuario);
  }

  @Post(':id/converter-lead')
  converterEmLead(
    @Param('id') id: string,
    @Body() dto: ConverterEmpresaLeadDto,
    @UsuarioAtual() usuario: UsuarioJwt,
  ) {
    return this.empresaProspectadaService.converterEmLead(id, dto, usuario);
  }
}
