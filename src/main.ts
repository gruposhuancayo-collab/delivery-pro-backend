import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { readFileSync } from 'fs';
import { join } from 'path';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    httpsOptions: {
      key: readFileSync(
        join(
          process.cwd(),
          'certs',
          '192.168.0.145+2-key.pem',
        ),
      ),
      cert: readFileSync(
        join(
          process.cwd(),
          'certs',
          '192.168.0.145+2.pem',
        ),
      ),
    },
  });

  app.enableCors({
    origin: [
      'http://localhost:3001',
      'https://localhost:3001',

      'http://192.168.0.145:3001',
      'https://192.168.0.145:3001',
    ],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Delivery Pro API')
    .setDescription('API Oficial de Delivery Pro ERP')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(
    app,
    config,
  );

  SwaggerModule.setup(
    'api',
    app,
    document,
  );

  await app.listen(3000, '0.0.0.0');

  console.log('===================================');
  console.log('🚀 DELIVERY PRO ERP');
  console.log('===================================');
  console.log(
    'API: https://192.168.0.145:3000',
  );
  console.log(
    'Swagger: https://192.168.0.145:3000/api',
  );
  console.log('===================================');
}

bootstrap();