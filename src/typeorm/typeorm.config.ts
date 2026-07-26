import * as dotenv from 'dotenv';
import * as path from 'path';
import { DataSource } from 'typeorm';

if (process.env.NODE_ENV !== 'production') {
  try {
    const envFile = process.env.NODE_ENV === 'development' ? '.env' : '.env';
    const envPath = path.resolve(process.cwd(), envFile);
    dotenv.config({ path: envPath });
    console.log(`Loaded environment from: ${envFile}`);
  } catch (error) {
    console.log('dotenv not loaded (production environment)');
  }
}

export const stringToBoolean = (value: string | boolean) => {
  try {
    return Boolean(JSON.parse(`${value}`));
  } catch (error) {
    console.error(`Error parsing value to boolean: ${value}`, error);
    return false;
  }
};

const port = Number(process.env.TYPEORM_PORT ?? 5432);
export const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  host: process.env.TYPEORM_HOST,
  port: port,
  username: process.env.TYPEORM_USERNAME,
  password: process.env.TYPEORM_PASSWORD,
  database: process.env.TYPEORM_DATABASE,
  ssl: stringToBoolean(process.env.TYPEORM_SSL),

  logging: stringToBoolean(process.env.TYPEORM_LOGGING),

  entities: [__dirname + '/../entities/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],

  extra: {
    ssl: stringToBoolean(process.env.TYPEORM_SSL)
      ? {
        rejectUnauthorized: stringToBoolean(
          process.env.TYPEORM_SSL_REJECT_UNAUTHORIZED,
        ),
      }
      : null,
  },
});
