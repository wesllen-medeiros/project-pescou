import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmpresaProspectadaModule } from '../empresas-prospectadas/empresa-prospectada.module';
import { CatalogoEmpresasBigQueryRepository } from './catalogo-empresas-bigquery.repository';
import { CatalogoEmpresasController } from './catalogo-empresas.controller';
import { CatalogoEmpresasLocalRepository } from './catalogo-empresas-local.repository';
import { CatalogoEmpresasService } from './catalogo-empresas.service';
import { CATALOGO_EMPRESAS_REPOSITORY } from './catalogo-empresas.tokens';

@Module({
  imports: [EmpresaProspectadaModule],
  controllers: [CatalogoEmpresasController],
  providers: [
    CatalogoEmpresasLocalRepository,
    CatalogoEmpresasBigQueryRepository,
    CatalogoEmpresasService,
    {
      provide: CATALOGO_EMPRESAS_REPOSITORY,
      inject: [
        ConfigService,
        CatalogoEmpresasLocalRepository,
        CatalogoEmpresasBigQueryRepository,
      ],
      useFactory: (
        config: ConfigService,
        local: CatalogoEmpresasLocalRepository,
        bigquery: CatalogoEmpresasBigQueryRepository,
      ) => {
        const modo = (
          config.get<string>('CATALOGO_EMPRESAS_MODE') ?? 'local'
        ).toLowerCase();
        return modo === 'bigquery' ? bigquery : local;
      },
    },
  ],
  exports: [CatalogoEmpresasService, CATALOGO_EMPRESAS_REPOSITORY],
})
export class CatalogoEmpresasBrModule {}
