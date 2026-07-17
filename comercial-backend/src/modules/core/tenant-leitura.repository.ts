import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TenantLeitura } from './entities/tenant-leitura.entity';

@Injectable()
export class TenantLeituraRepository extends Repository<TenantLeitura> {
  constructor(private readonly dataSource: DataSource) {
    super(TenantLeitura, dataSource.createEntityManager());
  }

  async buscarRamoPorId(tenantId: string): Promise<string | null> {
    const tenant = await this.findOne({
      where: { id: tenantId },
      select: { id: true, ramo: true },
    });
    return tenant?.ramo ?? null;
  }
}
