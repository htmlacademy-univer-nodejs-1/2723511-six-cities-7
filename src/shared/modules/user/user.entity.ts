import { model, Schema } from 'mongoose';
import { USER_TYPES } from '../../../const.js';
import { UserType } from '../../../types/offer.type.js';

export interface UserEntity {
  name: string;
  email: string;
  avatarPath?: string;
  passwordHash: string;
  type: UserType;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserEntity>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    avatarPath: { type: String },
    passwordHash: { type: String, required: true },
    type: { type: String, enum: [...USER_TYPES], required: true },
  },
  { timestamps: true, collection: 'users' },
);

export const UserModel = model<UserEntity>('User', userSchema);
