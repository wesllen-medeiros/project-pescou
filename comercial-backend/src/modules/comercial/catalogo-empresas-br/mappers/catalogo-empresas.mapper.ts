import type { EmpresaCatalogoBr } from '../interfaces/catalogo-empresas.interface';

export interface EmpresaCatalogoResponse {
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
  endereco: string | null;
}

export class CatalogoEmpresasMapper {
  static toResponse(empresa: EmpresaCatalogoBr): EmpresaCatalogoResponse {
    const partes = [
      empresa.logradouro,
      empresa.numero,
      empresa.bairro,
      empresa.municipio,
      empresa.uf,
      empresa.cep,
    ].filter(Boolean);

    return {
      cnpj: empresa.cnpj,
      razaoSocial: empresa.razaoSocial,
      nomeFantasia: empresa.nomeFantasia,
      situacaoCadastral: empresa.situacaoCadastral,
      cnaePrincipal: empresa.cnaePrincipal,
      uf: empresa.uf,
      municipio: empresa.municipio,
      email: empresa.email,
      telefone: empresa.telefone,
      porte: empresa.porte,
      endereco: partes.length ? partes.join(', ') : null,
    };
  }

  static toResponseList(
    empresas: EmpresaCatalogoBr[],
  ): EmpresaCatalogoResponse[] {
    return empresas.map((e) => this.toResponse(e));
  }
}
