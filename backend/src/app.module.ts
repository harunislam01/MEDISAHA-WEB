import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { FinancialsModule } from './financials/financials.module';

@Module({
  imports: [AuthModule, TasksModule, FinancialsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
