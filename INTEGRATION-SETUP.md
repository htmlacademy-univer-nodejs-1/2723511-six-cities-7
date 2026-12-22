# Локальный запуск Six Cities (задание 9.8)

## 1. Backend

1. Установите Node.js 18 или новее и запустите локальный MongoDB.
2. В корне проекта создайте `.env` на основе `.env.example`:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Откройте `.env` и задайте собственные значения `SALT` и `JWT_SECRET`. Для локальной MongoDB оставьте `DB_HOST=127.0.0.1`, `DB_PORT=27017`, `DB_NAME=six-cities`, `DB_USER=` и `DB_PASSWORD=`.
4. Установите зависимости и запустите сервер:

   ```powershell
   npm ci
   npm run start:dev
   ```

Backend слушает `http://localhost:4000`.

## 2. Frontend

Откройте второй терминал в папке `frontend` и выполните:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm start
```

Frontend использует `REACT_APP_API_URL=http://localhost:4000`. Если backend работает на другом адресе, измените эту переменную в `frontend/.env.local`.

## 3. Реализованные сценарии задания 9.8

- Регистрация: `POST /users/register`, затем вход и необязательная загрузка аватара.
- Вход: `POST /users/login`, сохранение токена и проверка через `GET /users/login`.
- Проверка авторизации при запуске приложения через `GET /users/login` с заголовком `x-token`.
- Список предложений: `GET /offers`.
- Создание предложения: `POST /offers`. Форма передаёт шесть URL изображений, дату публикации и координаты.
- Просмотр предложения: `GET /offers/:offerId`.
- Комментарии: `GET` и `POST /offers/:offerId/comments`.

Преобразование форматов API (город, автор, поля комнат/гостей и комментария) выполняется в `frontend/src/store/action.ts`; компоненты интерфейса продолжают использовать свои исходные типы.

## 4. Проверка

В корне проекта: `npm run compile` и `npm run lint`. В папке `frontend`: `npm run build`.
