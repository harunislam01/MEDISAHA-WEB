/**
 * @file assign-task.dto.ts
 * @description Göreve çalışan atama isteği için doğrulanmış girdi.
 */

import { IsNotEmpty, IsString } from 'class-validator';

export class AssignTaskDto {
    @IsString()
    @IsNotEmpty({ message: 'Atama için geçerli bir çalışan ID si gereklidir.' })
    employeeId!: string;
}
