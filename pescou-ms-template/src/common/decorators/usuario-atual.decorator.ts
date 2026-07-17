import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UsuarioJwt } from '../interfaces/usuario-jwt.interface';

export const UsuarioAtual = createParamDecorator(
  (_dados: unknown, contexto: ExecutionContext): UsuarioJwt => {
    const request = contexto.switchToHttp().getRequest<{ user: UsuarioJwt }>();
    return request.user;
  },
);
