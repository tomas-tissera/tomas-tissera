// Turns the public contribution calendar into a looping game of Breakout.
// Usage: node scripts/breakout.mjs [username]
import { save, svg } from './theme.mjs';

const user = process.argv[2] ?? 'tomas-tissera';
const res = await fetch(`https://github.com/users/${user}/contributions`);
if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
const html = await res.text();

const cells = [...html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)].map(([td]) => {
  const [, row, col] = td.match(/contribution-day-component-(\d+)-(\d+)/);
  return { row: +row, col: +col, level: +td.match(/data-level="(\d)"/)[1] };
});
if (cells.length < 300) throw new Error(`Expected a year of contributions, found ${cells.length} days`);
const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];

const W = 840, H = 300, LOOP = 45, PITCH = 15, SIZE = 12, R = 6, SPEED = 520, PADDLE = 92, FLOOR = 254;
const left = (W - 53 * PITCH + (PITCH - SIZE)) / 2, top = 20;
for (const c of cells) Object.assign(c, { x: left + c.col * PITCH, y: top + c.row * PITCH });

// Seeded so that the same calendar always gives the same game.
let seed = 20240624;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const bricks = cells.filter((c) => c.level > 0);
const path = [], landings = [];
let x = W / 2, y = FLOOR - R, vx = SPEED * 0.45, vy = -Math.sqrt(SPEED ** 2 - vx ** 2);
const dt = 1 / 240, END = LOOP * 0.95;
path.push([0, x, y]);
landings.push([0, x]);
for (let t = 0; t < END; t += dt) {
  const px = x, py = y;
  x += vx * dt;
  y += vy * dt;
  let turned = false;
  if (x < R + 4 || x > W - R - 4) { vx = -vx; x = px; turned = true; }
  if (y < R + 4) { vy = Math.abs(vy); y = py; turned = true; }
  if (y > FLOOR - R) {
    // Aim at a surviving brick, keeping the shot reasonably steep.
    const alive = bricks.filter((b) => !b.hit);
    const target = alive[Math.floor(random() * alive.length)] ?? { x: W / 2, y: top };
    const angle = Math.max(-1.05, Math.min(1.05, Math.atan2(target.x - x, y - target.y)));
    vx = SPEED * Math.sin(angle);
    vy = -SPEED * Math.cos(angle);
    y = FLOOR - R;
    landings.push([t, x]);
    turned = true;
  }
  const b = bricks.find((k) => !k.hit && x > k.x - R && x < k.x + SIZE + R && y > k.y - R && y < k.y + SIZE + R);
  if (b) {
    b.hit = t;
    if (px <= b.x - R || px >= b.x + SIZE + R) vx = -vx; else vy = -vy;
    x = px; y = py;
    turned = true;
  }
  if (turned) path.push([t, x, y]);
}
path.push([END, x, y]);

const pct = (t) => +((t / LOOP) * 100).toFixed(3);
const n = (v) => +v.toFixed(1);
const ball = path.map(([t, a, b]) => `${pct(t)}%{transform:translate(${n(a)}px,${n(b)}px)}`).join('');
const clampPaddle = (v) => n(Math.max(4, Math.min(W - PADDLE - 4, v - PADDLE / 2)));
const paddle = landings.map(([t, a]) => `${pct(t)}%{transform:translateX(${clampPaddle(a)}px)}`).join('');

save('breakout', (c) => {
  const dark = c.bg === c.brown;
  const fill = dark ? [c.peach, c.terracotta, c.coral, c.peach, c.cream] : [c.peach, c.peach, c.coral, c.terracotta, c.brown];
  let css = `.ball{animation:ball ${LOOP}s linear infinite}@keyframes ball{${ball}}.pad{animation:pad ${LOOP}s ease-in-out infinite}@keyframes pad{${paddle}}.a{transform-box:fill-box;transform-origin:center}`;
  let grid = '';
  cells.forEach((k, i) => {
    const rect = `x="${n(k.x)}" y="${k.y}" width="${SIZE}" height="${SIZE}" rx="3"`;
    grid += `<rect ${rect} fill="${fill[0]}" opacity=".18"/>`;
    if (!k.level) return;
    if (k.hit) css += `.a${i}{animation:a${i} ${LOOP}s linear infinite}@keyframes a${i}{0%,${pct(k.hit)}%{transform:none;opacity:1}${pct(k.hit + 0.12)}%{transform:scale(1.7);opacity:.8}${pct(k.hit + 0.35)}%,96%{transform:scale(0);opacity:0}99%,100%{transform:none;opacity:1}}`;
    grid += `<rect ${k.hit ? `class="a a${i}" ` : ''}${rect} fill="${fill[k.level]}"/>`;
  });
  css += '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  return svg({ w: W, h: H, title: 'Breakout played on my contribution graph', desc: `A ball breaks the squares of my GitHub calendar${total ? `, ${total} contributions in the last year` : ''}.`, css,
    body: `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="${c.bg}" stroke="${c.peach}" stroke-width="2"/>${grid}` +
      `<g class="pad" style="transform:translateX(374px)"><rect y="${FLOOR}" width="${PADDLE}" height="10" rx="5" fill="${c.coral}"/></g><g class="ball" style="transform:translate(420px,248px)"><circle r="${R}" fill="${c.text}"/></g>` +
      (total ? `<text x="24" y="284" font-size="15" fill="${c.text}"><tspan font-weight="700">${total}</tspan> contributions in the last year</text>` : '') });
});
console.log(`${bricks.filter((b) => b.hit).length} of ${bricks.length} bricks broken, ${total} contributions`);
