import { ForbiddenException } from '@nestjs/common';
import { PapelUsuario } from '../enums/papel-usuario.enum';
import type { UsuarioJwt } from '../interfaces/usuario-jwt.interface';

export function obterTenantIdComercial(usuario: UsuarioJwt): string {
  if (usuario.papel === PapelUsuario.ADMIN_PLATAFORMA) {
    throw new ForbiddenException(
      'Admin da plataforma deve operar via tenant específico no módulo comercial.',
    );
  }

  if (!usuario.tenantId) {
    throw new ForbiddenException('Usuário sem tenant associado.');
  }

  return usuario.tenantId;
}

export function validarPapeisComercial(usuario: UsuarioJwt): void {
  const papeisPermitidos = [
    PapelUsuario.ADMIN_TENANT,
    PapelUsuario.GESTOR_COMERCIAL,
    PapelUsuario.VENDEDOR,
  ];

  if (!papeisPermitidos.includes(usuario.papel)) {
    throw new ForbiddenException('Sem permissão para o módulo comercial.');
  }
}
