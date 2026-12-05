import { model, Schema, Types } from 'mongoose';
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
  favoriteOffers: Types.ObjectId[];
}

const userSchema = new Schema<UserEntity>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    avatarPath: { type: String },
    passwordHash: { type: String, required: true },
    type: { type: String, enum: [...USER_TYPES], required: true },
    favoriteOffers: { type: [Schema.Types.ObjectId], ref: 'Offer', default: [] },
  },
  { timestamps: true, collection: 'users' },
);

export const UserModel = model<UserEntity>('User', userSchema);
