import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS for Flutter app
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      'capacitor://localhost',
      'http://localhost',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  });

  // API prefix
  app.setGlobalPrefix('api/v1');

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║   Forever Foundation Charitable Trust - API Server        ║
  ║                                                           ║
  ║   Server running on: http://localhost:${port}               ║
  ║   API Prefix: /api/v1                                     ║
  ║                                                           ║
  ║   Endpoints:                                              ║
  ║   - GET  /api/v1/auth/health     (Health check)           ║
  ║   - GET  /api/v1/campaigns       (List campaigns)         ║
  ║   - GET  /api/v1/campaigns/:id   (Campaign details)       ║
  ║   - POST /api/v1/donations       (Initiate donation)      ║
  ║   - GET  /api/v1/volunteers      (List missions)          ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
}

bootstrap();
