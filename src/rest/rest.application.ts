import cors from 'cors';
import express, { Express } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { getMongoURI } from '../helpers/database.js';
import { Config, RestSchema } from '../shared/libs/config/index.js';
import { DatabaseClient } from '../shared/libs/database-client/index.js';
import { Logger } from '../shared/libs/logger/index.js';
import { Controller, ExceptionFilter, HttpError, ParseTokenMiddleware } from '../shared/libs/rest/index.js';
import { Component } from '../shared/types/index.js';

@injectable()
export class RestApplication {
  private readonly server: Express;

  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.DatabaseClient) private readonly databaseClient: DatabaseClient,
    @inject(Component.UserController) private readonly userController: Controller,
    @inject(Component.OfferController) private readonly offerController: Controller,
    @inject(Component.FavoriteController) private readonly favoriteController: Controller,
    @inject(Component.CommentController) private readonly commentController: Controller,
    @inject(Component.HttpExceptionFilter) private readonly httpExceptionFilter: ExceptionFilter,
    @inject(Component.ExceptionFilter) private readonly appExceptionFilter: ExceptionFilter,
  ) {
    this.server = express();
  }

  public async init(): Promise<void> {
    this.logger.info('Application initialization complete');
    this.logger.info(`Get value from env $PORT: ${this.config.get('PORT')}`);

    await this.initDb();
    this.initMiddleware();
    this.initControllers();
    this.initExceptionFilters();
    await this.initServer();
  }

  private async initDb(): Promise<void> {
    const uri = getMongoURI(
      this.config.get('DB_USER'),
      this.config.get('DB_PASSWORD'),
      this.config.get('DB_HOST'),
      this.config.get('DB_PORT'),
      this.config.get('DB_NAME'),
    );
    await this.databaseClient.connect(uri);
  }

  private initMiddleware(): void {
    this.server.use(cors());
    this.server.use(new ParseTokenMiddleware(this.config.get('JWT_SECRET')).execute);
    this.server.use(express.json());
    this.server.use('/upload', express.static(this.config.get('UPLOAD_DIRECTORY')));
  }

  private initControllers(): void {
    this.server.use('/users', this.userController.router);
    this.server.use('/offers', this.offerController.router);
    this.server.use('/favorites', this.favoriteController.router);
    this.server.use('/offers', this.commentController.router);

    // Любой другой маршрут: 404 в том же JSON-формате ошибки
    this.server.use((req, _res, next) => {
      next(new HttpError(StatusCodes.NOT_FOUND, `Route ${req.method} ${req.path} not found.`, 'RestApplication'));
    });
  }

  private initExceptionFilters(): void {
    // Порядок важен: сначала ошибки HTTP-запросов, затем все остальные (ошибки сервера)
    this.server.use(this.httpExceptionFilter.catch.bind(this.httpExceptionFilter));
    this.server.use(this.appExceptionFilter.catch.bind(this.appExceptionFilter));
  }

  private async initServer(): Promise<void> {
    const port = this.config.get('PORT');

    await new Promise<void>((resolve, reject) => {
      const server = this.server.listen(port, () => resolve());
      server.once('error', reject);
    });

    this.logger.info(`Server started on http://localhost:${port}`);
  }
}
