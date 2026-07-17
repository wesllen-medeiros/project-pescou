import { PapelUsuario } from '../../../common/enums/papel-usuario.enum';
import { Usuario } from '../entities/usuario.entity';

export interface UsuarioResponse {
  id: string;
  tenantId: string | null;
  email: string;
  nome: string;
  papel: PapelUsuario;
  ativo: boolean;
  modulosHabilitados: string[];
  criadoEm: Date;
  atualizadoEm: Date;
}

export class UsuarioMapper {
  static toResponse(
    usuario: Usuario,
    modulosHabilitados: string[] = [],
  ): UsuarioResponse {
    return {
      id: usuario.id,
      tenantId: usuario.tenantId,
      email: usuario.email,
      nome: usuario.nome,
      papel: usuario.papel,
      ativo: usuario.ativo,
      modulosHabilitados,
      criadoEm: usuario.criadoEm,
      atualizadoEm: usuario.atualizadoEm,
    };
  }

  static toResponseList(
    usuarios: Usuario[],
    modulosPorTenant: Record<string, string[]> = {},
  ): UsuarioResponse[] {
    return usuarios.map((usuario) =>
      this.toResponse(
        usuario,
        usuario.tenantId ? (modulosPorTenant[usuario.tenantId] ?? []) : [],
      ),
    );
  }
}
