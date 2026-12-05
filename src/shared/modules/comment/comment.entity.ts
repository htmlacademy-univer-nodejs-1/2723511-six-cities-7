import { model, Schema, Types } from 'mongoose';

export interface CommentEntity {
  text: string;
  rating: number;
  offerId: Types.ObjectId;
  authorId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<CommentEntity>(
  {
    text: { type: String, required: true },
    rating: { type: Number, required: true },
    offerId: { type: Schema.Types.ObjectId, ref: 'Offer', required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true, collection: 'comments' },
);

commentSchema.index({ offerId: 1, createdAt: -1 });

export const CommentModel = model<CommentEntity>('Comment', commentSchema);
