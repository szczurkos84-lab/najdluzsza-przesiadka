// Składa folder www: ta sama strona, ale z czcionkami w środku, żeby działała bez sieci.
import { readFileSync as r, writeFileSync as w, mkdirSync, existsSync, copyFileSync } from 'node:fs';
const face = (pkg, family, weight) => ['latin', 'latin-ext'].map(sub => {
  const css = r(`node_modules/@fontsource/${pkg}/${weight}.css`, 'utf8');
  const block = css.split('@font-face').find(b => b.includes(`${pkg}-${sub}-${weight}-normal.woff2`));
  if (!block) throw new Error(`Brak czcionki ${pkg} ${sub} ${weight}`);
  const range = /unicode-range:[^;}]+/.exec(block)?.[0] ?? '';
  const data = r(`node_modules/@fontsource/${pkg}/files/${pkg}-${sub}-${weight}-normal.woff2`).toString('base64');
  return `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format("woff2");${range}}`;
}).join('\n');
const fonts = [face('yeseva-one', 'Yeseva One', 400), ...[400, 600, 700].map(x => face('figtree', 'Figtree', x))].join('\n');
const html = r('index.html', 'utf8').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]+>/, () => `<style>${fonts}</style>`);
if (html.includes('fonts.googleapis.com')) throw new Error('Czcionki nie zostały podmienione');
const build = process.env.APP_N ? JSON.stringify({ v: `1.0.${process.env.APP_N}`, n: +process.env.APP_N, sig: process.env.APP_SIG || 'tymczasowy' }) : 'null';
if (!html.includes('/*BUILD*/null')) throw new Error('Brak miejsca na numer wersji');
mkdirSync('www', { recursive: true });
w('www/index.html', html.replace('/*BUILD*/null', () => build));
mkdirSync('assets', { recursive: true });
if (existsSync('icon.png')) copyFileSync('icon.png', 'assets/logo.png');
console.log('www gotowe', html.length);
