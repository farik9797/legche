/* Мини-чат «Евгений Афанасьев»: готовые сценарии и поиск по ключевым словам, без ИИ.
   Тексты — window.LEGCHE_CHAT (на сайте их отдаёт WordPress из раздела «Чат-консультант»),
   без него — значения ниже. Ссылка «Перейти к оплате» — LEGCHE_CHAT.payUrl
   (по умолчанию #price на странице интенсива). */
(function () {
  'use strict';

  var CFG = window.LEGCHE_CHAT || {};
  var onIntensive = !!document.getElementById('price');
  var PAY_URL = CFG.payUrl || (onIntensive ? '#price' : 'index.html#price');
  var AVATAR = CFG.avatar || 'img/author.png';

  var GREETING = CFG.greeting || 'Здравствуйте! 👋<br>Я помогу разобраться, как уменьшить вздутие за неделю и что вы получите за 990 ₽.';
  var ASK = CFG.ask || 'Что вас интересует?';
  var CLARIFY = CFG.clarify || 'Уточните, что вас интересует:';
  var FALLBACK = CFG.fallback || 'Пока я отвечаю на частые вопросы. Выберите, что вас интересует:';
  var AFTER = CFG.after || 'Хотите участвовать?';
  var YES_BTN = CFG.yesBtn || 'Да, участвую за 990 ₽';
  var FIN = CFG.final || {};

  var SCENARIOS = (CFG.scenarios && CFG.scenarios.length) ? CFG.scenarios : [
    {
      id: 'fit',
      q: 'Подойдёт ли мне интенсив?',
      a: [
        'Интенсив подойдёт, если вы:<ul><li>замечаете вздутие после еды;</li><li>хотите разобраться в причинах;</li><li>стремитесь улучшить питание, а не исключать всё подряд.</li></ul>',
        'За 7 дней вы получите практические инструменты и понятный план действий.'
      ],
      more: { label: 'Узнать больше о программе', go: 'program' },
      kw: ['подойдёт', 'подходит', 'для кого', 'кому', 'поможет', 'вздутие', 'вздувает', 'тяжесть', 'живот']
    },
    {
      id: 'program',
      q: 'Что входит в программу?',
      a: [
        'Программа на 7 дней, у каждого дня своя тема:<ol><li>Что происходит с пищеварением и почему вздувает</li><li>Как найти и исключить триггеры</li><li>Продукты-провокаторы и FODMAP</li><li>Как составить комфортное меню</li><li>Практика: анализ своего рациона</li><li>План питания на неделю</li><li>Ответы на вопросы от Евгения</li></ol>',
        'Внутри 3 урока, вебинар с Евгением, практика и ответы на вопросы. Бонусом месяц в приложении «Легче» без лимитов и FODMAP-методичка на 92 страницы.'
      ],
      more: { label: 'Как работает приложение?', go: 'app' },
      kw: ['программа', 'что входит', 'урок', 'вебинар', 'сколько дней', 'длится', 'методичка', 'бонус', 'что получу']
    },
    {
      id: 'app',
      q: 'Как работает приложение?',
      a: [
        'В «Легче» всего три шага:<ol><li>Сфотографируйте еду.</li><li>Отметьте самочувствие и через сколько стало хуже.</li><li>Спросите ИИ-помощника, что могло вызвать дискомфорт.</li></ol>',
        'Приложение ведёт дневник, сравнивает дни и подсказывает закономерности. Месяц без лимитов входит в участие за 990 ₽.'
      ],
      more: { label: 'Нужно ли соблюдать диету?', go: 'diet' },
      kw: ['приложение', 'дневник', 'фото еды', 'как пользоваться', 'скачать', 'телефон', 'айфон', 'андроид']
    },
    {
      id: 'diet',
      q: 'Нужно ли соблюдать диету?',
      a: [
        'Строгая диета не нужна.',
        'На интенсиве вы найдёте продукты, после которых вздувает именно вас, и соберёте комфортное меню на неделю.'
      ],
      more: { label: 'Кто такой Евгений Афанасьев?', go: 'expert' },
      kw: ['диета', 'ограничения', 'исключать', 'что есть', 'нельзя есть', 'голодать', 'меню']
    },
    {
      id: 'expert',
      q: 'Кто такой Евгений Афанасьев?',
      a: [
        'Евгений Афанасьев — практикующий клинический и интегративный нутрициолог с научным подходом, лектор и эксперт по здоровью.',
        '7 лет практики, 25+ лет опыта и больше 1 000 консультаций.'
      ],
      more: { label: 'Подробнее об эксперте', href: 'https://aevgeniy.ru/' },
      kw: ['Евгений', 'Афанасьев', 'автор', 'эксперт', 'нутрициолог', 'кто ведёт', 'врач', 'опыт', 'образование']
    },
    {
      id: 'price',
      q: 'Сколько стоит участие?',
      hidden: true,
      a: [
        'Участие в интенсиве стоит 990 ₽.',
        'В эту цену входят 3 урока, вебинар с Евгением, практика и ответы на вопросы. Бонусом месяц в приложении «Легче» без лимитов и FODMAP-методичка на 92 страницы.'
      ],
      kw: ['цена', 'стоимость', 'сколько стоит', 'рублей', 'дорого']
    }
  ];

  function byId(id) { for (var i = 0; i < SCENARIOS.length; i++) if (SCENARIOS[i].id === id) return SCENARIOS[i]; }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function icons() { if (window.lucide) window.lucide.createIcons(); }
  function now() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  /* ---------- поиск по ключевым словам (поле «Ключевые слова» в админке) ----------
     Слово ищется по началу: окончание (1–2 гласные, й, ь) отбрасывается, к основе можно
     дописать до 3 букв — «стоимость» найдёт «стоимости». Фраза засчитывается, если в сообщении
     есть все её слова; её вес — число слов. Ответ — вопрос(ы) с наибольшим весом. */
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim(); }
  function stem(w) { var s = w.replace(/[аеиоуыэюяйь]{1,2}$/, ''); return s.length >= 3 ? s : w; }
  function wordHit(st, words) {
    for (var i = 0; i < words.length; i++) if (words[i].indexOf(st) === 0 && words[i].length <= st.length + 3) return true;
    return false;
  }
  var KW = SCENARIOS.map(function (s) {
    return (s.kw || []).map(function (k) { return norm(k).split(' ').filter(Boolean).map(stem); })
      .filter(function (p) { return p.length; });
  });
  function find(text) {
    var words = norm(text).split(' ').filter(Boolean), best = 0, hits = [];
    SCENARIOS.forEach(function (s, i) {
      var score = 0;
      KW[i].forEach(function (p) { if (p.every(function (st) { return wordHit(st, words); })) score += p.length; });
      if (score > best) { best = score; hits = [s]; } else if (score && score === best) hits.push(s);
    });
    return hits.slice(0, 3);
  }
  /* непонятый вопрос → «Вопросы без ответа» в админке (только на сайте) */
  function miss(text) {
    var m = CFG.miss;
    if (!m || !m.ajax || !window.fetch) return;
    var fd = new FormData();
    fd.append('action', 'lg_miss'); fd.append('nonce', m.nonce); fd.append('text', text); fd.append('page', location.pathname);
    fetch(m.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).catch(function () {});
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- разметка ---------- */
  var launcher = el('button', 'lc-launch');
  launcher.type = 'button';
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.innerHTML = '<span class="lc-ava"><img src="' + AVATAR + '" alt=""><i class="lc-dot"></i></span><span class="lc-launch__t">Задать вопрос</span>';

  var box = el('section', 'lc');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Евгений Афанасьев');
  box.hidden = true;
  box.innerHTML =
    '<header class="lc-head">' +
      '<span class="lc-ava lc-ava--lg"><img src="' + AVATAR + '" alt=""></span>' +
      '<div class="lc-head__t"><b>Евгений Афанасьев</b><span><i class="lc-dot lc-dot--inline"></i>Онлайн</span></div>' +
      '<button type="button" class="lc-ico" data-act="min" aria-label="Свернуть чат"><i data-lucide="minus"></i></button>' +
      '<button type="button" class="lc-ico" data-act="close" aria-label="Закрыть чат"><i data-lucide="x"></i></button>' +
    '</header>' +
    '<div class="lc-log" aria-live="polite"></div>' +
    '<form class="lc-form" autocomplete="off">' +
      '<input class="lc-input" type="text" maxlength="300" placeholder="Написать сообщение..." aria-label="Сообщение">' +
      '<button type="button" class="lc-ico lc-emoji" aria-label="Вставить смайлик"><i data-lucide="smile"></i></button>' +
      '<button type="submit" class="lc-send" aria-label="Отправить"><i data-lucide="send"></i></button>' +
    '</form>';

  document.body.appendChild(launcher);
  document.body.appendChild(box);
  icons();

  var log = box.querySelector('.lc-log');
  var form = box.querySelector('.lc-form');
  var input = box.querySelector('.lc-input');
  var started = false;
  var queue = Promise.resolve();

  /* ---------- сообщения ---------- */
  function scroll() { log.scrollTop = log.scrollHeight; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }

  function bot(html, withTime) {
    var b = el('div', 'lc-msg lc-msg--bot', html);
    if (withTime) b.appendChild(el('time', 'lc-time', now()));
    log.appendChild(b); scroll();
    return b;
  }
  function user(text) {
    queue = queue.then(function () {
      var b = el('div', 'lc-msg lc-msg--me');
      b.textContent = text;
      log.appendChild(b); scroll();
    });
  }
  function typing() {
    var t = el('div', 'lc-msg lc-msg--bot lc-typing', '<i></i><i></i><i></i>');
    t.setAttribute('aria-label', 'Евгений Афанасьев печатает');
    log.appendChild(t); scroll();
    return t;
  }
  /* выводит реплики бота по очереди с индикатором набора */
  function say(list, withTime) {
    queue = queue.then(function () {
      var p = Promise.resolve();
      list.forEach(function (html, i) {
        p = p.then(function () {
          var t = typing();
          return wait(550 + Math.min(html.length, 200) * 3).then(function () {
            t.remove(); bot(html, withTime && i === 0);
          });
        });
      });
      return p;
    });
    return queue;
  }
  function addNode(node) { queue = queue.then(function () { log.appendChild(node); icons(); scroll(); }); return queue; }

  var awaitYes = false; /* бот спросил «Хотите участвовать?» и ждёт ответа */
  var YES = /^(да|ага|угу|ок|окей|хочу|конечно|давай|давайте|согласен|согласна|участвую|go|yes)(\s|$)/;
  var NO = /^(нет|неа|не сейчас|не хочу|не надо|потом|позже|подумаю|no)(\s|$)/;
  var BUY = /(участв|оплат|купить|куплю|записат|записыв|запиши)/;

  function disableOld() {
    awaitYes = false;
    log.querySelectorAll('.lc-opts:not(.is-used), .lc-cta:not(.is-used)').forEach(function (n) { n.classList.add('is-used'); });
  }

  function options(list) {
    var w = el('div', 'lc-opts');
    (list || SCENARIOS.filter(function (s) { return !s.hidden; })).forEach(function (s) {
      var b = el('button', 'lc-opt', '<span>' + s.q + '</span><i data-lucide="chevron-right"></i>');
      b.type = 'button';
      b.dataset.go = s.id;
      w.appendChild(b);
    });
    return w;
  }

  function cta(s) {
    var w = el('div', 'lc-cta');
    var yes = el('button', 'lc-btn lc-btn--lime', YES_BTN + ' <i data-lucide="arrow-right"></i>');
    yes.type = 'button'; yes.dataset.act = 'buy';
    w.appendChild(yes);
    var more;
    if (!s.more || !s.more.label) {
      more = null;
    } else if (s.more.href) {
      more = el('a', 'lc-btn lc-btn--line', s.more.label + ' <i data-lucide="arrow-up-right"></i>');
      more.href = s.more.href; more.target = '_blank'; more.rel = 'noopener';
    } else {
      more = el('button', 'lc-btn lc-btn--line', s.more.label);
      more.type = 'button'; more.dataset.go = s.more.go;
    }
    if (more) w.appendChild(more);
    var back = el('button', 'lc-link', 'Другие вопросы');
    back.type = 'button'; back.dataset.act = 'list';
    w.appendChild(back);
    return w;
  }

  function start() {
    started = true;
    say([GREETING], true);
    say([ASK]);
    addNode(options());
  }

  function run(id, quiet) {
    var s = byId(id);
    if (!s) return;
    disableOld();
    if (!quiet) user(s.q);
    say(s.a, true);
    say([AFTER]);
    addNode(cta(s));
    awaitYes = true;
  }

  function showList(text, list) {
    disableOld();
    say([text || ASK]);
    addNode(options(list));
  }

  /* ---------- финальный экран ---------- */
  var final = el('div', 'lc-final');
  final.hidden = true;
  final.innerHTML =
    '<span class="lc-final__ok"><i data-lucide="check"></i></span>' +
    '<h3>' + (FIN.title || 'Отлично!') + '</h3>' +
    '<p>' + (FIN.text || 'Вы на шаг ближе к комфортной жизни без вздутия!') + '</p>' +
    '<div class="lc-final__price">' + (FIN.cap || 'Участие в интенсиве') + '<b>всего за <em>' + (FIN.price || '990 ₽') + '</em></b></div>' +
    '<a class="lc-btn lc-btn--lime lc-btn--lg" href="' + PAY_URL + '" data-act="pay">Перейти к оплате <i data-lucide="arrow-right"></i></a>' +
    '<button type="button" class="lc-link" data-act="back">Вернуться к вопросам</button>';
  box.insertBefore(final, form);
  icons();

  function showFinal(on) {
    final.hidden = !on;
    log.hidden = on;
    form.hidden = on;
    if (on) final.querySelector('.lc-btn').focus();
    else { input.focus(); scroll(); }
  }

  /* ---------- открыть / закрыть ---------- */
  function open() {
    box.hidden = false;
    launcher.hidden = true;
    document.documentElement.classList.add('lc-open');
    if (!started) start();
    requestAnimationFrame(function () { box.classList.add('is-in'); });
    setTimeout(function () { (final.hidden ? input : final.querySelector('.lc-btn')).focus({ preventScroll: true }); }, 50);
  }
  function hide(reset) {
    box.classList.remove('is-in');
    box.hidden = true;
    launcher.hidden = false;
    document.documentElement.classList.remove('lc-open');
    if (reset) { log.innerHTML = ''; queue = Promise.resolve(); started = false; showFinal(false); }
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener('click', open);

  box.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go],[data-act]');
    if (!t || t.closest('.is-used')) return;
    if (t.dataset.go) return run(t.dataset.go);
    switch (t.dataset.act) {
      case 'min': hide(false); break;
      case 'close': hide(true); break;
      case 'buy': disableOld(); showFinal(true); break;
      case 'back': showFinal(false); showList(); break;
      case 'list': showList(); break;
      case 'pay':
        /* якорь на этой же странице — закрываем чат, чтобы был виден блок цены */
        if (PAY_URL.charAt(0) === '#') hide(false);
        break;
    }
  });

  box.querySelector('.lc-emoji').addEventListener('click', function () {
    input.value += (input.value && !/\s$/.test(input.value) ? ' ' : '') + '🙂';
    input.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    var plain = norm(text);
    var hit = SCENARIOS.filter(function (s) { return norm(s.q) === plain; })[0];
    if (hit) return run(hit.id);
    var asked = awaitYes;
    disableOld();
    user(text);
    /* «да» на вопрос «Хотите участвовать?» или явное желание участвовать — сразу к оплате */
    if ((asked && YES.test(plain) && !/(^|\s)(не|нет)(\s|$)/.test(plain)) || (BUY.test(plain) && !NO.test(plain) && !/(^|\s)не(\s|$)/.test(plain))) {
      queue = queue.then(function () { return wait(400); }).then(function () { showFinal(true); });
      return;
    }
    if (asked && NO.test(plain)) return showList('Хорошо. Если остались вопросы, выберите из списка:');
    var found = find(text);
    if (found.length === 1) return run(found[0].id, true);
    if (found.length) return showList(CLARIFY, found);
    showList(FALLBACK);
    miss(text);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !box.hidden) hide(false);
  });

  /* любая ссылка/кнопка с data-chat открывает чат (можно повесить на кнопки страницы) */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-chat]');
    if (!t) return;
    e.preventDefault();
    open();
    if (t.dataset.chat && byId(t.dataset.chat)) run(t.dataset.chat);
  });
})();
