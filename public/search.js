/* Wyszukiwarka "Który kosz": ~2 KB, bez bibliotek. Dane z <script type="application/json" id="search-data">. */
(function () {
  var f = document.getElementById('search'); if (!f) return;
  var q = f.querySelector('input[type=search]'), p = document.getElementById('search-panel'), m = document.getElementById('search-msg');
  var d;
  try { d = JSON.parse(document.getElementById('search-data').textContent); } catch (e) { d = null; }
  if (!d) {
    // Stan 8 z makiet: błąd danych. Formularz GET /?q= i link do listy działają bez skryptów.
    f.addEventListener('submit', function () { /* pozwól na zwykły GET */ });
    p.innerHTML = '<div class="search__state search__state--error"><svg class="illu" aria-hidden="true"><use href="#illu-none"/></svg><div><h3>Wyszukiwarka nie działa</h3><p>Nie udało się wczytać listy przedmiotów. Przejdź do pełnej listy, jest dostępna bez skryptów.</p><a class="btn btn--secondary btn--sm" href="/gdzie-wyrzucic/">Wszystkie przedmioty</a></div></div>'; p.hidden = false; return;
  }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l'); }
  d.forEach(function (x) { x.t = norm(x.n + ' ' + x.a); });
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function badge(x, sm) { return '<span class="bin-badge' + (sm ? ' bin-badge--sm' : '') + '"><svg class="icon" aria-hidden="true"><use href="#g-' + x.k + '"/></svg>' + esc(x.l) + '</span>'; }
  function find(v) {
    var ts = v.split(/\s+/);
    return d.filter(function (x) { return ts.every(function (t) { return x.t.indexOf(t.length >= 5 ? t.slice(0, -2) : t) > -1; }); })
      .sort(function (a, b) { return (norm(a.n).indexOf(v) === 0 ? 0 : 1) - (norm(b.n).indexOf(v) === 0 ? 0 : 1); }).slice(0, 5);
  }
  function render() {
    var raw = q.value.trim(), v = norm(raw);
    f.classList.toggle('search--filled', q.value.length > 0);
    f.classList.remove('search--invalid'); m.hidden = true;
    if (v.length < 2) { p.hidden = true; p.innerHTML = ''; delete f.dataset.sc; return; }
    var h = find(v), o = '';
    if (!h.length) {
      o = '<div class="search__state"><svg class="illu" aria-hidden="true"><use href="#illu-none"/></svg><div><h3>Nie mamy jeszcze hasła „' + esc(raw) + '”</h3><p>Spróbuj innego słowa albo sprawdź pełną listę. Gdy to coś niebezpiecznego lub dużego, zapytaj gminę o PSZOK.</p><a class="btn btn--secondary btn--sm" href="/gdzie-wyrzucic/">Wszystkie przedmioty</a></div></div>';
    } else {
      var t = h[0];
      o = '<span class="sr-only">Znaleziono: ' + h.length + '</span><article class="result" data-bin="' + t.k + '"><p class="result__q">Najlepsze trafienie dla „' + esc(raw) + '”</p><h2 class="result__title">' + esc(t.n) + '</h2>' + badge(t) + '<p class="result__answer">' + esc(t.ans) + '</p><div class="result__foot"><a class="btn" href="/gdzie-wyrzucic/' + t.s + '/">Jak przygotować i wyjątki <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>' + (t.loc ? '<p class="result__warn">Zasady bywają różne w gminach.</p>' : '') + '</div></article>';
      if (h.length > 1) o += '<ul class="search__list">' + h.slice(1).map(function (x) { return '<li><a class="suggest" data-bin="' + x.k + '" href="/gdzie-wyrzucic/' + x.s + '/"><span class="suggest__swatch"></span><span class="suggest__name">' + esc(x.n) + '</span>' + badge(x, 1) + '</a></li>'; }).join('') + '</ul>';
    }
    p.innerHTML = o; p.hidden = false;
    if (window.innerWidth < 720 && !f.dataset.sc) { f.dataset.sc = 1; f.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }
  q.addEventListener('input', render);
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (norm(q.value.trim()).length < 2) { f.classList.add('search--invalid'); m.hidden = false; q.focus(); return; }
    render(); var a = p.querySelector('a'); if (a) a.focus();
  });
  f.querySelector('.search__clear').addEventListener('click', function () { q.value = ''; render(); q.focus(); });
  f.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && q.value) { q.value = ''; render(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var l = Array.prototype.slice.call(p.querySelectorAll('a')), i = l.indexOf(document.activeElement);
    if (!l.length) return; e.preventDefault();
    var n = e.key === 'ArrowDown' ? i + 1 : i - 1; if (n < 0) q.focus(); else if (n < l.length) l[n].focus();
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-q]'), function (c) {
    c.addEventListener('click', function (e) { e.preventDefault(); q.value = c.getAttribute('data-q'); render(); q.focus(); });
  });
  var u = new URLSearchParams(location.search).get('q'); if (u) { q.value = u; render(); }
})();
