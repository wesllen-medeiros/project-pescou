import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuarioRepository extends Repository<Usuario> {
  constructor(private readonly dataSource: DataSource) {
    super(Usuario, dataSource.createEntityManager());
  }

  async buscarPorEmailComSenha(email: string): Promise<Usuario | null> {
    return this.findOne({
      where: { email, ativo: true },
      select: {
        id: true,
        tenantId: true,
        email: true,
        senhaHash: true,
        nome: true,
        papel: true,
        ativo: true,
      },
    });
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    return this.findOne({ where: { id, ativo: true } });
  }

  async buscarPorTenant(tenantId: string): Promise<Usuario[]> {
    return this.find({
      where: { tenantId, ativo: true },
      order: { nome: 'ASC' },
    });
  }

  async buscarPorIdETenant(
    id: string,
    tenantId: string,
  ): Promise<Usuario | null> {
    return this.findOne({ where: { id, tenantId, ativo: true } });
  }
}
