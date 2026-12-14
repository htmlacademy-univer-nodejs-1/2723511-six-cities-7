import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { verifyToken } from '../../../../helpers/token.js';
import { HttpError } from '../errors/http-error.js';
import { Middleware } from './middleware.interface.js';

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
  }
}

export class ParseTokenMiddleware implements Middleware {
  constructor(private readonly secret: string) {}

  public execute: RequestHandler = async (req, _res, next) => {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      next();
      return;
    }

    try {
      req.userId = await verifyToken(token, this.secret);
    } catch {
      next(new HttpError(StatusCodes.UNAUTHORIZED, 'Invalid token', 'ParseTokenMiddleware'));
      return;
    }

    next();
  };
}
