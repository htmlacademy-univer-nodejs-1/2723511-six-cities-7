
import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Types } from 'mongoose';
import { HttpError } from '../errors/http-error.js';

export class ValidateObjectIdMiddleware {
  constructor(private readonly paramName = 'offerId') {}

  public execute: RequestHandler = (req, _res, next) => {
    const value = req.params[this.paramName];

    if (
      typeof value !== 'string' ||
      !Types.ObjectId.isValid(value) ||
      String(new Types.ObjectId(value)) !== value
    ) {
      next(
        new HttpError(
          StatusCodes.BAD_REQUEST,
          `Invalid ${this.paramName}`,
          'ValidateObjectIdMiddleware'
        )
      );
      return;
    }

    next();
  };
}
