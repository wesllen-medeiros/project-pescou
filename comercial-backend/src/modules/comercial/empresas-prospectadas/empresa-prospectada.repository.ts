import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { OrigemEmpresaProspectada } from '../../../common/enums/origem-empresa-prospectada.enum';
import { StatusEnriquecimento } from '../../../common/enums/status-enriquecimento.enum';
import { TipoEmpresa } from '../../../common/enums/tipo-empresa.enum';
import { EmpresaProspectada } from './entities/empresa-prospectada.entity';

export interface FiltrosEmpresaProspectada {
  categoria?: string;
  subcategoria?: string;
  ramo?: string;
  tipoEmpresa?: TipoEmpresa;
  regiao?: string;
  scoreFitMin?: number;
  statusEnriquecimento?: StatusEnriquecimento;
  busca?: string;
  origem?: OrigemEmpresaProspectada;
}

@Injectable()
export class EmpresaProspectadaRepository extends Repository<EmpresaProspectada> {
  constructor(private readonly dataSource: DataSource) {
    super(EmpresaProspectada, dataSource.createEntityManager());
  }

  async buscarPorTenant(
    tenantId: string,
    filtros: FiltrosEmpresaProspectada = {},
  ): Promise<EmpresaProspectada[]> {
    const qb = this.createQueryBuilder('empresa').where(
      'empresa.tenant_id = :tenantId',
      { tenantId },
    );

    if (filtros.categoria) {
      qb.andWhere('empresa.categoria = :categoria', {
        categoria: filtros.categoria,
      });
    }

    if (filtros.subcategoria) {
      qb.andWhere('empresa.subcategoria = :subcategoria', {
        subcategoria: filtros.subcategoria,
      });
    }

    if (filtros.ramo) {
      qb.andWhere('empresa.ramo ILIKE :ramo', {
        ramo: `%${filtros.ramo}%`,
      });
    }

    if (filtros.tipoEmpresa) {
      qb.andWhere('empresa.tipo_empresa = :tipoEmpresa', {
        tipoEmpresa: filtros.tipoEmpresa,
      });
    }

    if (filtros.regiao) {
      qb.andWhere(
        '(empresa.regiao ILIKE :regiao OR empresa.estado ILIKE :regiao OR empresa.cidade ILIKE :regiao)',
        { regiao: `%${filtros.regiao}%` },
      );
    }

    if (filtros.scoreFitMin !== undefined) {
      qb.andWhere('empresa.score_fit >= :scoreFitMin', {
        scoreFitMin: filtros.scoreFitMin,
      });
    }

    if (filtros.statusEnriquecimento) {
      qb.andWhere('empresa.status_enriquecimento = :statusEnriquecimento', {
        statusEnriquecimento: filtros.statusEnriquecimento,
      });
    }

    if (filtros.origem) {
      qb.andWhere('empresa.origem = :origem', { origem: filtros.origem });
    }

    if (filtros.busca) {
      qb.andWhere(
        '(empresa.nome ILIKE :busca OR empresa.email ILIKE :busca OR empresa.ramo ILIKE :busca)',
        { busca: `%${filtros.busca}%` },
      );
    }

    return qb.orderBy('empresa.criado_em', 'DESC').getMany();
  }

  async buscarPorIdETenant(
    id: string,
    tenantId: string,
  ): Promise<EmpresaProspectada | null> {
    return this.findOne({ where: { id, tenantId } });
  }

  async buscarPorCnpjETenant(
    cnpj: string,
    tenantId: string,
  ): Promise<EmpresaProspectada | null> {
    return this.findOne({ where: { cnpj, tenantId } });
  }

  async buscarPorNomeETenant(
    nome: string,
    tenantId: string,
  ): Promise<EmpresaProspectada | null> {
    return this.createQueryBuilder('empresa')
      .where('empresa.tenant_id = :tenantId', { tenantId })
      .andWhere('LOWER(empresa.nome) = LOWER(:nome)', { nome: nome.trim() })
      .getOne();
  }

  async listarIdentificadoresPorTenant(tenantId: string): Promise<{
    cnpjs: Set<string>;
    nomes: Set<string>;
  }> {
    const rows = await this.createQueryBuilder('empresa')
      .select(['empresa.cnpj', 'empresa.nome'])
      .where('empresa.tenant_id = :tenantId', { tenantId })
      .getMany();

    return {
      cnpjs: new Set(
        rows
          .map((r) => r.cnpj)
          .filter((c): c is string => Boolean(c)),
      ),
      nomes: new Set(rows.map((r) => r.nome.trim().toLowerCase())),
    };
  }

  async buscarPendentesPorTenant(
    tenantId: string,
    limite: number,
  ): Promise<EmpresaProspectada[]> {
    return this.createQueryBuilder('empresa')
      .where('empresa.tenant_id = :tenantId', { tenantId })
      .andWhere('empresa.status_enriquecimento IN (:...status)', {
        status: [
          StatusEnriquecimento.PENDENTE,
          StatusEnriquecimento.CATALOGO,
          StatusEnriquecimento.FALHA,
        ],
      })
      .orderBy('empresa.criado_em', 'ASC')
      .take(limite)
      .getMany();
  }

  async buscarParaReenriquecimento(
    tenantId: string,
    limite: number,
    diasDesdeUltimo: number,
  ): Promise<EmpresaProspectada[]> {
    const limiteData = new Date();
    limiteData.setDate(limiteData.getDate() - diasDesdeUltimo);

    return this.createQueryBuilder('empresa')
      .where('empresa.tenant_id = :tenantId', { tenantId })
      .andWhere('empresa.status_enriquecimento IN (:...status)', {
        status: [
          StatusEnriquecimento.COMPLETO,
          StatusEnriquecimento.PARCIAL,
        ],
      })
      .andWhere(
        '(empresa.enriquecido_em IS NULL OR empresa.enriquecido_em < :limiteData)',
        { limiteData },
      )
      .orderBy('empresa.enriquecido_em', 'ASC', 'NULLS FIRST')
      .take(limite)
      .getMany();
  }

  async contarPorCategoria(
    tenantId: string,
  ): Promise<{ categoria: string; total: number }[]> {
    const rows = await this.createQueryBuilder('empresa')
      .select('COALESCE(empresa.categoria, :outros)', 'categoria')
      .addSelect('COUNT(*)', 'total')
      .where('empresa.tenant_id = :tenantId', { tenantId })
      .setParameter('outros', 'outros')
      .groupBy('empresa.categoria')
      .getRawMany<{ categoria: string; total: string }>();

    return rows.map((row) => ({
      categoria: row.categoria,
      total: Number(row.total),
    }));
  }
}
