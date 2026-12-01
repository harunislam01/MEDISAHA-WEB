/**
 * @file app.module.ts
 * @description Root application module importing all feature modules and global providers.
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './api/auth/auth.module';
import { TasksModule } from './api/tasks/tasks.module';
import { FinancialsModule } from './api/financials/financials.module';
import { PrismaModule } from './database/prisma.module';
import { InstitutionsModule } from './api/institutions/institutions.module';
import { EmployeesModule } from './api/employees/employees.module';
import { PatientsModule } from './api/patients/patients.module';
import { AuditLogModule } from './api/common/audit/audit-log.module';
import { GlobalExceptionFilter } from './api/common/filters/global-exception.filter';

@Module({
  imports: [
    // .env dosyası uygulama başlarken (modül tanımlarından önce) okunur ve tüm modüllerde
    // ConfigService üzerinden erişilebilir olur. Bu olmadan JWT_SECRET gibi değerler
    // NestJS tarafından görülmez.
    ConfigModule.forRoot({ isGlobal: true }),
    // YENİ: Brute-force girişimlerine karşı hız sınırlama altyapısı. Varsayılan olarak
    // dakikada 20 istek — asıl kısıtlama AuthController'da login uç noktasına özel
    // ve daha sıkı bir @Throttle() ile uygulanır (bkz. auth.controller.ts).
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),
    AuditLogModule,
    AuthModule,
    TasksModule,
    FinancialsModule,
    PrismaModule,
    InstitutionsModule,
    EmployeesModule,
    PatientsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // YENİ: Tüm hataları tutarlı bir JSON formatında döner ve beklenmeyen (örn. veritabanı)
    // hatalarının iç detaylarının istemciye sızmasını engeller.
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
  ],
})
export class AppModule {}
