import { UserType } from '../../../../types/offer.type.js';

export type CreateUserDto = {
  name: string;
  email: string;
  avatarPath?: string;
  password: string;
  type: UserType;
};
