import { Module } from '@nestjs/common';
import { EstagioFunilController } from './estagio-funil.controller';
import { EstagioFunilRepository } from './estagio-funil.repository';
import { EstagioFunilService } from './estagio-funil.service';

@Module({
  controllers: [EstagioFunilController],
  providers: [EstagioFunilRepository, EstagioFunilService],
  exports: [EstagioFunilRepository, EstagioFunilService],
})
export class EstagioFunilModule {}
