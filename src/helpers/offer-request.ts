import { CreateOfferDto } from '../shared/modules/offer/dto/create-offer.dto.js';
import { CreateOfferRequestDto, UpdateOfferRequestDto } from '../shared/modules/offer/dto/offer-request.dto.js';
import { UpdateOfferDto } from '../shared/modules/offer/dto/update-offer.dto.js';

export function toCreateOfferDto(body: CreateOfferRequestDto, authorId: string): CreateOfferDto {
  const { location, ...rest } = body;
  return { ...rest, authorId, latitude: location.latitude, longitude: location.longitude };
}

export function toUpdateOfferDto(body: UpdateOfferRequestDto): UpdateOfferDto {
  const { location, ...rest } = body;
  return location
    ? { ...rest, latitude: location.latitude, longitude: location.longitude }
    : rest;
}
