import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/http-error.js';

export class ValidateDtoMiddleware {
  constructor(private readonly dtoClass: new () => object) {}

  public execute: RequestHandler = async (req, _res, next) => {
    const dto = plainToInstance(this.dtoClass, req.body);
    const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
    if (errors.length > 0) {
      next(new HttpError(StatusCodes.BAD_REQUEST, errors.flatMap((error) => Object.values(error.constraints ?? {})).join('; '), 'ValidateDtoMiddleware'));
      return;
    }
    req.body = dto;
    next();
  };
}
