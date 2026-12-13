import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { toCreateOfferDto, toUpdateOfferDto } from '../../../helpers/offer-request.js';
import { toOfferDetails, toOfferListItem } from '../../../helpers/offer-response.js';
import { City } from '../../../types/offer.type.js';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpError, HttpMethod, ValidateObjectIdMiddleware, ValidateDtoMiddleware } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { UserService } from '../user/user.service.interface.js';
import { CreateOfferRequestDto, UpdateOfferRequestDto } from './dto/offer-request.dto.js';
import { OfferService } from './offer.service.interface.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.UserService) private readonly userService: UserService,
  ) {
    super(logger);

    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    const validateId = new ValidateObjectIdMiddleware('offerId');
    this.addRoute({ path: '/', method: HttpMethod.Post, handler: this.create, middleware: [new ValidateDtoMiddleware(CreateOfferRequestDto)] });
    this.addRoute({ path: '/premium/:city', method: HttpMethod.Get, handler: this.premium });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Get, handler: this.show, middleware: [validateId] });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Patch, handler: this.update, middleware: [validateId, new ValidateDtoMiddleware(UpdateOfferRequestDto)] });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Delete, handler: this.delete, middleware: [validateId] });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const limit = Number(req.query.limit);
    const offers = await this.offerService.find(Number.isInteger(limit) && limit > 0 ? limit : undefined);
    const favoriteIds = await this.getFavoriteIds(req);

    this.ok(res, offers.map((offer) => toOfferListItem(offer, favoriteIds)));
  }

  public async create(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);
    const dto = toCreateOfferDto(req.body as CreateOfferRequestDto, userId);

    const offer = await this.offerService.create(dto);
    this.created(res, toOfferDetails(offer, []));
  }

  public async premium(req: Request, res: Response): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(req.params.city as City);
    const favoriteIds = await this.getFavoriteIds(req);

    this.ok(res, offers.map((offer) => toOfferListItem(offer, favoriteIds)));
  }

  public async show(req: Request, res: Response): Promise<void> {
    const offerId = req.params.offerId as string;

    const offer = await this.offerService.findById(offerId);
    if (!offer) {
      throw this.notFound(offerId);
    }

    this.ok(res, toOfferDetails(offer, await this.getFavoriteIds(req)));
  }

  public async update(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);
    const offerId = req.params.offerId as string;
    await this.checkOwnership(offerId, userId);

    const offer = await this.offerService.updateById(offerId, toUpdateOfferDto(req.body as UpdateOfferRequestDto));
    if (!offer) {
      throw this.notFound(offerId);
    }

    this.ok(res, toOfferDetails(offer, await this.getFavoriteIds(req)));
  }

  public async delete(req: Request, res: Response): Promise<void> {
    const userId = this.requireUserId(req);
    const offerId = req.params.offerId as string;
    await this.checkOwnership(offerId, userId);

    await this.offerService.deleteById(offerId);
    this.noContent(res);
  }

  private async getFavoriteIds(req: Request): Promise<string[]> {
    const userId = this.getUserId(req);
    return userId ? this.userService.findFavoriteIds(userId) : [];
  }

  private async checkOwnership(offerId: string, userId: string): Promise<void> {
    if (!(await this.offerService.exists(offerId))) {
      throw this.notFound(offerId);
    }
    if (!(await this.offerService.isAuthor(offerId, userId))) {
      throw new HttpError(StatusCodes.FORBIDDEN, 'You can only change your own offers.', 'OfferController');
    }
  }

  private notFound(offerId: string): HttpError {
    return new HttpError(StatusCodes.NOT_FOUND, `Offer with id «${offerId}» not found.`, 'OfferController');
  }
}
