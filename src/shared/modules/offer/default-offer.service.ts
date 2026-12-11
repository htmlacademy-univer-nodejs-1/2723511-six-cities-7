import { inject, injectable } from 'inversify';
import { Model } from 'mongoose';
import { DEFAULT_OFFER_LIMIT, PREMIUM_OFFER_LIMIT } from '../../../const.js';
import { City } from '../../../types/offer.type.js';
import { Component } from '../../types/index.js';
import { CommentEntity } from '../comment/comment.entity.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { OfferEntity } from './offer.entity.js';
import { OfferDocument, OfferService } from './offer.service.interface.js';

@injectable()
export class DefaultOfferService implements OfferService {
  constructor(
    @inject(Component.OfferModel) private readonly offerModel: Model<OfferEntity>,
    @inject(Component.CommentModel) private readonly commentModel: Model<CommentEntity>,
  ) {}

  public async create(dto: CreateOfferDto): Promise<OfferDocument> {
    const offer = await this.offerModel.create(dto);
    return offer.populate('authorId');
  }

  public async findById(id: string): Promise<OfferDocument | null> {
    return this.offerModel.findById(id).populate('authorId').exec();
  }

  public async find(limit = DEFAULT_OFFER_LIMIT): Promise<OfferDocument[]> {
    return this.offerModel.find().sort({ publishDate: -1 }).limit(limit).exec();
  }

  public async updateById(id: string, dto: UpdateOfferDto): Promise<OfferDocument | null> {
    return this.offerModel.findByIdAndUpdate(id, dto, { returnDocument: 'after' }).populate('authorId').exec();
  }

  public async deleteById(id: string): Promise<OfferDocument | null> {
    await this.commentModel.deleteMany({ offerId: id });
    return this.offerModel.findByIdAndDelete(id).exec();
  }

  public async exists(id: string): Promise<boolean> {
    return (await this.offerModel.exists({ _id: id })) !== null;
  }

  public async isAuthor(offerId: string, userId: string): Promise<boolean> {
    return (await this.offerModel.exists({ _id: offerId, authorId: userId })) !== null;
  }

  public async findPremiumByCity(city: City): Promise<OfferDocument[]> {
    return this.offerModel
      .find({ city, isPremium: true })
      .sort({ publishDate: -1 })
      .limit(PREMIUM_OFFER_LIMIT)
      .exec();
  }

  public async findByIds(ids: string[]): Promise<OfferDocument[]> {
    return this.offerModel.find({ _id: { $in: ids } }).sort({ publishDate: -1 }).exec();
  }

  public async updateStatistics(
    id: string,
    commentsCount: number,
    rating: number,
  ): Promise<OfferDocument | null> {
    return this.offerModel.findByIdAndUpdate(id, { commentsCount, rating }, { returnDocument: 'after' }).exec();
  }
}
