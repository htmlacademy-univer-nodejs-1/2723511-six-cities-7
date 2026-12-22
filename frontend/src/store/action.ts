import type { History } from 'history';
import type { AxiosInstance, AxiosError } from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { UserAuth, User, Offer, Comment, CommentAuth, FavoriteAuth, UserRegister, NewOffer, CityName } from '../types/types';
import { ApiRoute, AppRoute, HttpCode, CityLocation } from '../const';
import { Token } from '../utils';

type Extra = { api: AxiosInstance; history: History };
type BackendUser = { id?: string; name: string; email: string; avatarPath?: string; type: string };
type BackendOffer = {
  id: string; price: number; rating?: number; title: string; isPremium: boolean; isFavorite: boolean;
  city: CityName; location?: { latitude: number; longitude: number }; latitude?: number; longitude?: number;
  previewImage: string; type: Offer['type']; rooms?: number; guests?: number; description?: string;
  goods?: string[]; author?: BackendUser; images?: string[]; publishDate?: string; commentsCount?: number;
};
type BackendComment = { id: string; text: string; publishDate: string; rating: number; author: BackendUser };

const mapUser = (user: BackendUser): User => ({
  name: user.name, email: user.email, avatarUrl: user.avatarPath || '/static/avatars/default.png', isPro: user.type === 'pro',
});
const mapOffer = (raw: BackendOffer): Offer => {
  const cityName = raw.city as CityName;
  const location = raw.location || ((raw.latitude !== undefined && raw.longitude !== undefined)
    ? { latitude: raw.latitude, longitude: raw.longitude }
    : CityLocation[cityName]);
  return {
    id: raw.id, price: raw.price, rating: raw.rating || 0, title: raw.title,
    isPremium: Boolean(raw.isPremium), isFavorite: Boolean(raw.isFavorite),
    city: { name: cityName, location: CityLocation[cityName] },
    location, previewImage: raw.previewImage,
    type: raw.type, bedrooms: raw.rooms || 1, description: raw.description || '',
    goods: raw.goods || [], host: raw.author ? mapUser(raw.author) : ({ name: '', email: '', avatarUrl: '/static/avatars/default.png', isPro: false } as User),
    images: raw.images || (raw.previewImage ? [raw.previewImage] : []), maxAdults: raw.guests || 1,
    publishDate: raw.publishDate, commentsCount: raw.commentsCount || 0,
  };
};
const mapComment = (comment: BackendComment): Comment => ({
  id: comment.id, comment: comment.text, date: comment.publishDate, rating: comment.rating, user: mapUser(comment.author),
});
const toBackendOffer = (offer: NewOffer | Offer) => ({
  title: offer.title, description: offer.description, publishDate: ('publishDate' in offer && offer.publishDate) ? offer.publishDate : new Date().toISOString(),
  city: offer.city.name, previewImage: offer.previewImage, images: offer.images,
  isPremium: offer.isPremium, type: offer.type, rooms: offer.bedrooms, guests: offer.maxAdults,
  price: offer.price, goods: offer.goods, location: offer.location,
});

export const Action = {
  FETCH_OFFERS: 'offers/fetch', FETCH_OFFER: 'offer/fetch', POST_OFFER: 'offer/post-offer',
  EDIT_OFFER: 'offer/edit-offer', DELETE_OFFER: 'offer/delete-offer', FETCH_FAVORITE_OFFERS: 'offers/fetch-favorite',
  FETCH_PREMIUM_OFFERS: 'offers/fetch-premium', FETCH_COMMENTS: 'offer/fetch-comments', POST_COMMENT: 'offer/post-comment',
  POST_FAVORITE: 'offer/post-favorite', LOGIN_USER: 'user/login', LOGOUT_USER: 'user/logout',
  FETCH_USER_STATUS: 'user/fetch-status', REGISTER_USER: 'user/register',
};

export const fetchOffers = createAsyncThunk<Offer[], undefined, { extra: Extra }>(Action.FETCH_OFFERS, async (_, { extra }) => {
  const { data } = await extra.api.get<BackendOffer[]>(ApiRoute.Offers);
  return data.map(mapOffer);
});
export const fetchFavoriteOffers = createAsyncThunk<Offer[], undefined, { extra: Extra }>(Action.FETCH_FAVORITE_OFFERS, async (_, { extra }) => {
  const { data } = await extra.api.get<BackendOffer[]>(ApiRoute.Favorite);
  return data.map(mapOffer);
});
export const fetchOffer = createAsyncThunk<Offer, Offer['id'], { extra: Extra }>(Action.FETCH_OFFER, async (id, { extra }) => {
  try { const { data } = await extra.api.get<BackendOffer>(`${ApiRoute.Offers}/${id}`); return mapOffer(data); }
  catch (error) { const axiosError = error as AxiosError; if (axiosError.response?.status === HttpCode.NotFound) extra.history.push(AppRoute.NotFound); return Promise.reject(error); }
});
export const postOffer = createAsyncThunk<void, NewOffer, { extra: Extra }>(Action.POST_OFFER, async (offer, { extra }) => {
  const { data } = await extra.api.post<BackendOffer>(ApiRoute.Offers, toBackendOffer(offer));
  extra.history.push(`${AppRoute.Property}/${data.id}`);
});
export const editOffer = createAsyncThunk<void, Offer, { extra: Extra }>(Action.EDIT_OFFER, async (offer, { extra }) => {
  const { data } = await extra.api.patch<BackendOffer>(`${ApiRoute.Offers}/${offer.id}`, toBackendOffer(offer));
  extra.history.push(`${AppRoute.Property}/${data.id}`);
});
export const deleteOffer = createAsyncThunk<void, string, { extra: Extra }>(Action.DELETE_OFFER, async (id, { extra }) => {
  await extra.api.delete(`${ApiRoute.Offers}/${id}`); extra.history.push(AppRoute.Root);
});
export const fetchPremiumOffers = createAsyncThunk<Offer[], string, { extra: Extra }>(Action.FETCH_PREMIUM_OFFERS, async (city, { extra }) => {
  const { data } = await extra.api.get<BackendOffer[]>(`${ApiRoute.Premium}/${city}`); return data.map(mapOffer);
});
export const fetchComments = createAsyncThunk<Comment[], Offer['id'], { extra: Extra }>(Action.FETCH_COMMENTS, async (id, { extra }) => {
  const { data } = await extra.api.get<BackendComment[]>(`${ApiRoute.Comments}/${id}/comments`); return data.map(mapComment);
});
export const fetchUserStatus = createAsyncThunk<UserAuth['email'], undefined, { extra: Extra }>(Action.FETCH_USER_STATUS, async (_, { extra }) => {
  try { const { data } = await extra.api.get<BackendUser>(ApiRoute.Login); return data.email; }
  catch (error) { const axiosError = error as AxiosError; if (axiosError.response?.status === HttpCode.NoAuth) Token.drop(); return Promise.reject(error); }
});
export const loginUser = createAsyncThunk<UserAuth['email'], UserAuth, { extra: Extra }>(Action.LOGIN_USER, async ({ email, password }, { extra }) => {
  const { data } = await extra.api.post<{ token: string }>(ApiRoute.Login, { email, password });
  Token.save(data.token);
  await extra.api.get<BackendUser>(ApiRoute.Login);
  extra.history.push(AppRoute.Root);
  return email;
});
export const logoutUser = createAsyncThunk<void, undefined, { extra: Extra }>(Action.LOGOUT_USER, async () => { Token.drop(); });
export const registerUser = createAsyncThunk<UserAuth['email'], UserRegister, { extra: Extra }>(Action.REGISTER_USER, async ({ email, password, name, avatar, isPro }, { extra }) => {
  await extra.api.post<BackendUser>(ApiRoute.Register, { email, password, name, type: isPro ? 'pro' : 'обычный' });
  const { data } = await extra.api.post<{ token: string }>(ApiRoute.Login, { email, password });
  Token.save(data.token);
  if (avatar) { const payload = new FormData(); payload.append('avatar', avatar); await extra.api.post(ApiRoute.Avatar, payload); }
  extra.history.push(AppRoute.Root);
  return email;
});
export const postComment = createAsyncThunk<Comment[], CommentAuth, { extra: Extra }>(Action.POST_COMMENT, async ({ id, comment, rating }, { extra }) => {
  await extra.api.post<BackendComment>(`${ApiRoute.Comments}/${id}/comments`, { text: comment, rating });
  const { data } = await extra.api.get<BackendComment[]>(`${ApiRoute.Comments}/${id}/comments`);
  return data.map(mapComment);
});
export const postFavorite = createAsyncThunk<Offer, FavoriteAuth, { extra: Extra }>(Action.POST_FAVORITE, async ({ id, status }, { extra }) => {
  try {
    if (status === 1) await extra.api.post(`${ApiRoute.Favorite}/${id}`);
    else await extra.api.delete(`${ApiRoute.Favorite}/${id}`);
    const { data } = await extra.api.get<BackendOffer>(`${ApiRoute.Offers}/${id}`);
    return mapOffer(data);
  } catch (error) { const axiosError = error as AxiosError; if (axiosError.response?.status === HttpCode.NoAuth) extra.history.push(AppRoute.Login); return Promise.reject(error); }
});
