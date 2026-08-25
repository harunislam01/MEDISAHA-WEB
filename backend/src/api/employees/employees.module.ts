/**
 * @file employees.module.ts
 * @description Employees module registering controller, service, and repository.
 */

import { Module } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { PrismaModule } from '../../database/prisma.module';
import { EmployeesRepository } from './employees.repository';

@Module({
    imports: [PrismaModule],
    controllers: [EmployeesController],
    providers: [EmployeesService, EmployeesRepository],
    exports: [EmployeesService],
})
export class EmployeesModule { }