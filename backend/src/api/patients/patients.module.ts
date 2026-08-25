/**
 * @file patients.module.ts
 * @description Module configuring patient endpoints, service, and data repository.
 */

import { Module } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';
import { PrismaModule } from '../../database/prisma.module';
import { PatientsRepository } from './patients.repository';

@Module({
  imports: [PrismaModule],
  controllers: [PatientsController],
  providers: [PatientsService, PatientsRepository],
  exports: [PatientsService],
})
export class PatientsModule { }
