import { CreateOfferDto } from './create-offer.dto.js';

export type GeoLocation = { latitude: number; longitude: number };

export type CreateOfferRequestDto =
  Omit<CreateOfferDto, 'latitude' | 'longitude' | 'authorId'> & { location: GeoLocation };

export type UpdateOfferRequestDto = Partial<CreateOfferRequestDto>;
