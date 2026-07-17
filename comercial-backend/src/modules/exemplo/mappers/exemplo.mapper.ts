import { ExemploItem } from '../entities/exemplo-item.entity';

export interface ExemploItemResponse {
  id: string;
  tenantId: string;
  titulo: string;
  descricao: string | null;
  criadoEm: Date;
  atualizadoEm: Date;
}

export class ExemploMapper {
  static toResponse(item: ExemploItem): ExemploItemResponse {
    return {
      id: item.id,
      tenantId: item.tenantId,
      titulo: item.titulo,
      descricao: item.descricao,
      criadoEm: item.criadoEm,
      atualizadoEm: item.atualizadoEm,
    };
  }

  static toResponseList(itens: ExemploItem[]): ExemploItemResponse[] {
    return itens.map((item) => this.toResponse(item));
  }
}
