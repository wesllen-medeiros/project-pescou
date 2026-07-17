import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './common/auth/auth.module';
import databaseConfig from './config/database.config';
import { ExemploItem } from './modules/exemplo/entities/exemplo-item.entity';
import { ExemploModule } from './modules/exemplo/exemplo.module';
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
        entities: [ExemploItem],
        synchronize: configService.get<boolean>('database.synchronize'),
        logging: configService.get<boolean>('database.logging'),
        extra: {
          options: `-c search_path=${configService.get<string>('database.schema')},public`,
        },
      }),
    }),
    AuthModule,
    HealthModule,
    ExemploModule,
  ],
})
export class AppModule {}
