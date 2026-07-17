export interface ResultadoExtracao {
  fonte: string;
  sucesso: boolean;
  dados: Record<string, unknown>;
  erro?: string;
}

export interface ConectorExtracao {
  readonly nome: string;
  extrair(
    contexto: ContextoExtracao,
  ): Promise<ResultadoExtracao>;
}

export interface ContextoExtracao {
  tenantId: string;
  nome: string;
  siteUrl?: string | null;
  metaPageId?: string | null;
  metaAccessToken?: string | null;
}
