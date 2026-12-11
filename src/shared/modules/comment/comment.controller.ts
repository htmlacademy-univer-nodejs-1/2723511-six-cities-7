import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { fillDTO } from '../../../helpers/common.js';
import { DEFAULT_COMMENT_LIMIT } from '../../../const.js';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpError, HttpMethod, ValidateObjectIdMiddleware, ValidateDtoMiddleware } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { OfferService } from '../offer/offer.service.interface.js';
import { CommentService } from './comment.service.interface.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CommentRdo } from './rdo/comment.rdo.js';

@injectable()
export class CommentController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.CommentService) private readonly commentService: CommentService,
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {
    super(logger);
    const objectId = new ValidateObjectIdMiddleware('offerId');
    const validateComment = new ValidateDtoMiddleware(CreateCommentDto);
    this.addRoute({ path: '/:offerId/comments', method: HttpMethod.Get, handler: this.index, middleware: [objectId] });
    this.addRoute({ path: '/:offerId/comments', method: HttpMethod.Post, handler: this.create, middleware: [objectId, validateComment] });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const offerId = req.params.offerId as string;
    if (!(await this.offerService.exists(offerId))) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Offer with id «${offerId}» not found.`, 'CommentController');
    }
    const comments = await this.commentService.findByOfferId(offerId, DEFAULT_COMMENT_LIMIT);
    this.ok(res, comments.map((comment) => fillDTO(CommentRdo, comment)));
  }

  public async create(req: Request, res: Response): Promise<void> {
    const offerId = req.params.offerId as string;
    if (!(await this.offerService.exists(offerId))) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Offer with id «${offerId}» not found.`, 'CommentController');
    }
    const authorId = this.requireUserId(req);
    const dto = { ...(req.body as CreateCommentDto), offerId, authorId };
    const comment = await this.commentService.create(dto);
    this.created(res, fillDTO(CommentRdo, comment));
  }
}
