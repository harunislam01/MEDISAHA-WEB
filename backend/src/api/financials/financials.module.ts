/**
 * @file financials.module.ts
 * @description Financials module registering controller, service, and repository.
 */

import { Module } from '@nestjs/common';
import { FinancialsController } from './financials.controller';
import { FinancialsService } from './financials.service';
import { FinancialsRepository } from './financials.repository';
import { PrismaModule } from '../../database/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [FinancialsController],
  providers: [FinancialsService, FinancialsRepository],
  exports: [FinancialsService],
})
export class FinancialsModule { }