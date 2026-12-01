/**
 * @file global-exception.filter.ts
 * @description Catches every unhandled exception and returns a consistent JSON error shape.
 * Also prevents internal error details (stack traces, DB error messages) from leaking to the
 * client for unexpected (non-HttpException) errors — important when the system holds patient
 * health data, since verbose error messages can leak schema/internal details to an attacker.
 */

import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import type { Response } from 'express';

/**
 * Bilinen Prisma hata kodlarını anlamlı HTTP yanıtlarına çevirir. Bunlar eskiden "500 beklenmeyen
 * hata" olarak dönüyordu (örn. aynı T.C. kimlik no ile ikinci kayıt denemesi).
 */
const PRISMA_ERROR_MAP: Record<string, { status: number; message: string }> = {
    P2002: { status: HttpStatus.CONFLICT, message: 'Bu bilgilerle kayıtlı bir kayıt zaten mevcut.' },
    P2025: { status: HttpStatus.NOT_FOUND, message: 'İstenen kayıt bulunamadı.' },
    P2003: { status: HttpStatus.BAD_REQUEST, message: 'İlişkili kayıt bulunamadığı için işlem yapılamadı.' },
};

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger('ExceptionFilter');

    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const body = exception.getResponse();

            response.status(status).json(
                typeof body === 'string'
                    ? { statusCode: status, message: body }
                    : { statusCode: status, ...(body as Record<string, unknown>) },
            );
            return;
        }

        const prismaCode = (exception as { code?: unknown } | null)?.code;
        const isPrismaKnownError =
            (exception as { name?: string } | null)?.name === 'PrismaClientKnownRequestError' &&
            typeof prismaCode === 'string';

        if (isPrismaKnownError && PRISMA_ERROR_MAP[prismaCode as string]) {
            const mapped = PRISMA_ERROR_MAP[prismaCode as string];
            response.status(mapped.status).json({ statusCode: mapped.status, message: mapped.message });
            return;
        }

        // Beklenmeyen hata (örn. veritabanı hatası). Detayları sadece sunucu loguna yaz,
        // istemciye genel bir mesaj dön — iç yapı/şema bilgisi dışarı sızmasın.
        this.logger.error('Beklenmeyen hata', exception instanceof Error ? exception.stack : String(exception));
        response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'Sunucuda beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.',
        });
    }
}
