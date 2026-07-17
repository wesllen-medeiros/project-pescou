import { Injectable } from '@nestjs/common';
import { OrigemLead } from '../../../common/enums/origem-lead.enum';
import { StatusQualificacao } from '../../../common/enums/status-qualificacao.enum';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { EstagioFunilRepository } from '../estagios-funil/estagio-funil.repository';
import { FollowUpRepository } from '../follow-ups/follow-up.repository';
import { LeadRepository } from '../leads/lead.repository';

export interface ResumoComercial {
  totalLeads: number;
  leadsPorEstagio: {
    estagioId: string;
    estagioNome: string;
    total: number;
    cor: string | null;
  }[];
  leadsPorOrigem: Record<string, number>;
  leadsPorQualificacao: Record<string, number>;
  leadsPorCategoria: Record<string, number>;
  distribuicaoScoreFit: {
    alto: number;
    medio: number;
    baixo: number;
    semScore: number;
  };
  followUpsPendentes: number;
}

@Injectable()
export class AnalyticsComercialService {
  constructor(
    private readonly leadRepository: LeadRepository,
    private readonly estagioFunilRepository: EstagioFunilRepository,
    private readonly followUpRepository: FollowUpRepository,
  ) {}

  async obterResumo(usuario: UsuarioJwt): Promise<ResumoComercial> {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const [leads, estagios, followUpsPendentes] = await Promise.all([
      this.leadRepository.buscarPorTenant(tenantId),
      this.estagioFunilRepository.buscarPorTenant(tenantId),
      this.followUpRepository.contarPendentes(tenantId),
    ]);

    const contagemPorEstagio =
      await this.leadRepository.contarPorEstagio(tenantId);
    const mapaEstagios = new Map(estagios.map((e) => [e.id, e]));

    const leadsPorEstagio = contagemPorEstagio.map((item) => {
      const estagio = mapaEstagios.get(item.estagioFunilId);
      return {
        estagioId: item.estagioFunilId,
        estagioNome: estagio?.nome ?? 'Desconhecido',
        total: item.total,
        cor: estagio?.cor ?? null,
      };
    });

    const leadsPorOrigem = this.contarPorCampo(
      leads.map((l) => l.origem),
      Object.values(OrigemLead),
    );
    const leadsPorQualificacao = this.contarPorCampo(
      leads.map((l) => l.statusQualificacao),
      Object.values(StatusQualificacao),
    );

    const leadsPorCategoria: Record<string, number> = {};
    for (const lead of leads) {
      const cat = lead.categoria ?? 'sem_categoria';
      leadsPorCategoria[cat] = (leadsPorCategoria[cat] ?? 0) + 1;
    }

    const distribuicaoScoreFit = {
      alto: leads.filter((l) => (l.scoreFit ?? 0) >= 70).length,
      medio: leads.filter(
        (l) => l.scoreFit !== null && l.scoreFit >= 40 && l.scoreFit < 70,
      ).length,
      baixo: leads.filter(
        (l) => l.scoreFit !== null && l.scoreFit < 40,
      ).length,
      semScore: leads.filter((l) => l.scoreFit === null).length,
    };

    return {
      totalLeads: leads.length,
      leadsPorEstagio,
      leadsPorOrigem,
      leadsPorQualificacao,
      leadsPorCategoria,
      distribuicaoScoreFit,
      followUpsPendentes,
    };
  }

  private contarPorCampo<T extends string>(
    valoresEncontrados: T[],
    valoresPossiveis: T[],
  ): Record<string, number> {
    const resultado: Record<string, number> = {};
    for (const valor of valoresPossiveis) {
      resultado[valor] = valoresEncontrados.filter((v) => v === valor).length;
    }
    return resultado;
  }
}
