/* Иконки приложения: «Сочинение» рукописным шрифтом на пастельном фоне.
   Запуск из корня репозитория: node build/make-icons.js */
const { chromium } = require('playwright');
const path = require('path');
const root = path.resolve(__dirname, '..');
const fs = require('fs');
const f64 = n => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root,'assets/fonts',n)).toString('base64');
const page = (size, pad) => `<!doctype html><html><head><style>
@font-face{font-family:'Marck Script';src:url(${f64('MarckScript-normal-cyrillic.woff2')}) format('woff2')}
@font-face{font-family:'Lora';font-weight:400 700;src:url(${f64('Lora-normal-cyrillic.woff2')}) format('woff2')}
html,body{margin:0;width:${size}px;height:${size}px;overflow:hidden}
.bg{width:100%;height:100%;position:relative;background:
 radial-gradient(circle at 18% 20%,#F7DFE6 0,transparent 48%),
 radial-gradient(circle at 85% 18%,#DCEBF7 0,transparent 45%),
 radial-gradient(circle at 80% 85%,#E3F0D0 0,transparent 50%),
 radial-gradient(circle at 15% 88%,#FAEEC0 0,transparent 45%),#F5EFE4;
 display:flex;flex-direction:column;align-items:center;justify-content:center}
.w{font-family:'Marck Script';font-size:${size*0.205*pad}px;color:#7A3550;line-height:1;transform:rotate(-6deg);letter-spacing:.01em}
.line{width:${size*0.56*pad}px;height:${Math.max(2,size*0.012)}px;border-radius:9px;background:#C98AA0;opacity:.55;margin-top:${size*0.03*pad}px;transform:rotate(-6deg)}
.e{font-family:'Lora';font-weight:700;font-size:${size*0.085*pad}px;color:#5B48A6;letter-spacing:.18em;margin-top:${size*0.05*pad}px}
</style></head><body><div class="bg"><div class="w">Сочинение</div><div class="line"></div><div class="e">ЕГЭ</div></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  for (const [name, size, pad] of [['icon-512.png',512,1],['icon-192.png',192,1],['apple-touch-icon.png',180,1],['icon-maskable-512.png',512,.78]]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(page(size, pad)); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(root, 'assets/icons', name) });
  }
  await b.close(); console.log('icons ok');
})();
