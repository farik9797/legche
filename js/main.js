/* «Легче»: объявление, меню, анимация первого экрана */
(function () {
  'use strict';
  var doc = document.documentElement;

  /* объявление: скрыть до конца сессии */
  var ann = document.getElementById('announce');
  if (ann) {
    try { if (sessionStorage.getItem('legche-ann') === '0') ann.hidden = true; } catch (e) {}
    ann.querySelector('.announce__close').addEventListener('click', function () {
      ann.hidden = true;
      try { sessionStorage.setItem('legche-ann', '0'); } catch (e) {}
    });
  }

  /* меню планшета и телефона */
  var menu = document.getElementById('menu');
  var burgers = document.querySelectorAll('.burger');
  var lastBurger = null;
  function setMenu(open, src) {
    if (!menu) return;
    menu.hidden = !open;
    burgers.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (open) { lastBurger = src || null; menu.querySelector('.menu__close').focus(); }
    else if (lastBurger) { lastBurger.focus(); }
  }
  burgers.forEach(function (b) { b.addEventListener('click', function () { setMenu(true, b); }); });
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target === menu || e.target.closest('.menu__close') || e.target.closest('.menu__nav a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- попапы: форма регистрации / методичка → «Спасибо» ----------
     Куда отправлять заявки: window.LEGCHE_FORM = { ajax: admin-ajax.php, nonce } (WordPress)
     или { endpoint: 'https://…' } (POST JSON). Без них — демо: сразу «Спасибо». */
  var openModal = null, lastTrigger = null, okTimer = null;
  function showModal(id, trigger) {
    var m = document.getElementById(id);
    if (!m) return false;
    if (openModal && openModal !== m) hideModal(true);
    lastTrigger = trigger || lastTrigger;
    m.hidden = false; openModal = m; doc.classList.add('modal-open');
    var box = m.querySelector('.modal__box');
    fitModal(box);
    if (window.gsap && !reduce) {
      gsap.fromTo(m, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' });
      gsap.fromTo(box, { y: 30, scale: 0.97 }, { y: 0, scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' });
    }
    var f = m.querySelector('input:not([type=checkbox]):not(.mform__hp)');
    if (!f) box.setAttribute('tabindex', '-1');
    setTimeout(function () { (f || box).focus({ preventScroll: true }); }, 60);
    return true;
  }
  /* на планшетных ширинах rem крупнее 10px — попап не должен быть больше десктопного (790 px) */
  function fitModal(box) {
    box.style.zoom = '';
    if (innerWidth <= 600) return; /* на телефоне окно и так по ширине экрана, высота прокручивается */
    var rem = parseFloat(getComputedStyle(doc).fontSize) || 10;
    var k = Math.min(1, 10 / rem);                                      /* не крупнее десктопного */
    var cs = getComputedStyle(box.parentNode);
    var avail = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    k = Math.min(k, avail / box.offsetHeight);                          /* и помещается по высоте */
    k = Math.max(k, 0.6);                                               /* но не мельче 60% */
    if (k < 0.995) box.style.zoom = String(k);
  }
  window.addEventListener('resize', function () { if (openModal) fitModal(openModal.querySelector('.modal__box')); });
  function hideModal(silent) {
    if (!openModal) return;
    var m = openModal; openModal = null; clearTimeout(okTimer);
    var done = function () { m.hidden = true; m.style.opacity = ''; m.style.visibility = ''; if (!openModal) doc.classList.remove('modal-open'); };
    if (window.gsap && !reduce && !silent) gsap.to(m, { autoAlpha: 0, duration: 0.25, onComplete: done }); else done();
    if (!silent && lastTrigger) lastTrigger.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var pay = e.target.closest('[data-pay]'); /* ссылка на оплату из админки; пока её нет — форма заявки */
    if (pay) {
      var url = window.LEGCHE_CHAT && LEGCHE_CHAT.payUrl;
      if (url && url.charAt(0) !== '#') pay.href = url; else { e.preventDefault(); showModal('m-reg', pay); }
      return;
    }
    var v = e.target.closest('[data-kinescope]'); /* плеер грузим только по клику, до этого — постер */
    if (v) {
      var f = document.createElement('iframe');
      f.src = 'https://kinescope.io/embed/' + v.dataset.kinescope + '?autoplay=1';
      f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write; screen-wake-lock';
      f.allowFullscreen = true; f.title = v.getAttribute('aria-label');
      var box = document.createElement('div'); box.className = v.className; box.appendChild(f);
      v.replaceWith(box);
      return;
    }
    var t = e.target.closest('[data-modal]');
    if (t && showModal(t.dataset.modal, t)) { e.preventDefault(); return; }
    if (openModal && (e.target === openModal || e.target.closest('.modal__x'))) hideModal();
    if (e.target.closest('[data-terms]')) e.preventDefault(); /* текст соглашения пришлёт клиент */
  });
  document.addEventListener('keydown', function (e) {
    if (!openModal) return;
    if (e.key === 'Escape') return hideModal();
    if (e.key === 'Tab') { /* фокус не уходит из окна */
      var els = openModal.querySelectorAll('button:not([disabled]), a[href], input:not(.mform__hp)');
      var first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  document.querySelectorAll('.mform').forEach(function (form) {
    var btn = form.querySelector('.mform__btn');
    var name = form.elements.name, email = form.elements.email, agree = form.elements.agree;
    function valid() { return name.value.trim().length > 1 && EMAIL.test(email.value.trim()) && agree.checked; }
    /* как в макете: кнопка серая, пока не отмечено согласие; поля проверяются при отправке */
    function sync() { btn.disabled = !agree.checked; }
    function markBad() {
      var bad = [];
      if (name.value.trim().length < 2) bad.push(name);
      if (!EMAIL.test(email.value.trim())) bad.push(email);
      bad.forEach(function (i) { i.closest('.field').classList.add('is-bad'); });
      if (bad[0]) bad[0].focus();
    }
    form.addEventListener('input', function (e) {
      sync();
      if (e.target.closest('.field')) e.target.closest('.field').classList.remove('is-bad');
    });
    form.addEventListener('change', sync);
    email.addEventListener('blur', function () { if (email.value && !EMAIL.test(email.value.trim())) email.closest('.field').classList.add('is-bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.elements.website.value) return;
      if (!valid()) return markBad();
      var data = { form: form.dataset.kind, name: name.value.trim(), email: email.value.trim(), phone: form.elements.phone.value.trim(), telegram: form.elements.telegram ? form.elements.telegram.value.trim() : '', messenger: form.elements.messenger ? form.elements.messenger.value : '', page: location.pathname, sent: new Date().toISOString() };
      var cfg = window.LEGCHE_FORM || {};
      var err = form.querySelector('.mform__err'); if (err) err.remove();
      btn.classList.add('is-sending');
      var req;
      if (cfg.ajax) { /* WordPress: admin-ajax af_lead → письмо + раздел «Заявки» */
        var fd = new FormData();
        fd.append('action', 'af_lead'); fd.append('nonce', cfg.nonce); fd.append('form', data.form);
        fd.append('contacts', JSON.stringify({ name: data.name, email: data.email, phone: data.phone, telegram: data.telegram, messenger: data.messenger }));
        fd.append('page', location.href);
        req = fetch(cfg.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
          .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.success) throw new Error('lead'); });
      } else if (cfg.endpoint) {
        req = fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(function (r) { if (!r.ok) throw new Error(r.status); });
      } else {
        req = Promise.resolve(console.info('[Легче] демо-заявка, адрес отправки не задан:', data));
      }
      req.then(function () {
        form.reset(); btn.disabled = true;
        showModal(form.dataset.thanks);
        okTimer = setTimeout(hideModal, 7000); /* в макете окно «Спасибо» закрывается само */
      }).catch(function () {
        var p = document.createElement('p'); p.className = 'mform__err'; p.setAttribute('role', 'alert');
        p.textContent = 'Не получилось отправить. Попробуйте ещё раз через минуту.';
        form.appendChild(p);
      }).then(function () { btn.classList.remove('is-sending'); });
    });
  });

  if (!window.gsap || reduce) return;

  /* плавное появление блоков при прокрутке (GSAP ScrollTrigger) */
  (function reveal() {
    var gs = window.gsap, ST = window.ScrollTrigger;
    if (!ST) return;
    gs.registerPlugin(ST);
    var notHero = function (el) { return !el.closest('.hero') && !el.closest('.ahero'); };
    var pick = function (sel) { return gs.utils.toArray(sel).filter(notHero); };
    var groups = [
      // тексты: подпись, заголовок, абзац, кнопки
      { els: pick('main .label, main .h2, main .lead, .diary__tag, .more, main .btn, .adv__cap, .chips, .get__cap, .get__sum, .incl__h, .incl__price'), from: { y: 36 }, dur: 0.9, stagger: 0.08 },
      // карточки и пункты списков — по очереди
      { els: pick('.step, .hstep, .day, .stat, .adv__card, .checks li, .incl__list li'), from: { y: 40 }, dur: 0.85, stagger: 0.07 },
      // картинки — с лёгким увеличением
      { els: pick('.bonus__img, .expert__img, .author__img, .diary__img, .guide__img, .incl__img'), from: { y: 60, scale: 0.96 }, dur: 1.2, stagger: 0.1 },
      { els: pick('.footer'), from: { y: 20 }, dur: 0.8, stagger: 0, start: 'top bottom' }
    ];
    groups.forEach(function (gr) {
      if (!gr.els.length) return;
      gs.set(gr.els, Object.assign({ autoAlpha: 0 }, gr.from));
      ST.batch(gr.els, {
        start: gr.start || 'top 90%', once: true, interval: 0.12,
        onEnter: function (batch) {
          gs.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: gr.dur, ease: 'power3.out', stagger: gr.stagger, overwrite: true, clearProps: 'transform' });
        }
      });
    });

    /* стикер «Всего 990 ₽» — с поворотом */
    gs.utils.toArray('.sticker').forEach(function (s) {
      gs.from(s.children, { autoAlpha: 0, scale: 0.6, rotation: -20, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.08,
        scrollTrigger: { trigger: s, start: 'top 88%', once: true } });
    });

    /* график «Наблюдения»: кривая рисуется слева направо, точки появляются следом */
    gs.utils.toArray('.chart').forEach(function (c) {
      var t = gs.timeline({ scrollTrigger: { trigger: c, start: 'top 85%', once: true } });
      t.from(c.querySelector('svg'), { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power2.inOut' })
       .from(c.querySelectorAll('i'), { scale: 0, autoAlpha: 0, duration: 0.45, ease: 'back.out(2.5)', stagger: 0.17 }, 0.15);
    });

    /* первый экран страницы приложения */
    var ah = document.querySelector('.ahero');
    if (ah) {
      gs.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 })
        .from(ah.querySelectorAll('.ahero__top, .ahero__title, .lead, .btn'), { autoAlpha: 0, y: 30, duration: 0.9, stagger: 0.12, clearProps: 'transform' }, 0)
        .from(ah.querySelector('.ahero__img'), { autoAlpha: 0, duration: 1.2 }, 0.1)
        .from(ah.querySelector('.ahero__phone'), { y: 80, rotation: 4, duration: 1.3 }, 0.15)
        .from(ah.querySelector('.ahero__s'), { autoAlpha: 0, scale: 0, duration: 0.6, ease: 'back.out(2.2)' }, 0.9);
    }

    /* пересчитать позиции, когда догрузятся картинки и шрифты */
    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  })();

  /* анимация hero (GSAP) */
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var g = window.gsap;
  var q = function (s) { return hero.querySelectorAll(s); };
  var mobile = window.matchMedia('(max-width:600px)').matches;
  var photo = mobile ? q('.hero__photo--m') : q('.hero__photo:not(.hero__photo--m)');

  doc.classList.add('anim');
  var tl = g.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 });
  tl.from(q('.hero__card'), { autoAlpha: 0, y: 40, scale: 0.96, duration: 1.1, ease: 'power2.out' }, 0)
    .from(photo, { scale: 1.12, yPercent: 5, duration: 1.6, ease: 'power2.out', transformOrigin: '50% 80%' }, 0)
    .from(q('.hero__label'), { autoAlpha: 0, y: 16, duration: 0.6, clearProps: 'transform' }, 0.2)
    .from(q('.hero__title .ln > span'), { yPercent: 105, duration: 0.9, stagger: 0.12 }, 0.3)
    .from(q('.hero__lead'), { autoAlpha: 0, y: 20, duration: 0.7, clearProps: 'transform' }, 0.65)
    .from(q('.hero__btn'), { autoAlpha: 0, y: 20, duration: 0.7, clearProps: 'transform' }, 0.8)
    .from(q('.inc'), { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.1, clearProps: 'transform' }, 0.95)
    .from(q('.hero__pill'), { autoAlpha: 0, y: 30, scale: 0.9, duration: 0.8, stagger: 0.15, ease: 'back.out(1.6)' }, 0.7)
    .from(q('.hero__badge'), { scale: 0, rotation: -120, duration: 1, ease: 'back.out(1.5)' }, 0.85)
    .from(q('.hero__splash'), { autoAlpha: 0, scale: 0, rotation: -45, duration: 0.6, ease: 'back.out(2.2)', transformOrigin: '0% 100%' }, 1.2);

  /* лёгкое «дыхание» плашек после появления */
  tl.add(function () {
    var pills = q('.hero__pill');
    pills.forEach(function (p, i) {
      g.to(p, { y: i ? 8 : -8, duration: 2.8 + i * 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
    g.to(q('.hero__badge'), { rotation: 6, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    g.to(q('.hero__splash'), { scale: 1.12, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '0% 100%' });
  });

  /* параллакс за курсором на десктопе */
  if (window.matchMedia('(hover:hover) and (min-width:1101px)').matches) {
    var card = hero.querySelector('.hero__card');
    var mx = g.quickTo(photo, 'x', { duration: 0.8, ease: 'power3' });
    var my = g.quickTo(photo, 'y', { duration: 0.8, ease: 'power3' });
    var bx = g.quickTo(q('.hero__badge'), 'x', { duration: 0.9, ease: 'power3' });
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      mx(dx * -14); my(dy * -10); bx(dx * 12);
    });
    card.addEventListener('pointerleave', function () { mx(0); my(0); bx(0); });
  }
})();
