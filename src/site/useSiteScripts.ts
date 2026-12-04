import { useEffect } from 'react';

/**
 * Порт интерактивного слоя из docs/SITE-TEMPLATE.html.
 * Запускается один раз после монтирования React-дерева (DOM уже в наличии).
 * Маршрутизация — хеш-роутинг из шаблона (data-route + hashchange), без react-router.
 * Примечание: в оригинале renderRoute вызывал несуществующие runCounters/runBars —
 * счётчики и полосы уже подключаются через observeNew (ioCount/ioBar), поэтому вызовы убраны.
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

    /* ---------- toasts ---------- */
    const toastHost = $('#toasts');
    function toast(title: string, msg?: string, kind?: string, action?: { label: string; onClick: () => void }) {
      kind = kind || 'ok';
      const iconName = kind === 'err' ? 'i-alert' : kind === 'warn' ? 'i-info' : 'i-check';
      const node = document.createElement('div');
      node.className = 'toast toast--' + kind;
      node.innerHTML =
        '<svg class="ic toast__ic"><use href="#' + iconName + '"/></svg>' +
        '<div class="toast__t"><b></b><span></span></div>' +
        (action ? '<button class="toast__a" type="button"></button>' : '');
      ($('.toast__t b', node) as HTMLElement).textContent = title;
      if (msg) ($('.toast__t span', node) as HTMLElement).textContent = msg;
      else ($('.toast__t span', node) as HTMLElement).remove();
      if (action) {
        const act = $('.toast__a', node) as HTMLButtonElement;
        act.textContent = action.label;
        act.addEventListener('click', () => {
          action.onClick();
          dismiss();
        });
      }
      toastHost!.appendChild(node);
      const dismiss = () => {
        node.classList.add('out');
        setTimeout(() => node.remove(), 260);
      };
      setTimeout(dismiss, 4500);
      node.addEventListener('click', (ev) => {
        if (ev.target === node) dismiss();
      });
      return node;
    }

    /* ---------- my requests drawer ---------- */
    const requests: any[] = [];
    const reqBadge = $('#reqBadge');
    const reqList = $('#reqList');
    const drawer = $('#dw');

    function updateBadge() {
      (reqBadge as HTMLElement).hidden = requests.length === 0;
      reqBadge!.textContent = String(requests.length);
    }
    function renderRequests() {
      updateBadge();
      if (!requests.length) {
        reqList!.innerHTML =
          '<div class="empty"><svg class="ic"><use href="#i-cart"/></svg><p>Заявок пока нет.</p><p class="xs mt8">Отправьте форму «Получить КП» или «Скачать прайс» — заявка появится здесь.</p></div>';
        return;
      }
      reqList!.innerHTML = '';
      requests
        .slice()
        .reverse()
        .forEach((r) => {
          const card = document.createElement('div');
          card.className = 'req';
          card.innerHTML =
            '<div class="req__t"><b>' + r.type + '</b><span class="chip chip--accent">Новая</span></div>' +
            '<dl>' +
            '<dt>Номер</dt><dd class="mono">' + r.num + '</dd>' +
            '<dt>Направление</dt><dd>' + r.direction + '</dd>' +
            '<dt>Объём</dt><dd>' + (r.volume || '—') + '</dd>' +
            '<dt>Контакт</dt><dd class="mono">' + (r.phone || r.email || '—') + '</dd>' +
            '<dt>Создана</dt><dd class="mono">' + r.time + '</dd>' +
            '</dl>' +
            '<div class="req__f"><span class="xs muted">Ответ в течение 2 ч в рабочее время</span><button class="lnk" data-del="' + r.num + '" style="color:var(--err)">Удалить</button></div>';
          reqList!.appendChild(card);
        });
    }
    reqList!.addEventListener('click', (ev) => {
      const del = (ev.target as Element).closest('[data-del]');
      if (!del) return;
      const num = del.getAttribute('data-del');
      const idx = requests.findIndex((r) => r.num === num);
      if (idx < 0) return;
      const removed = requests.splice(idx, 1)[0];
      renderRequests();
      toast('Заявка удалена', num + ' — ' + removed.type, 'warn', {
        label: 'Вернуть',
        onClick: () => {
          requests.push(removed);
          renderRequests();
        },
      });
    });
    function openDrawer() {
      drawer!.classList.add('is-open');
      document.body.classList.add('is-lock');
      renderRequests();
    }
    function closeDrawer() {
      drawer!.classList.remove('is-open');
      document.body.classList.remove('is-lock');
    }
    $('#btnReq')!.addEventListener('click', openDrawer);
    $$('[data-close-dw]').forEach((el) => el.addEventListener('click', closeDrawer));
    renderRequests();

    /* ---------- modal ---------- */
    const ov = $('#ov');
    const ovForm = $('#ovForm');
    const ovTitle = $('#ovTitle');
    const ovSub = $('#ovSub');
    const ovSubmit = $('#ovSubmit');
    const ovNum = $('#ovNum');

    const modalCopy: Record<string, { t: string; s: string; b: string }> = {
      kp: { t: 'Запросить коммерческое предложение', s: 'Ответим в течение 2 часов в рабочее время: цена, срок, условия оплаты и документы.', b: 'Отправить заявку' },
      price: { t: 'Получить прайс-лист', s: 'Отправим PDF и Excel на указанную почту в течение 15 минут в рабочее время. В Excel — автоматический расчёт скидки по объёму.', b: 'Получить прайс' },
      sample: { t: 'Заказать образцы', s: 'Комплект образцов стекла, фурнитуры и мебельных материалов. Доставка за наш счёт при партии от 100 единиц.', b: 'Заказать образцы' },
      spec: { t: 'Запросить спецификацию-образец', s: 'Отправим Excel с примером комплектации: артикулы, количество, цены, сроки. Пришлите план помещения — соберём вашу спецификацию за 24 часа.', b: 'Получить спецификацию' },
      passport: { t: 'Получить паспорт изделия', s: 'PDF с габаритами, весом, материалами, схемой сборки и гарантийными обязательствами. Отправим на email.', b: 'Получить паспорт' },
      tender: { t: 'Запросить тендерный пакет', s: 'Соберём документы под ваше извещение за 1 рабочий день: сертификаты, декларации, письма производителей, подтверждение опыта.', b: 'Запросить пакет' },
    };

    let lastFocus: Element | null = null;
    function openModal(mode: string, direction?: string) {
      const cfg = modalCopy[mode] || modalCopy.kp;
      ovTitle!.textContent = cfg.t;
      ovSub!.textContent = cfg.s;
      ovSubmit!.innerHTML = cfg.b + '<svg class="ic"><use href="#i-arrow-r"/></svg>';
      ovForm!.setAttribute('data-mode', mode);
      ovForm!.classList.remove('is-sent');
      (ovForm!.parentElement as HTMLElement).classList.remove('is-sent');
      if (direction) {
        const sel = $('#md') as HTMLSelectElement;
        Array.from(sel.options).forEach((o) => {
          if (o.text === direction) sel.value = o.value;
        });
      }
      lastFocus = document.activeElement;
      ov!.classList.add('is-open');
      document.body.classList.add('is-lock');
      setTimeout(() => ($('#mn') as HTMLElement).focus(), 60);
    }
    function closeModal() {
      ov!.classList.remove('is-open');
      document.body.classList.remove('is-lock');
      if (lastFocus) (lastFocus as HTMLElement).focus();
    }
    document.addEventListener('click', (ev) => {
      const opener = (ev.target as Element).closest('[data-modal]');
      if (opener) {
        ev.preventDefault();
        closeMnav();
        openModal(
          opener.getAttribute('data-modal') || 'kp',
          opener.getAttribute('data-direction') || undefined,
        );
        return;
      }
      if ((ev.target as Element).closest('[data-close-ov]')) {
        closeModal();
        return;
      }
      if ((ev.target as Element).closest('[data-close-dw]')) {
        closeDrawer();
        return;
      }
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      if (ov!.classList.contains('is-open')) closeModal();
      if (drawer!.classList.contains('is-open')) closeDrawer();
      if (mnav!.classList.contains('is-open')) closeMnav();
    });
    $('#ovReqBtn')!.addEventListener('click', () => {
      closeModal();
      openDrawer();
    });

    /* ---------- phone mask ---------- */
    function maskPhone(val: string) {
      let digits = val.replace(/\D/g, '');
      if (digits.startsWith('8')) digits = '7' + digits.slice(1);
      if (!digits.startsWith('7')) digits = '7' + digits;
      digits = digits.slice(0, 11);
      let out = '+7';
      if (digits.length > 1) out += ' (' + digits.slice(1, 4);
      if (digits.length >= 5) out += ') ' + digits.slice(4, 7);
      if (digits.length >= 8) out += '-' + digits.slice(7, 9);
      if (digits.length >= 10) out += '-' + digits.slice(9, 11);
      return out;
    }
    document.addEventListener('input', (ev) => {
      const el = ev.target as HTMLInputElement;
      if (el.matches && el.matches('input[type="tel"]')) {
        if (el.value.replace(/\D/g, '').length === 0) {
          el.value = '';
          return;
        }
        el.value = maskPhone(el.value);
      }
    });

    /* ---------- validation & submit ---------- */
    const emailRe = /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/;

    function validateForm(form: HTMLFormElement) {
      let ok = true;
      const mark = (field: Element | null, bad: boolean) => {
        const wrap = field && (field.closest('.f') as HTMLElement);
        if (wrap) wrap.classList.toggle('has-err', bad);
        if (bad) ok = false;
      };
      const name = $('[name="name"]', form) as HTMLInputElement;
      if (name) mark(name, name.value.trim().length < 2);

      const phone = $('[name="phone"]', form) as HTMLInputElement;
      if (phone) mark(phone, phone.value.replace(/\D/g, '').length < 11);

      const email = $('[name="email"]', form) as HTMLInputElement;
      if (email) mark(email, !emailRe.test(email.value.trim()));

      const agree = $('[name="agree"]', form) as HTMLInputElement;
      if (agree) {
        const cw = agree.closest('.consent') as HTMLElement;
        cw.classList.toggle('has-err', !agree.checked);
        if (!agree.checked) {
          ok = false;
          toast('Нужно согласие', 'Отметьте чекбокс на обработку персональных данных.', 'err');
        }
      }
      return ok;
    }

    let reqCounter = 1042;
    document.addEventListener('submit', (ev) => {
      const form = (ev.target as Element).closest('form[data-form]') as HTMLFormElement;
      if (!form) return;
      ev.preventDefault();
      if (!validateForm(form)) {
        toast('Проверьте форму', 'Некоторые поля заполнены неверно — подсветили их.', 'err');
        return;
      }
      const kind = form.getAttribute('data-form');
      const fd = new FormData(form);
      const mode = form.getAttribute('data-mode') || kind;

      if (kind === 'subscribe') {
        toast('Вы подписаны', 'Подтверждение отправлено на ' + fd.get('email'), 'ok');
        form.reset();
        return;
      }

      reqCounter += 1;
      const num = 'ЗПС-' + reqCounter;
      const typeLabel: Record<string, string> = {
        kp: 'Коммерческое предложение',
        price: 'Запрос прайс-листа',
        sample: 'Запрос образцов',
        spec: 'Запрос спецификации',
        passport: 'Запрос паспорта изделия',
        tender: 'Тендерный пакет',
        modal: 'Заявка с сайта',
        contacts: 'Заявка с сайта',
      };
      const type = typeLabel[mode || ''] || 'Заявка';

      const rec = {
        num: num,
        type: type,
        direction: (fd.get('direction') as string) || 'Не указано',
        volume: (fd.get('volume') as string) || '',
        phone: (fd.get('phone') as string) || '',
        email: (fd.get('email') as string) || '',
        company: (fd.get('company') as string) || '',
        name: (fd.get('name') as string) || '',
        time: new Date().toLocaleString('ru-RU', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      requests.push(rec);
      updateBadge();

      if (form === ovForm) {
        (ovForm!.closest('.ov__b') as HTMLElement).classList.add('is-sent');
        ovForm!.classList.add('is-sent');
        (ovForm!.parentElement as HTMLElement).classList.add('is-sent');
        ovNum!.textContent = 'Заявка № ' + num;
      } else {
        const box = form.closest('.cta__form') || form.parentElement;
        form.reset();
        $$('.has-err', form).forEach((f) => f.classList.remove('has-err'));
        if (box) {
          const okNode = document.createElement('div');
          okNode.className = 'panel';
          okNode.style.cssText =
            'background:#ECFBF5;border-color:#B7EBD6;margin-top:16px;display:flex;gap:12px;align-items:flex-start';
          okNode.innerHTML =
            '<svg class="ic" style="color:var(--ok);margin-top:2px"><use href="#i-check"/></svg><div><b style="font-family:var(--disp)">Заявка принята · № ' +
            num +
            '</b><p class="sm" style="color:#2C6B52">Менеджер свяжется в течение 2 часов в рабочее время. Заявка добавлена в раздел «Мои заявки».</p></div>';
          box.appendChild(okNode);
          setTimeout(() => {
            okNode.style.transition = 'opacity .4s';
            okNode.style.opacity = '0';
            setTimeout(() => okNode.remove(), 420);
          }, 9000);
        }
      }
      toast('Заявка принята', num + ' · ответ в течение 2 часов в рабочее время', 'ok', {
        label: 'Мои заявки',
        onClick: () => {
          closeModal();
          openDrawer();
        },
      });
    });

    /* ---------- downloads ---------- */
    document.addEventListener('click', (ev) => {
      const dl = (ev.target as Element).closest('[data-download]');
      if (!dl) return;
      const name = dl.getAttribute('data-download');
      toast('Файл готовится к отправке', name + ' — отправим на email или откроем в новой вкладке.', 'ok', {
        label: 'Запросить на email',
        onClick: () => openModal('price'),
      });
    });

    /* ---------- copy ---------- */
    document.addEventListener('click', (ev) => {
      const cp = (ev.target as Element).closest('[data-copy]');
      if (!cp) return;
      const text = cp.getAttribute('data-copy');
      const done = () => toast('Скопировано', text || '', 'ok');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text || '').then(done).catch(() => fallbackCopy(text || '', done));
      } else fallbackCopy(text || '', done);
    });
    function fallbackCopy(text: string, cb: () => void) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        cb();
      } catch (e) {
        toast('Не удалось скопировать', 'Скопируйте значение вручную', 'err');
      }
      ta.remove();
    }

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
