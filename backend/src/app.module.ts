/**
 * @file app.module.ts
 * @description Root application module importing all feature modules and global providers.
 */

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './api/auth/auth.module';
import { TasksModule } from './api/tasks/tasks.module';
import { FinancialsModule } from './api/financials/financials.module';
import { PrismaModule } from './database/prisma.module';
import { InstitutionsModule } from './api/institutions/institutions.module';
import { EmployeesModule } from './api/employees/employees.module';
import { PatientsModule } from './api/patients/patients.module';

@Module({
  imports: [
    AuthModule,
    TasksModule,
    FinancialsModule,
    PrismaModule,
    InstitutionsModule,
    EmployeesModule,
    PatientsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
