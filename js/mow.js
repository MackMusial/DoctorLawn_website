// The mowing stripe: one clip-path shared by page wipes and photo reveals.
// Columns are cut in alternating directions, each a beat behind the last.

const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const pct = n => `${Math.round(n * 100) / 100}%`;

// A comb: odd columns grow down from the top edge, even ones up from the bottom.
// Each row retraces its own edge, so the joining lines enclose no area. Both rows wind the
// same way; opposite windings would cancel where columns overlap and leave hairline gaps.
function comb(cols, progress) {
  const w = 100 / cols, down = [], up = [];
  for (let i = 0; i < cols; i++) {
    const h = progress(i) * 100, x0 = i * w, x1 = i === cols - 1 ? 100 : x0 + w + 0.06;
    if (i % 2) up.unshift([x1, 100], [x1, 100 - h], [x0, 100 - h], [x0, 100]);
    else down.push([x0, 0], [x0, h], [x1, h], [x1, 0]);
  }
  const points = [[0, 0], ...down, [0, 0], [0, 100], [100, 100], ...up, [0, 100]];
  return `polygon(nonzero, ${points.map(([x, y]) => `${pct(x)} ${pct(y)}`).join(', ')})`;
}

export function mowFrames(cols = 6, lag = 0.42, steps = 28) {
  return Array.from({ length: steps + 1 }, (_, s) => {
    const t = s / steps;
    return { clipPath: comb(cols, i => ease(Math.min(1, Math.max(0, (t - (i / Math.max(1, cols - 1)) * lag) / (1 - lag))))) };
  });
}
