import { ClassSerializerInterceptor, INestApplication } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as bodyParser from 'body-parser';
import { getFromContainer, MetadataStorage } from 'class-validator';
import { validationMetadatasToSchemas } from 'class-validator-jsonschema';
import * as dotenv from 'dotenv';
import {
  addTransactionalDataSource,
  initializeTransactionalContext,
} from 'typeorm-transactional';
import { AppModule } from './app.module';
import { getExcludePrefixRoutes, GLOBAL_PREFIX } from './common/constants';
import { configEnv } from './config/env';
import {
  LogInterceptor,
  ResolvePromisesInterceptor,
} from './system/interceptors';
import { ValidatePipe } from './system/pipe';
import { dataSource } from './typeorm';

dotenv.config();

const configSwagger = (app: INestApplication) => {
  const { SWAGGER_TITLE, SWAGGER_DESCRIPTION, SWAGGER_VERSION } = configEnv();

  const options = new DocumentBuilder()
    .setTitle(SWAGGER_TITLE)
    .setDescription(SWAGGER_DESCRIPTION)
    .setVersion(SWAGGER_VERSION)
    .addSecurity('bearer', {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    })
    .addApiKey(
      {
        type: 'apiKey',
        name: 'tokenid',
        in: 'header',
      },
      'tokenid',
    )
    .build();

  const document = SwaggerModule.createDocument(app, options, {});
  const metadatas = (getFromContainer(MetadataStorage) as any)
    .validationMetadatas;
  const targetSchemas = document.components.schemas || {};
  const schemasBinding = validationMetadatasToSchemas(metadatas) || {};

  Object.keys(schemasBinding).forEach((key) => {
    const value = schemasBinding[key];
    if (!targetSchemas[key]) {
      targetSchemas[key] = value as (typeof targetSchemas)[string];
    } else {
      const targetValue = targetSchemas[key];
      if ('properties' in targetValue && targetValue.properties) {
        Object.assign(targetValue.properties, value.properties);
        targetValue.required = value.required;
      }
    }
  });
  document.components.schemas = Object.assign({}, targetSchemas);
  SwaggerModule.setup('swagger', app, document);
};

const bootstrap = async () => {
  if (!process.env.SYSADMIN_PASSWORD) {
    console.error(
      'Thiếu SYSADMIN_PASSWORD. Đặt một chuỗi dài, ngẫu nhiên rồi khởi động lại.',
    );
    process.exit(1);
  }
  initializeTransactionalContext();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    cors: { origin: '*' },
  });
  const port = process.env.PORT || 3000;
  app.setGlobalPrefix(GLOBAL_PREFIX.API, { exclude: getExcludePrefixRoutes() });
  app.useGlobalPipes(
    new ValidatePipe({
      whitelist: false,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(
    new ResolvePromisesInterceptor(),
    new ClassSerializerInterceptor(app.get(Reflector)),
  );
  app.useGlobalInterceptors(new LogInterceptor());

  addTransactionalDataSource(dataSource);

  app.use(bodyParser.json({ limit: '20mb' }));
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const compression = require('compression');
    app.use(compression());
  } catch {
    console.warn('Gói compression chưa cài — JSON sẽ không gzip ở app layer');
  }

  app.set('trust proxy', true);

  configSwagger(app);

  const server = app.getHttpServer();
  server.keepAliveTimeout = 605 * 1000;
  server.headersTimeout = 606 * 1000;

  await app.listen(port);

  console.log(
    `Server start on port ${port}. Open http://localhost:${port} to see results`,
  );
  console.log(`API DOCUMENT Open http://localhost:${port}/swagger`);
  console.log('TIMEZONE: ', process.env.TZ);
};

bootstrap();
