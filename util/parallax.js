// The lettering and buffet photographs loop horizontally in normal document flow.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const BASE = 50;        // px/s at |speed| = 1 on a 1440px-wide screen
const BOOST = 0.55;     // extra px/s per px/s of scroll velocity
const BOOST_MAX = 1600; // cap on the scroll boost, px/s
const EASE = 0.08;      // how fast the boost follows the scroll velocity (per frame)

const rows = [...document.querySelectorAll('[data-parallax-x]')].map((el) => ({
  el,
  host: el.closest('[data-parallax-host]') || el,
  dir: Math.sign(parseFloat(el.dataset.parallaxX || 0)) || 1,
  mag: Math.abs(parseFloat(el.dataset.parallaxX || 0)) || 1,
  pos: 0,
  period: 0,
}));

function measure() {
  rows.forEach((r) => {
    const kids = r.el.children;
    if (kids.length < 2) return;
    const repeat = r.el.classList.contains('dish-row-track') ? kids.length / 2 : 2;
    r.period = kids[repeat] ? kids[repeat].offsetLeft - kids[0].offsetLeft : 0;
  });
}

if (!reduceMotion.matches && rows.length) {
  // Repeat the full set of dishes so the track can wrap without a gap.
  document.querySelectorAll('.dish-row-track').forEach((track) => {
    for (const img of [...track.children]) {
      const copy = img.cloneNode(true);
      copy.removeAttribute('loading');
      track.appendChild(copy);
    }
  });
  let lastY = window.scrollY;
  let last = performance.now();
  let boost = 0;

  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  document.fonts?.ready.then(measure);

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const y = window.scrollY;
    const vel = dt > 0 ? Math.abs(y - lastY) / dt : 0;
    lastY = y;
    boost += (Math.min(vel * BOOST, BOOST_MAX) - boost) * EASE;
    if (boost < 0.5) boost = 0;

    const vh = window.innerHeight;
    const scale = window.innerWidth / 1440;
    rows.forEach((r) => {
      if (!r.period) return;
      const rect = r.host.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return; // off screen: leave it be
      r.pos += r.dir * (BASE * r.mag * scale + boost * r.mag) * dt;
      // wrap into [-period, 0) so the loop is seamless
      const p = (((r.pos % r.period) + r.period) % r.period) - r.period;
      r.el.style.setProperty('--px', `${p.toFixed(1)}px`);
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
