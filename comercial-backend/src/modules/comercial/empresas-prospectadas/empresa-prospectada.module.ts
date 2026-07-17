import { Module } from '@nestjs/common';
import { EstagioFunilModule } from '../estagios-funil/estagio-funil.module';
import { LeadModule } from '../leads/lead.module';
import { EmpresaProspectadaController } from './empresa-prospectada.controller';
import { EmpresaProspectadaRepository } from './empresa-prospectada.repository';
import { EmpresaProspectadaService } from './empresa-prospectada.service';

@Module({
  imports: [LeadModule, EstagioFunilModule],
  controllers: [EmpresaProspectadaController],
  providers: [EmpresaProspectadaRepository, EmpresaProspectadaService],
  exports: [EmpresaProspectadaRepository, EmpresaProspectadaService],
})
export class EmpresaProspectadaModule {}
