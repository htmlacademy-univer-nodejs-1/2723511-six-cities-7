import { Request, Response, Router } from 'express';
import asyncHandler from 'express-async-handler';
import { StatusCodes } from 'http-status-codes';
import { injectable } from 'inversify';
import { Logger } from '../../logger/index.js';
import { HttpError } from '../errors/http-error.js';
import { Route } from '../types/route.interface.js';
import { Controller } from './controller.interface.js';

@injectable()
export abstract class BaseController implements Controller {
  private readonly _router: Router;

  constructor(protected readonly logger: Logger) {
    this._router = Router();
  }

  get router(): Router {
    return this._router;
  }

  public addRoute(route: Route): void {
    // asyncHandler передаёт ошибки асинхронных обработчиков в Express (в фильтры исключений)
    const handler = asyncHandler(route.handler.bind(this));
    this._router[route.method](route.path, ...(route.middleware ?? []).map((middleware) => middleware.execute), handler);
    this.logger.info(`Route registered: ${route.method.toUpperCase()} ${route.path}`);
  }

  public send<T>(res: Response, statusCode: number, data: T): void {
    res.type('application/json').status(statusCode).json(data);
  }

  public ok<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.OK, data);
  }

  public created<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.CREATED, data);
  }

  public noContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).end();
  }

  // Временная замена авторизации: пользователь берётся из заголовка X-User-Id.
  // Когда появятся токены, нужно изменить только эти два метода.
  protected getUserId(req: Request): string | undefined {
    return req.header('X-User-Id') || undefined;
  }

  protected requireUserId(req: Request): string {
    const userId = this.getUserId(req);
    if (!userId) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', this.constructor.name);
    }
    return userId;
  }
}
