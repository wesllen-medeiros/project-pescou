import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { EstagioFunil } from './entities/estagio-funil.entity';

@Injectable()
export class EstagioFunilRepository extends Repository<EstagioFunil> {
  constructor(private readonly dataSource: DataSource) {
    super(EstagioFunil, dataSource.createEntityManager());
  }

  async buscarPorTenant(tenantId: string): Promise<EstagioFunil[]> {
    return this.find({
      where: { tenantId, ativo: true },
      order: { ordem: 'ASC' },
    });
  }

  async buscarPorIdETenant(
    id: string,
    tenantId: string,
  ): Promise<EstagioFunil | null> {
    return this.findOne({ where: { id, tenantId, ativo: true } });
  }

  async buscarPrimeiroPorTenant(
    tenantId: string,
  ): Promise<EstagioFunil | null> {
    return this.findOne({
      where: { tenantId, ativo: true },
      order: { ordem: 'ASC' },
    });
  }
}
