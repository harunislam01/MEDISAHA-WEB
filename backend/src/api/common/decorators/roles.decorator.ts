import { SetMetadata } from "@nestjs/common";
import { Role } from "@prisma/client";

export const ROLES_KEY = 'roles';
// Bu dekoratör, rotanın üstüne hangi rollerin erişebileceğini etiketlemek için
// kullanılır.
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);