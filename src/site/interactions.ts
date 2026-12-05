/**
 * Общий интерактивный слой: модалка «Получить КП», drawer «Мои заявки»,
 * toast-уведомления, валидация и мок-отправка форм, маска телефона,
 * копирование и скачивания.
 *
 * Используется и головным SPA (через useSiteScripts), и посадочными
 * страницами (landing.ts). DOM-элементы (#ov, #dw, #toasts, #reqList, …)
 * запрашиваются лениво при каждом вызове, поэтому модуль не зависит от
 * момента монтирования и работает как на SPA, так и на статичных лендингах.
 */

const $ = (sel: string, ctx?: Document | Element) =>
  (ctx || document).querySelector(sel);
const $$ = (sel: string, ctx?: Document | Element) =>
  Array.from((ctx || document).querySelectorAll(sel));

const requests: any[] = [];
let reqCounter = 1042;
let lastFocus: Element | null = null;

const emailRe = /^[^@\s]+@[^@\s]+\.[a-zA-Zа-яА-Я]{2,}$/;

function safeCloseMnav() {
  const m = document.getElementById('mnav');
  if (m) m.classList.remove('is-open');
  document.body.classList.remove('is-lock');
}

/* ---------- toasts ---------- */
export function toast(
  title: string,
  msg?: string,
  kind?: string,
  action?: { label: string; onClick: () => void },
) {
  const host = $('#toasts');
  if (!host) return;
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
  const dismiss = () => {
    node.classList.add('out');
    setTimeout(() => node.remove(), 260);
  };
  if (action) {
    const act = $('.toast__a', node) as HTMLButtonElement;
    act.textContent = action.label;
    act.addEventListener('click', () => {
      action.onClick();
      dismiss();
    });
  }
  host.appendChild(node);
  setTimeout(dismiss, 4500);
  node.addEventListener('click', (ev) => {
    if (ev.target === node) dismiss();
  });
}

/* ---------- my requests drawer ---------- */
function updateBadge() {
  const badge = $('#reqBadge');
  if (!badge) return;
  (badge as HTMLElement).hidden = requests.length === 0;
  badge.textContent = String(requests.length);
}
function renderRequests() {
  const list = $('#reqList');
  if (!list) return;
  updateBadge();
  if (!requests.length) {
    list.innerHTML =
      '<div class="empty"><svg class="ic"><use href="#i-cart"/></svg><p>Заявок пока нет.</p><p class="xs mt8">Отправьте форму «Получить КП» или «Скачать прайс» — заявка появится здесь.</p></div>';
    return;
  }
  list.innerHTML = '';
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
        '<div class="req__f"><span class="xs muted">Ответ в течение 2 ч в рабочее время</span><button class="lnk" data-del="' +
        r.num + '" style="color:var(--err)">Удалить</button></div>';
      list.appendChild(card);
    });
}
export function openDrawer() {
  const dw = $('#dw');
  if (!dw) return;
  dw.classList.add('is-open');
  document.body.classList.add('is-lock');
  renderRequests();
}
export function closeDrawer() {
  const dw = $('#dw');
  if (!dw) return;
  dw.classList.remove('is-open');
  document.body.classList.remove('is-lock');
}

/* ---------- modal ---------- */
const modalCopy: Record<string, { t: string; s: string; b: string }> = {
  kp: { t: 'Запросить коммерческое предложение', s: 'Ответим в течение 2 часов в рабочее время: цена, срок, условия оплаты и документы.', b: 'Отправить заявку' },
  price: { t: 'Получить прайс-лист', s: 'Отправим PDF и Excel на указанную почту в течение 15 минут в рабочее время. В Excel — автоматический расчёт скидки по объёму.', b: 'Получить прайс' },
  sample: { t: 'Заказать образцы', s: 'Комплект образцов стекла, фурнитуры и мебельных материалов. Доставка за наш счёт при партии от 100 единиц.', b: 'Заказать образцы' },
  spec: { t: 'Запросить спецификацию-образец', s: 'Отправим Excel с примером комплектации: артикулы, количество, цены, сроки. Пришлите план помещения — соберём вашу спецификацию за 24 часа.', b: 'Получить спецификацию' },
  passport: { t: 'Получить паспорт изделия', s: 'PDF с габаритами, весом, материалами, схемой сборки и гарантийными обязательствами. Отправим на email.', b: 'Получить паспорт' },
  tender: { t: 'Запросить тендерный пакет', s: 'Соберём документы под ваше извещение за 1 рабочий день: сертификаты, декларации, письма производителей, подтверждение опыта.', b: 'Запросить пакет' },
};

export function openModal(mode: string, direction?: string) {
  const ov = $('#ov');
  const ovForm = $('#ovForm');
  const ovTitle = $('#ovTitle');
  const ovSub = $('#ovSub');
  const ovSubmit = $('#ovSubmit');
  if (!ov || !ovForm) return;
  const cfg = modalCopy[mode] || modalCopy.kp;
  ovTitle!.textContent = cfg.t;
  ovSub!.textContent = cfg.s;
  ovSubmit!.innerHTML = cfg.b + '<svg class="ic"><use href="#i-arrow-r"/></svg>';
  ovForm.setAttribute('data-mode', mode);
  ovForm.classList.remove('is-sent');
  (ovForm.parentElement as HTMLElement).classList.remove('is-sent');
  if (direction) {
    const sel = $('#md') as HTMLSelectElement | null;
    if (sel) {
      Array.from(sel.options).forEach((o) => {
        if (o.text === direction) sel.value = o.value;
      });
    }
  }
  lastFocus = document.activeElement;
  ov.classList.add('is-open');
  document.body.classList.add('is-lock');
  setTimeout(() => {
    const mn = $('#mn') as HTMLElement | null;
    if (mn) mn.focus();
  }, 60);
}
export function closeModal() {
  const ov = $('#ov');
  if (!ov) return;
  ov.classList.remove('is-open');
  document.body.classList.remove('is-lock');
  if (lastFocus) (lastFocus as HTMLElement).focus();
}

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

/* ---------- validation & submit ---------- */
function validateForm(form: HTMLFormElement) {
  let ok = true;
  const mark = (field: Element | null, bad: boolean) => {
    const wrap = field && (field.closest('.f') as HTMLElement | null);
    if (wrap) wrap.classList.toggle('has-err', bad);
    if (bad) ok = false;
  };
  const name = $('[name="name"]', form) as HTMLInputElement | null;
  if (name) mark(name, name.value.trim().length < 2);
  const phone = $('[name="phone"]', form) as HTMLInputElement | null;
  if (phone) mark(phone, phone.value.replace(/\D/g, '').length < 11);
  const email = $('[name="email"]', form) as HTMLInputElement | null;
  if (email) mark(email, !emailRe.test(email.value.trim()));
  const agree = $('[name="agree"]', form) as HTMLInputElement | null;
  if (agree) {
    const cw = agree.closest('.consent') as HTMLElement | null;
    if (cw) cw.classList.toggle('has-err', !agree.checked);
    if (!agree.checked) {
      ok = false;
      toast('Нужно согласие', 'Отметьте чекбокс на обработку персональных данных.', 'err');
    }
  }
  return ok;
}

/* ---------- init ---------- */
export function initInteractions() {
  /* drawer */
  const reqList = $('#reqList');
  if (reqList) {
    reqList.addEventListener('click', (ev) => {
      const del = (ev.target as Element).closest('[data-del]');
      if (!del) return;
      const num = del.getAttribute('data-del');
      const idx = requests.findIndex((r: any) => r.num === num);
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
  }
  const btnReq = $('#btnReq');
  if (btnReq) btnReq.addEventListener('click', openDrawer);
  $$('[data-close-dw]').forEach((el) => el.addEventListener('click', closeDrawer));
  renderRequests();

  /* modal open/close delegation */
  document.addEventListener('click', (ev) => {
    const opener = (ev.target as Element).closest('[data-modal]');
    if (opener) {
      ev.preventDefault();
      safeCloseMnav();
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
    const ov = $('#ov');
    const dw = $('#dw');
    const mnav = $('#mnav');
    if (ov && ov.classList.contains('is-open')) closeModal();
    if (dw && dw.classList.contains('is-open')) closeDrawer();
    if (mnav && mnav.classList.contains('is-open')) safeCloseMnav();
  });
  const ovReqBtn = $('#ovReqBtn');
  if (ovReqBtn)
    ovReqBtn.addEventListener('click', () => {
      closeModal();
      openDrawer();
    });

  /* phone mask */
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

  /* submit */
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
  document.addEventListener('submit', (ev) => {
    const form = (ev.target as Element).closest('form[data-form]') as HTMLFormElement | null;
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

    const ovForm = $('#ovForm');
    const ovNum = $('#ovNum');
    if (form === ovForm && ovForm && ovNum) {
      (ovForm.closest('.ov__b') as HTMLElement).classList.add('is-sent');
      ovForm.classList.add('is-sent');
      (ovForm.parentElement as HTMLElement).classList.add('is-sent');
      ovNum.textContent = 'Заявка № ' + num;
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

  /* downloads */
  document.addEventListener('click', (ev) => {
    const dl = (ev.target as Element).closest('[data-download]');
    if (!dl) return;
    const name = dl.getAttribute('data-download');
    toast('Файл готовится к отправке', name + ' — отправим на email или откроем в новой вкладке.', 'ok', {
      label: 'Запросить на email',
      onClick: () => openModal('price'),
    });
  });

  /* copy */
  document.addEventListener('click', (ev) => {
    const cp = (ev.target as Element).closest('[data-copy]');
    if (!cp) return;
    const text = cp.getAttribute('data-copy');
    const done = () => toast('Скопировано', text || '', 'ok');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text || '').then(done).catch(() => fallbackCopy(text || '', done));
    } else fallbackCopy(text || '', done);
  });
}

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
