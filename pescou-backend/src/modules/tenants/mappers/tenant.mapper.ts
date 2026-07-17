import { Tenant } from '../entities/tenant.entity';

export interface TenantResponse {
  id: string;
  nome: string;
  ramo: string;
  modulosHabilitados: string[];
  ativo: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}

export class TenantMapper {
  static toResponse(tenant: Tenant): TenantResponse {
    return {
      id: tenant.id,
      nome: tenant.nome,
      ramo: tenant.ramo,
      modulosHabilitados: tenant.modulosHabilitados,
      ativo: tenant.ativo,
      criadoEm: tenant.criadoEm,
      atualizadoEm: tenant.atualizadoEm,
    };
  }

  static toResponseList(tenants: Tenant[]): TenantResponse[] {
    return tenants.map((tenant) => this.toResponse(tenant));
  }
}
