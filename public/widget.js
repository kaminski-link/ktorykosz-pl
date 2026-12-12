/* Który kosz: widget wyszukiwarki segregacji dla gmin i instytucji.
   Jedna linijka do wklejenia na stronie urzędu:
   <script src="https://ktorykosz.pl/widget.js" data-gmina="tomaszow-mazowiecki" async></script>
   Parametry: data-gmina (slug gminy), data-motyw (jasny|ciemny),
   data-kolor (hex akcentu, np. #0e5a3c), data-jezyk (pl), data-tytul (tytuł ramki dla czytników ekranu).
   Widget działa w iframe: style i skrypty są odizolowane od strony urzędu,
   tryb poważny, bez reklam, bez ciasteczek, bez wysyłania wpisywanych haseł. */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var origin;
  try { origin = new URL(script.src, location.href).origin; } catch (e) { return; }
  var d = script.dataset || {};
  var params = new URLSearchParams();
  if (d.gmina) params.set('gmina', d.gmina);
  if (d.motyw) params.set('motyw', d.motyw);
  if (d.kolor) params.set('kolor', d.kolor);
  if (d.jezyk) params.set('jezyk', d.jezyk);

  var wrap = document.createElement('div');
  wrap.className = 'ktorykosz-widget';
  wrap.style.cssText = 'max-width:720px;margin:0 auto;';

  var iframe = document.createElement('iframe');
  iframe.src = origin + '/widget/' + (params.toString() ? '?' + params.toString() : '');
  iframe.title = d.tytul || 'Wyszukiwarka segregacji odpadów Który kosz';
  iframe.loading = 'lazy';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
  iframe.style.cssText = 'display:block;width:100%;height:340px;border:0;background:transparent;';

  var fallback = document.createElement('p');
  fallback.hidden = true;
  fallback.style.cssText = 'font:16px/1.5 system-ui,sans-serif;margin:12px 0;';
  fallback.innerHTML = 'Wyszukiwarka segregacji jest dostępna na stronie ' +
    '<a href="' + origin + '/" target="_blank" rel="noopener">Który kosz, ktorykosz.pl</a>.';

  wrap.appendChild(iframe);
  wrap.appendChild(fallback);
  if (script.parentNode) script.parentNode.insertBefore(wrap, script.nextSibling);
  else document.body.appendChild(wrap);

  var gotHeight = false;
  window.addEventListener('message', function (e) {
    if (e.origin !== origin || e.source !== iframe.contentWindow) return;
    var data = e.data;
    if (!data || data.typ !== 'ktorykosz-widget' || typeof data.wysokosc !== 'number') return;
    gotHeight = true;
    fallback.hidden = true;
    iframe.style.height = Math.min(2000, Math.max(200, Math.ceil(data.wysokosc))) + 'px';
  });

  // Awaria widgetu nie psuje strony urzędu: po 8 s bez odpowiedzi pokazujemy link zastępczy.
  setTimeout(function () { if (!gotHeight) fallback.hidden = false; }, 8000);
})();
