import { Module } from '@nestjs/common';
import { ExemploController } from './exemplo.controller';
import { ExemploRepository } from './exemplo.repository';
import { ExemploService } from './exemplo.service';

@Module({
  controllers: [ExemploController],
  providers: [ExemploRepository, ExemploService],
  exports: [ExemploRepository, ExemploService],
})
export class ExemploModule {}
