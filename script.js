/* Ezan Vakitleri — site betiği (bağımlılıksız) */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav: kaydırınca arka plan ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Telefondaki geri sayım (gerçek saatten, örnek vakitlerle) ---------- */
  const VAKITLER = [
    ['İmsak', 5 * 60 + 42],
    ['Güneş', 7 * 60 + 3],
    ['Öğle', 12 * 60 + 39],
    ['İkindi', 15 * 60 + 37],
    ['Akşam', 18 * 60 + 4],
    ['Yatsı', 19 * 60 + 20]
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const cdEl = document.getElementById('countdown');
  const clockEl = document.getElementById('clock');
  const ringEl = document.getElementById('ringFg');

  function tick() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    let next = VAKITLER.find((v) => v[1] > mins);
    let base = 0;
    if (!next) { next = VAKITLER[0]; base = 24 * 60; }
    const kalan = Math.max(0, (next[1] + base - mins) * 60); // saniye
    const h = Math.floor(kalan / 3600);
    const m = Math.floor((kalan % 3600) / 60);
    const s = Math.floor(kalan % 60);
    if (cdEl) cdEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    if (clockEl) clockEl.textContent = `${next[0]} · ${pad(Math.floor(next[1] / 60))}:${pad(next[1] % 60)}`;
    if (ringEl) {
      const C = 2 * Math.PI * 86;
      const oran = 1 - Math.min(1, kalan / (6 * 3600));
      ringEl.style.strokeDasharray = C.toFixed(1);
      ringEl.style.strokeDashoffset = (C * (1 - oran)).toFixed(1);
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Galeri ---------- */
  const track = document.getElementById('gTrack');
  if (track) {
    const shots = [...track.children];
    const dotsEl = document.getElementById('gDots');
    let idx = 0, timer = null, resume = null, raf = 0;

    const dots = shots.map((_, i) => {
      const b = document.createElement('button');
      b.className = 'g-dot';
      b.type = 'button';
      b.setAttribute('aria-label', (i + 1) + '. ekran');
      b.addEventListener('click', () => { goTo(i); hold(); });
      dotsEl.appendChild(b);
      return b;
    });

    function goTo(i) {
      const n = shots.length;
      i = ((i % n) + n) % n;
      const left = shots[i].offsetLeft - (track.clientWidth - shots[i].clientWidth) / 2;
      track.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
    }
    function update() {
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bestD = Infinity;
      shots.forEach((s, i) => {
        const c = s.offsetLeft + s.clientWidth / 2;
        const d = Math.abs(c - center);
        if (d < bestD) { bestD = d; best = i; }
        const k = Math.min(1, d / (track.clientWidth * 0.9));
        s.style.transform = `scale(${1 - 0.07 * k})`;
        s.style.opacity = String(1 - 0.4 * k);
      });
      idx = best;
      dots.forEach((d, i) => d.classList.toggle('on', i === idx));
    }
    function play() {
      if (reduce || timer) return;
      timer = setInterval(() => goTo(idx + 1), 5000);
    }
    function stop() { clearInterval(timer); timer = null; }
    function hold() { stop(); clearTimeout(resume); resume = setTimeout(play, 10000); }

    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', () => goTo(idx));
    document.getElementById('gPrev').addEventListener('click', () => { goTo(idx - 1); hold(); });
    document.getElementById('gNext').addEventListener('click', () => { goTo(idx + 1); hold(); });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { goTo(idx - 1); hold(); }
      if (e.key === 'ArrowRight') { goTo(idx + 1); hold(); }
    });
    track.addEventListener('pointerdown', hold, { passive: true });
    track.addEventListener('mouseenter', stop);
    track.addEventListener('mouseleave', hold);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : hold()));

    update();
    play();
  }

  /* ---------- Görünür olunca belirme ---------- */
  const rvs = [...document.querySelectorAll('.rv')];
  rvs.forEach((el, i) => el.style.setProperty('--d', Math.min(i, 6) * 0.06 + 's'));
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -5% 0px' });
    rvs.forEach((el) => io.observe(el));
    // Güvenlik ağı: gözlemci bir şekilde çalışmazsa 1.5 sn sonra hepsi görünür olsun.
    setTimeout(() => rvs.forEach((el) => el.classList.add('in')), 1500);
  } else {
    rvs.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Kur'an okuyucu ---------- */
  const listEl = document.getElementById('surahList');
  const searchEl = document.getElementById('surahSearch');
  const bodyEl = document.getElementById('readerBody');
  const emptyEl = document.getElementById('readerEmpty');
  const ayahsEl = document.getElementById('ayahs');
  if (!listEl) return;

  const el = (id) => document.getElementById(id);
  let meta = null;
  const cache = new Map();

  const norm = (s) => (s || '').toLocaleLowerCase('tr').replace(/[’']/g, '');

  fetch('surahs.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      meta = data;
      const src = el('srcName'), link = el('srcLink');
      if (src && data.source) src.textContent = data.source;
      if (link && data.sourceUrl) link.href = data.sourceUrl;
      renderList(data.surahs);
    })
    .catch(() => {
      listEl.innerHTML = '<li class="reader-loading">Sûre listesi yüklenemedi.</li>';
    });

  function renderList(surahs) {
    listEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    surahs.forEach((s) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'surah-btn';
      b.dataset.n = s.n;
      b.innerHTML =
        '<span class="surah-no">' + s.n + '</span>' +
        '<span><span class="surah-name">' + esc(s.name) + '</span><br/>' +
        '<span class="surah-sub">' + esc(s.meaning || s.revelation) + ' · ' + s.count + ' ayet</span></span>' +
        '<span class="surah-ar" lang="ar" dir="rtl">' + esc(s.arName) + '</span>';
      b.addEventListener('click', () => openSurah(s.n));
      li.appendChild(b);
      frag.appendChild(li);
    });
    listEl.appendChild(frag);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  searchEl && searchEl.addEventListener('input', () => {
    if (!meta) return;
    const q = norm(searchEl.value).trim();
    if (!q) return renderList(meta.surahs);
    const hit = meta.surahs.filter((s) =>
      norm(s.name).includes(q) ||
      norm(s.meaning).includes(q) ||
      String(s.n) === q ||
      norm(s.arName).includes(q));
    renderList(hit);
  });

  el('openFatiha') && el('openFatiha').addEventListener('click', () => openSurah(1));

  async function openSurah(n) {
    [...listEl.querySelectorAll('.surah-btn')].forEach((b) =>
      b.setAttribute('aria-current', String(b.dataset.n) === String(n)));
    emptyEl.hidden = true;
    bodyEl.hidden = false;
    ayahsEl.innerHTML = '<p class="reader-loading">Sûre yükleniyor…</p>';

    let surah = cache.get(n);
    if (!surah) {
      try {
        const r = await fetch('surah-' + n + '.json');
        if (!r.ok) throw new Error(r.status);
        surah = await r.json();
        cache.set(n, surah);
      } catch (_) {
        ayahsEl.innerHTML = '<p class="reader-loading">Sûre yüklenemedi, tekrar dene.</p>';
        return;
      }
    }

    el('surahTitle').textContent = surah.name;
    el('surahMeta').textContent = [surah.meaning, surah.revelation, surah.count + ' ayet']
      .filter(Boolean).join(' · ');
    el('surahAr').textContent = surah.arName || '';

    const about = el('surahAbout');
    if (surah.about) { about.textContent = surah.about; about.hidden = false; }
    else { about.hidden = true; about.textContent = ''; }

    const bes = el('besmele');
    if (surah.besmele) { bes.textContent = surah.besmele; bes.hidden = false; }
    else { bes.hidden = true; bes.textContent = ''; }

    ayahsEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    surah.ayahs.forEach((a) => {
      const wrap = document.createElement('div');
      wrap.className = 'ayah';
      let html = '<span class="ayah-no">' + a.n + '</span>' +
        '<p class="ayah-ar" lang="ar" dir="rtl">' + esc(a.ar) + '</p>' +
        '<p class="ayah-tr">' + esc(a.tr) + '</p>';
      if (a.fn) {
        html += '<details class="fn"><summary>Meal notu</summary>' +
          '<div class="fn-body">' + esc(a.fn) + '</div></details>';
      }
      wrap.innerHTML = html;
      frag.appendChild(wrap);
    });
    ayahsEl.appendChild(frag);
    document.getElementById('kuran').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
})();
