# Local Market — геолокациялық сауда алаңы

Локальный маркетплейс: объявления рядом с вами, расстояние до продавца, чат, избранное, съёмка товара камерой и фоновая загрузка фото.
Один код — **адаптивный сайт**, **PWA** и **Android APK** (Capacitor, `kz.local.marketplace`, «Local Market»).

```
local-marketplace/
├── backend/    Node.js + Express + TypeScript + Prisma 7 (PostgreSQL) + multer + JWT + bcrypt
├── frontend/   React + TypeScript + Vite + Tailwind + Capacitor (папка android/ уже создана)
└── docker-compose.yml   PostgreSQL: контейнер marketplace-postgres, порт 5433
```

**Порты** (чтобы не конфликтовать с другими проектами): PostgreSQL `5433`, backend `4001`, Vite `5174` (preview `4174`).
Здесь нет демо-аккаунтов и фейковых данных: все пользователи и объявления создаются через реальную регистрацию.

## 1. Запуск сайта

Нужны Node.js **20.19+** и Docker.

```bash
# 1) PostgreSQL
docker compose up -d marketplace-postgres

# 2) Backend  → http://localhost:4001
cd backend
npm install
npm run db:setup      # prisma generate + применение миграций
npm run dev

# 3) Frontend → http://localhost:5174   (в новом терминале)
cd frontend
npm install
npm run dev
```

Откройте http://localhost:5174 → «Тіркелу» (регистрация) → создайте объявление кнопкой «Жариялау».
Vite проксирует `/api` и `/uploads` на backend (`VITE_PROXY_TARGET`). Файлы фото хранятся в `backend/uploads/`.

**Проверка на одном ПК:** войдите в двух окнах (второе — инкогнито) под разными пользователями: продавец публикует товар, покупатель видит его с расстоянием, пишет в чат, добавляет в избранное.
Если геолокация отключена, выберите город на главной — расстояния считаются от центра города.

### Prisma 7 и миграции
- Схема: `backend/prisma/schema.prisma`; адрес БД — `backend/prisma.config.ts` (читает `DATABASE_URL` из `.env`).
- Начальная миграция лежит в `prisma/migrations/20260101000000_init`. `npm run db:setup` применяет её (`prisma migrate deploy`).
- При изменении схемы: `npm run prisma:migrate` (создаст новую миграцию).
- Клиент использует драйвер-адаптер `@prisma/adapter-pg` (без Rust-движка запросов).
- Если `migrate dev` предложит создать «дополнительную» миграцию из-за мелких отличий в именах индексов — примите её или выполните `npx prisma db push` для чистой локальной БД.

## 2. PWA

```bash
cd frontend && npm run build && npm run preview     # http://localhost:4174
```
`manifest.json` + service worker (`public/sw.js`): оболочка кэшируется, `/api` и `/uploads` — всегда из сети.

> **Камера и GPS в браузере телефона работают только по HTTPS** (или на `localhost`). Для проверки с телефона по Wi‑Fi:
> `cd frontend && npm run dev:https` и откройте `https://<IP-компьютера>:5174` (подтвердите предупреждение о самоподписанном сертификате).

## 3. Android APK (Capacitor)

Нужны Android Studio (JDK 17+) и телефон или эмулятор. Папка `frontend/android` готова, разрешения (камера, GPS, интернет) прописаны.

1. В `frontend/.env` укажите **абсолютный адрес API** (в APK нет прокси): `VITE_API_URL=http://192.168.1.50:4001/api` — IP компьютера с backend; телефон и ПК в одной сети. Backend слушает `0.0.0.0`. Фото тоже загружаются с этого хоста.
2. Сборка и открытие проекта:
   ```bash
   cd frontend
   npm run cap:android        # build + cap sync + Android Studio
   ```
3. В Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**, либо из консоли `npm run cap:apk` → `android/app/build/outputs/apk/debug/app-debug.apk`.
4. Если папки `android/` нет: `npm run cap:add`, затем `npm run cap:android` и добавьте в `AndroidManifest.xml` разрешения `CAMERA`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`.

В APK камера и галерея — через `@capacitor/camera`, GPS — через `@capacitor/geolocation`. В браузере: на телефоне системная камера (`<input capture="environment">`), на ПК живая камера через MediaDevices.
Для продакшна используйте `https://`-адрес API (для разработки в `capacitor.config.ts` включены `cleartext` и `allowMixedContent`).

## Как работают 7 функций

1. **Регистрация и вход.** Имя, фамилия, телефон, email, пароль (bcrypt), город + координаты (GPS или центр выбранного города). JWT, роли не нужны. Ограничение попыток входа.
2. **CRUD объявлений.** Название, описание, цена (₸), категория, состояние, статус «белсенді / сатылды», несколько фото, геоточка. Править и удалять можно только свои (проверка на сервере); при удалении файлы фото стираются с диска.
3. **Камера.** Съёмка прямо в форме объявления или выбор из галереи (до 10 фото).
4. **Фоновая загрузка.** Фото сжимаются на клиенте (canvas, макс. 1600 px, WebP/JPEG) и отправляются по одному в очередь с прогрессом в углу экрана (повтор при ошибке). Объявление создаётся сразу, фото догружаются в фоне — можно листать приложение и править текст. Сервер проверяет владельца до приёма файла, тип и «магические байты».
5. **GPS.** Расстояние считается по формуле Хаверсина на сервере (предфильтр по bounding box в SQL), показывается как `370 м` / `1.8 км`. Фильтр радиуса 1/3/5/10 км/все и сортировка «Ең жақын». Точные координаты видит только владелец объявления, остальным — расстояние.
6. **Чат.** Диалог привязан к объявлению (один на покупателя). Список диалогов, счётчик непрочитанных, отметка «Оқылды», автообновление (polling: сообщения — каждые 3 с, список — 5 с, значок — 8 с).
7. **Избранное.** Хранится в PostgreSQL, отдельная вкладка «Таңдаулылар».

## Дизайн
Минимализм + Flat-карточки; панели, нижняя плавающая навигация, фильтры, кнопки и модальные окна — Liquid Glass
(`rgba(255,255,255,.58)`, `blur(24px) saturate(190%)`, внутренний блик по верхнему краю). Палитра: `#92C5DE`, `#F4F9FC`, `#B8BE5D`, `#8D9432`, `#3B4616`, `#141517`. Шрифт Manrope (поддерживает қазақ әріптері). Интерфейс ҚАЗ (по умолчанию) / РУС, нижняя панель учитывает `safe-area-inset-bottom`.

## Настройка и безопасность
- `backend/.env`: **замените `JWT_SECRET`**, ограничьте `CORS_ORIGIN` адресом сайта, при необходимости `MAX_UPLOAD_MB`, `MAX_IMAGES_PER_LISTING`.
- Выдача объявлений ограничена 1000 ближайшими по дате кандидатами перед сортировкой по расстоянию — для очень больших каталогов перенесите расчёт в PostGIS.
- Для продакшна храните `uploads/` на постоянном томе или в объектном хранилище и ставьте backend за HTTPS-прокси.

## API (кратко)
`POST /api/auth/register|login`, `GET|PATCH /api/auth/me` · `GET /api/listings` (`lat,lng,radiusKm,sort,category,q,page`), `GET /api/listings/mine|:id`, `POST|PATCH|DELETE /api/listings[/:id]`, `POST|DELETE /api/listings/:id/images[/:imageId]` ·
`GET /api/favorites`, `PUT|DELETE /api/favorites/:listingId` · `GET|POST /api/conversations`, `GET /api/conversations/unread-count`, `GET|POST /api/conversations/:id/messages`.
