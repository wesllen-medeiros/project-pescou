import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { OrigemLead } from '../../../common/enums/origem-lead.enum';
import { StatusEnriquecimento } from '../../../common/enums/status-enriquecimento.enum';
import { StatusQualificacao } from '../../../common/enums/status-qualificacao.enum';
import { TipoEmpresa } from '../../../common/enums/tipo-empresa.enum';
import { Lead } from './entities/lead.entity';

export interface FiltrosLead {
  estagioFunilId?: string;
  origem?: OrigemLead;
  statusQualificacao?: StatusQualificacao;
  responsavelId?: string;
  busca?: string;
  categoria?: string;
  subcategoria?: string;
  ramo?: string;
  tipoEmpresa?: TipoEmpresa;
  regiao?: string;
  scoreFitMin?: number;
  statusEnriquecimento?: StatusEnriquecimento;
}

@Injectable()
export class LeadRepository extends Repository<Lead> {
  constructor(private readonly dataSource: DataSource) {
    super(Lead, dataSource.createEntityManager());
  }

  async buscarPorTenant(
    tenantId: string,
    filtros: FiltrosLead = {},
  ): Promise<Lead[]> {
    const qb = this.createQueryBuilder('lead')
      .leftJoinAndSelect('lead.estagioFunil', 'estagio')
      .where('lead.tenant_id = :tenantId', { tenantId });

    if (filtros.estagioFunilId) {
      qb.andWhere('lead.estagio_funil_id = :estagioFunilId', {
        estagioFunilId: filtros.estagioFunilId,
      });
    }

    if (filtros.origem) {
      qb.andWhere('lead.origem = :origem', { origem: filtros.origem });
    }

    if (filtros.statusQualificacao) {
      qb.andWhere('lead.status_qualificacao = :statusQualificacao', {
        statusQualificacao: filtros.statusQualificacao,
      });
    }

    if (filtros.responsavelId) {
      qb.andWhere('lead.responsavel_id = :responsavelId', {
        responsavelId: filtros.responsavelId,
      });
    }

    if (filtros.busca) {
      qb.andWhere(
        '(lead.nome_empresa ILIKE :busca OR lead.nome_contato ILIKE :busca OR lead.email ILIKE :busca)',
        { busca: `%${filtros.busca}%` },
      );
    }

    if (filtros.categoria) {
      qb.andWhere('lead.categoria = :categoria', {
        categoria: filtros.categoria,
      });
    }

    if (filtros.subcategoria) {
      qb.andWhere('lead.subcategoria = :subcategoria', {
        subcategoria: filtros.subcategoria,
      });
    }

    if (filtros.ramo) {
      qb.andWhere('lead.ramo ILIKE :ramo', { ramo: `%${filtros.ramo}%` });
    }

    if (filtros.tipoEmpresa) {
      qb.andWhere('lead.tipo_empresa = :tipoEmpresa', {
        tipoEmpresa: filtros.tipoEmpresa,
      });
    }

    if (filtros.regiao) {
      qb.andWhere(
        '(lead.regiao ILIKE :regiao OR lead.estado ILIKE :regiao OR lead.cidade ILIKE :regiao)',
        { regiao: `%${filtros.regiao}%` },
      );
    }

    if (filtros.scoreFitMin !== undefined) {
      qb.andWhere('lead.score_fit >= :scoreFitMin', {
        scoreFitMin: filtros.scoreFitMin,
      });
    }

    if (filtros.statusEnriquecimento) {
      qb.andWhere('lead.status_enriquecimento = :statusEnriquecimento', {
        statusEnriquecimento: filtros.statusEnriquecimento,
      });
    }

    return qb.orderBy('lead.criado_em', 'DESC').getMany();
  }

  async buscarPorIdETenant(id: string, tenantId: string): Promise<Lead | null> {
    return this.findOne({
      where: { id, tenantId },
      relations: { estagioFunil: true, followUps: true },
      order: { followUps: { dataPrevista: 'ASC' } },
    });
  }

  async contarPorEstagio(
    tenantId: string,
  ): Promise<{ estagioFunilId: string; total: number }[]> {
    const rows = await this.createQueryBuilder('lead')
      .select('lead.estagio_funil_id', 'estagioFunilId')
      .addSelect('COUNT(*)', 'total')
      .where('lead.tenant_id = :tenantId', { tenantId })
      .groupBy('lead.estagio_funil_id')
      .getRawMany<{ estagioFunilId: string; total: string }>();

    return rows.map((row) => ({
      estagioFunilId: row.estagioFunilId,
      total: Number(row.total),
    }));
  }

  async buscarPendentesEnriquecimento(
    tenantId: string,
    limite: number,
  ): Promise<Lead[]> {
    return this.createQueryBuilder('lead')
      .where('lead.tenant_id = :tenantId', { tenantId })
      .andWhere('lead.status_enriquecimento IN (:...status)', {
        status: [StatusEnriquecimento.PENDENTE, StatusEnriquecimento.FALHA],
      })
      .orderBy('lead.criado_em', 'ASC')
      .take(limite)
      .getMany();
  }

  async buscarParaReenriquecimento(
    tenantId: string,
    limite: number,
    diasDesdeUltimo: number,
  ): Promise<Lead[]> {
    const limiteData = new Date();
    limiteData.setDate(limiteData.getDate() - diasDesdeUltimo);

    return this.createQueryBuilder('lead')
      .where('lead.tenant_id = :tenantId', { tenantId })
      .andWhere('lead.status_enriquecimento IN (:...status)', {
        status: [
          StatusEnriquecimento.COMPLETO,
          StatusEnriquecimento.PARCIAL,
        ],
      })
      .andWhere(
        '(lead.enriquecido_em IS NULL OR lead.enriquecido_em < :limiteData)',
        { limiteData },
      )
      .orderBy('lead.enriquecido_em', 'ASC', 'NULLS FIRST')
      .take(limite)
      .getMany();
  }
}
