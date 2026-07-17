import { PorteEmpresa } from '../../../../common/enums/porte-empresa.enum';
import type { EmpresaCatalogoBr } from '../interfaces/catalogo-empresas.interface';

/** Mapeia código de porte da Receita para o enum do Comercial. */
export function mapearPorteReceita(
  porteReceita: string | null | undefined,
): PorteEmpresa | null {
  if (!porteReceita) return null;
  const codigo = String(porteReceita).padStart(2, '0');
  switch (codigo) {
    case '01':
      return PorteEmpresa.MICRO;
    case '03':
      return PorteEmpresa.PEQUENA;
    case '05':
      return PorteEmpresa.GRANDE;
    default:
      return null;
  }
}

export function nomeExibicaoCatalogo(empresa: EmpresaCatalogoBr): string {
  return (
    empresa.nomeFantasia?.trim() ||
    empresa.razaoSocial?.trim() ||
    empresa.cnpj
  );
}
