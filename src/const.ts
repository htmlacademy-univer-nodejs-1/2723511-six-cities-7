import { City } from './types/offer.type.js';

export const CITY_COORDINATES: Record<City, { latitude: number; longitude: number }> = {
  Paris: { latitude: 48.85661, longitude: 2.351499 },
  Cologne: { latitude: 50.938361, longitude: 6.959974 },
  Brussels: { latitude: 50.846557, longitude: 4.351697 },
  Amsterdam: { latitude: 52.370216, longitude: 4.895168 },
  Hamburg: { latitude: 53.550341, longitude: 10.000654 },
  Dusseldorf: { latitude: 51.225402, longitude: 6.776314 },
};

export const OFFER_FIELDS_COUNT = 21;

export const HOUSING_TYPES = ['apartment', 'house', 'room', 'hotel'] as const;
export const USER_TYPES = ['обычный', 'pro'] as const;
export const GOODS = [
  'Breakfast', 'Air conditioning', 'Laptop friendly workspace',
  'Baby seat', 'Washer', 'Towels', 'Fridge',
] as const;

export const DEFAULT_OFFER_LIMIT = 60;
export const PREMIUM_OFFER_LIMIT = 3;
export const DEFAULT_COMMENT_LIMIT = 50;
export const DEFAULT_AVATAR_PATH = '/static/avatars/default.png';
