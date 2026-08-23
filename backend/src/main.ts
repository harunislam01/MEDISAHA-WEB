import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Enable CORS for frontend integration
  app.enableCors();

  // Global validation pipeline: enforces DTO rules on incoming requests
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strip properties not defined in the DTO
    transform: true, // Auto-transform payloads to DTO class instances
  }));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`MediSaha backend is running on port ${port}`);
}
bootstrap();
