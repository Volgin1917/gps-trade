import { useEffect } from 'react';
import { initInteractions, toast, openModal } from './interactions';

/**
 * Порт интерактивного слоя из docs/SITE-TEMPLATE.html (головной SPA).
 * Маршрутизация — хеш-роутинг из шаблона (data-route + hashchange).
 * Общий интерактив (модалка, drawer, toast, формы) вынесен в interactions.ts
 * и переиспользуется посадочными страницами.
 */
export function useSiteScripts() {
  useEffect(() => {
    const $ = (sel: string, ctx?: Document | Element) =>
      (ctx || document).querySelector(sel);
    const $$ = (sel: string, ctx?: Document | Element) =>
      Array.from((ctx || document).querySelectorAll(sel));

    /* ---------- routes ---------- */
    const routeMap: Record<string, { pg: string; title: string; desc: string }> = {
      '': { pg: 'pg-home', title: 'ГПС — gps-trade.online | Оптовые поставки: стекло, курятники, комплектация помещений', desc: 'ООО «Гидропроектстрой» (ГПС), Ульяновск. Три производственных направления для оптовых закупщиков: Стекло Дизайн, Курятник Старт, Комплектация помещений. Склад 1 200 м², отгрузка от 24 часов.' },
      steklo: { pg: 'pg-steklo', title: 'Стекло Дизайн — триплекс, закалённое стекло, зеркала оптом | ГПС', desc: 'Интерьерное стекло оптом: триплекс, закалённое, тонированное, матовое, зеркала, душевые кабины. Матрица продукции, артикулы, допуски по ГОСТ, MOQ от 30 м², срок 10–18 дней.' },
      kuryatnik: { pg: 'pg-kuryatnik', title: 'Курятник Старт — готовые курятники оптом для ЛПХ | ГПС', desc: 'Готовые курятники на 10–50 голов: 4 комплектации, утепление до 150 мм, подогрев и вентиляция. Сравнение комплектаций, паспорт изделия, MOQ от 2 шт., срок 7–14 дней.' },
      komplektaciya: { pg: 'pg-komplektaciya', title: 'Комплектация помещений мебелью под ключ оптом | ГПС', desc: 'Комплектация жилья и апарт-отелей мебелью и оборудованием под ключ. Пакеты «Студия», «1-комнатная», «Апарт-отель», спецификация за 24 часа, MOQ от 5 комплектов.' },
      zakupshchikam: { pg: 'pg-zakupshchikam', title: 'Закупщикам — оптовые условия, прайс, тендеры | ГПС', desc: 'Оптовые условия: скидки до −12%, отсрочка до 30 дней, MOQ по направлениям, прайс-листы, образцы, тендерный отдел 44-ФЗ и 223-ФЗ, гарантии и рекламации.' },
      'o-kompanii': { pg: 'pg-o-kompanii', title: 'О компании и производстве — ООО «Гидропроектстрой» | ГПС', desc: 'История с 2014 года, производство и оборудование, склад 1 200 м², команда, сертификаты и допуски. Ульяновск, Московское шоссе, 24/2.' },
      keysy: { pg: 'pg-keysy', title: 'Кейсы поставок — стекло, курятники, комплектация | ГПС', desc: 'Пять кейсов поставок 2025–2026 годов: перегородки для БЦ 1 200 м², душевые для отеля, зимние курятники для КФХ, комплектация апарт-отеля на 80 номеров.' },
      dokumenty: { pg: 'pg-dokumenty', title: 'Документы и сертификаты | ГПС', desc: 'Сертификаты соответствия ГОСТ 30826, 30698, декларация ТР ТС 025/2012, паспорта изделий, карточка предприятия, образец договора поставки, прайс-листы.' },
      blog: { pg: 'pg-blog', title: 'Блог для закупщиков — ГОСТы, чек-листы, тендеры | ГПС', desc: 'Разборы ГОСТов, чек-листы приёмки, расчёты объёмов, логистика стекла, тендерные документы и глоссарий терминов для отдела снабжения.' },
      kontakty: { pg: 'pg-kontakty', title: 'Контакты — ГПС, Ульяновск | gps-trade.online', desc: 'Телефон +7 (8422) 250-140, email opt@gps-trade.online, адрес склада: Ульяновск, Московское шоссе, 24/2, корпус 3. Пн–Пт 9:00–18:00 (МСК+1), отгрузка до 17:00.' },
      politika: { pg: 'pg-politika', title: 'Политика конфиденциальности | ГПС', desc: 'Порядок обработки и защиты персональных данных пользователей сайта gps-trade.online в соответствии с 152-ФЗ.' },
      oferta: { pg: 'pg-oferta', title: 'Публичная оферта и условия поставки | ГПС', desc: 'Условия договора поставки: MOQ, порядок оплаты, сроки отгрузки, приёмка, гарантия 24 месяца, рекламации и возврат.' },
    };

    function renderRoute(hash: string) {
      const raw = (hash || '').replace(/^#\/?/, '').split('?')[0];
      const key = routeMap[raw] ? raw : '';
      $$('.page').forEach((p) => ((p as HTMLElement).hidden = true));
      const target = document.getElementById(routeMap[key].pg);
      if (target) (target as HTMLElement).hidden = false;

      document.title = routeMap[key].title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', routeMap[key].desc);
      const can = document.querySelector('link[rel="canonical"]');
      if (can) can.setAttribute('href', 'https://gps-trade.online/' + (key ? '#/' + key : ''));

      $$('#nav .nav__b').forEach((b) => b.classList.remove('is-on'));
      const activeLink = $('#nav a[data-route="' + key + '"]');
      if (activeLink) activeLink.classList.add('is-on');
      const parentDrop = $('.has-drop .nav__b');
      if (parentDrop && ['steklo', 'kuryatnik', 'komplektaciya'].indexOf(key) > -1)
        parentDrop.classList.add('is-on');

      window.scrollTo({ top: 0, behavior: 'auto' });
      resetSpy();
      observeNew(target || undefined);
    }

    /* ---------- reveal / counters / bars ---------- */
    const ioReveal = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            obs.unobserve(en.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    function observeNew(scope?: Document | Element) {
      const root = scope || document;
      $$('.reveal:not(.is-in)', root).forEach((el) => ioReveal.observe(el));
      $$('[data-count]', root).forEach((el) => ioCount.observe(el));
      $$('[data-bar]', root).forEach((el) => ioBar.observe(el));
    }

    const ioCount = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          obs.unobserve(en.target);
          animateCount(en.target as HTMLElement);
        });
      },
      { threshold: 0.4 },
    );

    function animateCount(node: HTMLElement) {
      const target = parseFloat(node.getAttribute('data-count') || '0') || 0;
      const dur = 1100;
      const t0 = performance.now();
      const fmt = (v: number) => Math.round(v).toLocaleString('ru-RU');
      function frame(now: number) {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        node.textContent = fmt(target * eased);
        if (p < 1) requestAnimationFrame(frame);
        else node.textContent = fmt(target);
      }
      requestAnimationFrame(frame);
    }

    const ioBar = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          obs.unobserve(en.target);
          (en.target as HTMLElement).style.width = (en.target.getAttribute('data-bar') || 0) + '%';
        });
      },
      { threshold: 0.5 },
    );

    /* ---------- header ---------- */
    const hdr = $('#hdr');
    function onScroll() {
      if (window.scrollY > 8) hdr!.classList.add('is-stuck');
      else hdr!.classList.remove('is-stuck');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- mobile nav ---------- */
    const mnav = $('#mnav');
    function openMnav() {
      mnav!.classList.add('is-open');
      document.body.classList.add('is-lock');
    }
    function closeMnav() {
      mnav!.classList.remove('is-open');
      document.body.classList.remove('is-lock');
    }
    $('#btnBurger')!.addEventListener('click', openMnav);
    $$('[data-close-mnav]').forEach((el) => el.addEventListener('click', closeMnav));

    /* dropdown on click (touch) */
    $$('.has-drop > .nav__b').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        if (window.innerWidth > 1180) return;
        ev.preventDefault();
        (btn.parentElement as HTMLElement).classList.toggle('is-open');
      });
    });
    document.addEventListener('click', (ev) => {
      $$('.has-drop.is-open').forEach((item) => {
        if (!item.contains(ev.target as Node)) item.classList.remove('is-open');
      });
    });

    /* ---------- accordions ---------- */
    document.addEventListener('click', (ev) => {
      const q = (ev.target as Element).closest('.acc__q');
      if (!q) return;
      const item = q.parentElement as HTMLElement;
      const wasOpen = item.classList.contains('is-open');
      const acc = item.parentElement as HTMLElement;
      $$('.acc__i.is-open', acc).forEach((i) => {
        i.classList.remove('is-open');
        ($('.acc__q', i) as HTMLElement).setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        q.setAttribute('aria-expanded', 'true');
      }
    });

    /* ---------- tabs ---------- */
    $$('[data-tabs]').forEach((group) => {
      const btns = $$('.tabs__b', group);
      const panels = $$('.tabs__p', group);
      btns.forEach((b) =>
        b.addEventListener('click', () => {
          const idx = b.getAttribute('data-tab');
          btns.forEach((x) => x.classList.toggle('is-on', x === b));
          panels.forEach((p) => p.classList.toggle('is-on', p.getAttribute('data-panel') === idx));
        }),
      );
    });

    /* ---------- filters ---------- */
    $$('[data-filter-group]').forEach((group) => {
      const name = group.getAttribute('data-filter-group');
      const scope =
        name === 'cases' ? $('#casesGrid') : name === 'docs' ? $('#docsGrid') : $('#postsGrid');
      if (!scope) return;
      $$('.fbtn', group).forEach((btn) =>
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-filter');
          $$('.fbtn', group).forEach((b) => b.classList.toggle('is-on', b === btn));
          $$('[data-cat]', scope).forEach((card) => {
            const show = val === 'all' || (card as HTMLElement).getAttribute('data-cat') === val;
            (card as HTMLElement).classList.toggle('is-hidden', !show);
          });
        }),
      );
    });

    /* ---------- subnav scrollspy ---------- */
    let spyObserver: IntersectionObserver | null = null;
    function resetSpy() {
      if (spyObserver) spyObserver.disconnect();
      const navs = $$('.subnav__in[data-spy]').filter(
        (n) => n.closest('.page') && !(n.closest('.page') as HTMLElement).hidden,
      );
      if (!navs.length) return;
      const nav = navs[0];
      const btns = $$('.subnav__b', nav);
      const sections = btns
        .map((b) => document.getElementById(b.getAttribute('data-goto') || ''))
        .filter(Boolean) as HTMLElement[];
      if (!sections.length) return;
      spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const id = en.target.id;
            btns.forEach((b) => b.classList.toggle('is-on', b.getAttribute('data-goto') === id));
          });
        },
        { rootMargin: '-96px 0px -70% 0px', threshold: 0 },
      );
      sections.forEach((s) => spyObserver!.observe(s));
    }

    document.addEventListener('click', (ev) => {
      const b = (ev.target as Element).closest('.subnav__b');
      if (!b) return;
      const sec = document.getElementById(b.getAttribute('data-goto') || '');
      if (!sec) return;
      const top = sec.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top, behavior: 'smooth' });
    });

    /* ---------- shared interactions (modal, drawer, toast, forms) ---------- */
    initInteractions();

    /* ---------- routing ---------- */
    document.addEventListener('click', (ev) => {
      const r = (ev.target as Element).closest('[data-route]');
      if (!r) return;
      const target = r.getAttribute('data-route') || '';
      ev.preventDefault();
      closeMnav();
      if (location.hash === '#/' + target || (target === '' && (location.hash === '' || location.hash === '#/'))) {
        renderRoute(target);
      } else {
        location.hash = '#/' + target;
      }
    });
    window.addEventListener('hashchange', () => renderRoute(location.hash));

    /* blog card clicks */
    document.addEventListener('click', (ev) => {
      const post = (ev.target as Element).closest('[data-post]');
      if (!post) return;
      ev.preventDefault();
      toast('Раздел в разработке', 'Полный текст статьи появится на следующем этапе внедрения.', 'warn', {
        label: 'Получить прайс',
        onClick: () => openModal('price'),
      });
    });

    /* ---------- init ---------- */
    const yr = $('#yr');
    if (yr) yr.textContent = String(new Date().getFullYear());
    renderRoute(location.hash);
    observeNew(document);
    setTimeout(() => observeNew(document), 300);
  }, []);
}
