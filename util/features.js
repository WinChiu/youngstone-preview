import { stopSmoothScroll } from './smooth-scroll.js?v=3';
import { rollReveal } from './roller.js?v=10';
import { stampPuffs } from './puffs.js';

const section = document.querySelector('.ys-features');
const stage = section.querySelector('.ys-stage');
const dishes = [...stage.querySelectorAll('.ys-feature')];
const menu = document.getElementById('ys-menu');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(any-pointer: coarse)');
const lengthInScreens = 2.6;
const entry = 0.8;
const reverseGap = 0.06;
let current = -1;
let transition;
let impact;
let touchLocked = false;
let swipe;
let lastTouchWheel = -Infinity;

function stamp(dish) {
  const badge = dish?.querySelector('.ys-usda, .ys-popular');
  if (!badge || reduced.matches || badge.classList.contains('is-stamped')) return;
  badge.classList.add('is-stamped');
  impact = setTimeout(() => {
    if (dish === dishes[current]) stampPuffs(badge, { count: 12, size: 26, reach: 36 });
  }, 300);
}

function show(top, underneath) {
  stage.classList.toggle('is-visible', !!top);
  dishes.forEach(dish => {
    dish.classList.toggle('is-current', dish === top);
    dish.classList.toggle('is-underpaint', dish === underneath);
    if (dish !== top && dish !== underneath) {
      dish.querySelector('.is-stamped')?.classList.remove('is-stamped');
    }
    dish.inert = dish !== top;
  });
}

function lockTouchPage(locked) {
  touchLocked = locked;
  document.documentElement.classList.toggle('ys-pager-open', locked);
  if (!locked) swipe = undefined;
}

function touchEntryDistance(bounds) {
  return bounds.height * 0.45;
}

// Native scrolling only enters the pager. Once open, its own inputs turn the pages.
function syncTouchDishes() {
  if (touchLocked) return;
  const bounds = section.getBoundingClientRect();
  if (bounds.top > touchEntryDistance(bounds)) {
    current = -1;
    return;
  }
  if (menu.getBoundingClientRect().top <= 1) {
    current = dishes.length;
    return;
  }
  lockTouchPage(true);
  reveal(current === dishes.length ? dishes.length - 1 : 0);
}

function finishReveal(next) {
  show(next);
  if (touchLocked && !next) lockTouchPage(false);
  stamp(next);
  sync();
}

// Down paints the next dish over the previous one. Up removes that same layer.
// The stage itself is masked only at the two ends of the sequence.
function reveal(index) {
  if (index === current || transition) return;
  stopSmoothScroll();
  clearTimeout(impact);
  const from = current;
  current = index;
  const previous = dishes[from];
  const next = dishes[index];
  if (reduced.matches || (!previous && !next)) {
    // The desktop scroll handler already owns the immediate update.
    if (touch.matches) finishReveal(next);
    else show(next);
    return;
  }

  const between = previous && next;
  const back = index < from;
  const top = between ? (back ? previous : next) : next || previous;
  const underneath = between ? (back ? next : previous) : null;
  show(top, underneath);
  const atMenu = index === dishes.length || from === dishes.length;
  const roll = rollReveal(between ? top : stage, atMenu, between ? back : !next, touch.matches ? 90 : 180);
  transition = roll;
  roll.onfinish = () => {
    roll.cancel();
    transition = null;
    finishReveal(next);
  };
}

function syncDishes() {
  if (transition) return;
  const bounds = section.getBoundingClientRect();
  const step = bounds.height / lengthInScreens;
  if (bounds.top > step * (current < 0 ? entry : entry + reverseGap)) {
    reveal(-1);
    return;
  }
  // Allow for subpixel scroll rounding when the menu reaches the viewport top.
  if (bounds.bottom <= (current === dishes.length ? step * reverseGap : 1)) {
    reveal(dishes.length);
    return;
  }
  // Also support dragging the scrollbar, deep links, and viewport changes.
  const position = -bounds.top / step;
  if (dishes[current] && Math.abs(position - current) < 0.54) return;
  reveal(Math.max(0, Math.min(dishes.length - 1, Math.round(position))));
}

// Move the native scrollbar to the matching stop in one step. The sticky
// photograph stays at y=0, including when returning from the menu.
function advance(direction) {
  if (transition || !dishes[current]) return;
  const index = current + direction;
  const bounds = section.getBoundingClientRect();
  if (touch.matches) {
    // Only the two exits move the document, while the fixed stage still covers it.
    if (!dishes[index]) {
      const top = index < 0 ? bounds.top - touchEntryDistance(bounds) - 24
        : menu.getBoundingClientRect().top;
      window.scrollBy({ top, behavior: 'instant' });
    }
    reveal(index);
    return;
  }

  const step = bounds.height / lengthInScreens;
  const offset = index < 0 ? -(entry + 2 * reverseGap) * step
    : index === dishes.length ? bounds.height
    : index * step;
  window.scrollBy({ top: bounds.top + offset, behavior: 'instant' });
  reveal(index);
}

function handles(event) {
  return !event.defaultPrevented && event.cancelable &&
    (touch.matches ? touchLocked : transition || dishes[current]);
}

window.addEventListener('wheel', event => {
  if (event.defaultPrevented || !event.cancelable || event.ctrlKey || !event.deltaY ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (touch.matches) {
    const sameGesture = event.timeStamp - lastTouchWheel < 180;
    if (!touchLocked && !sameGesture) return;
    lastTouchWheel = event.timeStamp;
    event.preventDefault();
    if (!sameGesture) advance(Math.sign(event.deltaY));
    return;
  }
  if (!handles(event)) return;
  event.preventDefault();
  advance(Math.sign(event.deltaY));
}, { capture: true, passive: false });

window.addEventListener('keydown', event => {
  if (!handles(event) || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target.closest('input, textarea, select, button, [contenteditable]')) return;
  const directions = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': event.shiftKey ? -1 : 1 };
  if (!Object.hasOwn(directions, event.key)) return;
  event.preventDefault();
  if (!event.repeat) advance(directions[event.key]);
});

stage.addEventListener('touchstart', event => {
  const finger = event.touches[0];
  swipe = touchLocked && !transition && event.touches.length === 1
    ? { id: finger.identifier, x: finger.clientX, y: finger.clientY }
    : undefined;
}, { passive: true });

stage.addEventListener('touchmove', event => {
  if (!swipe || event.touches.length !== 1 || !event.cancelable) return;
  const finger = event.touches[0];
  if (Math.abs(swipe.y - finger.clientY) > Math.abs(swipe.x - finger.clientX)) {
    event.preventDefault();
  }
}, { passive: false });

stage.addEventListener('touchcancel', () => { swipe = undefined; }, { passive: true });

stage.addEventListener('touchend', event => {
  const start = swipe;
  swipe = undefined;
  if (!start || event.touches.length) return;
  const finger = [...event.changedTouches].find(point => point.identifier === start.id);
  if (!finger) return;
  const distance = start.y - finger.clientY;
  if (Math.abs(distance) >= 28 && Math.abs(distance) > Math.abs(start.x - finger.clientX)) {
    advance(Math.sign(distance));
  }
}, { passive: true });

function sync() {
  if (touch.matches) syncTouchDishes();
  else syncDishes();
}

function resetPager() {
  transition?.cancel();
  clearTimeout(impact);
  transition = null;
  current = -1;
  lastTouchWheel = -Infinity;
  lockTouchPage(false);
  show();
}

function updateInputMode() {
  resetPager();
  section.classList.toggle('is-touch-pager', touch.matches);
  sync();
}

// A page anchor can leave the pager even when its destination is already the current hash.
document.addEventListener('click', event => {
  if (touchLocked && !event.defaultPrevented && !event.ctrlKey && !event.metaKey &&
      !event.shiftKey && !event.altKey && event.target.closest('a[href^="#"]')) resetPager();
});
window.addEventListener('hashchange', () => {
  if (touchLocked) resetPager();
  sync();
});

section.classList.add('is-interactive');
updateInputMode();
window.addEventListener('scroll', sync, { passive: true });
new ResizeObserver(sync).observe(section);
touch.addEventListener('change', updateInputMode);
reduced.addEventListener('change', sync);
