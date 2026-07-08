import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Frontend geçişi için CORS'u açık bırakıyoruz
  app.enableCors();

  // Gelen istekleri DTO'daki kurallara göre denetleyen resmi NestJS boru hattı
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // DTO dışında gönderilen gereksiz alanları istekten eler
    transform: true, // Gelen verileri otomatik olarak DTO sınıflarına dönüştürür
  }));

  await app.listen(process.env.PORT ?? 3000);
  console.log('MediSaha Backend Class-Validator Korumasıyla 3000 Portunda Hazır! 🚀');
}
bootstrap();
