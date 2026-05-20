import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '../../../generated/client/client';

type ErrorBody = {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
  timestamp: string;
  path: string;
};

type RequestWithId = Request & { id?: string };

type BaseFields = Pick<ErrorBody, 'requestId' | 'timestamp' | 'path'>;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('AllExceptionsFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<RequestWithId>();

    const body = this.toBody(exception, req);

    if (body.statusCode >= 500) {
      this.logger.error(
        {
          err: exception,
          requestId: body.requestId,
          path: body.path,
        },
        body.message,
      );
    }

    res.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown, req: RequestWithId): ErrorBody {
    const base: BaseFields = {
      requestId: req.id,
      timestamp: new Date().toISOString(),
      path: req.url,
    };

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();

      if (typeof response === 'object' && response !== null) {
        const r = response as Record<string, unknown>;
        const messageVal = r['message'];
        const codeVal = r['code'];
        const detailsVal = r['details'];
        return {
          ...base,
          statusCode: status,
          code:
            (typeof codeVal === 'string' ? codeVal : undefined) ??
            this.codeFromStatus(status),
          message: Array.isArray(messageVal)
            ? messageVal.join(', ')
            : typeof messageVal === 'string'
              ? messageVal
              : exception.message,
          details:
            detailsVal ?? (Array.isArray(messageVal) ? messageVal : undefined),
        };
      }
      return {
        ...base,
        statusCode: status,
        code: this.codeFromStatus(status),
        message: exception.message,
      };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.prismaToBody(exception, base);
    }

    return {
      ...base,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong',
    };
  }

  private prismaToBody(
    e: Prisma.PrismaClientKnownRequestError,
    base: BaseFields,
  ): ErrorBody {
    switch (e.code) {
      case 'P2002':
        return {
          ...base,
          statusCode: 409,
          code: 'UNIQUE_CONSTRAINT',
          message: 'A record with these values already exists.',
          details: { target: e.meta?.['target'] },
        };
      case 'P2025':
        return {
          ...base,
          statusCode: 404,
          code: 'RESOURCE_NOT_FOUND',
          message: 'Resource not found.',
        };
      case 'P2003':
        return {
          ...base,
          statusCode: 400,
          code: 'FOREIGN_KEY_VIOLATION',
          message: 'Related resource is missing.',
        };
      default:
        return {
          ...base,
          statusCode: 500,
          code: 'DATABASE_ERROR',
          message: 'Database operation failed.',
          details: { prismaCode: e.code },
        };
    }
  }

  private codeFromStatus(status: number): string {
    switch (status) {
      case 400:
        return 'BAD_REQUEST';
      case 401:
        return 'UNAUTHORIZED';
      case 403:
        return 'FORBIDDEN';
      case 404:
        return 'RESOURCE_NOT_FOUND';
      case 409:
        return 'CONFLICT';
      case 422:
        return 'UNPROCESSABLE_ENTITY';
      case 429:
        return 'RATE_LIMIT_EXCEEDED';
      default:
        return status >= 500 ? 'INTERNAL_ERROR' : 'ERROR';
    }
  }
}
