import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { EstagioFunilService } from '../modules/comercial/estagios-funil/estagio-funil.service';
import { EstagioFunilRepository } from '../modules/comercial/estagios-funil/estagio-funil.repository';

async function executarSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const logger = new Logger('SeedComercial');
  const estagioFunilService = app.get(EstagioFunilService);
  const estagioFunilRepository = app.get(EstagioFunilRepository);

  let tenantIds: string[] = [];
  const tenantIdEnv = process.env.SEED_TENANT_ID;

  if (tenantIdEnv) {
    tenantIds = [tenantIdEnv];
  } else {
    const tenantsComEstagios = await estagioFunilRepository
      .createQueryBuilder('estagio')
      .select('DISTINCT estagio.tenant_id', 'tenantId')
      .getRawMany<{ tenantId: string }>();
    tenantIds = tenantsComEstagios.map((t) => t.tenantId);
  }

  if (tenantIds.length === 0) {
    logger.warn(
      'Nenhum tenant encontrado. Rode o seed do pescou-backend e defina SEED_TENANT_ID se necessário.',
    );
    await app.close();
    return;
  }

  for (const tenantId of tenantIds) {
    await estagioFunilService.criarEstagiosPadrao(tenantId);
    logger.log(`Estágios padrão garantidos para tenant ${tenantId}`);
  }

  await app.close();
}

void executarSeed();
