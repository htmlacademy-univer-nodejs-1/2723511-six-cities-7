import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { toOfferListItem } from '../../../helpers/offer-response.js';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpError, HttpMethod, ValidateObjectIdMiddleware } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { OfferService } from '../offer/offer.service.interface.js';
import { UserService } from '../user/user.service.interface.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.UserService) private readonly userService: UserService,
  ) {
    super(logger);

    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    const validateId = new ValidateObjectIdMiddleware('offerId');
    this.addRoute({ path: '/:offerId', method: HttpMethod.Post, handler: this.add, middleware: [validateId] });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Delete, handler: this.remove, middleware: [validateId] });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);

    const favoriteIds = await this.userService.findFavoriteIds(userId);
    const offers = await this.offerService.findByIds(favoriteIds);

    this.ok(res, offers.map((offer) => toOfferListItem(offer, favoriteIds)));
  }

  public async add(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);
    const offerId = req.params.offerId as string;

    const offer = await this.findOffer(offerId);
    await this.userService.addFavorite(userId, offerId);

    this.ok(res, toOfferListItem(offer, [offerId]));
  }

  public async remove(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);
    const offerId = req.params.offerId as string;

    await this.findOffer(offerId);
    await this.userService.removeFavorite(userId, offerId);

    this.noContent(res);
  }

  private async findOffer(offerId: string) {
    const offer = await this.offerService.findById(offerId);
    if (!offer) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Offer with id «${offerId}» not found.`, 'FavoriteController');
    }
    return offer;
  }
}
