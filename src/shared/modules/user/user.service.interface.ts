import { HydratedDocument } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserEntity } from './user.entity.js';

export type UserDocument = HydratedDocument<UserEntity>;

export interface UserService {
  create(dto: CreateUserDto, salt: string): Promise<UserDocument>;
  findById(id: string): Promise<UserDocument | null>;
  findByEmail(email: string): Promise<UserDocument | null>;
  findOrCreate(dto: CreateUserDto, salt: string): Promise<UserDocument>;
  updateById(id: string, dto: UpdateUserDto): Promise<UserDocument | null>;
  addFavorite(userId: string, offerId: string): Promise<UserDocument | null>;
  removeFavorite(userId: string, offerId: string): Promise<UserDocument | null>;
  findFavoriteIds(userId: string): Promise<string[]>;
}
