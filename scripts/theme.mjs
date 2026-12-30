import { mkdirSync, writeFileSync } from 'node:fs';

const cream = '#FFF5EE', coral = '#E8756C', terracotta = '#B5564A', peach = '#F4C2A1', brown = '#3A2520';

export const themes = {
  light: { bg: cream, text: brown, coral, terracotta, peach, brown, cream, line: terracotta },
  dark: { bg: brown, text: cream, coral, terracotta, peach, brown, cream, line: peach },
};

export const FONT = `font-family:"Segoe UI",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Helvetica,Arial,sans-serif`;

export function svg({ w, h, title, desc, css, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d"><title id="t">${title}</title><desc id="d">${desc}</desc><style>text{${FONT}}${css}</style>${body}</svg>\n`;
}

/** Writes `<name>-light.svg` and `<name>-dark.svg` from one render function. */
export function save(name, render) {
  mkdirSync('assets', { recursive: true });
  for (const [key, theme] of Object.entries(themes)) writeFileSync(`assets/${name}-${key}.svg`, render(theme));
}
