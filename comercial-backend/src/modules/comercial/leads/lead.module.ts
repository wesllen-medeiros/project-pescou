import { Module } from '@nestjs/common';
import { EstagioFunilModule } from '../estagios-funil/estagio-funil.module';
import { LeadController } from './lead.controller';
import { LeadRepository } from './lead.repository';
import { LeadService } from './lead.service';

@Module({
  imports: [EstagioFunilModule],
  controllers: [LeadController],
  providers: [LeadRepository, LeadService],
  exports: [LeadRepository, LeadService],
})
export class LeadModule {}
