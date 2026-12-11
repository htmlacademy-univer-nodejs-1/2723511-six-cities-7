import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @MinLength(5)
  @MaxLength(1024)
    text!: string;

  @IsInt()
  @Min(1)
  @Max(5)
    rating!: number;

  offerId!: string;
  authorId!: string;
}
