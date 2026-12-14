import convict from 'convict';
import validator from 'convict-format-with-validator';

convict.addFormats(validator);

export type RestSchema = {
  PORT: number;
  SALT: string;
  DB_HOST: string;
  DB_PORT: number;
  DB_NAME: string;
  DB_USER: string;
  DB_PASSWORD: string;
  UPLOAD_DIRECTORY: string;
  JWT_SECRET: string;
};

// Схема создаётся функцией, чтобы convict прочитал переменные окружения
// уже после того, как dotenv загрузит .env
export const createRestConfig = () => convict<RestSchema>({
  UPLOAD_DIRECTORY: {
    doc: 'Директория для файлов, загружаемых пользователями',
    format: String,
    env: 'UPLOAD_DIRECTORY',
    default: null,
  },
  JWT_SECRET: {
    doc: 'Секрет для подписи JWT',
    format: String,
    env: 'JWT_SECRET',
    default: null,
  },
  PORT: {
    doc: 'Порт, на котором приложение ожидает подключений',
    format: 'port',
    env: 'PORT',
    default: null,
  },
  SALT: {
    doc: 'Соль для хеширования паролей',
    format: String,
    env: 'SALT',
    default: null,
  },
  DB_HOST: {
    doc: 'IP-адрес сервера базы данных (MongoDB)',
    format: 'ipaddress',
    env: 'DB_HOST',
    default: null,
  },
  DB_PORT: {
    doc: 'Порт сервера базы данных',
    format: 'port',
    env: 'DB_PORT',
    default: null,
  },
  DB_NAME: {
    doc: 'Имя базы данных',
    format: String,
    env: 'DB_NAME',
    default: null,
  },
  DB_USER: {
    doc: 'Пользователь базы данных (если включена авторизация)',
    format: String,
    env: 'DB_USER',
    default: '',
  },
  DB_PASSWORD: {
    doc: 'Пароль пользователя базы данных (если включена авторизация)',
    format: String,
    env: 'DB_PASSWORD',
    default: '',
  },
});

export const REQUIRED_ENV_VARIABLES = ['PORT', 'SALT', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'UPLOAD_DIRECTORY', 'JWT_SECRET'] as const;
