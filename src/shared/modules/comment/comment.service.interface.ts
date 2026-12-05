import { HydratedDocument } from 'mongoose';
import { CommentEntity } from './comment.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

export type CommentDocument = HydratedDocument<CommentEntity>;

export interface CommentService {
  create(dto: CreateCommentDto): Promise<CommentDocument>;
  findByOfferId(offerId: string, limit?: number): Promise<CommentDocument[]>;
  deleteByOfferId(offerId: string): Promise<number>;
}
