import { HydratedDocument } from 'mongoose';
import { City } from '../../../types/offer.type.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { OfferEntity } from './offer.entity.js';

export type OfferDocument = HydratedDocument<OfferEntity>;

export interface OfferService {
  create(dto: CreateOfferDto): Promise<OfferDocument>;
  findById(id: string): Promise<OfferDocument | null>;
  find(limit?: number): Promise<OfferDocument[]>;
  updateById(id: string, dto: UpdateOfferDto): Promise<OfferDocument | null>;
  deleteById(id: string): Promise<OfferDocument | null>;
  exists(id: string): Promise<boolean>;
  isAuthor(offerId: string, userId: string): Promise<boolean>;
  findPremiumByCity(city: City): Promise<OfferDocument[]>;
  findByIds(ids: string[]): Promise<OfferDocument[]>;
  updateStatistics(id: string, commentsCount: number, rating: number): Promise<OfferDocument | null>;
}
