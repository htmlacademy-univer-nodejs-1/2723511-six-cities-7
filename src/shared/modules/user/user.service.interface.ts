import { HydratedDocument } from 'mongoose';
import { User } from '../../../types/offer.type.js';
import { UserEntity } from './user.entity.js';

export type UserDocument = HydratedDocument<UserEntity>;

export interface UserService {
  create(dto: User, salt: string): Promise<UserDocument>;
  findById(id: string): Promise<UserDocument | null>;
  findByEmail(email: string): Promise<UserDocument | null>;
  findOrCreate(dto: User, salt: string): Promise<UserDocument>;
}
