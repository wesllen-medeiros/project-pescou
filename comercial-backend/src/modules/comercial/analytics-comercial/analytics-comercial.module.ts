import { Module } from '@nestjs/common';
import { EstagioFunilModule } from '../estagios-funil/estagio-funil.module';
import { FollowUpModule } from '../follow-ups/follow-up.module';
import { LeadModule } from '../leads/lead.module';
import { AnalyticsComercialController } from './analytics-comercial.controller';
import { AnalyticsComercialService } from './analytics-comercial.service';

@Module({
  imports: [LeadModule, EstagioFunilModule, FollowUpModule],
  controllers: [AnalyticsComercialController],
  providers: [AnalyticsComercialService],
})
export class AnalyticsComercialModule {}
