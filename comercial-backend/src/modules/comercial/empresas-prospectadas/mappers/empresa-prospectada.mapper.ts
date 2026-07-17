import { EmpresaProspectada } from '../entities/empresa-prospectada.entity';

export interface EmpresaProspectadaResponse {
  id: string;
  tenantId: string;
  cnpj: string | null;
  nome: string;
  siteUrl: string | null;
  email: string | null;
  telefone: string | null;
  cidade: string | null;
  estado: string | null;
  regiao: string | null;
  categoria: string | null;
  subcategoria: string | null;
  ramo: string | null;
  tipoEmpresa: string | null;
  porte: string | null;
  dadosRedes: Record<string, unknown>;
  scoreFit: number | null;
  justificativaFit: string | null;
  statusEnriquecimento: string;
  fontesConsultadas: string[];
  origem: string;
  leadId: string | null;
  enriquecidoEm: Date | null;
  criadoEm: Date;
  atualizadoEm: Date;
}

export class EmpresaProspectadaMapper {
  static toResponse(
    empresa: EmpresaProspectada,
  ): EmpresaProspectadaResponse {
    return {
      id: empresa.id,
      tenantId: empresa.tenantId,
      cnpj: empresa.cnpj ?? null,
      nome: empresa.nome,
      siteUrl: empresa.siteUrl,
      email: empresa.email,
      telefone: empresa.telefone,
      cidade: empresa.cidade,
      estado: empresa.estado,
      regiao: empresa.regiao,
      categoria: empresa.categoria,
      subcategoria: empresa.subcategoria,
      ramo: empresa.ramo,
      tipoEmpresa: empresa.tipoEmpresa,
      porte: empresa.porte,
      dadosRedes: empresa.dadosRedes ?? {},
      scoreFit: empresa.scoreFit,
      justificativaFit: empresa.justificativaFit,
      statusEnriquecimento: empresa.statusEnriquecimento,
      fontesConsultadas: empresa.fontesConsultadas ?? [],
      origem: empresa.origem,
      leadId: empresa.leadId,
      enriquecidoEm: empresa.enriquecidoEm,
      criadoEm: empresa.criadoEm,
      atualizadoEm: empresa.atualizadoEm,
    };
  }

  static toResponseList(
    empresas: EmpresaProspectada[],
  ): EmpresaProspectadaResponse[] {
    return empresas.map((empresa) => this.toResponse(empresa));
  }
}
