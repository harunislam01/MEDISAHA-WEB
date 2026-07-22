import { Module } from '@nestjs/common';
import { FinancialsService } from './financials.service';
import { FinancialsController } from './financials.controller';
import { FinancialsRepository } from './financials.repository';

@Module({
  providers: [FinancialsService, FinancialsRepository],
  controllers: [FinancialsController]
})
export class FinancialsModule { }
