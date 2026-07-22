import { Module } from '@nestjs/common';
import { InstitutionsService } from './institutions.service';
import { InstitutionsController } from './institutions.controller';
import { PrismaModule } from 'src/database/prisma.module'; // Projenizdeki PrismaModule yoluna göre düzenleyin
import { InstitutionsRepository } from './institutions.repository';

@Module({
    imports: [PrismaModule],
    controllers: [InstitutionsController],
    providers: [InstitutionsService, InstitutionsRepository],
    exports: [InstitutionsService], // Diğer modüller (örneğin çalışan atama/görev modülleri) ileride bu servisi kullanabilsin diye export ediyoruz
})
export class InstitutionsModule { }