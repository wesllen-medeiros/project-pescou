import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnriquecimentoQuotaService } from './enriquecimento-quota.service';

describe('EnriquecimentoQuotaService', () => {
  it('bloqueia quando excede quota por hora', () => {
    const service = new EnriquecimentoQuotaService({
      get: () => '2',
    } as ConfigService);

    service.validarQuota('tenant-1', 1);
    service.validarQuota('tenant-1', 1);
    expect(() => service.validarQuota('tenant-1', 1)).toThrow(
      ForbiddenException,
    );
  });
});
