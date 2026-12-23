/* Wyszukiwarka "Który kosz": bez bibliotek. Indeks /search-index.json ładowany leniwie (data-index formularza). */
(function () {
  var f = document.getElementById('search'); if (!f) return;
  var q = f.querySelector('input[type=search]'), p = document.getElementById('search-panel'), m = document.getElementById('search-msg');
  // Tryb poważny (demo widgetu dla gmin): bez easter egga i bez logowania haseł bez wyników.
  var serious = f.hasAttribute('data-serious');
  var d = null, loading = null, failed = false;
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l'); }
  function clean(s) { return norm(s).replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  // Easter egg: dane z src/data/easter-egg.ts, osadzone przy formularzu jako JSON.
  var egg = null, eggQuery = '', eggIndex = -1;
  try {
    var eggEl = serious ? null : document.getElementById('search-easter-egg');
    if (eggEl) {
      var eggData = JSON.parse(eggEl.textContent);
      egg = {
        answers: eggData.answers || [],
        triggers: (eggData.triggers || []).map(function (t) {
          var stem = /\*$/.test(t);
          return { stem: stem, tokens: clean(t.replace(/\*$/, '')).split(' ').filter(Boolean) };
        }).filter(function (t) { return t.tokens.length; }),
      };
      if (!egg.answers.length || !egg.triggers.length) egg = null;
    }
  } catch (e) { egg = null; }
  var eggStop = {};
  ('a aby albo ale bez bo by chce chcesz czy do dla gdzie i jak jest juz ktory ktora ktore kosz pojemnik ' +
   'moj moja moje mojego mojej mojemu moim moich nasz nasza nasze ten ta to te tego tej temu tych tym ' +
   'tamten tamta tamto od po przed przez przy prosze sie tylko tu tutaj u w we z ze za naprawde bardzo ' +
   'wyrzucic wrzucic pozbyc pozbycia smieci odpad odpady gabaryt gabaryty duzy duza duze mala maly male ' +
   'stary stara stare nowy nowa nowe wredny wredna wredne okropny okropna okropne straszny straszna straszne ' +
   'kochany kochana ulubiony ulubiona najgorszy najgorsza').split(' ').forEach(function (w) { eggStop[w] = 1; });
  function eggMatch(v) {
    if (!egg || (d && d.exact && d.exact[v])) return false;
    var tokens = v.split(' ').filter(Boolean), covered = tokens.map(function () { return false; }), hit = false;
    egg.triggers.forEach(function (t) {
      if (t.stem && t.tokens.length === 1) {
        tokens.forEach(function (token, i) { if (token.indexOf(t.tokens[0]) === 0) { covered[i] = true; hit = true; } });
        return;
      }
      for (var i = 0; i + t.tokens.length <= tokens.length; i++) {
        var ok = true;
        for (var j = 0; j < t.tokens.length; j++) if (tokens[i + j] !== t.tokens[j]) { ok = false; break; }
        if (ok) { hit = true; for (var k = 0; k < t.tokens.length; k++) covered[i + k] = true; }
      }
    });
    return hit && tokens.every(function (token, i) { return covered[i] || eggStop[token]; });
  }
  function eggAnswer(v, reroll) {
    if (!reroll && eggQuery === v && eggIndex >= 0) return egg.answers[eggIndex];
    var next = eggIndex;
    while (egg.answers.length > 1 && next === eggIndex) next = Math.floor(Math.random() * egg.answers.length);
    eggQuery = v; eggIndex = next;
    return egg.answers[eggIndex];
  }
  function showError() {
    // Stan 8 z makiet: błąd danych. Formularz GET /?q= i link do listy działają bez skryptów.
    p.innerHTML = '<div class="search__state search__state--error"><svg class="illu" aria-hidden="true"><use href="#illu-none"/></svg><div><h3>Wyszukiwarka nie działa</h3><p>Nie udało się wczytać listy przedmiotów. Przejdź do pełnej listy, jest dostępna bez skryptów.</p><a class="btn btn--secondary btn--sm" href="/gdzie-wyrzucic/">Wszystkie przedmioty</a></div></div>'; p.hidden = false;
  }
  // Indeks ładowany leniwie: dopiero przy pierwszym kontakcie z polem albo gdy w adresie jest ?q=.
  function load() {
    if (d || loading) return loading;
    loading = fetch(f.getAttribute('data-index') || '/search-index.json').then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) {
      var e = [];
      j.c.forEach(function (c, n) { e.push({ c: n, t: norm(c[1]), al: null }); });
      j.a.forEach(function (a) { e.push({ c: a[1], t: norm(a[0]), al: a[0] }); });
      var exact = {};
      e.forEach(function (x) { exact[clean(x.t)] = 1; });
      d = { c: j.c, e: e, exact: exact };
      if (q.value.trim()) render();
    }).catch(function () { failed = true; if (q.value.trim()) showError(); });
    return loading;
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MONTHS_PL = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  function verifiedPl(iso) {
    var p = String(iso || '').split('-');
    return p.length === 3 ? Number(p[2]) + ' ' + MONTHS_PL[Number(p[1]) - 1] + ' ' + p[0] : '';
  }
  function badge(x, sm) { return '<span class="bin-badge' + (sm ? ' bin-badge--sm' : '') + '"><svg class="icon" aria-hidden="true"><use href="#g-' + x.k + '"/></svg>' + esc(x.l) + '</span>'; }
  // Przymiotniki stanu przedmiotu („dziurawe kalosze”, „zużyta prezerwatywa”): usuwamy je
  // tylko awaryjnie, gdy pełna fraza nic nie znajduje. Gdy przymiotnik jest częścią nazwy
  // karty („brudny papier”, „dziurawe skarpetki”, „zepsute mleko”), pełna fraza trafia
  // pierwsza i wynik się nie zmienia. „obsrane” i literówka „zuyta” są tu zamiast aliasów,
  // bo aliasy pokazują się publicznie na karcie („Ta odpowiedź dotyczy też”) i w API.
  var STATE_ADJ = {};
  ('zuzyty zuzyta zuzyte zuzytych zuzytego zuzytej zuzytym zuzytymi zuyta ' +
   'dziurawy dziurawa dziurawe dziurawych dziurawego dziurawej dziurawym ' +
   'podarty podarta podarte podartych podartego podartej podartym ' +
   'zepsuty zepsuta zepsute zepsutych zepsutego zepsutej zepsutym ' +
   'brudny brudna brudne brudnych brudnego brudnej brudnym ' +
   'obsrany obsrana obsrane obsranych ' +
   'stary stara stare starych starego starej starym').split(' ').forEach(function (w) { STATE_ADJ[w] = 1; });
  function stripStateAdj(v) {
    var t = v.split(' '), kept = t.filter(function (w) { return !STATE_ADJ[w]; });
    return kept.length && kept.length < t.length ? kept.join(' ') : '';
  }
  function find(v) {
    var h = findRaw(v);
    if (h.length) return h;
    var s = stripStateAdj(v);
    return s ? findRaw(s) : h;
  }
  function findRaw(v) {
    var ts = v.split(/\s+/).map(function (t) { return t.length >= 5 ? t.slice(0, -2) : t; }), best = {};
    d.e.forEach(function (x) {
      for (var i = 0; i < ts.length; i++) if (x.t.indexOf(ts[i]) < 0) return;
      var s = (x.t === v ? 0 : x.t.indexOf(v) === 0 ? 1 : 2) + (x.al ? 0.5 : 0) + x.t.length / 1000;
      if (!(x.c in best) || s < best[x.c].s) best[x.c] = { s: s, al: x.al };
    });
    return Object.keys(best).map(function (k) { var c = d.c[k]; return { s: c[0], n: c[1], k: c[2], l: c[3], ans: c[4], loc: c[5], zw: c[6], al: best[k].al, sc: best[k].s }; })
      .sort(function (a, b) { return a.sc - b.sc; }).slice(0, 5);
  }
  function render(reroll) {
    var raw = q.value.trim(), v = clean(raw);
    f.classList.toggle('search--filled', q.value.length > 0);
    f.classList.remove('search--invalid'); m.hidden = true;
    if (v.length < 2) { miss('', 1); p.hidden = true; p.innerHTML = ''; delete f.dataset.sc; return; }
    if (failed) { showError(); return; }
    if (!d) { load(); return; }
    if (eggMatch(v)) {
      miss(raw, 1);
      p.innerHTML = '<div class="search__state search__state--egg"><svg class="illu" aria-hidden="true"><use href="#illu-empty"/></svg><div><h3>Werdykt pojemników</h3><p>' + esc(eggAnswer(v, reroll)) + '</p><div class="search__egg-actions"><button class="btn btn--secondary btn--sm" type="button" data-egg-reroll>Losuj inną odpowiedź</button><button class="btn btn--secondary btn--sm" type="button" data-egg-clear>Szukaj przedmiotu</button></div></div></div>';
      p.hidden = false;
      if (!serious && window.innerWidth < 720 && !f.dataset.sc) { f.dataset.sc = 1; f.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      return;
    }
    var h = find(v), o = '';
    miss(raw, h.length);
    if (!h.length) {
      o = '<div class="search__state"><svg class="illu" aria-hidden="true"><use href="#illu-none"/></svg><div><h3>Nie mamy jeszcze hasła „' + esc(raw) + '”</h3><p>Dodamy tę rzecz do bazy. Spróbuj innego słowa albo sprawdź pełną listę. Gdy to coś niebezpiecznego lub dużego, zapytaj gminę o PSZOK.</p><a class="btn btn--secondary btn--sm" href="/gdzie-wyrzucic/">Wszystkie przedmioty</a></div></div>';
    } else {
      var t = h[0];
      o = '<span class="sr-only">Znaleziono: ' + h.length + '</span><article class="result" data-bin="' + t.k + '"><p class="result__q">Najlepsze trafienie dla „' + esc(raw) + '”</p><h2 class="result__title">' + esc(t.n) + '</h2>' + badge(t) + '<p class="result__answer">' + esc(t.ans) + '</p><div class="result__foot"><a class="btn" href="/gdzie-wyrzucic/' + t.s + '/">Jak przygotować i wyjątki <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>' + (t.loc ? '<p class="result__warn">Zasady bywają różne w gminach.</p>' : '') + (t.zw ? '<p class="meta">Zasadę zweryfikowano: ' + esc(verifiedPl(t.zw)) + '.</p>' : '') + '</div></article>';
      if (h.length > 1) o += '<ul class="search__list">' + h.slice(1).map(function (x) { return '<li><a class="suggest" data-bin="' + x.k + '" href="/gdzie-wyrzucic/' + x.s + '/"><span class="suggest__swatch"></span><span class="suggest__name">' + esc(x.n) + '</span>' + badge(x, 1) + '</a></li>'; }).join('') + '</ul>';
    }
    p.innerHTML = o; p.hidden = false;
    if (!serious && window.innerWidth < 720 && !f.dataset.sc) { f.dataset.sc = 1; f.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }
  // Logi wyszukiwań bez wyników: po 1,5 s bez zmian w polu albo po Enter, od 3 znaków.
  // Wysyłamy tylko znormalizowany tekst zapytania (max 80 znaków), bez żadnych identyfikatorów.
  var missT = null, missLast = '', missRaw = '', missN = 1;
  function missSend() {
    clearTimeout(missT);
    if (serious) return;
    var v = missRaw.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 80).trim();
    if (missN || v.length < 3 || v === missLast || !d) return;
    missLast = v;
    try { var b = new Blob([v], { type: 'text/plain' }); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/brak-wyniku', b))) fetch('/api/brak-wyniku', { method: 'POST', body: b, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  function miss(raw, n) {
    missRaw = raw; missN = n;
    clearTimeout(missT);
    if (!n && raw) missT = setTimeout(missSend, 1500);
  }
  q.addEventListener('input', function () { render(); });
  q.addEventListener('focus', load);
  f.addEventListener('pointerover', load, { once: true });
  p.addEventListener('click', function (e) {
    if (e.target.closest('[data-egg-reroll]')) { render(true); return; }
    if (e.target.closest('[data-egg-clear]')) { q.value = ''; render(); q.focus(); }
  });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (clean(q.value.trim()).length < 2) { f.classList.add('search--invalid'); m.hidden = false; q.focus(); return; }
    render(); missSend(); var a = p.querySelector('a, button'); if (a) a.focus();
  });
  f.querySelector('.search__clear').addEventListener('click', function () { q.value = ''; render(); q.focus(); });
  f.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && q.value) { q.value = ''; render(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var l = Array.prototype.slice.call(p.querySelectorAll('a, button')), i = l.indexOf(document.activeElement);
    if (!l.length) return; e.preventDefault();
    var n = e.key === 'ArrowDown' ? i + 1 : i - 1; if (n < 0) q.focus(); else if (n < l.length) l[n].focus();
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-q]'), function (c) {
    c.addEventListener('click', function (e) { e.preventDefault(); q.value = c.getAttribute('data-q'); load(); render(); q.focus(); });
  });
  var u = new URLSearchParams(location.search).get('q'); if (u) { q.value = u; load(); render(); }
})();
