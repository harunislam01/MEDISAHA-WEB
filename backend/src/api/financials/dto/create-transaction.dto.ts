import { IsString, IsNumber, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { TransactionType } from '@prisma/client';

export class CreateTransactionDto {
    @IsString()
    title!: string;

    @IsNumber()
    amount!: number;

    @IsEnum(TransactionType)
    type!: TransactionType;

    @IsDateString()
    date!: string;

    @IsOptional()
    @IsString()
    description?: string;
}