/**
 * @file create-transaction.dto.ts
 * @description Data Transfer Object for recording financial transactions (income/expense).
 */

import { IsString, IsNumber, IsEnum, IsOptional, IsDateString, Min } from 'class-validator';
import { TransactionType } from '@prisma/client';

export class CreateTransactionDto {
    @IsString()
    title!: string;

    @IsNumber()
    @Min(0.01, { message: 'Tutar 0 dan büyük olmalıdır.' })
    amount!: number;

    @IsEnum(TransactionType, { message: 'İşlem tipi INCOME veya EXPENSE olmalıdır.' })
    type!: TransactionType;

    @IsDateString()
    date!: string;

    @IsOptional()
    @IsString()
    description?: string;
}