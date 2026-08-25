/**
 * @file update-task.dto.ts
 * @description Data Transfer Object for partial updates on task properties.
 */

import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskDto } from './create-task.dto';

export class UpdateTaskDto extends PartialType(CreateTaskDto) {}
