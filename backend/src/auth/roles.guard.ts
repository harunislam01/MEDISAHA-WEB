import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "./roles.decorator";
import { UserRole } from "./dto/auth.dto";
import { Observable } from "rxjs";

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        // Rotanın üstünde @Roles etiketi var mı diye bakıyoruz
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // Eğer rotada herhangi bir rol kısıtlaması yoksa herkes girebilir, true dön.
        if (!requiredRoles) {
            return true;
        }

        // İstek atan kullanıcının bilgilerini alıyoruz (AuthGuard bunu request'e eklemişti)
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.role) {
            throw new ForbiddenException('Bu işlem için yetkiniz bulunmuyor.');
        }
        // Kullanıcının rolü, rotanın izin verdiği rollerden biri mi?
        const hasRole = requiredRoles.includes(user.role);

        if (!hasRole) {
            // Rest API standart hata formatına yaklaşmak için:
            throw new ForbiddenException(`Bu sayfaya sadece [${requiredRoles.join(', ')}] rolleri erişebilir.`);
        }

        return true;
    }
}