import { RequestHandler } from 'express';
import asyncHandler from 'express-async-handler';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/http-error.js';
import { DocumentExists } from './document-exists.interface.js';
import { Middleware } from './middleware.interface.js';

export class DocumentExistsMiddleware implements Middleware {
  constructor(
    private readonly service: DocumentExists,
    private readonly entityName: string,
    private readonly paramName: string,
  ) {}

  public execute: RequestHandler = asyncHandler(async (req, _res, next) => {
    const documentId = req.params[this.paramName] as string;

    if (!(await this.service.exists(documentId))) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `${this.entityName} with id «${documentId}» not found.`,
        'DocumentExistsMiddleware',
      );
    }

    next();
  });
}
