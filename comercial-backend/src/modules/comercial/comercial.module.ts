import { Module } from '@nestjs/common';
import { AiComercialModule } from './ai/ai-comercial.module';
import { AnalyticsComercialModule } from './analytics-comercial/analytics-comercial.module';
import { CatalogoEmpresasBrModule } from './catalogo-empresas-br/catalogo-empresas-br.module';
import { EmpresaProspectadaModule } from './empresas-prospectadas/empresa-prospectada.module';
import { EnriquecimentoModule } from './enriquecimento/enriquecimento.module';
import { EstagioFunilModule } from './estagios-funil/estagio-funil.module';
import { FollowUpModule } from './follow-ups/follow-up.module';
import { IntegracaoMetaModule } from './integracoes-meta/integracao-meta.module';
import { LeadModule } from './leads/lead.module';

@Module({
  imports: [
    EstagioFunilModule,
    LeadModule,
    FollowUpModule,
    IntegracaoMetaModule,
    AnalyticsComercialModule,
    EmpresaProspectadaModule,
    CatalogoEmpresasBrModule,
    EnriquecimentoModule,
    AiComercialModule,
  ],
  exports: [
    EstagioFunilModule,
    EmpresaProspectadaModule,
    CatalogoEmpresasBrModule,
    EnriquecimentoModule,
  ],
})
export class ComercialModule {}
