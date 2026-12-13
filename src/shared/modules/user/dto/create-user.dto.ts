import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { USER_TYPES } from '../../../../const.js';
import { UserType } from '../../../../types/offer.type.js';

export class CreateUserDto {
  @IsString() @MinLength(1) @MaxLength(15)
    name!: string;

  @IsEmail()
    email!: string;

  @IsOptional() @IsString()
    avatarPath?: string;

  @IsString() @MinLength(6) @MaxLength(12)
    password!: string;

  @IsIn(USER_TYPES)
    type!: UserType;
}
