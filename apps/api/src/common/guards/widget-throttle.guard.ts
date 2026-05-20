import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

@Injectable()
export class WidgetThrottleGuard extends ThrottlerGuard {
  protected getTracker(req: Request): Promise<string> {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const params = (req.params ?? {}) as Record<string, unknown>;
    const bodyKey =
      typeof body.widgetPublicKey === 'string' ? body.widgetPublicKey : null;
    const paramKey =
      typeof params.publicKey === 'string' ? params.publicKey : null;
    const fallback = req.ip ?? 'unknown';
    const tracker = bodyKey ?? paramKey ?? fallback;
    return Promise.resolve(`widget:${tracker}`);
  }
}
