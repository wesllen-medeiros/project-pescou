import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME ?? 'pescou',
  password: process.env.DB_PASSWORD ?? 'pescou',
  name: process.env.DB_NAME ?? 'pescou',
  schema: process.env.DB_SCHEMA ?? 'comercial',
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: process.env.DB_LOGGING === 'true',
}));
