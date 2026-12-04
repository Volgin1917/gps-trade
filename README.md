# ООО «Гидропроектстрой» (ГПС) — корпоративный сайт

Производственный сайт оптовых поставок: **Стекло Дизайн**, **Курятник Старт**,
**Комплектация помещений**. Ульяновск, с 2014 года.

Сайт собран на основе утверждённого HTML-шаблона (`docs/SITE-TEMPLATE.html`) и
перенесён в стек репозитория — React 19 + Vite + TypeScript, без сторонних
роутеров (используется хеш-роутинг из шаблона, работает офлайн).

## Стек

- **React 19** + **TypeScript**, сборка **Vite 7**.
- Хеш-роутинг (`#/steklo`, `#/kontakty`, …) — без `react-router-dom`.
- Глобальные стили шаблона — `src/styles/site.css` (классы сохранены 1:1).
- SVG-спрайт и разметка 12 страниц извлечены из шаблона в `src/site/content/`
  и инжектируются через `dangerouslySetInnerHTML`; интерактивный слой —
  порт оригинального JS в `src/site/useSiteScripts.ts`.

## Быстрый старт

```bash
npm install
npm run dev        # http://localhost:5173
```

### Production-сборка и запуск в Docker

```bash
docker compose up --build   # http://localhost:8080
```

Остановка: `docker compose down`.

## Структура

```
docs/
  SITE-TEMPLATE.html  — канонический HTML-шаблон (исторический эталон)
src/
  main.tsx            — точка входа (без StrictMode, чтобы эффект не дублировал обработчики)
  App.tsx             — оболочка: Chrome head + <main> со всеми 12 страницами + Chrome tail
  styles/site.css     — токены и классы из шаблона (дословно)
  site/
    useSiteScripts.ts — порт интерактива: роутинг, модалки, drawer, toast, формы, фильтры
    pages-data.ts     — карта 12 страниц (импорты ?raw)
    chrome-data.ts    — Chrome head/tail
    content/          — sprite.svg, chrome-head.html, chrome-tail.html, pages/*.html
```

## Контент и заглушки

- Реквизиты компании в шаблоне корректны: ИНН 7325142860, КПП 732501001,
  ОГРН 1147325004812, +7 8422 250-140, opt@gps-trade.online,
  Московское шоссе 24/2 корпус 3, склад 1 200 м², с 2014 года.
- На заглушках: банковский счёт, имена команды, «фото» (CSS/SVG-иллюстрации),
  цены и MOQ (демо-значения из ТЗ).
- Формы работают в режиме mock: локальная валидация + toast, заявки попадают
  в раздел «Мои заявки». Реальная отправка на сервер (API/Telegram/SMTP)
  подключается на следующем этапе.

## Полезные команды

```bash
npm run typecheck   # проверка типов (tsc -b)
npm run build       # сборка в dist/
npm run preview     # предпросмотр собранной версии (http://localhost:4173)
```

## Production-деплой

`Dockerfile` — multi-stage: `node:22-alpine` собирает `dist/`, `nginx:1.27-alpine`
отдаёт статику. `nginx.conf` настроен на SPA (fallback на `index.html`) и gzip.
