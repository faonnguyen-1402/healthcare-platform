import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: [
      'http://localhost:8081',
      'http://127.0.0.1:8081',

      'http://localhost:3001',
      'http://127.0.0.1:3001',
    ],

    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    allowedHeaders: ['Content-Type', 'Authorization'],

    credentials: true,
  });

  await app.listen(3000);

  console.log('Healthcare Backend running at http://localhost:3000');
}

bootstrap();
