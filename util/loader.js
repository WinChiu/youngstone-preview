// Page loader: branding-iron stamp slam + scatter-brush progress bar + chalkboard-eraser wipe.
import { STAMP } from './rough-border.js?v=5';
import { startSmoke } from './smoke.js?v=23';
import { stampPuffs } from './puffs.js';

const loader = document.getElementById('page-loader');
if (loader) {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();

  // ---- no scrolling while loading (scrollbar stays, so the layout width never jumps) ----
  const stop = (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const KEYS = new Set([' ', 'PageUp', 'PageDown', 'End', 'Home', 'ArrowUp', 'ArrowDown']);
  const onKey = (e) => KEYS.has(e.key) && stop(e);
  const onScroll = () => window.scrollTo(0, 0);
  const lockOpts = { passive: false, capture: true };
  window.addEventListener('wheel', stop, lockOpts);
  window.addEventListener('touchmove', stop, lockOpts);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('scroll', onScroll);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  const unlock = () => {
    window.removeEventListener('wheel', stop, lockOpts);
    window.removeEventListener('touchmove', stop, lockOpts);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('scroll', onScroll);
  };
  window.addEventListener('ys-ready', unlock, { once: true });
  setTimeout(unlock, 20000); // safety net

  // ---- smoke: persistent WebGL smoke that survives the wipe ----
  const smoke = reduce ? null : startSmoke();
  const stampEl = loader.querySelector('.ys-loader-stamp');
  if (!reduce && stampEl) setTimeout(() => stampPuffs(stampEl, { count: 18, size: 54, reach: 90 }), 450);

  // ---- scatter-brush bar (same stamp as the borders) ----
  const track = loader.querySelector('.ys-loader-track');
  const fill = loader.querySelector('.ys-loader-fill');
  const bar = loader.querySelector('.ys-loader-bar');
  let wseed = 11;
  const rnd = () => {
    wseed = (wseed * 16807) % 2147483647;
    return (wseed - 1) / 2147483646;
  };

  // drawn in real pixels (no stretching), rebuilt whenever the bar's size changes
  const defs = '<defs><path id="ys-loader-stamp" d="' + STAMP + '"/></defs>';
  function buildBar() {
    const W = Math.round(bar.clientWidth), H = Math.round(bar.clientHeight);
    if (!W || !H) return;
    let seed = 7;
    const brnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const k = H / 26; // stamp size follows bar thickness
    let stamps = '';
    for (let x = 6 * k; x < W - 6 * k; x += 3.1 * k) {
      const sc = (0.034 + brnd() * 0.03) * k;
      stamps +=
        '<use href="#ys-loader-stamp" transform="translate(' + x.toFixed(1) + ' ' + (H / 2 + (brnd() - 0.5) * 4 * k).toFixed(1) +
        ') rotate(' + Math.round(brnd() * 360) + ') scale(' + sc.toFixed(4) + ') translate(-163.7 -167.1)"/>';
    }
    [track, fill].forEach((svg) => {
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('preserveAspectRatio', 'none'); // viewBox == pixel size, so this is 1:1
    });
    track.innerHTML = defs + stamps;
    fill.innerHTML = stamps;
  }
  buildBar();
  window.addEventListener('resize', buildBar);

  // Preheat to 100°C, then fire up the stone once the page is ready.
  const tempEl = document.getElementById('ys-loader-temp');
  const preheatMs = reduce ? 600 : 2000;
  const slowdownMs = 1200;
  const holdMs = 600;
  const chargedScale = 1.5;
  let boostStart;
  let slowdownStart;

  // Scatter the original brush marks without overwriting their SVG transforms.
  function burst() {
    loader.classList.add('is-burst');
    // Give the shake room without scaling the temperature along with it.
    dark.style.inset = '-10px';
    dark.animate([
      'none', 'translate(-9px, 7px)', 'translate(8px, -6px)',
      'translate(-6px, -3px)', 'translate(5px, 4px)',
      'translate(-3px, 2px)', 'translate(2px, -1px)', 'none',
    ].map(transform => ({ transform })), { duration: 310 });

    const marks = Array.from(fill.children);
    const reach = Math.min(window.innerWidth * 0.65, 380);
    marks.forEach((mark, i) => {
      const piece = document.createElementNS(NS, 'g');
      piece.append(mark);
      fill.append(piece);
      piece.style.transformBox = 'fill-box';
      piece.style.transformOrigin = 'center';
      const angle = Math.random() * Math.PI * 2;
      const distance = reach * (0.32 + Math.random() * 0.82);
      const dx = Math.cos(angle) * distance + (i / marks.length - 0.5) * 150;
      const dy = Math.sin(angle) * distance;
      const size = 0.18 + Math.random() * 0.34;
      const spin = Math.random() * 360 - 180;
      piece.animate([
        { transform: `scale(${size})`, opacity: 1 },
        { transform: `translate(${dx * 0.72}px,${dy * 0.72}px) rotate(${spin / 2}deg) scale(${size})`, opacity: 1, offset: 0.36 },
        { transform: `translate(${dx}px,${dy + 42}px) rotate(${spin}deg) scale(0.08)`, opacity: 0 },
      ], { duration: 480 + Math.random() * 340, easing: 'ease-out', fill: 'forwards' });
    });
    tempEl.parentElement.animate([
      { scale: String(chargedScale), rotate: '0deg' },
      { scale: '2', rotate: '-6deg' },
    ], { duration: 160, easing: 'ease-out', fill: 'forwards' });
  }

  // Keep the same growth curve across the 400°C hold.
  function swell(now) {
    const p = Math.min(1, (now - slowdownStart) / (slowdownMs + holdMs));
    tempEl.parentElement.style.scale = String(1 + (chargedScale - 1) * p * p);
  }

  function frame(now) {
    const elapsed = Math.max(0, now - start);
    let temp = reduce ? 100 : Math.min(100, Math.floor(elapsed / preheatMs * 100));
    if (elapsed >= preheatMs && document.readyState === 'complete') {
      boostStart ??= now + 160;
      const heatMs = Math.max(0, now - boostStart);
      if (reduce || heatMs > 0) loader.classList.add('is-hot');
      if (reduce) {
        temp = 400;
      } else if (heatMs < 1050) {
        temp = 100 + Math.floor(250 * (heatMs / 1050) ** 2);
      } else {
        // Ease through the final 50°C while the readout swells into the burst.
        slowdownStart ??= now;
        const p = Math.min(1, (now - slowdownStart) / slowdownMs);
        temp = Math.floor(400 - 50 * (1 - p) ** 2);
        swell(now);
      }
    }
    bar.style.setProperty('--p', Math.min(temp, 100) + '%');
    tempEl.textContent = temp;
    if (temp < 400) return requestAnimationFrame(frame);
    if (reduce) return exitLoader();
    function hold(at) {
      swell(at);
      if (at - now < holdMs) return requestAnimationFrame(hold);
      exitLoader();
    }
    requestAnimationFrame(hold);
  }
  requestAnimationFrame(frame);

  function exitLoader() {
    window.removeEventListener('resize', buildBar);
    setTimeout(() => {
      try {
        wipe();
      } catch (err) {
        // never leave the visitor stuck behind the loader
        console.error(err);
        loader.remove();
        document.documentElement.classList.add('ys-ready');
        window.dispatchEvent(new Event('ys-ready'));
      }
    }, reduce ? 0 : 740);
    if (!reduce) burst();
  }

  // ---- exit: chalkboard-eraser wipe ----
  const dark = loader.querySelector('.ys-loader-dark');
  function wipe() {
    const root = document.documentElement;
    const finish = () => {
      loader.remove(); // only the bare slab (page background) is left
      setTimeout(() => {
        smoke?.settle();
        root.classList.add('ys-ready'); // now the elements load in
        window.dispatchEvent(new Event('ys-ready'));
      }, reduce ? 0 : 550);
    };
    if (reduce) return finish();

    // The mask is made of thin horizontal strips, each its own CSS gradient, updated every frame.
    // (No canvas/data-URL masks: Safari decodes those asynchronously and skips frames.)
    const ROWS = 56, SWIPES = 12, G = ROWS / SWIPES;
    const SEG = window.innerWidth < 769 ? 150 : 115; // ms per swipe
    const SOFT = 7; // px of chalky fade on the leading edge
    const jit = Array.from({ length: ROWS }, () => rnd() * 0.16); // ragged front, per strip
    const rowH = 100 / ROWS;
    const MASK_SIZE = Array(ROWS).fill('100% ' + rowH + '%').join(',');
    const MASK_POS = Array.from({ length: ROWS }, (_, j) => '0 ' + ((j * rowH) / (100 - rowH)) * 100 + '%').join(',');
    dark.style.webkitMaskRepeat = dark.style.maskRepeat = 'no-repeat';
    dark.style.webkitMaskSize = dark.style.maskSize = MASK_SIZE;
    dark.style.webkitMaskPosition = dark.style.maskPosition = MASK_POS;

    const layer = (e, dir) => {
      if (e <= 0) return 'linear-gradient(#000,#000)';
      if (e >= 1) return 'linear-gradient(transparent,transparent)';
      const x = (e * 100).toFixed(2) + '%';
      return dir > 0
        ? 'linear-gradient(90deg,transparent ' + x + ',#000 calc(' + x + ' + ' + SOFT + 'px))'
        : 'linear-gradient(90deg,#000 calc(' + (100 - e * 100).toFixed(2) + '% - ' + SOFT + 'px),transparent ' + (100 - e * 100).toFixed(2) + '%)';
    };
    const ease = (x) => x * x * (3 - 2 * x);
    const t0 = performance.now();
    function step(now) {
      const t = Math.max(0, now - t0);
      const layers = [];
      let allDone = true;
      for (let j = 0; j < ROWS; j++) {
        const sw = Math.min(SWIPES - 1, Math.floor(j / G));
        const dir = sw % 2 === 0 ? 1 : -1;
        const p = ease(Math.min(Math.max((t - sw * SEG) / SEG, 0), 1));
        const e = Math.min(1, Math.max(0, p * 1.16 - jit[j]));
        if (e < 1) allDone = false;
        layers.push(layer(p >= 1 ? 1 : e, dir));
      }
      const m = layers.join(',');
      dark.style.webkitMaskImage = dark.style.maskImage = m;
      if (!allDone) return requestAnimationFrame(step);
      setTimeout(finish, 40);
    }
    requestAnimationFrame(step);
  }
}
