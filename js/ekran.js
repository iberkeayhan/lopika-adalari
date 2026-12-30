/* Tam ekran düğmesi ve iPad dokunuş ayarları */
(() => {
  const D = document, R = D.documentElement, $ = id => D.getElementById(id), nav = navigator;
  const ask = R.requestFullscreen || R.webkitRequestFullscreen, bye = D.exitFullscreen || D.webkitExitFullscreen;
  const can = !!ask && (D.fullscreenEnabled || D.webkitFullscreenEnabled), now = () => D.fullscreenElement || D.webkitFullscreenElement;
  /* ana ekrandan açıldıysa zaten çubuk yoktur, düğmeye gerek kalmaz */
  const app = nav.standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !now());
  const elma = nav.maxTouchPoints > 1 && /iPad|iPhone|Mac/.test(nav.userAgent);
  R.classList.toggle('elma', elma);
  const show = () => {
    const f = !!now(); R.classList.toggle('fs', f); for (const b of ['bFull', 'gFull']) { LopikaUI.ic(b, f ? 'dar' : 'tam'); $(b).setAttribute('aria-label', f ? 'Tam ekrandan çık' : 'Tam ekran'); }
    $('oFull').setAttribute('aria-pressed', f);
  };
  const flip = () => {
    Sound.sfx.tap(); let p; try { p = now() ? bye.call(D) : ask.call(R, { navigationUI: 'hide' }); } catch (e) { p = Promise.reject(e); }
    if (p && p.catch) p.catch(() => LopikaUI.toast('Tam ekran burada açılamadı'));
  };
  $('bFull').hidden = $('gFull').hidden = $('oFull').hidden = !can || app; $('oHome').hidden = !elma || app || window.top !== window;
  for (const b of ['bFull', 'gFull']) $(b).addEventListener('click', flip); $('oFull').addEventListener('click', flip);
  for (const k of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(k, show); show();

  /* yakınlaştırma, sayfa kaydırma ve uzun basma menüsü oyunu bölmesin */
  const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
  for (const k of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'dragstart']) D.addEventListener(k, stop, hard);
  /* Safari tam ekranda aşağı kaydırınca çıkar; oyun yüzeyinde dokunuş bizde kalınca bu hareket başlamaz */
  let sx = 0, sy = 0, box = null;
  const scroller = n => { for (; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if ((/auto|scroll/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) || (/auto|scroll/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1)) return n; } return null; };
  D.addEventListener('touchstart', e => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; box = scroller(e.target);
    if (now() && (e.target.tagName === 'CANVAS' || e.target.closest('#team'))) stop(e);
  }, hard);
  D.addEventListener('touchmove', e => {
    const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (!box || e.touches.length > 1) return stop(e);
    const tall = box.scrollHeight > box.clientHeight + 1, up = Math.abs(dy) >= Math.abs(dx);
    if (up && (!tall || (dy > 0 && box.scrollTop <= 0) || (dy < 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 1))) stop(e);
  }, hard);
})();
