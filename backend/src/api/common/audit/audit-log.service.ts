/**
 * @file audit-log.service.ts
 * @description Tamper-evident audit trail service. Sağlık Bilgi Yönetim Sistemleri Hakkında
 * Yönetmelik'in öngördüğü "Sağlıkta Minimum Loglama Standardı" ile KVKK'nın hesap verebilirlik
 * ilkesine yönelik asgari bir iz kaydı mekanizması sağlar. Kayıtlar yalnızca eklenir; hiçbir
 * serviste audit_logs tablosu için update/delete operasyonu kullanılmamalıdır.
 */

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

export interface AuditLogEntry {
    action: string;
    actorUserId?: string;
    actorEmail?: string;
    actorRole?: string;
    institutionId?: string | null;
    targetType?: string;
    targetId?: string;
    metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditLogService {
    private readonly logger = new Logger(AuditLogService.name);

    constructor(private readonly prisma: PrismaService) { }

    /**
     * Bir denetim kaydı yazar. Kasıtlı olarak hata fırlatmaz: loglama katmanındaki bir
     * sorun (ör. geçici DB kesintisi) asıl iş akışını (ör. giriş işlemini) bloklamamalıdır.
     * Hata durumunda sadece sunucu loguna düşer.
     */
    async record(entry: AuditLogEntry): Promise<void> {
        try {
            await this.prisma.auditLog.create({
                data: {
                    action: entry.action,
                    actorUserId: entry.actorUserId,
                    actorEmail: entry.actorEmail,
                    actorRole: entry.actorRole,
                    institutionId: entry.institutionId ?? undefined,
                    targetType: entry.targetType,
                    targetId: entry.targetId,
                    metadata: entry.metadata as any,
                },
            });
        } catch (error) {
            this.logger.error(`Audit log yazılamadı: ${entry.action}`, error as Error);
        }
    }
}
