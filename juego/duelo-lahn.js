/* Easter egg: al hacer clic en el libro de Crónicas de Lahn se abre el minijuego
   "El duelo de los hermanos" a pantalla completa. No cambia nada más de la web. */
(() => {
  const host = document.querySelector('#book-cronicas .book-card__image');
  if (!host) return;
  host.style.cursor = 'pointer';

  const css = document.createElement('style');
  css.textContent = `
#lahn-duelo{position:fixed;inset:0;z-index:99999;background:#0f1420;visibility:hidden;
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
  ov.setAttribute('aria-label', 'Minijuego: El duelo de los hermanos');
  document.body.append(ov);

  const src = new URL('juego/duelo-lahn.html', document.baseURI).href;

  function open(e) {
    const r = host.getBoundingClientRect();
    const x = e && e.clientX ? e.clientX : r.left + r.width / 2;
    const y = e && e.clientY ? e.clientY : r.top + r.height / 2;
    ov.style.setProperty('--x', x + 'px');
    ov.style.setProperty('--y', y + 'px');
    const fr = document.createElement('iframe');
    fr.src = src;
    fr.title = 'El duelo de los hermanos';
    fr.addEventListener('load', () => fr.focus());
    ov.replaceChildren(fr);
    ov.classList.add('on');
    document.documentElement.classList.add('lahn-duelo-in');
  }

  function close() {
    if (!ov.classList.contains('on')) return;
    ov.classList.remove('on');
    document.documentElement.classList.remove('lahn-duelo-in');
    setTimeout(() => { if (!ov.classList.contains('on')) ov.replaceChildren(); }, 750);
    host.focus?.();
  }

  host.addEventListener('click', e => { if (e.button === 0) open(e); });
  addEventListener('message', e => {
    if (e.origin === location.origin && e.data === 'lahn-duelo-close') close();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
