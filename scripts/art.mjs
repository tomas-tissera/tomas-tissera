// Generates the static artwork: hero, stack marquee and project cards.
// Usage: node scripts/art.mjs
import { readFileSync } from 'node:fs';
import { save, svg } from './theme.mjs';

const shapes = JSON.parse(readFileSync(new URL('./shapes.json', import.meta.url)));

// ---------------------------------------------------------------- hero

const chat = [
  { me: false, w: 160, lines: ["Hi! Who's this?"] },
  { me: true, w: 262, lines: ["I'm Tomás, a full-stack dev", 'from Córdoba, Argentina'] },
  { me: false, w: 260, lines: ['What are you working on?'] },
  { me: true, w: 268, lines: ['Sherpa, an AI + WhatsApp', 'CRM for insurance brokers'] },
  { me: false, w: 222, lines: ['Can I see some code?'] },
  { me: true, w: 214, lines: ['Sure, keep scrolling'], arrow: true },
];
const words = ['chatbots', 'backends', 'interfaces', 'integrations'];

const heroCss = (c) => `
.l{animation:drop .7s cubic-bezier(.2,1.5,.4,1) both}
@keyframes drop{from{transform:translateY(-70px) rotate(-8deg);opacity:0}}
.m{animation:pop .4s cubic-bezier(.2,1.4,.4,1) both;transform-box:fill-box}
.in{transform-origin:0 100%}.out{transform-origin:100% 100%}
@keyframes pop{from{transform:scale(.6);opacity:0}}
.ty{opacity:0;animation:ty 1.1s linear both}
@keyframes ty{0%,100%{opacity:0}10%,95%{opacity:1}}
.dot{animation:dot .6s ease-in-out infinite alternate}
@keyframes dot{to{transform:translateY(-5px)}}
.on{animation:on 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes on{from{transform:scale(1);opacity:.7}to{transform:scale(2.6);opacity:0}}
.w{opacity:0;animation:word ${words.length * 2.2}s infinite}
@keyframes word{0%{opacity:0;transform:translateY(22px)}3%,22%{opacity:1;transform:none}25%,100%{opacity:0;transform:translateY(-22px)}}
.ar{animation:ar .7s ease-in-out infinite alternate}@keyframes ar{to{transform:translateY(6px)}}
.blob{animation:blob 14s ease-in-out infinite alternate}@keyframes blob{to{transform:translate(50px,-36px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.w0{opacity:1}}`;

function name(x, y, scale, c) {
  const row = (letters, dy, fill, from) =>
    letters.map((d, i) => `<g class="l" style="animation-delay:${(from + i * 0.07).toFixed(2)}s"><path d="${d}" transform="translate(0 ${dy})" fill="${fill}"/></g>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${scale})">${row(shapes.name.first, 0, c.text, 0.1)}${row(shapes.name.last, 88, c.coral, 0.45)}</g>`;
}

function rotator(x, y, c) {
  return `<text x="${x}" y="${y}" font-size="25" fill="${c.text}">I build</text>` +
    words.map((w, i) => `<text class="w w${i}" style="animation-delay:${(i * 2.2).toFixed(1)}s" x="${x + 84}" y="${y}" font-size="25" font-weight="700" fill="${c.text}">${w}</text>`).join('');
}

function phone(x, y, w, h, c) {
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${c.bg}" stroke="${c.peach}" stroke-width="2"/>`;
  out += `<circle cx="${x + 38}" cy="${y + 36}" r="19" fill="${c.coral}"/><path d="M${x + 32} ${y + 28}l-8 8 8 8M${x + 44} ${y + 28}l8 8-8 8" fill="none" stroke="${c.cream}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  out += `<text x="${x + 70}" y="${y + 33}" font-size="19" font-weight="700" fill="${c.text}">Tomás</text><circle class="on" cx="${x + 75}" cy="${y + 47}" r="4.5" fill="${c.coral}"/><circle cx="${x + 75}" cy="${y + 47}" r="4.5" fill="${c.coral}"/><text x="${x + 86}" y="${y + 52}" font-size="15" fill="${c.text}">online</text>`;
  out += `<path d="M${x} ${y + 72}h${w}" stroke="${c.peach}" stroke-width="2"/>`;
  let cy = y + 88, t = 1.2;
  for (const m of chat) {
    const bh = 18 + m.lines.length * 25;
    const bx = m.me ? x + 16 : x + w - 16 - m.w;
    if (m.me) {
      out += `<g class="ty" style="animation-delay:${t.toFixed(1)}s"><rect x="${bx}" y="${cy}" width="74" height="43" rx="18" fill="${c.peach}"/>${[0, 1, 2].map((i) => `<circle class="dot" style="animation-delay:${i * 0.15}s" cx="${bx + 21 + i * 16}" cy="${cy + 24}" r="4.5" fill="${c.brown}"/>`).join('')}</g>`;
      t += 1.1;
    }
    out += `<g class="m ${m.me ? 'in' : 'out'}" style="animation-delay:${t.toFixed(1)}s"><rect x="${bx}" y="${cy}" width="${m.w}" height="${bh}" rx="18" fill="${m.me ? c.peach : c.terracotta}"/>`;
    out += m.lines.map((l, i) => `<text x="${bx + 16}" y="${cy + 28 + i * 25}" font-size="19" fill="${m.me ? c.brown : c.cream}">${l}</text>`).join('');
    if (m.arrow) out += `<path class="ar" d="M${bx + m.w + 20} ${cy + 10}v18m-8-8 8 8 8-8" fill="none" stroke="${c.coral}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += '</g>';
    cy += bh + 10;
    t += m.me ? 1.3 : 0.7;
  }
  return out;
}

const heroMeta = {
  title: 'Tomás Tissera, full-stack developer',
  desc: 'An animated chat. Tomás introduces himself as a full-stack developer from Córdoba, Argentina, working on Sherpa, an AI and WhatsApp CRM for insurance brokers.',
};
const frame = (w, h, c, blobs) =>
  `<defs><clipPath id="f"><rect width="${w}" height="${h}" rx="22"/></clipPath></defs><g clip-path="url(#f)"><rect width="${w}" height="${h}" fill="${c.bg}"/>${blobs}</g>`;

save('hero', (c) => svg({ w: 840, h: 512, ...heroMeta, css: heroCss(c), body:
  frame(840, 512, c, `<circle class="blob" cx="40" cy="520" r="130" fill="${c.peach}" opacity=".22"/><circle class="blob" style="animation-duration:19s" cx="270" cy="20" r="80" fill="${c.coral}" opacity=".2"/>`) +
  name(36, 202, 0.92, c) + rotator(38, 338, c) + phone(400, 24, 412, 464, c) }));

save('hero-mobile', (c) => svg({ w: 420, h: 742, ...heroMeta, css: heroCss(c), body:
  frame(420, 742, c, `<circle class="blob" cx="340" cy="90" r="100" fill="${c.peach}" opacity=".2"/>`) +
  name(26, 100, 0.9, c) + rotator(28, 230, c) + phone(12, 264, 396, 464, c) }));

// ------------------------------------------------------------- marquee

const rows = [
  [['typescript', 'TypeScript', 101], ['react', 'React', 54], ['nextdotjs', 'Next.js', 66], ['nodedotjs', 'Node.js', 72], ['express', 'Express', 72], ['mongodb', 'MongoDB', 96], ['redis', 'Redis', 52]],
  [['python', 'Python', 66], ['django', 'Django', 66], ['playwright', 'Playwright', 95], ['langchain', 'LangChain', 96], ['amazonaws', 'AWS', 44], ['firebase', 'Firebase', 80], ['tailwindcss', 'Tailwind', 78]],
];

save('stack', (c) => {
  let css = '', body = '';
  rows.forEach((row, r) => {
    let x = 0;
    let strip = '';
    for (const [icon, label, tw] of row) {
      const w = tw + 74, hot = (r + row.findIndex((i) => i[0] === icon)) % 3 === 0;
      strip += `<g transform="translate(${x} 0)"><rect width="${w}" height="50" rx="25" fill="${hot ? c.peach : c.bg}" stroke="${c.peach}" stroke-width="2"/><path transform="translate(18 13)" d="${shapes.icons[icon]}" fill="${hot ? c.brown : c.coral}"/><text x="54" y="32" font-size="20" font-weight="600" fill="${hot ? c.brown : c.text}">${label}</text></g>`;
      x += w + 12;
    }
    css += `.r${r}{animation:r${r} ${26 + r * 6}s linear infinite}@keyframes r${r}{from{transform:translateX(${r ? -x : 0}px)}to{transform:translateX(${r ? 0 : -x}px)}}`;
    body += `<g transform="translate(2 ${2 + r * 62})"><g class="r${r}">${[0, 1].map((k) => `<g transform="translate(${k * x} 0)">${strip}</g>`).join('')}</g></g>`;
  });
  css += '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  const fade = `<defs><linearGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="k"><rect width="840" height="118" fill="url(#g)"/></mask></defs>`;
  return svg({ w: 840, h: 118, title: 'Tech stack', desc: rows.flat().map((i) => i[1]).join(', '), css, body: `${fade}<g mask="url(#k)">${body}</g>` });
});

// --------------------------------------------------------------- cards

function card(file, title, lines, tech, css, scene) {
  save(file, (c) => svg({ w: 270, h: 310, title, desc: `${lines.join(' ')}. ${tech}`,
    css: `${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`,
    body: `<rect x="1" y="1" width="268" height="308" rx="20" fill="${c.bg}" stroke="${c.peach}" stroke-width="2"/><defs><clipPath id="s"><rect x="12" y="12" width="246" height="146" rx="12"/></clipPath></defs><g clip-path="url(#s)"><rect x="12" y="12" width="246" height="146" fill="${c.peach}"/>${scene(c)}</g>` +
      `<text x="18" y="190" font-size="19" font-weight="700" fill="${c.text}">${title}</text>` +
      lines.map((l, i) => `<text x="18" y="${216 + i * 21}" font-size="15.5" fill="${c.text}">${l}</text>`).join('') +
      `<text x="18" y="290" font-size="14" font-weight="600" fill="${c.line}">${tech}</text>` }));
}

// Order tickets hop from "waiting" to "cooking" to "ready".
card('card-comandas', 'GestorComandas', ['Restaurant orders in real time,', 'from the table to the kitchen'], 'React · Firebase · Zustand',
  `.k{animation:k 7.5s cubic-bezier(.6,0,.3,1) infinite}@keyframes k{0%{transform:translate(0,-150px)}8%,30%{transform:none}38%,62%{transform:translate(78px,0)}70%,90%{transform:translate(156px,0)}98%,100%{transform:translate(156px,-150px)}}
.ok{animation:ok 7.5s infinite}@keyframes ok{0%,70%{opacity:0}74%,100%{opacity:1}}`,
  (c) => [0, 1, 2].map((i) => `<rect x="${22 + i * 78}" y="26" width="70" height="120" rx="10" fill="${c.cream}" opacity=".55"/><rect x="${32 + i * 78}" y="36" width="${[34, 42, 28][i]}" height="6" rx="3" fill="${c.terracotta}"/>`).join('') +
    [0, 1, 2].map((i) => `<g class="k" style="animation-delay:${-i * 2.5}s"><rect x="28" y="${52 + i * 31}" width="58" height="26" rx="6" fill="${[c.coral, c.terracotta, c.brown][i]}"/><path d="M36 ${61 + i * 31}h26M36 ${69 + i * 31}h17" stroke="${c.cream}" stroke-width="3" stroke-linecap="round"/><path class="ok" style="animation-delay:${-i * 2.5}s" d="M68 ${65 + i * 31}l4 4 7-8" fill="none" stroke="${c.cream}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`).join(''));

// A quote fills in line by line, then gets its total and a stamp.
card('card-presupuestos', 'Gestor-Presupuestos', ['Quotes with automatic totals,', 'exported to PDF or Word'], 'React · Firebase · Bootstrap',
  `.q{animation:q 6s infinite both;transform-box:fill-box;transform-origin:0 50%}@keyframes q{0%{transform:scaleX(0)}10%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.st{animation:st 6s infinite both;transform-box:fill-box;transform-origin:center}@keyframes st{0%,52%{transform:scale(2.4);opacity:0}58%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.pg{animation:pg 6s ease-in-out infinite}@keyframes pg{50%{transform:translateY(-4px)}}`,
  (c) => `<g class="pg"><path d="M83 24h80l24 24v124H83z" fill="${c.cream}"/><path d="M163 24v24h24z" fill="${c.coral}"/><path d="M95 42h36" stroke="${c.brown}" stroke-width="7" stroke-linecap="round"/>` +
    [0, 1, 2].map((i) => `<g class="q" style="animation-delay:${0.4 + i * 0.5}s"><path d="M95 ${64 + i * 16}h${[44, 34, 50][i]}M160 ${64 + i * 16}h15" stroke="${c.peach}" stroke-width="6" stroke-linecap="round"/></g>`).join('') +
    `<g class="q" style="animation-delay:2.1s"><rect x="92" y="114" width="86" height="20" rx="5" fill="${c.terracotta}"/><path d="M100 124h22M148 124h22" stroke="${c.cream}" stroke-width="4" stroke-linecap="round"/></g></g>` +
    `<g class="st"><circle cx="196" cy="122" r="21" fill="${c.coral}"/><path d="M186 122l7 8 13-15" fill="none" stroke="${c.cream}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`);

// Boxes drop onto the shelves and leave as sales.
const boxes = [[34, 44, 0], [72, 44, 1], [110, 44, 2], [148, 44, 0], [186, 44, 1], [53, 98, 1], [91, 98, 0], [129, 98, 2], [167, 98, 0]];
card('card-stock', 'Gestor-Stock', ['Products, sales and customers,', 'with roles for each employee'], 'Django · SQLite · Bootstrap',
  `.b{animation:b 8s infinite both}@keyframes b{0%{transform:translateY(-150px);animation-timing-function:cubic-bezier(.5,0,1,.6)}7%{transform:none}9%{transform:translateY(-6px)}11%,80%{transform:none;opacity:1;animation-timing-function:ease-in}88%,100%{transform:translateX(250px);opacity:1}}`,
  (c) => boxes.map(([x, y, k], i) => `<g class="b" style="animation-delay:${(i * 0.32).toFixed(2)}s"><rect x="${x}" y="${y}" width="32" height="32" rx="5" fill="${[c.coral, c.terracotta, c.brown][k]}"/><path d="M${x + 16} ${y}v11" stroke="${c.cream}" stroke-width="6"/></g>`).join('') +
    `<path d="M24 80h222M24 134h222" stroke="${c.cream}" stroke-width="7" stroke-linecap="round"/>`);
