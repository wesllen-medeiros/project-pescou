import { Module } from '@nestjs/common';
import { CatalogoEmpresasBrModule } from '../catalogo-empresas-br/catalogo-empresas-br.module';
import { EmpresaProspectadaModule } from '../empresas-prospectadas/empresa-prospectada.module';
import { EnriquecimentoModule } from '../enriquecimento/enriquecimento.module';
import { EstagioFunilModule } from '../estagios-funil/estagio-funil.module';
import { LeadModule } from '../leads/lead.module';
import { AiComercialController } from './ai-comercial.controller';
import { AiComercialService } from './ai-comercial.service';

@Module({
  imports: [
    LeadModule,
    EstagioFunilModule,
    EmpresaProspectadaModule,
    EnriquecimentoModule,
    CatalogoEmpresasBrModule,
  ],
  controllers: [AiComercialController],
  providers: [AiComercialService],
})
export class AiComercialModule {}
