import { open } from 'node:fs/promises';
import chalk from 'chalk';
import { createOffer } from '../../helpers/offer.js';
import { DatabaseClient, MongoDatabaseClient } from '../../shared/libs/database-client/index.js';
import { ConsoleLogger, Logger } from '../../shared/libs/logger/index.js';
import { DefaultOfferService, OfferModel, OfferService } from '../../shared/modules/offer/index.js';
import { DefaultUserService, UserModel, UserService } from '../../shared/modules/user/index.js';
import { Offer } from '../../types/offer.type.js';
import { CommentModel } from '../../shared/modules/comment/index.js';
import { Command } from './command.interface.js';

const PROGRESS_STEP = 1000;

export class ImportCommand implements Command {
  private readonly logger: Logger;
  private readonly databaseClient: DatabaseClient;
  private readonly userService: UserService;
  private readonly offerService: OfferService;
  private salt = '';

  constructor() {
    this.logger = new ConsoleLogger();
    this.databaseClient = new MongoDatabaseClient(this.logger);
    this.userService = new DefaultUserService(this.logger, UserModel);
    this.offerService = new DefaultOfferService(OfferModel, CommentModel);
  }

  public getName(): string {
    return '--import';
  }

  public async execute(filename?: string, uri?: string, salt?: string): Promise<void> {
    if (!filename || !uri || !salt) {
      console.error(chalk.red('Использование: --import <filepath> <mongodb-uri> <salt>'));
      return;
    }

    this.salt = salt;
    let lineNumber = 0;
    let count = 0;

    try {
      await this.databaseClient.connect(uri);
      const file = await open(filename);

      for await (const line of file.readLines()) {
        lineNumber++;
        if (line.trim() === '') {
          continue;
        }
        await this.saveOffer(createOffer(line, lineNumber));
        count++;
        if (count % PROGRESS_STEP === 0) {
          console.info(chalk.gray(`Импортировано: ${count}`));
        }
      }

      console.info(chalk.green(`Импортировано предложений: ${count}`));
    } catch (error) {
      console.error(chalk.red(`Не удалось импортировать данные из файла ${filename}`));
      if (error instanceof Error) {
        console.error(chalk.red(error.message));
      }
    } finally {
      await this.databaseClient.disconnect();
    }
  }

  private async saveOffer(offer: Offer): Promise<void> {
    const user = await this.userService.findOrCreate(offer.author, this.salt);
    await this.offerService.create({
      title: offer.title,
      description: offer.description,
      publishDate: offer.publishDate,
      city: offer.city,
      previewImage: offer.previewImage,
      images: offer.images,
      isPremium: offer.isPremium,
      type: offer.type,
      rooms: offer.rooms,
      guests: offer.guests,
      price: offer.price,
      goods: offer.goods,
      authorId: user.id,
      latitude: offer.latitude,
      longitude: offer.longitude,
    });
  }
}
