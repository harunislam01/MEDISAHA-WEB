import { Request } from 'express';
import { Role } from '@prisma/client';

/** JWT payload shape — mirrors what AuthService signs into the token */
export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  institutionId: string | null;
}

/** Express Request extended with the authenticated user attached by AuthGuard */
export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}
