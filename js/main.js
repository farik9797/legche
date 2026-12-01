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

  /* анимация hero (GSAP). Без GSAP или при reduce motion всё просто видно */
  var hero = document.querySelector('.hero');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!hero || !window.gsap || reduce) return;
  var g = window.gsap;
  var q = function (s) { return hero.querySelectorAll(s); };
  var mobile = window.matchMedia('(max-width:600px)').matches;
  var photo = mobile ? q('.hero__photo--m') : q('.hero__photo:not(.hero__photo--m)');

  doc.classList.add('anim');
  var tl = g.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 });
  tl.from(q('.hero__card'), { autoAlpha: 0, y: 40, scale: 0.96, duration: 1.1, ease: 'power2.out' }, 0)
    .from(photo, { scale: 1.12, yPercent: 5, duration: 1.6, ease: 'power2.out', transformOrigin: '50% 80%' }, 0)
    .from(q('.hero__label'), { autoAlpha: 0, y: 16, duration: 0.6 }, 0.2)
    .from(q('.hero__title .ln > span'), { yPercent: 105, duration: 0.9, stagger: 0.12 }, 0.3)
    .from(q('.hero__lead'), { autoAlpha: 0, y: 20, duration: 0.7 }, 0.65)
    .from(q('.hero__btn'), { autoAlpha: 0, y: 20, duration: 0.7 }, 0.8)
    .from(q('.inc'), { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.1 }, 0.95)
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
