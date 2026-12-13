// A hard-edged roller. Each bristle exposes either the old or the new image,
// with no translucent strips. Both keyframes use the same irregular edge.
export function rollReveal(el, reverse = false, erase = false) {
  const rows = 180;
  const edge = [];
  let drift = 0;
  for (let i = 0; i <= rows; i++) {
    drift = drift * 0.88 + (Math.random() - 0.5) * 3;
    const streak = Math.random() ** 5 * 9;
    edge.push(Math.max(-14, Math.min(14, drift + Math.random() * 3 - streak)));
  }

  function mask(front) {
    const start = reverse ? 100 : 0;
    const points = [start + '% 0'];
    edge.forEach((offset, i) => {
      const x = reverse ? 100 - front - offset : front + offset;
      const y = i * 100 / rows;
      points.push(x.toFixed(2) + '% ' + y.toFixed(2) + '%');
      if (i < rows) points.push(x.toFixed(2) + '% ' + (y + 80 / rows).toFixed(2) + '%');
    });
    points.push(start + '% 100%');
    return 'polygon(' + points.join(',') + ')';
  }

  const roll = el.animate(
    [{ clipPath: mask(-15) }, { clipPath: mask(115) }],
    {
      duration: window.innerWidth < 769 ? 720 : 640,
      direction: erase ? 'reverse' : 'normal',
      easing: 'cubic-bezier(.36,.08,.56,.98)',
      fill: 'both',
    }
  );
  return roll;
}
