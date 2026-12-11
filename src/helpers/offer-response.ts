import { OfferDocument } from '../shared/modules/offer/offer.service.interface.js';
import { OfferListItemRdo } from '../shared/modules/offer/rdo/offer-list-item.rdo.js';
import { OfferRdo } from '../shared/modules/offer/rdo/offer.rdo.js';
import { fillDTO } from './common.js';

export function toOfferListItem(offer: OfferDocument, favoriteIds: string[]): OfferListItemRdo {
  const rdo = fillDTO(OfferListItemRdo, offer);
  rdo.isFavorite = favoriteIds.includes(offer.id);
  return rdo;
}

export function toOfferDetails(offer: OfferDocument, favoriteIds: string[]): OfferRdo {
  const rdo = fillDTO(OfferRdo, offer);
  rdo.isFavorite = favoriteIds.includes(offer.id);
  return rdo;
}
