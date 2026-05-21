import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import {
  AuthService,
  type AuthenticatedUser,
} from '../../modules/auth/auth.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

const COOKIE_NAMES = [
  'better-auth.session_token',
  '__Secure-better-auth.session_token',
];

type RequestWithUser = Omit<Request, 'cookies'> & {
  user?: AuthenticatedUser;
  cookies?: Record<string, string | undefined>;
};

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<RequestWithUser>();
    const path = req.path || req.url.split('?')[0] || '';
    if (path.startsWith('/api/auth')) return true;
    const token = this.extractToken(req);
    if (!token) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'No session cookie',
      });
    }

    const user = await this.auth.getUserFromSessionToken(token);
    if (!user) {
      throw new UnauthorizedException({
        code: 'INVALID_SESSION',
        message: 'Session is invalid or expired',
      });
    }

    req.user = user;
    return true;
  }

  private extractToken(req: RequestWithUser): string | null {
    const cookies = req.cookies ?? {};
    for (const name of COOKIE_NAMES) {
      const v = cookies[name];
      if (typeof v === 'string' && v.length > 0) {
        // Better Auth signs cookies as `<token>.<signature>` — we only need the token portion.
        const dotIdx = v.indexOf('.');
        return dotIdx === -1 ? v : v.slice(0, dotIdx);
      }
    }
    const header = req.headers.authorization;
    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      return header.slice(7);
    }
    return null;
  }
}
