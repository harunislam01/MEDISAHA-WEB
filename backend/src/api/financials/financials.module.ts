import { Module } from '@nestjs/common';
import { FinancialsController } from './financials.controller';
import { FinancialsService } from './financials.service';
import { FinancialsRepository } from './financials.repository';
// PrismaService'in projedeki konumuna göre import yolunu kontrol et
import { PrismaService } from '../../database/prisma.service';

@Module({
  controllers: [FinancialsController],
  providers: [FinancialsService, FinancialsRepository, PrismaService],
})
export class FinancialsModule { }