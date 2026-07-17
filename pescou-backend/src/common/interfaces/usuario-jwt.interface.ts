import { PapelUsuario } from '../enums/papel-usuario.enum';

export interface UsuarioJwt {
  userId: string;
  tenantId: string | null;
  email: string;
  papel: PapelUsuario;
}
