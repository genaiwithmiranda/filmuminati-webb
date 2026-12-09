/* Filmuminati – undersidan "Alla filmer". Inga bibliotek. */
(function () {
  'use strict';
  function pad2(n) { return String(n).padStart(2, '0'); }
  function $(s) { return document.querySelector(s); }

  var EN = document.documentElement.lang === 'en', CAT = { Reklam: 'Commercial', Reklamfilm: 'Commercial' };
  var FILMS = [
    { t: 'Vi är det svenska luftrummet', c: 'Luftfartsverket', e: 'https://player.vimeo.com/video/860405344?autoplay=1' },
    { t: 'Norrlands trä', c: 'Reklam', e: 'https://player.vimeo.com/video/395897005?autoplay=1' },
    { t: 'En större uppgift', c: 'Polismyndigheten', e: 'https://www.youtube-nocookie.com/embed/B6_EYw3Egm0?autoplay=1' },
    { t: 'Välkomna!', c: 'Scenkonstbolaget', e: 'https://player.vimeo.com/video/395897482?autoplay=1' },
    { t: 'Fånga julen', c: 'Birsta City', e: 'https://player.vimeo.com/video/484835872?autoplay=1' },
    { t: 'Democratic Relay', c: 'IDEA', e: 'https://player.vimeo.com/video/306984172?autoplay=1' },
    { t: 'Bli familjehem', c: 'Sundsvalls kommun', e: 'https://player.vimeo.com/video/902909964?autoplay=1' },
    { t: 'Din tjänstepension', c: 'SPV', e: 'https://player.vimeo.com/video/395895717?autoplay=1' },
    { t: 'Oh, it Hertz!', c: 'Trailer', e: 'https://www.youtube-nocookie.com/embed/x86YTZmGQ7g?autoplay=1' },
    { t: 'Processum - RI.SE', c: 'Reklamfilm', e: 'https://player.vimeo.com/video/721026551?h=9b1cc9ece9&autoplay=1' },
    { t: 'Stora maskiner', c: 'Sundsvalls Logistikpark', e: 'https://player.vimeo.com/video/901810411?autoplay=1' },
    { t: 'Bitchboy', c: 'Trailer', e: 'https://player.vimeo.com/video/166563798?autoplay=1' }
  ];
  if (EN) FILMS.forEach(function (x) { x.c = CAT[x.c] || x.c; });
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var cursor = $('#cursor');

  /* Filmvisning */
  var lightbox = $('#lightbox'), lbFrame = $('#lightbox-frame'), lastFocus = null;
  function openFilm(i) {
    var f = FILMS[i];
    lastFocus = document.activeElement;
    lbFrame.innerHTML = '<iframe src="' + f.e + '" title="' + f.t + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    $('#lightbox-title').textContent = f.t + ' · ' + f.c;
    lightbox.hidden = false; $('main').inert = true; $('#nav').inert = true;
    document.documentElement.style.overflow = 'hidden';
    $('#lightbox-close').focus();
    cursor.classList.remove('on');
  }
  function closeFilm() {
    if (lightbox.hidden) return;
    lightbox.hidden = true; lbFrame.innerHTML = ''; $('main').inert = false; $('#nav').inert = false;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('#lightbox-close').addEventListener('click', closeFilm);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeFilm(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeFilm(); });

  /* Rutorna */
  var grid = $('#f-grid');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  FILMS.forEach(function (f, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'f-tile'; b.dataset.cursor = EN ? 'Play' : 'Spela';
    b.style.transitionDelay = (i % 3) * 80 + 'ms';
    b.setAttribute('aria-label', (EN ? 'Watch the film ' : 'Se filmen ') + f.t + ', ' + f.c);
    b.innerHTML = '<span class="f-media" style="background-image:url(../assets/poster-' + pad2(i + 1) + '.jpg)"></span>' +
      '<span class="f-meta"><span class="f-title"><span>' + f.t + '</span></span><span class="f-client">' + f.c + '</span></span>';
    var media = b.firstChild, vid = null;
    // klippet spelas medan pekaren ligger över rutan
    b.addEventListener('pointerenter', function () {
      if (!FINE || REDUCE || vid) return;
      vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true;
      vid.src = '../assets/film-' + pad2(i + 1) + '.mp4'; media.appendChild(vid); vid.play().catch(function () {});
    });
    b.addEventListener('pointerleave', function () { if (vid) { vid.remove(); vid = null; } });
    b.addEventListener('click', function () { if (vid) { vid.remove(); vid = null; } openFilm(i); });
    grid.appendChild(b); io.observe(b);
  });

  /* Markör över film */
  if (FINE) {
    addEventListener('pointermove', function (e) {
      cursor.style.setProperty('--x', e.clientX + 'px'); cursor.style.setProperty('--y', e.clientY + 'px');
      var t = e.target.closest && e.target.closest('.f-media');
      cursor.classList.toggle('on', !!t && lightbox.hidden);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { cursor.classList.remove('on'); });
  }

  /* Menyn drar sig undan när man scrollar nedåt och kommer tillbaka när man scrollar uppåt */
  var nav = $('#nav'), lastY = scrollY;
  addEventListener('scroll', function () {
    var y = scrollY;
    if (Math.abs(y - lastY) < 6) return;
    nav.classList.toggle('away', y > lastY && y > 160);
    lastY = y;
  }, { passive: true });
  nav.addEventListener('focusin', function () { nav.classList.remove('away'); });

  /* Ljuset bakom vrids sakta med scrollen */
  var head = $('#f-head');
  function headScroll() {
    var hh = head.offsetHeight, s = Math.min(1, Math.max(0, scrollY / hh));
    if (REDUCE) return;
    head.style.setProperty('--r', (s * 34).toFixed(2) + 'deg');
    head.style.setProperty('--s', s.toFixed(4));
  }
  addEventListener('scroll', headScroll, { passive: true }); headScroll();

  setTimeout(function () { document.documentElement.classList.add('ready'); }, 60);
})();
