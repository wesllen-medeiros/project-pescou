import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ExemploItem } from './entities/exemplo-item.entity';

@Injectable()
export class ExemploRepository extends Repository<ExemploItem> {
  constructor(private readonly dataSource: DataSource) {
    super(ExemploItem, dataSource.createEntityManager());
  }

  async buscarPorTenant(tenantId: string): Promise<ExemploItem[]> {
    return this.find({
      where: { tenantId },
      order: { criadoEm: 'DESC' },
    });
  }

  async buscarPorIdETenant(
    id: string,
    tenantId: string,
  ): Promise<ExemploItem | null> {
    return this.findOne({ where: { id, tenantId } });
  }
}
