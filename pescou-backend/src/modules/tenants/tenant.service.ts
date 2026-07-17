import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PapelUsuario } from '../../common/enums/papel-usuario.enum';
import { UsuarioJwt } from '../../common/interfaces/usuario-jwt.interface';
import { AtualizarTenantDto, CriarTenantDto } from './dtos/tenant.dto';
import { TenantMapper } from './mappers/tenant.mapper';
import { TenantRepository } from './tenant.repository';

@Injectable()
export class TenantService {
  constructor(private readonly tenantRepository: TenantRepository) {}
  async listar(usuario: UsuarioJwt) {
    this.validarAcessoListagem(usuario);

    const tenants =
      usuario.papel === PapelUsuario.ADMIN_PLATAFORMA
        ? await this.tenantRepository.buscarTodosAtivos()
        : await this.buscarTenantDoUsuario(usuario.tenantId);

    return TenantMapper.toResponseList(
      Array.isArray(tenants) ? tenants : [tenants],
    );
  }

  async buscarPorId(id: string, usuario: UsuarioJwt) {
    const tenant = await this.tenantRepository.buscarPorId(id);

    if (!tenant) {
      throw new NotFoundException('Tenant não encontrado.');
    }

    this.validarAcessoTenant(tenant.id, usuario);

    return TenantMapper.toResponse(tenant);
  }

  async criar(dto: CriarTenantDto) {
    const tenant = this.tenantRepository.create({
      nome: dto.nome,
      ramo: dto.ramo,
      modulosHabilitados: dto.modulosHabilitados ?? ['comercial'],
      ativo: true,
    });

    const salvo = await this.tenantRepository.save(tenant);
    return TenantMapper.toResponse(salvo);
  }

  async atualizar(id: string, dto: AtualizarTenantDto, usuario: UsuarioJwt) {
    const tenant = await this.tenantRepository.buscarPorId(id);

    if (!tenant) {
      throw new NotFoundException('Tenant não encontrado.');
    }

    this.validarAcessoAtualizacao(tenant.id, usuario);

    Object.assign(tenant, dto);
    const salvo = await this.tenantRepository.save(tenant);
    return TenantMapper.toResponse(salvo);
  }

  private validarAcessoListagem(usuario: UsuarioJwt): void {
    const papeisPermitidos = [
      PapelUsuario.ADMIN_PLATAFORMA,
      PapelUsuario.ADMIN_TENANT,
      PapelUsuario.GESTOR_COMERCIAL,
      PapelUsuario.GESTOR_MARKETING,
    ];

    if (!papeisPermitidos.includes(usuario.papel)) {
      throw new ForbiddenException(
        'Você não tem permissão para listar tenants.',
      );
    }
  }

  private validarAcessoTenant(tenantId: string, usuario: UsuarioJwt): void {
    if (usuario.papel === PapelUsuario.ADMIN_PLATAFORMA) {
      return;
    }

    if (usuario.tenantId !== tenantId) {
      throw new ForbiddenException('Acesso negado a este tenant.');
    }
  }

  private validarAcessoAtualizacao(
    tenantId: string,
    usuario: UsuarioJwt,
  ): void {
    const papeisPermitidos = [
      PapelUsuario.ADMIN_PLATAFORMA,
      PapelUsuario.ADMIN_TENANT,
    ];

    if (!papeisPermitidos.includes(usuario.papel)) {
      throw new ForbiddenException(
        'Você não tem permissão para atualizar tenants.',
      );
    }

    this.validarAcessoTenant(tenantId, usuario);
  }

  private async buscarTenantDoUsuario(tenantId: string | null) {
    if (!tenantId) {
      throw new ForbiddenException('Usuário sem tenant associado.');
    }

    const tenant = await this.tenantRepository.buscarPorId(tenantId);

    if (!tenant) {
      throw new NotFoundException('Tenant não encontrado.');
    }

    return tenant;
  }
}
