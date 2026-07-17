import { Module } from '@nestjs/common';
import { ConexaoMetaRepository } from './conexao-meta.repository';
import { IntegracaoMetaController } from './integracao-meta.controller';
import { IntegracaoMetaService } from './integracao-meta.service';

@Module({
  controllers: [IntegracaoMetaController],
  providers: [ConexaoMetaRepository, IntegracaoMetaService],
  exports: [ConexaoMetaRepository, IntegracaoMetaService],
})
export class IntegracaoMetaModule {}
