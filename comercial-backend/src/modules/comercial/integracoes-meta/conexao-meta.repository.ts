import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ConexaoMeta } from './entities/conexao-meta.entity';

@Injectable()
export class ConexaoMetaRepository extends Repository<ConexaoMeta> {
  constructor(private readonly dataSource: DataSource) {
    super(ConexaoMeta, dataSource.createEntityManager());
  }

  async buscarPorTenant(tenantId: string): Promise<ConexaoMeta | null> {
    return this.findOne({ where: { tenantId } });
  }
}
