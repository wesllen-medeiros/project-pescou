import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ContagemQuota {
  total: number;
  janelaInicio: number;
}

@Injectable()
export class EnriquecimentoQuotaService {
  private readonly contagemPorTenant = new Map<string, ContagemQuota>();
  private readonly limitePorHora: number;
  private readonly janelaMs = 60 * 60 * 1000;

  constructor(private readonly configService: ConfigService) {
    this.limitePorHora = Number(
      this.configService.get<string>('ENRIQUECIMENTO_QUOTA_HORA') ?? '100',
    );
  }

  validarQuota(tenantId: string, quantidade = 1): void {
    const agora = Date.now();
    const atual = this.contagemPorTenant.get(tenantId);

    if (!atual || agora - atual.janelaInicio > this.janelaMs) {
      this.contagemPorTenant.set(tenantId, {
        total: quantidade,
        janelaInicio: agora,
      });
      return;
    }

    if (atual.total + quantidade > this.limitePorHora) {
      throw new ForbiddenException(
        `Quota de enriquecimento excedida (${this.limitePorHora}/hora).`,
      );
    }

    atual.total += quantidade;
  }

  reiniciar(tenantId: string): void {
    this.contagemPorTenant.delete(tenantId);
  }
}
