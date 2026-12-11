import { HydratedDocument } from 'mongoose';
import { Offer } from '../../../types/offer.type.js';
import { OfferEntity } from './offer.entity.js';

export type OfferDocument = HydratedDocument<OfferEntity>;

export type CreateOfferDto = Omit<Offer, 'author'> & { authorId: string };

export interface OfferService {
  create(dto: CreateOfferDto): Promise<OfferDocument>;
  findById(id: string): Promise<OfferDocument | null>;
}
