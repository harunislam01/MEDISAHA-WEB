/**
 * @file institutions.module.ts
 * @description Institutions module registering controller, service, and repository.
 */

import { Module } from '@nestjs/common';
import { InstitutionsService } from './institutions.service';
import { InstitutionsController } from './institutions.controller';
import { PrismaModule } from '../../database/prisma.module';
import { InstitutionsRepository } from './institutions.repository';

@Module({
    imports: [PrismaModule],
    controllers: [InstitutionsController],
    providers: [InstitutionsService, InstitutionsRepository],
    exports: [InstitutionsService],
})
export class InstitutionsModule { }