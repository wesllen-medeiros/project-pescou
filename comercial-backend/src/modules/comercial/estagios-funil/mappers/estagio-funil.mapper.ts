import { EstagioFunil } from '../entities/estagio-funil.entity';

export interface EstagioFunilResponse {
  id: string;
  tenantId: string;
  nome: string;
  ordem: number;
  cor: string | null;
  ativo: boolean;
  estagioFinal: boolean;
}

export class EstagioFunilMapper {
  static toResponse(estagio: EstagioFunil): EstagioFunilResponse {
    return {
      id: estagio.id,
      tenantId: estagio.tenantId,
      nome: estagio.nome,
      ordem: estagio.ordem,
      cor: estagio.cor,
      ativo: estagio.ativo,
      estagioFinal: estagio.estagioFinal,
    };
  }

  static toResponseList(estagios: EstagioFunil[]): EstagioFunilResponse[] {
    return estagios.map((e) => this.toResponse(e));
  }
}

export const ESTAGIOS_FUNIL_PADRAO = [
  { nome: 'Novo', ordem: 1, cor: '#40a9ff', estagioFinal: false },
  { nome: 'Qualificado', ordem: 2, cor: '#0052ff', estagioFinal: false },
  { nome: 'Em contato', ordem: 3, cor: '#00d8ff', estagioFinal: false },
  { nome: 'Proposta', ordem: 4, cor: '#6366f1', estagioFinal: false },
  { nome: 'Fechado (ganho)', ordem: 5, cor: '#22c55e', estagioFinal: true },
  { nome: 'Fechado (perdido)', ordem: 6, cor: '#ef4444', estagioFinal: true },
];
