import { Expose, Transform } from 'class-transformer';
import { DEFAULT_AVATAR_PATH } from '../../../../const.js';
import { UserType } from '../../../../types/offer.type.js';

export class UserRdo {
  @Expose()
  public id!: string;

  @Expose()
  public name!: string;

  @Expose()
  public email!: string;

  @Expose()
  @Transform(({ value }) => value ?? DEFAULT_AVATAR_PATH)
  public avatarPath!: string;

  @Expose()
  public type!: UserType;
}
