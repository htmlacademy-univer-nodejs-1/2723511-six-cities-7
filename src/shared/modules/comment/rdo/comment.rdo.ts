import { Expose, Type } from 'class-transformer';
import { UserRdo } from '../../user/rdo/user.rdo.js';

export class CommentRdo {
  @Expose() id!: string;
  @Expose() text!: string;
  @Expose({ name: 'createdAt' }) publishDate!: Date;
  @Expose() rating!: number;
  @Expose({ name: 'authorId' }) @Type(() => UserRdo) author!: UserRdo;
}
