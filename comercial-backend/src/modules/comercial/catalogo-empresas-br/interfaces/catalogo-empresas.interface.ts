export interface EmpresaCatalogoBr {
  cnpj: string;
  razaoSocial: string | null;
  nomeFantasia: string | null;
  situacaoCadastral: string;
  cnaePrincipal: string | null;
  uf: string | null;
  municipio: string | null;
  email: string | null;
  telefone: string | null;
  porte: string | null;
  logradouro: string | null;
  numero: string | null;
  bairro: string | null;
  cep: string | null;
  capitalSocial: string | null;
}

export interface FiltrosCatalogoEmpresas {
  uf?: string;
  /** Prefixo único de CNAE (ex.: "62" ou "6201"). */
  cnae?: string;
  /** Vários prefixos (OR). Útil para segmentação por ramo. */
  cnaePrefixos?: string[];
  porte?: string;
  municipio?: string;
  busca?: string;
  limite?: number;
  offset?: number;
}

export interface CatalogoEmpresasRepositoryPort {
  buscar(filtros: FiltrosCatalogoEmpresas): Promise<EmpresaCatalogoBr[]>;
  buscarPorCnpj(cnpj: string): Promise<EmpresaCatalogoBr | null>;
}
