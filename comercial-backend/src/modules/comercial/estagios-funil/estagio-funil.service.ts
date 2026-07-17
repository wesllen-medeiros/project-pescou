import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PapelUsuario } from '../../../common/enums/papel-usuario.enum';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import {
  AtualizarEstagioFunilDto,
  CriarEstagioFunilDto,
} from './dtos/estagio-funil.dto';
import { EstagioFunilRepository } from './estagio-funil.repository';
import {
  ESTAGIOS_FUNIL_PADRAO,
  EstagioFunilMapper,
} from './mappers/estagio-funil.mapper';

@Injectable()
export class EstagioFunilService {
  constructor(
    private readonly estagioFunilRepository: EstagioFunilRepository,
  ) {}

  async listar(usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    await this.criarEstagiosPadrao(tenantId);
    const estagios =
      await this.estagioFunilRepository.buscarPorTenant(tenantId);
    return EstagioFunilMapper.toResponseList(estagios);
  }

  async criar(dto: CriarEstagioFunilDto, usuario: UsuarioJwt) {
    this.validarGestao(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const estagio = this.estagioFunilRepository.create({
      tenantId,
      nome: dto.nome,
      ordem: dto.ordem,
      cor: dto.cor ?? null,
      estagioFinal: dto.estagioFinal ?? false,
      ativo: true,
    });

    const salvo = await this.estagioFunilRepository.save(estagio);
    return EstagioFunilMapper.toResponse(salvo);
  }

  async atualizar(
    id: string,
    dto: AtualizarEstagioFunilDto,
    usuario: UsuarioJwt,
  ) {
    this.validarGestao(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const estagio = await this.estagioFunilRepository.buscarPorIdETenant(
      id,
      tenantId,
    );

    if (!estagio) {
      throw new NotFoundException('Estágio do funil não encontrado.');
    }

    Object.assign(estagio, dto);
    const salvo = await this.estagioFunilRepository.save(estagio);
    return EstagioFunilMapper.toResponse(salvo);
  }

  async criarEstagiosPadrao(tenantId: string): Promise<void> {
    const existentes =
      await this.estagioFunilRepository.buscarPorTenant(tenantId);
    if (existentes.length > 0) {
      return;
    }

    const estagios = ESTAGIOS_FUNIL_PADRAO.map((padrao) =>
      this.estagioFunilRepository.create({
        tenantId,
        ...padrao,
        ativo: true,
      }),
    );

    await this.estagioFunilRepository.save(estagios);
  }

  private validarGestao(usuario: UsuarioJwt): void {
    const papeis = [PapelUsuario.ADMIN_TENANT, PapelUsuario.GESTOR_COMERCIAL];
    if (!papeis.includes(usuario.papel)) {
      throw new ForbiddenException('Sem permissão para gerenciar o funil.');
    }
  }
}
