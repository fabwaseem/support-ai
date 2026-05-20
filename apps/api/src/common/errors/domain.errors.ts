import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidSessionError extends HttpException {
  constructor() {
    super(
      { code: 'INVALID_SESSION', message: 'Session is invalid or expired' },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class WidgetInactiveError extends HttpException {
  constructor() {
    super(
      { code: 'WIDGET_INACTIVE', message: 'This widget is not active' },
      HttpStatus.FORBIDDEN,
    );
  }
}

export class OriginNotAllowedError extends HttpException {
  constructor() {
    super(
      {
        code: 'ORIGIN_NOT_ALLOWED',
        message: 'Origin not allowed for this widget',
      },
      HttpStatus.FORBIDDEN,
    );
  }
}

export class WidgetNotFoundError extends HttpException {
  constructor() {
    super(
      { code: 'WIDGET_NOT_FOUND', message: 'Widget not found' },
      HttpStatus.NOT_FOUND,
    );
  }
}
