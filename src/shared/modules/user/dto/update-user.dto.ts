import { UserType } from '../../../../types/offer.type.js';

export type UpdateUserDto = {
  name?: string;
  avatarPath?: string;
  type?: UserType;
};
