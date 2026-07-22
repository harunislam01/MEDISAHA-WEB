import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private jwtService: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<Request>();
        const token = this.extractTokenFromHeader(request);

        // A. Token yoksa kapıyı kapat
        if (!token) {
            throw new UnauthorizedException('Bu işlem için giriş yapmanız gerekiyor.');
        }

        try {
            // B. Token'ı .env'deki gizli şifreyle doğrula
            const payload = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET,
            });

            // C. Mentor notu: "request içine user ekle"
            // Token geçerliyse içindeki bilgileri (id, email, role) request nesnesine gömüyoruz.
            // Böylece içerideki controller'lar kimin istek attığını şifre çözmekle uğraşmadan şak diye bilecek.
            request['user'] = payload;
        } catch {
            throw new UnauthorizedException('Geçersiz veya süresi dolmuş token.');
        }

        return true;
    }

    // Gelen istek başlığından (Authorization: Bearer <token>) token'ı cımbızla çeken yardımcı fonksiyon
    private extractTokenFromHeader(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}