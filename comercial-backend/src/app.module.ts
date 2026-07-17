import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './common/auth/auth.module';
import databaseConfig from './config/database.config';
import { ComercialModule } from './modules/comercial/comercial.module';
import { ConexaoMeta } from './modules/comercial/integracoes-meta/entities/conexao-meta.entity';
import { EmpresaProspectada } from './modules/comercial/empresas-prospectadas/entities/empresa-prospectada.entity';
import { EstagioFunil } from './modules/comercial/estagios-funil/entities/estagio-funil.entity';
import { FollowUp } from './modules/comercial/follow-ups/entities/follow-up.entity';
import { Lead } from './modules/comercial/leads/entities/lead.entity';
import { TenantLeitura } from './modules/core/entities/tenant-leitura.entity';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('database.host'),
        port: configService.get<number>('database.port'),
        username: configService.get<string>('database.username'),
        password: configService.get<string>('database.password'),
        database: configService.get<string>('database.name'),
        schema: configService.get<string>('database.schema'),
        entities: [
          EstagioFunil,
          Lead,
          FollowUp,
          ConexaoMeta,
          EmpresaProspectada,
          TenantLeitura,
        ],
        synchronize: configService.get<boolean>('database.synchronize'),
        logging: configService.get<boolean>('database.logging'),
        extra: {
          options: `-c search_path=${configService.get<string>('database.schema')},core,public`,
        },
      }),
    }),
    AuthModule,
    HealthModule,
    ComercialModule,
  ],
})
export class AppModule {}
