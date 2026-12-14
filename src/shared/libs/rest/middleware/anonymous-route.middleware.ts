import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/http-error.js';
import { Middleware } from './middleware.interface.js';

export class AnonymousRouteMiddleware implements Middleware {
  public execute: RequestHandler = (req, _res, next) => {
    if (req.userId) {
      next(new HttpError(StatusCodes.FORBIDDEN, 'Only for anonymous users.', 'AnonymousRouteMiddleware'));
      return;
    }

    next();
  };
}
