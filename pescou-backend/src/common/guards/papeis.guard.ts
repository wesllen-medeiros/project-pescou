import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PapelUsuario } from '../enums/papel-usuario.enum';
import { PAPEIS_CHAVE } from '../decorators/papeis.decorator';
import { UsuarioJwt } from '../interfaces/usuario-jwt.interface';

@Injectable()
export class PapeisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexto: ExecutionContext): boolean {
    const papeisExigidos = this.reflector.getAllAndOverride<PapelUsuario[]>(
      PAPEIS_CHAVE,
      [contexto.getHandler(), contexto.getClass()],
    );

    if (!papeisExigidos?.length) {
      return true;
    }

    const { user } = contexto.switchToHttp().getRequest<{ user: UsuarioJwt }>();

    if (!user || !papeisExigidos.includes(user.papel)) {
      throw new ForbiddenException('Você não tem permissão para esta ação.');
    }

    return true;
  }
}
