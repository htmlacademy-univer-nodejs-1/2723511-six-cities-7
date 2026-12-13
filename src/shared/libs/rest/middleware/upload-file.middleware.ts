import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { extension } from 'mime-types';
import multer, { diskStorage } from 'multer';
import { nanoid } from 'nanoid';
import { HttpError } from '../errors/http-error.js';
import { Middleware } from './middleware.interface.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export class UploadFileMiddleware implements Middleware {
  constructor(
    private readonly uploadDirectory: string,
    private readonly fieldName: string,
    private readonly allowedMimeTypes: string[],
  ) {}

  public execute: RequestHandler = (req, res, next) => {
    const storage = diskStorage({
      // Если передана строка, multer сам создаст директорию
      destination: this.uploadDirectory,
      filename: (_req, file, callback) => {
        callback(null, `${nanoid()}.${extension(file.mimetype)}`);
      },
    });

    const upload = multer({
      storage,
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (_req, file, callback) => {
        if (!this.allowedMimeTypes.includes(file.mimetype)) {
          callback(this.badRequest(`Allowed file types: ${this.allowedMimeTypes.join(', ')}`));
          return;
        }
        callback(null, true);
      },
    }).single(this.fieldName);

    upload(req, res, (error: unknown) => {
      if (error) {
        next(error instanceof HttpError ? error : this.badRequest((error as Error).message));
        return;
      }
      next();
    });
  };

  private badRequest(message: string): HttpError {
    return new HttpError(StatusCodes.BAD_REQUEST, message, 'UploadFileMiddleware');
  }
}
