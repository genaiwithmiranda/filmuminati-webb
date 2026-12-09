/* Filmuminati – gemensamt för undersidorna Om oss och Kontakt. Inga bibliotek. */
(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KUNDER = ['Bolagsverket', 'Canal+', 'Collectum', 'DIGG', 'Erikshjälpen', 'Gullers Group', 'International IDEA', 'Kriminalvården', 'Läkarmissionen', 'Norrdans', 'Michelin', 'Min Stora Dag', 'Riksbyggen', 'SCA', 'Scenkonstbolaget', 'Sekab', 'Skanska', 'SPV', 'Stellagalan', 'Sundsvalls kommun', 'Sundsvalls Logistikpark', 'SVT', 'Tibnor', 'TV4', 'PEAB', 'Polismyndigheten', 'PostNord', 'Prime Group', 'Processum', 'Upnorth Film'];

  /* Siffror som rullar fram */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var digits = String(el.dataset.count).split('');
    el.setAttribute('aria-label', el.dataset.count);
    el.innerHTML = digits.map(function (d, i) {
      var col = ''; for (var k = 0; k <= 9; k++) col += '<span>' + k + '</span>';
      return '<span class="odo" aria-hidden="true"><span class="odo-col" style="--d:' + d + ';--i:' + i + '">' + col + '</span></span>';
    }).join('');
  });

  /* In i bild. Mäts mot fönstret vid scroll och i varje bildruta, så att inget fastnar osynligt. */
  var wall = $('#k-wall');
  if (wall) KUNDER.slice().sort(function (x, y) { return x.localeCompare(y, 'sv'); }).forEach(function (n, i) {
    var li = document.createElement('li'); li.textContent = n; li.style.setProperty('--rd', (i * 22) + 'ms'); wall.appendChild(li);
  });
  var pending = [].slice.call(document.querySelectorAll('[data-reveal], .nums, .k-rows, .o-sec, #k-wall'));
  function reveal() {
    var vh = innerHeight;
    pending = pending.filter(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.9) return true;
      el.classList.add('in', 'go'); return false;
    });
  }
  addEventListener('scroll', reveal, { passive: true }); addEventListener('resize', reveal);

  /* Menyn drar sig undan när man scrollar nedåt och kommer tillbaka när man scrollar uppåt, så att den aldrig ligger över texten */
  var nav = $('#nav'), lastY = scrollY;
  addEventListener('scroll', function () {
    var y = scrollY;
    if (Math.abs(y - lastY) < 6) return;
    nav.classList.toggle('away', y > lastY && y > 160);
    lastY = y;
  }, { passive: true });
  nav.addEventListener('focusin', function () { nav.classList.remove('away'); });
  var heroImg = $('.o-hero-img'), heroTxt = $('.o-hero-text'), heroFrame = $('.o-hero-frame');

  /* Ord som tänds med scrollen */
  var st = $('#statement'), words = [];
  if (st) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
    words = [].slice.call(st.querySelectorAll('span'));
  }

  /* Kundnamnen */
  var flow = $('#k-flow'), flowEls = [], flowI = 0;
  if (flow) {
    flowEls = KUNDER.map(function (n) { var s = document.createElement('span'); s.className = 'k-name'; s.textContent = n; flow.appendChild(s); flow.appendChild(document.createTextNode(' ')); return s; });
    if (!REDUCE) setInterval(function () {
      var r = flow.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
      flowEls[flowI].classList.add('lit'); flowEls[(flowI - 5 + flowEls.length) % flowEls.length].classList.remove('lit');
      flowI = (flowI + 1) % flowEls.length;
    }, 150);
  }

  /* Kopiera mejladressen */
  var copyBtn = $('#copy-mail');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var mail = 'mans@filmuminati.com', label = copyBtn.textContent;
    var done = function () { copyBtn.textContent = document.documentElement.lang === 'en' ? 'Copied ✓' : 'Kopierad ✓'; setTimeout(function () { copyBtn.textContent = label; }, 2200); };
    var fallback = function () { var ta = document.createElement('textarea'); ta.value = mail; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(done, fallback); else fallback();
  });

  /* Ordmärket i foten fyller bredden */
  var mark = $('#s-mark');
  function fitMark() {
    if (!mark) return;
    mark.style.fontSize = '100px';
    var inner = mark.firstElementChild, w = inner.offsetWidth;
    if (w) mark.style.fontSize = (100 * mark.clientWidth / w * 0.955) + 'px';
  }
  addEventListener('resize', fitMark);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMark);
  fitMark();

  /* Scroll: ord som tänds och bilder som rör sig långsammare än sidan */
  var photos = [].slice.call(document.querySelectorAll('.o-photo img'));
  function loop() {
    requestAnimationFrame(loop);
    var vh = innerHeight;
    reveal();
    if (heroImg && !REDUCE && scrollY < vh * 1.1) {      // bilden rör sig långsammare än sidan, dras in till en ram och rubriken tonar bort
      var hp = Math.min(1, scrollY / vh), pad = parseFloat(getComputedStyle(heroTxt).paddingLeft) || 20;
      heroImg.style.transform = 'translateY(' + (hp * 9).toFixed(2) + '%)';
      heroFrame.style.setProperty('--in', (hp * pad).toFixed(1) + 'px');
      heroFrame.style.setProperty('--r', (hp * 18).toFixed(1) + 'px');
      heroTxt.style.transform = 'translateY(' + (-hp * 50).toFixed(1) + 'px)';
      heroTxt.style.opacity = Math.max(0, 1 - hp * 1.7).toFixed(3);
    }
    if (st) {
      var sr = st.getBoundingClientRect();
      if (sr.top < vh && sr.bottom > 0) {
        var wp = Math.min(1, Math.max(0, (vh * 0.9 - sr.top) / (vh * 0.55))) * words.length;
        for (var i = 0; i < words.length; i++) words[i].classList.toggle('lit', REDUCE || i < wp);
      }
    }
    photos.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.top < vh * 0.88) img.parentElement.classList.add('in');      // bilden dras fram när den kommer in i bild
      if (!REDUCE && r.top < vh && r.bottom > 0) img.style.transform = 'translateY(' + (-9 - ((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)) * 9).toFixed(2) + '%)';
    });
  }
  requestAnimationFrame(loop);

  /* Ljuset bakom rubriken vrids sakta med scrollen, som på Filmer */
  var head = $('#f-head');
  function headScroll() {
    var s = Math.min(1, Math.max(0, scrollY / head.offsetHeight));
    head.style.setProperty('--r', (s * 34).toFixed(2) + 'deg');
    head.style.setProperty('--s', s.toFixed(4));
  }
  if (head && !REDUCE) { addEventListener('scroll', headScroll, { passive: true }); headScroll(); }
  setTimeout(function () { document.documentElement.classList.add('ready'); }, 60);
})();
