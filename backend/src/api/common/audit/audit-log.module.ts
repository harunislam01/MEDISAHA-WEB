/**
 * @file audit-log.module.ts
 * @description Global module exposing AuditLogService across the application.
 */

import { Global, Module } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';

@Global()
@Module({
    providers: [AuditLogService],
    exports: [AuditLogService],
})
export class AuditLogModule { }
