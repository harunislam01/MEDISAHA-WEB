/**
 * @file main.ts
 * @description NestJS application entry point, global pipes, CORS, and port configuration.
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';

let cachedApp: any = null;

async function getApp() {
  if (cachedApp) {
    return cachedApp;
  }

  const app = await NestFactory.create(AppModule);

  // CORS ayarları
  app.enableCors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // API prefix
  app.setGlobalPrefix('api');

  // Validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }));

  await app.init();

  cachedApp = app.getHttpAdapter().getInstance();
  return cachedApp;
}

// Vercel serverless handler
export default async function handler(req: any, res: any) {
  const expressApp = await getApp();
  expressApp(req, res);
}

// Local development - sadece Vercel dışında çalıştır
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  getApp().then((expressApp) => {
    const port = process.env.PORT ?? 3000;
    expressApp.listen(port, () => {
      const logger = new Logger('Bootstrap');
      logger.log(`MediSaha backend is running on port ${port}`);
    });
  });
}