import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Types } from 'mongoose';
import { HttpError } from '../errors/http-error.js';
import { Middleware } from './middleware.interface.js';

// Временная замена авторизации: проверяет заголовок X-User-Id до сохранения файла
export class PrivateRouteMiddleware implements Middleware {
  public execute: RequestHandler = (req, _res, next) => {
    const userId = req.header('X-User-Id');

    if (!userId || !Types.ObjectId.isValid(userId)) {
      next(new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'PrivateRouteMiddleware'));
      return;
    }

    next();
  };
}
