import { Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import { toOfferListItem } from '../../../helpers/offer-response.js';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpMethod, ValidateObjectIdMiddleware, DocumentExistsMiddleware, PrivateRouteMiddleware } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { OfferDocument, OfferService } from '../offer/offer.service.interface.js';
import { UserService } from '../user/user.service.interface.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.UserService) private readonly userService: UserService,
  ) {
    super(logger);

    const privateRoute = new PrivateRouteMiddleware();
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index, middleware: [privateRoute] });
    const validateId = new ValidateObjectIdMiddleware('offerId');
    const offerExists = new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId');
    this.addRoute({ path: '/:offerId', method: HttpMethod.Post, handler: this.add, middleware: [privateRoute, validateId, offerExists] });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Delete, handler: this.remove, middleware: [privateRoute, validateId, offerExists] });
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

    const offer = await this.offerService.findById(offerId) as OfferDocument;
    await this.userService.addFavorite(userId, offerId);

    this.ok(res, toOfferListItem(offer, [offerId]));
  }

  public async remove(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);
    const offerId = req.params.offerId as string;

    await this.userService.removeFavorite(userId, offerId);

    this.noContent(res);
  }
}
