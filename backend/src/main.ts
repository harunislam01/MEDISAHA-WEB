/**
 * @file main.ts
 * @description NestJS application entry point, global pipes, CORS, and port configuration.
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';

const logger = new Logger('Bootstrap');

// CORS, env değişkeninden okunan açık bir köken (origin) listesiyle çalışır.
// "origin: true + credentials: true" kombinasyonu, herhangi bir sitenin kullanıcı adına
// API'ye istek atmasına izin veren bilinen bir yanlış yapılandırmadır; bu yüzden joker (*)
// kabul edilmez. Production'da CORS_ALLOWED_ORIGINS mutlaka frontend adresine ayarlanmalıdır.
const configuredOrigins = (
  process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, '')) // sondaki "/" CORS eşleşmesini bozar
  .filter(Boolean);

if (configuredOrigins.includes('*')) {
  throw new Error(
    'CORS_ALLOWED_ORIGINS içinde "*" kullanılamaz. Frontend adresini açıkça yazın (örn. https://medisaha.vercel.app).',
  );
}

// Geliştirme ortamında Vite 5173 doluysa otomatik olarak 5174'e geçer; bu yüzden iki
// yerel köken de varsayılan olarak izinlidir. Production'da yalnızca CORS_ALLOWED_ORIGINS geçerlidir.
const DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:5174'];
const allowedOrigins = [
  ...new Set([
    ...configuredOrigins,
    ...(process.env.NODE_ENV === 'production' ? [] : DEV_ORIGINS),
  ]),
];

async function createNestApp() {
  const app = await NestFactory.create(AppModule);

  // Railway/Vercel/Render gibi platformlarda uygulama bir ters proxy'nin arkasındadır.
  // Bu ayar olmadan req.ip her zaman proxy'nin IP'si olur ve giriş denemesi hız sınırı
  // (dakikada 5) TÜM kullanıcılar için ortak sayılırdı — yani birkaç kullanıcı herkesi kilitleyebilirdi.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  // Temel HTTP güvenlik başlıkları (X-Content-Type-Options, X-Frame-Options, HSTS vb.)
  app.use(helmet());

  app.enableCors({
    origin: allowedOrigins,
    credentials: true, // frontend çerez/token gönderebilsin; bu yüzden "*" kullanılamaz
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  return app;
}

// Vercel serverless handler (Railway/yerel çalıştırmada kullanılmaz)
let cachedHandler: any = null;
export default async function handler(req: any, res: any) {
  if (!cachedHandler) {
    const app = await createNestApp();
    await app.init();
    cachedHandler = app.getHttpAdapter().getInstance();
  }
  cachedHandler(req, res);
}

async function bootstrap() {
  const app = await createNestApp();
  app.enableShutdownHooks(); // Railway yeniden deploy ederken veritabanı bağlantısı düzgün kapansın
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  logger.log(`MediSaha backend is running on port ${port}`);
  logger.log(`İzin verilen CORS kökenleri: ${allowedOrigins.join(', ')}`);
}

// Local development ve Railway - sadece Vercel (serverless) dışında çalıştır
if (!process.env.VERCEL) {
  bootstrap().catch((error) => {
    logger.error(
      'Uygulama başlatılamadı',
      error instanceof Error ? error.stack : String(error),
    );
    process.exit(1);
  });
}
