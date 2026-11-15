import { inject, injectable } from 'inversify';
import { Model } from 'mongoose';
import { Component } from '../../types/index.js';
import { OfferEntity } from './offer.entity.js';
import { CreateOfferDto, OfferDocument, OfferService } from './offer.service.interface.js';

@injectable()
export class DefaultOfferService implements OfferService {
  constructor(
    @inject(Component.OfferModel) private readonly offerModel: Model<OfferEntity>,
  ) {}

  public async create(dto: CreateOfferDto): Promise<OfferDocument> {
    return this.offerModel.create(dto);
  }

  public async findById(id: string): Promise<OfferDocument | null> {
    return this.offerModel.findById(id).populate('authorId').exec();
  }
}
