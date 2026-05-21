import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { AppConfig } from '../../config/configuration';

const TOKEN_VERSION = 'v1';
const TOKEN_TTL_SEC = 400 * 24 * 60 * 60; // ~400 days

type TokenPayload = {
  visitorId: string;
  publicKey: string;
  exp: number;
};

@Injectable()
export class VisitorTokenService {
  constructor(private readonly config: ConfigService<AppConfig, true>) {}

  sign(publicKey: string, visitorId: string): string {
    const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SEC;
    const body = Buffer.from(
      JSON.stringify({ visitorId, publicKey, exp }),
    ).toString('base64url');
    const sig = this.signBody(body);
    return `${TOKEN_VERSION}.${body}.${sig}`;
  }

  verify(token: string, expectedPublicKey: string): TokenPayload {
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== TOKEN_VERSION) {
      throw new UnauthorizedException({
        code: 'INVALID_VISITOR_TOKEN',
        message: 'Invalid visitor token',
      });
    }

    const body = parts[1]!;
    const sig = parts[2]!;
    const expectedSig = this.signBody(body);
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException({
        code: 'INVALID_VISITOR_TOKEN',
        message: 'Invalid visitor token',
      });
    }

    let payload: TokenPayload;
    try {
      payload = JSON.parse(
        Buffer.from(body, 'base64url').toString('utf8'),
      ) as TokenPayload;
    } catch {
      throw new UnauthorizedException({
        code: 'INVALID_VISITOR_TOKEN',
        message: 'Invalid visitor token',
      });
    }

    if (payload.publicKey !== expectedPublicKey) {
      throw new UnauthorizedException({
        code: 'INVALID_VISITOR_TOKEN',
        message: 'Token does not match widget',
      });
    }

    if (!payload.visitorId || typeof payload.exp !== 'number') {
      throw new UnauthorizedException({
        code: 'INVALID_VISITOR_TOKEN',
        message: 'Invalid visitor token',
      });
    }

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException({
        code: 'VISITOR_TOKEN_EXPIRED',
        message: 'Visitor token expired',
      });
    }

    return payload;
  }

  private signBody(body: string): string {
    return createHmac('sha256', this.secret())
      .update(body)
      .digest('base64url');
  }

  private secret(): string {
    return this.config.get('auth.secret', { infer: true });
  }
}
