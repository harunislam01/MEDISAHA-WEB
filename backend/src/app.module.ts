import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { FinancialsModule } from './financials/financials.module';
import { PrismaModule } from 'prisma/prisma.module';
import { InstitutionsModule } from './institutions/institutions.module';

@Module({
  imports: [
    AuthModule,
    TasksModule,
    FinancialsModule,
    PrismaModule,
    InstitutionsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})

export class AppModule { }
