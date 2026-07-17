import { Module, forwardRef } from '@nestjs/common';
import { TenantLeituraRepository } from '../../core/tenant-leitura.repository';
import { EmpresaProspectadaModule } from '../empresas-prospectadas/empresa-prospectada.module';
import { IntegracaoMetaModule } from '../integracoes-meta/integracao-meta.module';
import { LeadModule } from '../leads/lead.module';
import { ClassificacaoIaService } from './classificacao/classificacao-ia.service';
import { GoogleSiteConector } from './conectores/google-site.conector';
import { MetaConector } from './conectores/meta.conector';
import { SiteInstitucionalConector } from './conectores/site-institucional.conector';
import { EnriquecimentoController } from './enriquecimento.controller';
import { EnriquecimentoService } from './enriquecimento.service';
import { EnriquecimentoFilaService } from './jobs/enriquecimento-fila.service';
import { EnriquecimentoQuotaService } from './jobs/enriquecimento-quota.service';
import { EnriquecimentoWorkerService } from './jobs/enriquecimento-worker.service';

@Module({
  imports: [
    EmpresaProspectadaModule,
    LeadModule,
    IntegracaoMetaModule,
  ],
  controllers: [EnriquecimentoController],
  providers: [
    EnriquecimentoService,
    ClassificacaoIaService,
    MetaConector,
    SiteInstitucionalConector,
    GoogleSiteConector,
    EnriquecimentoQuotaService,
    EnriquecimentoFilaService,
    EnriquecimentoWorkerService,
    TenantLeituraRepository,
  ],
  exports: [EnriquecimentoService, EnriquecimentoFilaService],
})
export class EnriquecimentoModule {}
