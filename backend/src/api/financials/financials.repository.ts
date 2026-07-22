import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';

@Injectable()
export class FinancialsRepository {
    constructor(private readonly prisma: PrismaService) { }
    // Veritabanı işlemleri buraya gelecek
}