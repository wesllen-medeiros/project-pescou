import { StatusConexaoMeta } from '../../../../common/enums/status-conexao-meta.enum';
import { ConexaoMeta } from '../entities/conexao-meta.entity';

export interface ConexaoMetaResponse {
  id: string;
  tenantId: string;
  status: string;
  metaAdAccountId: string | null;
  metaPageId: string | null;
  expiraEm: Date | null;
  conectado: boolean;
}

export class ConexaoMetaMapper {
  static toResponse(conexao: ConexaoMeta): ConexaoMetaResponse {
    return {
      id: conexao.id,
      tenantId: conexao.tenantId,
      status: conexao.status,
      metaAdAccountId: conexao.metaAdAccountId,
      metaPageId: conexao.metaPageId,
      expiraEm: conexao.expiraEm,
      conectado: conexao.status === StatusConexaoMeta.CONECTADO,
    };
  }
}
