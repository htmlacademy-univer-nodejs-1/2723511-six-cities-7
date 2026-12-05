import chalk from 'chalk';
import { Command } from './command.interface.js';

export class HelpCommand implements Command {
  public getName(): string {
    return '--help';
  }

  public execute(): void {
    console.info(`
${chalk.bold('Программа для подготовки данных для REST API сервера.')}

Пример: ${chalk.cyan('cli.js --<command> [--arguments]')}

Команды:

 ${chalk.green('--version')}:             # выводит номер версии
 ${chalk.green('--help')}:                # печатает этот текст
 ${chalk.green('--generate <n> <path> <url>')}:  # генерирует произвольное количество тестовых данных
 ${chalk.green('--import <path> <mongodb-uri> <salt>')}:  # импортирует данные из TSV в MongoDB
`);
  }
}
