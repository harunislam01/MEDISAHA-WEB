import { SetMetadata } from "@nestjs/common";
import { UserRole } from "./dto/auth.dto";

export const ROLES_KEY = 'roles';
// Bu dekoratör, rotanın üstüne hangi rollerin erişebileceğini etiketlemek için
// kullanılır.
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);