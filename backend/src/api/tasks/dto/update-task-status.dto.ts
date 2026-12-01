/**
 * @file update-task-status.dto.ts
 * @description Görev durumu güncellemesi için doğrulanmış girdi. Daha önce body'deki "status"
 * hiç doğrulanmadan veritabanına gönderiliyordu.
 */

import { IsEnum } from 'class-validator';
import { TaskStatus } from '@prisma/client';

export class UpdateTaskStatusDto {
    @IsEnum(TaskStatus, { message: 'Geçerli bir görev durumu seçiniz.' })
    status!: TaskStatus;
}
