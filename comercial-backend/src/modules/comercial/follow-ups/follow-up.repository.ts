import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { FollowUp } from './entities/follow-up.entity';

@Injectable()
export class FollowUpRepository extends Repository<FollowUp> {
  constructor(private readonly dataSource: DataSource) {
    super(FollowUp, dataSource.createEntityManager());
  }

  async buscarPorTenant(tenantId: string): Promise<FollowUp[]> {
    return this.find({
      where: { tenantId },
      relations: { lead: true },
      order: { dataPrevista: 'ASC' },
    });
  }

  async buscarPorLead(leadId: string, tenantId: string): Promise<FollowUp[]> {
    return this.find({
      where: { leadId, tenantId },
      order: { dataPrevista: 'ASC' },
    });
  }

  async buscarPorIdETenant(
    id: string,
    tenantId: string,
  ): Promise<FollowUp | null> {
    return this.findOne({
      where: { id, tenantId },
      relations: { lead: true },
    });
  }

  async contarPendentes(tenantId: string): Promise<number> {
    return this.count({
      where: { tenantId, concluido: false },
    });
  }
}
