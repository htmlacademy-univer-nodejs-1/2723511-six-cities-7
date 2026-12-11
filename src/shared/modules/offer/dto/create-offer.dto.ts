import { City, Good, HousingType } from '../../../../types/offer.type.js';

export type CreateOfferDto = {
  title: string;
  description: string;
  publishDate: Date;
  city: City;
  previewImage: string;
  images: string[];
  isPremium: boolean;
  type: HousingType;
  rooms: number;
  guests: number;
  price: number;
  goods: Good[];
  authorId: string;
  latitude: number;
  longitude: number;
};
