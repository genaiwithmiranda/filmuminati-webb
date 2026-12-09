/* Menyn: markeringen växer fram på den sida man kommer till, från den sida man kom ifrån */
(function () {
  'use strict';
  var nav = document.querySelector('#nav nav.seg'); if (!nav) return;
  var links = [].slice.call(nav.querySelectorAll('a')), cur = nav.querySelector('a[aria-current]');
  var key = 'filmuminati-nav', from = null;
  try { from = sessionStorage.getItem(key); sessionStorage.setItem(key, cur ? cur.getAttribute('href') : ''); } catch (e) {}
  var prev = from && links.filter(function (a) { return a.getAttribute('href') === from; })[0];
  nav.classList.add('js');
  if (prev && prev !== cur) {
    nav.classList.add('still'); prev.classList.add('on');      // börja där man var
    setTimeout(function () { nav.classList.remove('still'); prev.classList.remove('on'); if (cur) cur.classList.add('on'); }, 120);
  } else if (cur) cur.classList.add('on');
  // vid klick flyttar markeringen direkt, så att man ser vart man är på väg
  links.forEach(function (a) {
    a.addEventListener('click', function () { links.forEach(function (b) { b.classList.toggle('on', b === a); }); });
  });
  addEventListener('pageshow', function (e) { if (e.persisted) links.forEach(function (b) { b.classList.toggle('on', b === cur); }); });
})();

/* Sidrubriken delas upp i bokstäver så att de kan ställas in i skärpa en i taget */
(function () {
  var h = document.querySelector('h1.tt'); if (!h) return;
  var words = h.textContent.trim().split(/\s+/), i = 0; h.textContent = '';
  words.forEach(function (w, wi) {
    var ws = document.createElement('span'); ws.className = 'w'; ws.setAttribute('aria-hidden', 'true');
    w.split('').forEach(function (ch) { var l = document.createElement('span'); l.className = 'l'; l.textContent = ch; l.style.setProperty('--i', i++); ws.appendChild(l); });
    h.appendChild(ws); if (wi < words.length - 1) h.appendChild(document.createTextNode(' '));
  });
})();

/* Klippen på undersidorna laddas och spelas först när de syns, och pausas när de lämnar skärmen */
(function () {
  var vs = [].slice.call(document.querySelectorAll('video[data-v]')); if (!vs.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;      // då visas stillbilden
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.getAttribute('data-v'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (v.src) v.pause();
    });
  }, { rootMargin: '200px 0px' });
  vs.forEach(function (v) { io.observe(v); });
})();

/* Språkbytet: cirkeln glider över till det andra språket och sidan tonar ut innan den nya laddas */
(function () {
  var a = document.querySelector('#nav .lang'); if (!a) return;
  a.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault(); a.classList.add('go'); document.documentElement.classList.add('lang-out');
    setTimeout(function () { location.href = a.href; }, 460);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { a.classList.remove('go'); document.documentElement.classList.remove('lang-out'); } });
})();

/* Mobilmenyn: en knapp med tre streck som öppnar menyn över hela skärmen */
(function () {
  var nav = document.getElementById('nav'), seg = nav && nav.querySelector('nav.seg'); if (!seg) return;
  var en = document.documentElement.lang === 'en', root = document.documentElement;
  var T = en ? ['Open menu', 'Close menu', 'Film production · Sundsvall'] : ['Öppna menyn', 'Stäng menyn', 'Filmproduktion · Sundsvall'];
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'nav-burger'; b.innerHTML = '<i></i><i></i><i></i>';
  b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', T[0]);
  if (!seg.id) seg.id = 'nav-menu'; b.setAttribute('aria-controls', seg.id);
  seg.setAttribute('data-foot', T[2]);
  nav.appendChild(b); nav.classList.add('has-burger');
  function set(open) {
    root.classList.toggle('menu-open', open);
    b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.setAttribute('aria-label', T[open ? 1 : 0]);
  }
  b.addEventListener('click', function () { set(!root.classList.contains('menu-open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); b.focus(); } });
  seg.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  matchMedia('(min-width:561px)').addEventListener('change', function (e) { if (e.matches) set(false); });
  addEventListener('pageshow', function (e) { if (e.persisted) set(false); });
})();
