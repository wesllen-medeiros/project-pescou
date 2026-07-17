import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Tenant } from './entities/tenant.entity';

@Injectable()
export class TenantRepository extends Repository<Tenant> {
  constructor(private readonly dataSource: DataSource) {
    super(Tenant, dataSource.createEntityManager());
  }

  async buscarTodosAtivos(): Promise<Tenant[]> {
    return this.find({
      where: { ativo: true },
      order: { nome: 'ASC' },
    });
  }

  async buscarPorId(id: string): Promise<Tenant | null> {
    return this.findOne({ where: { id } });
  }
}
