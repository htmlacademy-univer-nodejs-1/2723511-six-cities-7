import { NextFunction, Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import { Component } from '../../../types/index.js';
import { Logger } from '../../logger/index.js';
import { HttpError } from '../errors/http-error.js';
import { ExceptionFilter } from './exception-filter.interface.js';

@injectable()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
  ) {
    this.logger.info('Register HttpExceptionFilter');
  }

  public catch(error: HttpError, _req: Request, res: Response, next: NextFunction): void {
    const statusCode = this.getStatusCode(error);
    if (statusCode === undefined) {
      return next(error);
    }

    const detail = error instanceof HttpError ? error.detail : 'Express';
    this.logger.error(`[${detail}]: ${statusCode} — ${error.message}`, error);
    res.status(statusCode).json({ message: error.message });
  }

  // Ошибки HttpError и ошибки самого Express (например, битый JSON в теле запроса: статус 400)
  private getStatusCode(error: Error): number | undefined {
    if (error instanceof HttpError) {
      return error.httpStatusCode;
    }

    const { status } = error as Error & { status?: unknown };
    return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
  }
}
