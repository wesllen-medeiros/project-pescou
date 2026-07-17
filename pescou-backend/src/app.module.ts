import { Module } from '@nestjs/common';

import { ConfigModule, ConfigService } from '@nestjs/config';

import { TypeOrmModule } from '@nestjs/typeorm';

import databaseConfig from './config/database.config';

import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';

import { Tenant } from './modules/tenants/entities/tenant.entity';

import { TenantModule } from './modules/tenants/tenant.module';

import { Usuario } from './modules/usuarios/entities/usuario.entity';

import { UsuarioModule } from './modules/usuarios/usuario.module';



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

        entities: [Tenant, Usuario],

        synchronize: configService.get<boolean>('database.synchronize'),

        logging: configService.get<boolean>('database.logging'),

        extra: {

          options: `-c search_path=${configService.get<string>('database.schema')},public`,

        },

      }),

    }),

    AuthModule,

    HealthModule,

    TenantModule,

    UsuarioModule,

  ],

})

export class AppModule {}
