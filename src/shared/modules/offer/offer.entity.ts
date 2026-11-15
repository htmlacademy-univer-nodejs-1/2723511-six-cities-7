import { model, Schema, Types } from 'mongoose';
import { CITY_COORDINATES, GOODS, HOUSING_TYPES } from '../../../const.js';
import { City, Good, HousingType } from '../../../types/offer.type.js';

export interface OfferEntity {
  title: string;
  description: string;
  publishDate: Date;
  city: City;
  previewImage: string;
  images: string[];
  isPremium: boolean;
  isFavorite: boolean;
  rating: number;
  type: HousingType;
  rooms: number;
  guests: number;
  price: number;
  goods: Good[];
  authorId: Types.ObjectId;
  commentsCount: number;
  latitude: number;
  longitude: number;
  createdAt: Date;
  updatedAt: Date;
}

const offerSchema = new Schema<OfferEntity>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    publishDate: { type: Date, required: true },
    city: { type: String, enum: Object.keys(CITY_COORDINATES), required: true },
    previewImage: { type: String, required: true },
    images: { type: [String], required: true },
    isPremium: { type: Boolean, required: true },
    isFavorite: { type: Boolean, required: true },
    rating: { type: Number, required: true },
    type: { type: String, enum: [...HOUSING_TYPES], required: true },
    rooms: { type: Number, required: true },
    guests: { type: Number, required: true },
    price: { type: Number, required: true },
    goods: { type: [String], enum: [...GOODS], required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    commentsCount: { type: Number, default: 0 },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
  { timestamps: true, collection: 'offers' },
);

export const OfferModel = model<OfferEntity>('Offer', offerSchema);
