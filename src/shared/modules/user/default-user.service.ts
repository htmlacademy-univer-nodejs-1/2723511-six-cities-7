import { inject, injectable } from 'inversify';
import { Model } from 'mongoose';
import { createSHA256 } from '../../../helpers/hash.js';
import { User } from '../../../types/offer.type.js';
import { Logger } from '../../libs/logger/index.js';
import { Component } from '../../types/index.js';
import { UserEntity } from './user.entity.js';
import { UserDocument, UserService } from './user.service.interface.js';

@injectable()
export class DefaultUserService implements UserService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.UserModel) private readonly userModel: Model<UserEntity>,
  ) {}

  public async create(dto: User, salt: string): Promise<UserDocument> {
    const { password, ...rest } = dto;
    const user = await this.userModel.create({
      ...rest,
      passwordHash: createSHA256(password, salt),
    });
    this.logger.info(`New user created: ${user.email}`);
    return user;
  }

  public async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  public async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  public async findOrCreate(dto: User, salt: string): Promise<UserDocument> {
    const existing = await this.findByEmail(dto.email);
    return existing ?? this.create(dto, salt);
  }
}
