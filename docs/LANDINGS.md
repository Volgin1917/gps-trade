# Система публикации посадочных страниц товаров (`/landings/<slug>/`)

Отдельный документ по подсистеме лендингов. Общая архитектура сайта — в `README.md`.

## Назначение и правило связности

Лендинги — это отдельные страницы под конкретные товары (десятки штук). Ключевое
требование к связности:

- на лендинг попадают **только по прямой ссылке** (`https://gps-trade.online/landings/<slug>/`);
- **из головного сайта на лендинг выйти нельзя** — в навигации сайта и в `renderRoute`
  нет ни маршрута, ни ссылки на `/landings/*`;
- **с лендинга можно выйти на головной сайт** — шапка и футер содержат ссылку
  `https://gps-trade.online/` с `target="_blank" rel="noopener noreferrer"`.

Это реализуется структурно: лендинги — самостоятельные статические HTML-файлы,
не входящие в граф маршрутизации SPA.

## Архитектура

```
src/landings/
  data/                 # по одному .json на товар (контент страницы)
    triplex-8mm.json
    kur-yatnik-20.json
  template.mjs          # чистый ES-модуль: renderLanding(product, opts) -> HTML-строка
  landing.ts            # клиентский бандл: initInteractions() + импорт CSS
src/site/
  interactions.ts       # общий интерактив: модалка, drawer, toast, валидация форм (SPA + лендинги)
  content/sprite.svg    # SVG-спрайт (иконки i-* и иллюстрации ill-*)
scripts/
  build-landings.mjs    # генератор: читает data/*.json -> dist/landings/<slug>/index.html
```

Сборка (Vite):
- `index.html` → SPA головного сайта (хеш-роутинг);
- `src/landings/landing.ts` → отдельный JS-бандл `dist/landings/landing.js` + его CSS.
- `vite.config.ts` включает `build.manifest: true`, чтобы генератор мог подставить
  реальные (хешированные) пути CSS/JS из `dist/.vite/manifest.json`.

Генератор `scripts/build-landings.mjs` запускается **в конце** `npm run build`
(после `vite build`) и для каждого `data/*.json`:
1. читает SVG-спрайт и данные товара;
2. рендерит полный HTML через `renderLanding`;
3. пишет `dist/landings/<slug>/index.html`.

## URL-схема

`https://gps-trade.online/landings/<slug>/`, где `<slug>` — kebab-case латиницей
(например, `triplex-8mm`, `kur-yatnik-20`). Префикс `/landings/` исключает коллизии
с маршрутами сайта и SPA-фолбэком nginx.

## Модель данных

Файл `src/landings/data/<slug>.json`:

```json
{
  "slug": "triplex-8mm",
  "title": "Триплекс 8 мм — заказать оптом | ГПС",
  "h1": "Триплекс 8 мм",
  "subtitle": "Многослойное безопасное стекло (4+4) …",
  "metaDescription": "…",
  "heroIllustration": "ill-glass",
  "benefits": [
    { "icon": "i-shield", "title": "Безопасность", "text": "…" }
  ],
  "specs": [
    { "label": "Толщина", "value": "8 мм (4+4)" }
  ],
  "applications": ["Перегородки в БЦ и офисах", "…"],
  "certifications": ["ГОСТ 30826-2014", "…"],
  "priceFrom": "от 1 240 ₽/м²",
  "moq": "от 30 м²",
  "cta": {
    "title": "Получить КП на триплекс 8 мм",
    "subtitle": "…",
    "direction": "Стекло Дизайн"
  },
  "directionSlug": "steklo",
  "canonical": "https://gps-trade.online/landings/triplex-8mm/"
}
```

- `heroIllustration` и `benefits[].icon` — id символов из `src/site/content/sprite.svg`
  (`ill-*` для иллюстраций, `i-*` для иконок).
- `cta.direction` должен совпадать с текстом опции селекта в модалке (см.
  `Стекло Дизайн` / `Курятник Старт` / `Комплектация помещений` / `Несколько направлений`),
  тогда модалка предзаполнит направление.
- `directionSlug` — slug раздела сайта для ссылки «Смотреть всё направление».

## Как добавить лендинг

1. Создать `src/landings/data/<slug>.json` (скопировать пример и заменить поля).
2. При необходимости добавить фото в `public/landings/<slug>.jpg` (опционально;
   сейчас используются SVG-иллюстрации из спрайта).
3. `npm run build` — файл появится в `dist/landings/<slug>/index.html`.
4. При деплое через Docker образ пересобирается автоматически.

Никаких правок кода/шаблона не требуется — шаблон `renderLanding` data-driven.

## Интерактив (CTA)

Общий слой `src/site/interactions.ts` (`initInteractions()`) переиспользуется и
головным SPA, и лендингами:

- модалка «Получить КП» (открывается по `data-modal="kp"`),
- drawer «Мои заявки»,
- toast-уведомления,
- валидация и мок-отправка форм (заявка попадает в «Мои заявки», показывается toast),
- маска телефона, копирование, скачивания.

Лендинг содержит те же DOM-фрагменты (`#ov`, `#dw`, `#toasts`, `#reqBadge`, `#btnReq`),
что и сайт, поэтому `initInteractions()` навешивает поведение без изменений.
Формы — в режиме mock (как и на сайте); реальная отправка подключается в одном месте.

## SEO

Каждая лендинг-страница получает:
- `<title>`, `meta description`, `canonical` (на саму лендинг-страницу),
- Open Graph теги,
- JSON-LD `Product` (`name`, `description`, `brand`, `offers`).

## nginx / Docker

- `nginx.conf` не менялся: `/landings/<slug>/index.html` — реальные файлы, отдаются
  напрямую; SPA-фолбэк `try_files $uri $uri/ /index.html` их не затрагивает.
- `Dockerfile` собирает `dist/` и отдаёт через nginx; контейнер с
  `restart: unless-stopped` переживает перезагрузку. Лендинги попадают в образ
  автоматически как часть `dist/`.

## Масштаб и развитие

- Десятки страниц: добавление = новый JSON, без правки кода.
- Позже контент можно вынести во внешний источник (CMS / Google Таблица / API):
  достаточно заменить чтение `data/*.json` в `scripts/build-landings.mjs` на загрузку
  из источника — шаблон и пайплайн останутся прежними.
- Для UTM-разметки кампаний можно добавить поля в JSON и выводить их в CTA/ссылках.
