import 'reflect-metadata';
import { Container } from 'inversify';
import { Model } from 'mongoose';
import { RestApplication } from './rest/index.js';
import { Config, RestConfig, RestSchema } from './shared/libs/config/index.js';
import { DatabaseClient, MongoDatabaseClient } from './shared/libs/database-client/index.js';
import { Logger, PinoLogger } from './shared/libs/logger/index.js';
import {
  DefaultOfferService, OfferEntity, OfferModel, OfferService,
} from './shared/modules/offer/index.js';
import {
  CommentEntity, CommentModel, CommentService, DefaultCommentService,
} from './shared/modules/comment/index.js';
import {
  DefaultUserService, UserEntity, UserModel, UserService,
} from './shared/modules/user/index.js';
import { Component } from './shared/types/index.js';


async function bootstrap() {
  try {
    const container = new Container();
    container.bind<RestApplication>(Component.RestApplication).to(RestApplication).inSingletonScope();
    container.bind<Logger>(Component.Logger).to(PinoLogger).inSingletonScope();
    container.bind<Config<RestSchema>>(Component.Config).to(RestConfig).inSingletonScope();
    container.bind<DatabaseClient>(Component.DatabaseClient).to(MongoDatabaseClient).inSingletonScope();
    container.bind<UserService>(Component.UserService).to(DefaultUserService).inSingletonScope();
    container.bind<Model<UserEntity>>(Component.UserModel).toConstantValue(UserModel);
    container.bind<OfferService>(Component.OfferService).to(DefaultOfferService).inSingletonScope();
    container.bind<Model<OfferEntity>>(Component.OfferModel).toConstantValue(OfferModel);
    container.bind<CommentService>(Component.CommentService).to(DefaultCommentService).inSingletonScope();
    container.bind<Model<CommentEntity>>(Component.CommentModel).toConstantValue(CommentModel);

    const application = container.get<RestApplication>(Component.RestApplication);
    await application.init();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

bootstrap();
