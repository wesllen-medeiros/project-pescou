import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PapelUsuario } from '../../common/enums/papel-usuario.enum';
import { UsuarioJwt } from '../../common/interfaces/usuario-jwt.interface';
import { AtualizarUsuarioDto, CriarUsuarioDto } from './dtos/usuario.dto';
import { UsuarioMapper } from './mappers/usuario.mapper';
import { UsuarioRepository } from './usuario.repository';

@Injectable()
export class UsuarioService {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async listar(usuarioLogado: UsuarioJwt) {
    if (usuarioLogado.papel === PapelUsuario.ADMIN_PLATAFORMA) {
      const usuarios = await this.usuarioRepository.find({
        where: { ativo: true },
        order: { nome: 'ASC' },
      });
      return UsuarioMapper.toResponseList(usuarios);
    }

    if (!usuarioLogado.tenantId) {
      throw new ForbiddenException('Usuário sem tenant associado.');
    }

    const usuarios = await this.usuarioRepository.buscarPorTenant(
      usuarioLogado.tenantId,
    );
    return UsuarioMapper.toResponseList(usuarios);
  }

  async buscarPorId(id: string, usuarioLogado: UsuarioJwt) {
    const usuario = await this.usuarioRepository.buscarPorId(id);

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    this.validarAcessoUsuario(usuario.tenantId, usuarioLogado);
    return UsuarioMapper.toResponse(usuario);
  }

  async criar(dto: CriarUsuarioDto, usuarioLogado: UsuarioJwt) {
    this.validarCriacao(dto, usuarioLogado);

    const existente = await this.usuarioRepository.findOne({
      where: { email: dto.email },
    });

    if (existente) {
      throw new BadRequestException('E-mail já cadastrado.');
    }

    const senhaHash = await bcrypt.hash(dto.senha, 12);
    const tenantId = this.resolverTenantIdCriacao(dto, usuarioLogado);

    const usuario = this.usuarioRepository.create({
      email: dto.email,
      senhaHash,
      nome: dto.nome,
      papel: dto.papel,
      tenantId,
      ativo: true,
    });

    const salvo = await this.usuarioRepository.save(usuario);
    return UsuarioMapper.toResponse(salvo);
  }

  async atualizar(
    id: string,
    dto: AtualizarUsuarioDto,
    usuarioLogado: UsuarioJwt,
  ) {
    const usuario = await this.usuarioRepository.buscarPorId(id);

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    this.validarAcessoUsuario(usuario.tenantId, usuarioLogado);
    this.validarAtualizacaoPapel(dto.papel, usuarioLogado);

    if (dto.nome) {
      usuario.nome = dto.nome;
    }

    if (dto.papel) {
      usuario.papel = dto.papel;
    }

    if (dto.senha) {
      usuario.senhaHash = await bcrypt.hash(dto.senha, 12);
    }

    const salvo = await this.usuarioRepository.save(usuario);
    return UsuarioMapper.toResponse(salvo);
  }

  private validarCriacao(dto: CriarUsuarioDto, usuarioLogado: UsuarioJwt) {
    const papeisPermitidos = [
      PapelUsuario.ADMIN_PLATAFORMA,
      PapelUsuario.ADMIN_TENANT,
    ];

    if (!papeisPermitidos.includes(usuarioLogado.papel)) {
      throw new ForbiddenException(
        'Você não tem permissão para criar usuários.',
      );
    }

    if (dto.papel === PapelUsuario.ADMIN_PLATAFORMA) {
      if (usuarioLogado.papel !== PapelUsuario.ADMIN_PLATAFORMA) {
        throw new ForbiddenException(
          'Somente admin da plataforma pode criar outro admin da plataforma.',
        );
      }
      return;
    }

    if (
      !dto.tenantId &&
      usuarioLogado.papel === PapelUsuario.ADMIN_PLATAFORMA
    ) {
      throw new BadRequestException('tenantId é obrigatório para este papel.');
    }
  }

  private resolverTenantIdCriacao(
    dto: CriarUsuarioDto,
    usuarioLogado: UsuarioJwt,
  ): string | null {
    if (dto.papel === PapelUsuario.ADMIN_PLATAFORMA) {
      return null;
    }

    if (usuarioLogado.papel === PapelUsuario.ADMIN_PLATAFORMA) {
      return dto.tenantId ?? null;
    }

    return usuarioLogado.tenantId;
  }

  private validarAcessoUsuario(
    tenantIdAlvo: string | null,
    usuarioLogado: UsuarioJwt,
  ) {
    if (usuarioLogado.papel === PapelUsuario.ADMIN_PLATAFORMA) {
      return;
    }

    if (tenantIdAlvo !== usuarioLogado.tenantId) {
      throw new ForbiddenException('Acesso negado a este usuário.');
    }
  }

  private validarAtualizacaoPapel(
    novoPapel: PapelUsuario | undefined,
    usuarioLogado: UsuarioJwt,
  ) {
    if (!novoPapel) {
      return;
    }

    if (
      novoPapel === PapelUsuario.ADMIN_PLATAFORMA &&
      usuarioLogado.papel !== PapelUsuario.ADMIN_PLATAFORMA
    ) {
      throw new ForbiddenException(
        'Somente admin da plataforma pode atribuir este papel.',
      );
    }
  }
}
