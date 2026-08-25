/**
 * @file auth.guard.ts
 * @description NestJS guard for validating JWT authentication tokens on protected routes.
 */

import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedRequest, JwtPayload } from '../types/authenticated-request.interface';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const token = this.extractTokenFromHeader(request);

        if (!token) {
            throw new UnauthorizedException('Bu işlem için giriş yapmanız gerekiyor.');
        }

        try {
            const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
                secret: process.env.JWT_SECRET,
            });

            request.user = payload;
        } catch {
            throw new UnauthorizedException('Geçersiz veya süresi dolmuş token.');
        }

        return true;
    }

    private extractTokenFromHeader(request: AuthenticatedRequest): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}
