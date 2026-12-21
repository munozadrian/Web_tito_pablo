/* Easter eggs: al hacer clic en (o cerca de) un libro se abre su minijuego a pantalla completa.
   - Crónicas de Lahn      → juego/duelo-lahn.html     (El duelo de los hermanos)
   - La batalla de Hërdrag → juego/batalla-herdrag.html (La muralla de Hërdrag)
   No cambia nada más de la web. */
(() => {
  const GAMES = [
    { sel: '#book-cronicas .book-card__image', src: 'juego/duelo-lahn.html', title: 'El duelo de los hermanos' },
    { sel: '#book-herdrag .book-card__image', src: 'juego/batalla-herdrag.html', title: 'La muralla de Hërdrag' },
  ].map(g => ({ ...g, host: document.querySelector(g.sel) })).filter(g => g.host);
  if (!GAMES.length) return;

  const css = document.createElement('style');
  css.textContent = `
#lahn-duelo{position:fixed;inset:0;z-index:99999;background:#14100e;visibility:hidden;
  clip-path:circle(0 at var(--x,50%) var(--y,50%));
  transition:clip-path .7s cubic-bezier(.7,0,.2,1),visibility 0s .7s}
#lahn-duelo.on{visibility:visible;clip-path:circle(150% at var(--x,50%) var(--y,50%));
  transition:clip-path .8s cubic-bezier(.7,0,.2,1)}
#lahn-duelo iframe{display:block;width:100%;height:100%;border:0}
html.lahn-duelo-in{overflow:hidden}
html.lahn-duelo-in body>*:not(#lahn-duelo){filter:blur(4px);transition:filter .8s}
@media (prefers-reduced-motion:reduce){#lahn-duelo,#lahn-duelo.on{transition:none}}`;
  document.head.append(css);

  const ov = document.createElement('div');
  ov.id = 'lahn-duelo';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  document.body.append(ov);

  let frame = null, from = null;

  function open(g, e) {
    const r = g.host.getBoundingClientRect();
    ov.style.setProperty('--x', (e && e.clientX ? e.clientX : r.left + r.width / 2) + 'px');
    ov.style.setProperty('--y', (e && e.clientY ? e.clientY : r.top + r.height / 2) + 'px');
    ov.setAttribute('aria-label', 'Minijuego: ' + g.title);
    frame = document.createElement('iframe');
    frame.src = new URL(g.src, document.baseURI).href;
    frame.title = g.title;
    frame.addEventListener('load', () => frame.focus());
    ov.replaceChildren(frame);
    from = g.host;
    ov.classList.add('on');
    document.documentElement.classList.add('lahn-duelo-in');
  }

  function close() {
    if (!ov.classList.contains('on')) return;
    ov.classList.remove('on');
    document.documentElement.classList.remove('lahn-duelo-in');
    setTimeout(() => { if (!ov.classList.contains('on')) { ov.replaceChildren(); frame = null; } }, 750);
    from?.focus?.();
  }

  GAMES.forEach(g => {
    g.host.style.cursor = 'pointer';
    g.host.addEventListener('click', e => { if (e.button === 0) open(g, e); });
  });
  addEventListener('message', e => {
    if (frame && e.source === frame.contentWindow && e.data === 'lahn-duelo-close') close();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
