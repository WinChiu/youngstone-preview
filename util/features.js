import { stopSmoothScroll } from './smooth-scroll.js?v=3';
import { rollReveal } from './roller.js?v=10';
import { stampPuffs } from './puffs.js';

const section = document.querySelector('.ys-features');
const stage = section.querySelector('.ys-stage');
const dishes = [...stage.querySelectorAll('.ys-feature')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(any-pointer: coarse)');
const lengthInScreens = 2.6;
const entry = 0.8;
const reverseGap = 0.06;
const touchBrushes = [
  { start: -entry, end: -0.2, top: dishes[0], target: stage },
  ...dishes.slice(1).map((dish, index) => ({
    start: index + 0.22,
    end: index + 0.78,
    top: dish,
    underneath: dishes[index],
    target: dish,
  })),
  { start: 2.08, end: lengthInScreens, top: dishes.at(-1), target: stage, erase: true },
];
let current = -1;
let transition;
let impact;
let activeBrush;
let touchDish;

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

// The scroll position determines both layers and the brush position on every frame.
function syncTouchDishes() {
  const bounds = section.getBoundingClientRect();
  const position = -bounds.top / (bounds.height / lengthInScreens);
  const index = bounds.bottom <= 1 ? -1 : touchBrushes.findIndex(brush => position < brush.end);
  const upcoming = touchBrushes[index];
  const progress = upcoming ? (position - upcoming.start) / (upcoming.end - upcoming.start) : 1;
  const brush = progress > 0 && !reduced.matches ? upcoming : undefined;
  const settledIndex = index + (progress < 0.5 ? -1 : 0);
  const top = brush?.top ?? dishes[settledIndex];

  if (brush !== activeBrush || top !== touchDish) {
    activeBrush?.animation.cancel();
    activeBrush = brush;
    touchDish = top;
    show(top, brush?.underneath);
    if (brush) {
      brush.animation ??= rollReveal(brush.target, brush.erase, brush.erase, 90);
      brush.animation.pause();
    }
  }

  if (brush) {
    brush.animation.currentTime = progress * brush.animation.effect.getTiming().duration;
  }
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
    show(next);
    return;
  }

  const between = previous && next;
  const back = index < from;
  const top = between ? (back ? previous : next) : next || previous;
  const underneath = between ? (back ? next : previous) : null;
  show(top, underneath);
  const atMenu = index === dishes.length || from === dishes.length;
  const roll = rollReveal(between ? top : stage, atMenu, between ? back : !next);
  transition = roll;
  roll.onfinish = () => {
    show(next);
    roll.cancel();
    transition = null;
    stamp(next);
    syncDishes();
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
  const step = bounds.height / lengthInScreens;
  const offset = index < 0 ? -(entry + 2 * reverseGap) * step
    : index === dishes.length ? bounds.height
    : index * step;
  window.scrollBy({ top: bounds.top + offset, behavior: 'instant' });
  reveal(index);
}

function handles(event) {
  return !touch.matches && !event.defaultPrevented && event.cancelable &&
    (transition || dishes[current]);
}

window.addEventListener('wheel', event => {
  if (!handles(event) || event.ctrlKey || !event.deltaY ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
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

function sync() {
  if (touch.matches) syncTouchDishes();
  else syncDishes();
}

function updateInputMode() {
  transition?.cancel();
  activeBrush?.animation.cancel();
  clearTimeout(impact);
  transition = null;
  activeBrush = undefined;
  touchDish = undefined;
  current = -1;
  section.classList.toggle('is-scroll-linked', touch.matches);
  show();
  sync();
}

section.classList.add('is-interactive');
updateInputMode();
window.addEventListener('scroll', sync, { passive: true });
new ResizeObserver(sync).observe(section);
touch.addEventListener('change', updateInputMode);
reduced.addEventListener('change', sync);
