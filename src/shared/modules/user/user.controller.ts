import { Request, Response } from 'express';
import { unlink } from 'node:fs/promises';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { fillDTO } from '../../../helpers/common.js';
import { createSHA256 } from '../../../helpers/hash.js';
import { createToken } from '../../../helpers/token.js';
import { Config, RestSchema } from '../../libs/config/index.js';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpError, HttpMethod, ValidateDtoMiddleware, PrivateRouteMiddleware, UploadFileMiddleware, AnonymousRouteMiddleware } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { UserRdo } from './rdo/user.rdo.js';
import { UserService } from './user.service.interface.js';

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    super(logger);

    this.addRoute({ path: '/register', method: HttpMethod.Post, handler: this.create, middleware: [new AnonymousRouteMiddleware(), new ValidateDtoMiddleware(CreateUserDto)] });
    this.addRoute({ path: '/login', method: HttpMethod.Post, handler: this.login, middleware: [new ValidateDtoMiddleware(LoginUserDto)] });
    this.addRoute({ path: '/login', method: HttpMethod.Get, handler: this.checkAuthenticate, middleware: [new PrivateRouteMiddleware()] });
    this.addRoute({
      path: '/avatar',
      method: HttpMethod.Post,
      handler: this.uploadAvatar,
      middleware: [
        new PrivateRouteMiddleware(),
        new UploadFileMiddleware(this.config.get('UPLOAD_DIRECTORY'), 'avatar', ['image/jpeg', 'image/png']),
      ],
    });
  }

  public async create(req: Request, res: Response): Promise<void> {
    const body = req.body as CreateUserDto;

    const existing = await this.userService.findByEmail(body.email);
    if (existing) {
      throw new HttpError(
        StatusCodes.CONFLICT,
        `User with email «${body.email}» already exists.`,
        'UserController',
      );
    }

    const user = await this.userService.create(body, this.config.get('SALT'));
    this.created(res, fillDTO(UserRdo, user));
  }

  public async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body as LoginUserDto;
    const user = await this.userService.findByEmail(email);

    // Одно сообщение для обоих случаев, чтобы не раскрывать, какие email зарегистрированы
    if (!user || user.passwordHash !== createSHA256(password, this.config.get('SALT'))) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Wrong email or password.', 'UserController');
    }

    const token = await createToken(user.id, this.config.get('JWT_SECRET'));
    this.ok(res, { token });
  }

  public async checkAuthenticate(req: Request, res: Response): Promise<void> {
    const user = await this.userService.findById(this.requireUserId(req));
    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'UserController');
    }

    this.ok(res, fillDTO(UserRdo, user));
  }

  public async uploadAvatar(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);

    if (!req.file) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'File «avatar» is required.', 'UserController');
    }

    const user = await this.userService.updateById(userId, { avatarPath: `/upload/${req.file.filename}` });
    if (!user) {
      // Пользователя нет: не оставляем на диске ничейный файл
      await unlink(req.file.path);
      throw new HttpError(StatusCodes.NOT_FOUND, `User with id «${userId}» not found.`, 'UserController');
    }

    this.created(res, fillDTO(UserRdo, user));
  }
}
