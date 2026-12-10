/* Иконки приложения: тетрадь с сочинением на столе, рядом ручка.
   Запуск из корня репозитория: node build/make-icons.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const root = path.resolve(__dirname, '..');
const f64 = n => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'assets/fonts', n)).toString('base64');
const scribble = (x, y, w, seed) => { // «неразборчивый почерк»
  let d = `M${x} ${y}`, cx = x; let i = 0;
  while (cx < x + w - 6) { const s = 5 + ((i * 7 + seed * 3) % 6); cx += s; d += ` q${s / 2} ${-4 - (i + seed) % 3} ${s} 0`; i++; }
  return d;
};
const lines = (x, y0, w, n, gap, skip = []) => Array.from({ length: n }, (_, i) =>
  `<line x1="${x}" y1="${y0 + i * gap}" x2="${x + w}" y2="${y0 + i * gap}" stroke="#DCD3E6" stroke-width="1.6"/>`).join('');
const writing = (x, y0, w, n, gap, seed, skip = []) => Array.from({ length: n }, (_, i) => skip.includes(i) ? '' :
  `<path d="${scribble(x + 2, y0 + i * gap - 4, w * (i === n - 1 ? .5 : (0.82 + ((i + seed) % 3) * .06)) - 4, i + seed)}" fill="none" stroke="#8E7BA0" stroke-width="2" stroke-linecap="round" opacity=".75"/>`).join('');
const svg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
<defs>
 <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E1E4"/><stop offset=".5" stop-color="#F6E7D6"/><stop offset="1" stop-color="#E4EFD9"/></linearGradient>
 <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#7A3550" flood-opacity=".22"/></filter>
 <filter id="sh2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#7A3550" flood-opacity=".25"/></filter>
</defs>
<rect width="512" height="512" fill="url(#desk)"/>
<g transform="translate(256 256) scale(S) translate(-266 -276)">
 <g transform="rotate(-5 256 250)">
  <rect x="62" y="132" width="388" height="262" rx="14" fill="#C9B6E4" filter="url(#sh)"/>
  <path d="M70 140 H256 V386 H70 Q64 386 64 380 V146 Q64 140 70 140Z" fill="#FFFDF8"/>
  <path d="M256 140 H442 Q448 140 448 146 V380 Q448 386 442 386 H256Z" fill="#FFFBF2"/>
  <rect x="252" y="140" width="8" height="246" fill="#EFE7DA"/><line x1="256" y1="140" x2="256" y2="386" stroke="#D9CCBA" stroke-width="1.5"/>
  ${lines(82, 190, 160, 8, 24)}${lines(272, 190, 160, 8, 24)}
  ${writing(82, 190, 160, 8, 24, 1)}
  ${writing(272, 214, 160, 7, 24, 4, [])}
  <text x="272" y="178" font-family="Lora" font-weight="600" font-size="26" fill="#7A3550">Сочинение</text>
  <line x1="272" y1="190" x2="432" y2="190" stroke="#DCD3E6" stroke-width="1.6"/>
  <path d="M104 352 c-10-8-18-16-18-24 a9 9 0 0 1 18-3 a9 9 0 0 1 18 3 c0 8-8 16-18 24z" transform="translate(115 -10) scale(.9)" fill="#F2B6C4"/>
  <rect x="120" y="128" width="40" height="22" rx="3" fill="#F8D98F" opacity=".9" transform="rotate(-3 140 140)"/>
 </g>
 <g transform="translate(404 392) rotate(-38)" filter="url(#sh2)">
  <rect x="-14" y="-92" width="28" height="170" rx="10" fill="#9FD3C4"/>
  <rect x="-14" y="-92" width="28" height="30" rx="10" fill="#7FBFAE"/>
  <rect x="-14" y="-52" width="28" height="7" fill="#F7EFE0"/>
  <path d="M-14 78 L14 78 L0 118 Z" fill="#F4E4C8"/><path d="M-4 104 L4 104 L0 118Z" fill="#7A3550"/>
  <rect x="-3" y="-82" width="6" height="64" rx="3" fill="#7FBFAE" opacity=".0"/>
 </g>
</g></svg>`;
const page = (size, pad) => `<!doctype html><html><head><style>
@font-face{font-family:'Lora';font-weight:400 700;src:url(${f64('Lora-normal-cyrillic.woff2')}) format('woff2')}
html,body{margin:0;width:${size}px;height:${size}px;overflow:hidden}
</style></head><body>${svg().replace('scale(S)', `scale(${pad})`)}</body></html>`;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  for (const [name, size, pad] of [['icon-512.png', 512, .92], ['icon-192.png', 192, .92], ['apple-touch-icon.png', 180, .92], ['icon-maskable-512.png', 512, .74]]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(page(size, pad)); await p.evaluate(() => document.fonts.load('600 26px Lora', 'Сочинение')); await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(root, 'assets/icons', name) });
  }
  await b.close(); console.log('icons ok');
})();
