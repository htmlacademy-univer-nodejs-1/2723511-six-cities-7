import { inject, injectable } from 'inversify';
import { Model, Types } from 'mongoose';
import { DEFAULT_COMMENT_LIMIT } from '../../../const.js';
import { Component } from '../../types/index.js';
import { OfferService } from '../offer/index.js';
import { CommentEntity } from './comment.entity.js';
import { CommentDocument, CommentService } from './comment.service.interface.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

@injectable()
export class DefaultCommentService implements CommentService {
  constructor(
    @inject(Component.CommentModel) private readonly commentModel: Model<CommentEntity>,
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {}

  public async create(dto: CreateCommentDto): Promise<CommentDocument> {
    const comment = await this.commentModel.create(dto);
    await this.updateOfferStatistics(dto.offerId);
    return comment.populate('authorId');
  }

  public async findByOfferId(offerId: string, limit = DEFAULT_COMMENT_LIMIT): Promise<CommentDocument[]> {
    return this.commentModel
      .find({ offerId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('authorId')
      .exec();
  }

  public async deleteByOfferId(offerId: string): Promise<number> {
    const result = await this.commentModel.deleteMany({ offerId });
    return result.deletedCount;
  }

  private async updateOfferStatistics(offerId: string): Promise<void> {
    const [stats] = await this.commentModel.aggregate<{ count: number; average: number }>([
      { $match: { offerId: new Types.ObjectId(offerId) } },
      { $group: { _id: null, count: { $sum: 1 }, average: { $avg: '$rating' } } },
    ]);

    const rating = stats ? Math.round(stats.average * 10) / 10 : 0;
    await this.offerService.updateStatistics(offerId, stats ? stats.count : 0, rating);
  }
}
