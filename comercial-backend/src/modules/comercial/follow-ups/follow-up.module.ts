import { Module } from '@nestjs/common';
import { LeadModule } from '../leads/lead.module';
import { FollowUpController } from './follow-up.controller';
import { FollowUpRepository } from './follow-up.repository';
import { FollowUpService } from './follow-up.service';

@Module({
  imports: [LeadModule],
  controllers: [FollowUpController],
  providers: [FollowUpRepository, FollowUpService],
  exports: [FollowUpRepository, FollowUpService],
})
export class FollowUpModule {}
