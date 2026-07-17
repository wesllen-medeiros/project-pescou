import { FollowUp } from '../entities/follow-up.entity';

export interface FollowUpResponse {
  id: string;
  tenantId: string;
  leadId: string;
  lead?: { id: string; nomeEmpresa: string };
  titulo: string;
  descricao: string | null;
  dataPrevista: Date;
  concluido: boolean;
  sugeridoPorIa: boolean;
  responsavelId: string | null;
  criadoEm: Date;
  atualizadoEm: Date;
}

export class FollowUpMapper {
  static toResponse(followUp: FollowUp): FollowUpResponse {
    return {
      id: followUp.id,
      tenantId: followUp.tenantId,
      leadId: followUp.leadId,
      lead: followUp.lead
        ? { id: followUp.lead.id, nomeEmpresa: followUp.lead.nomeEmpresa }
        : undefined,
      titulo: followUp.titulo,
      descricao: followUp.descricao,
      dataPrevista: followUp.dataPrevista,
      concluido: followUp.concluido,
      sugeridoPorIa: followUp.sugeridoPorIa,
      responsavelId: followUp.responsavelId,
      criadoEm: followUp.criadoEm,
      atualizadoEm: followUp.atualizadoEm,
    };
  }

  static toResponseList(followUps: FollowUp[]): FollowUpResponse[] {
    return followUps.map((f) => this.toResponse(f));
  }
}
