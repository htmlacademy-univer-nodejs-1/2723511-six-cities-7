import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/http-error.js';
import { Middleware } from './middleware.interface.js';

export class PrivateRouteMiddleware implements Middleware {
  public execute: RequestHandler = (req, _res, next) => {
    if (!req.userId) {
      next(new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'PrivateRouteMiddleware'));
      return;
    }

    next();
  };
}
