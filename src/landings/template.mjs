// Генератор HTML посадочной страницы товара.
// Чистый ES-модуль (без React/TS), запускается из scripts/build-landings.mjs через node.
// Возвращает готовый HTML-документ: header/footer с выходом на головной сайт,
// контент товара, а также фрагменты модалки/дравера/тоастов (нужны interactions.ts).

const SITE = 'https://gps-trade.online';

const MODAL = `
<div class="ov" id="ov" role="dialog" aria-modal="true" aria-labelledby="ovTitle">
  <div class="ov__bg" data-close-ov></div>
  <div class="ov__d">
    <div class="ov__h">
      <div><h3 id="ovTitle">Запросить коммерческое предложение</h3><p class="ov__sub" id="ovSub">Ответим в течение 2 часов в рабочее время: цена, срок, условия оплаты и документы.</p></div>
      <button class="ov__x" data-close-ov aria-label="Закрыть"><svg class="ic"><use href="#i-close"/></svg></button>
    </div>
    <div class="ov__b">
      <form class="form" id="ovForm" data-form="modal" novalidate>
        <div class="form__r">
          <div class="f"><label for="mn">Имя <span class="req">*</span></label><input class="inp" id="mn" name="name" placeholder="Иван Петров" autocomplete="name"><span class="err">Укажите имя</span></div>
          <div class="f"><label for="mc">Компания</label><input class="inp" id="mc" name="company" placeholder="ООО «Стройинвест»" autocomplete="organization"></div>
        </div>
        <div class="form__r">
          <div class="f"><label for="mp">Телефон <span class="req">*</span></label><input class="inp" id="mp" name="phone" type="tel" placeholder="+7 (___) ___-__-__" autocomplete="tel"><span class="err">Введите телефон полностью</span></div>
          <div class="f"><label for="me">Email <span class="req">*</span></label><input class="inp" id="me" name="email" type="email" placeholder="zakupka@company.ru" autocomplete="email"><span class="err">Проверьте адрес почты</span></div>
        </div>
        <div class="form__r">
          <div class="f"><label for="md">Направление</label><select class="inp" id="md" name="direction">
            <option>Стекло Дизайн</option><option>Курятник Старт</option><option>Комплектация помещений</option><option>Несколько направлений</option></select></div>
          <div class="f"><label for="mv">Объём партии</label><input class="inp" id="mv" name="volume" placeholder="например, 380 м² триплекса 6+6"></div>
        </div>
        <div class="f"><label for="mm">Комментарий</label><textarea class="inp" id="mm" name="comment" placeholder="Сроки, адрес доставки, требования к документам"></textarea></div>
        <label class="consent"><input type="checkbox" name="agree"><span>Согласен на обработку персональных данных в соответствии с <a href="${SITE}/#/politika" target="_blank" rel="noopener">политикой конфиденциальности</a> <span class="req">*</span></span></label>
        <button class="btn btn--accent btn--block" type="submit" id="ovSubmit">Отправить заявку<svg class="ic"><use href="#i-arrow-r"/></svg></button>
      </form>
      <div class="success" id="ovSuccess">
        <div class="success__ic"><svg class="ic"><use href="#i-check"/></svg></div>
        <h4>Заявка принята</h4>
        <p>Менеджер свяжется в течение 2 часов в рабочее время. Копию заявки отправили на указанный email.</p>
        <span class="success__n mono" id="ovNum">Заявка № 0000</span>
        <div class="row mt24" style="justify-content:center;gap:10px">
          <button class="btn btn--line btn--sm" id="ovReqBtn">Открыть «Мои заявки»</button>
          <button class="btn btn--dark btn--sm" data-close-ov>Закрыть</button>
        </div>
      </div>
    </div>
  </div>
</div>`;

const DRAWER = `
<div class="dw" id="dw" role="dialog" aria-modal="true" aria-label="Мои заявки">
  <div class="dw__bg" data-close-dw></div>
  <div class="dw__p">
    <div class="dw__h">
      <div><b>Мои заявки</b><p class="xs muted" style="margin-top:2px">Список заявок текущей сессии</p></div>
      <button class="ov__x" data-close-dw aria-label="Закрыть"><svg class="ic"><use href="#i-close"/></svg></button>
    </div>
    <div class="dw__b" id="reqList"></div>
  </div>
</div>`;

const TOASTS = `<div class="toasts" id="toasts" aria-live="polite"></div>`;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function jsonLd(p) {
  const obj = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.h1,
    description: p.metaDescription,
    brand: { '@type': 'Brand', name: 'ГПС' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'RUB',
      availability: 'https://schema.org/InStock',
      url: p.canonical || SITE + '/landings/' + p.slug + '/',
    },
  };
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function listHtml(items, icon) {
  return (items || [])
    .map((it) => `<li><svg class="ic"><use href="#${icon}"/></svg>${esc(it)}</li>`)
    .join('');
}

export function renderLanding(p, opts) {
  const sprite = opts.sprite || '';
  const cssHrefs = opts.cssHrefs && opts.cssHrefs.length ? opts.cssHrefs : ['/assets/landing.css'];
  const jsHref = opts.jsHref || '/landings/landing.js';
  const year = new Date().getFullYear();

  const benefits = (p.benefits || [])
    .map(
      (b) =>
        `<div class="lnd__b"><svg class="ic"><use href="#${esc(b.icon)}"/></svg><b>${esc(b.title)}</b><p>${esc(b.text)}</p></div>`,
    )
    .join('');

  const specs = (p.specs || [])
    .map((s) => `<tr><td>${esc(s.label)}</td><td>${esc(s.value)}</td></tr>`)
    .join('');

  const canonical = p.canonical || SITE + '/landings/' + p.slug + '/';

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.metaDescription)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ГПС — gps-trade.online">
  <meta property="og:title" content="${esc(p.h1)}">
  <meta property="og:description" content="${esc(p.metaDescription)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta name="theme-color" content="#04100F">
  <link rel="preconnect" href="https://cdn.jsdelivr.net">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/manrope@5.1.0/500.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/manrope@5.1.0/700.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/manrope@5.1.0/800.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/inter@5.1.0/400.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/inter@5.1.0/500.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/inter@5.1.0/600.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.1.0/400.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.1.0/700.css" rel="stylesheet">
  <link rel="stylesheet" href="${cssHrefs.map((h) => esc(h)).join('">\n  <link rel="stylesheet" href="')}">
  <script type="application/ld+json">${jsonLd(p)}</script>
</head>
<body>
  ${sprite}
  <header class="lnd__hdr">
    <div class="wrap lnd__hdrIn" style="display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%">
      <a class="logo" href="${SITE}/" target="_blank" rel="noopener" aria-label="ГПС — на головной сайт">
        <span class="logo__m">ГПС</span>
        <span class="logo__t"><b>Гидропроектстрой</b><span>gps-trade.online</span></span>
      </a>
      <div class="lnd__act">
        <a class="btn btn--ghost-w btn--sm" href="${SITE}/" target="_blank" rel="noopener">На сайт →</a>
        <button class="iconbtn" id="btnReq" aria-label="Мои заявки" title="Мои заявки">
          <svg class="ic"><use href="#i-cart"/></svg><span class="badge" id="reqBadge" hidden>0</span>
        </button>
      </div>
    </div>
  </header>

  <main>
    <section class="lnd__hero">
      <div class="wrap lnd__heroIn">
        <span class="eyebrow eyebrow--light"><i></i>ООО «Гидропроектстрой» · Ульяновск · с 2014 года</span>
        <h1>${esc(p.h1)}</h1>
        <p class="lnd__sub">${esc(p.subtitle)}</p>
        <div class="lnd__cta">
          <button class="btn btn--accent" data-modal="kp" data-direction="${esc(p.cta.direction)}">${esc(p.cta.title)}<svg class="ic"><use href="#i-arrow-r"/></svg></button>
          <a class="lnk" href="${SITE}/#/${esc(p.cta.directionSlug || '')}" target="_blank" rel="noopener">Смотреть всё направление →</a>
        </div>
        <ul class="lnd__facts">
          <li><b>${esc(p.priceFrom)}</b><span>цена</span></li>
          <li><b>${esc(p.moq)}</b><span>MOQ</span></li>
          <li><b>24 ч</b><span>отгрузка</span></li>
        </ul>
      </div>
      <div class="lnd__heroV"><svg class="ill" viewBox="0 0 400 300" role="img" aria-label="${esc(p.h1)}"><use href="#${esc(p.heroIllustration)}"/></svg></div>
    </section>

    <section class="sec">
      <div class="wrap">
        <span class="eyebrow"><i></i>Почему ГПС</span>
        <h2>Преимущества</h2>
        <div class="lnd__benefits">${benefits}</div>
      </div>
    </section>

    <section class="sec sec--dark">
      <div class="wrap">
        <span class="eyebrow"><i></i>Технические данные</span>
        <h2>Характеристики</h2>
        <table class="lnd__specs">${specs}</table>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <span class="eyebrow"><i></i>Где применяется</span>
        <h2>Применение</h2>
        <ul class="lnd__apps">${listHtml(p.applications, 'i-check')}</ul>
      </div>
    </section>

    <section class="sec sec--dark">
      <div class="wrap">
        <span class="eyebrow"><i></i>Качество и документы</span>
        <h2>Сертификаты и допуски</h2>
        <ul class="lnd__apps">${listHtml(p.certifications, 'i-shield')}</ul>
      </div>
    </section>

    <section class="sec lnd__ctaSec">
      <div class="wrap">
        <div class="lnd__ctaCard">
          <h2>${esc(p.cta.title)}</h2>
          <p>${esc(p.cta.subtitle)}</p>
          <button class="btn btn--accent btn--lg" data-modal="kp" data-direction="${esc(p.cta.direction)}">Получить КП<svg class="ic"><use href="#i-arrow-r"/></svg></button>
          <p class="xs muted">Нажимая кнопку, вы соглашаетесь с <a href="${SITE}/#/politika" target="_blank" rel="noopener">политикой конфиденциальности</a>.</p>
        </div>
      </div>
    </section>
  </main>

  <footer class="lnd__ftr">
    <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;width:100%">
      <a href="${SITE}/" target="_blank" rel="noopener">Перейти на сайт ГПС →</a>
      <span>© 2014–${year} ООО «Гидропроектстрой» · ИНН 7325142860 · ОГРН 1147325004812</span>
    </div>
  </footer>

  ${MODAL}
  ${DRAWER}
  ${TOASTS}
  <script type="module" src="${jsHref}"></script>
</body>
</html>`;
}
