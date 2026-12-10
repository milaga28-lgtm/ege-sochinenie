// Карточки для печати: 6 штук на листе A4, с линиями разреза, номерами и содержанием.
// Запуск из корня репозитория: node build/cards.js  → print/kartochki.html и print/kartochki.pdf
// Содержимое делится на карточки автоматически: что не поместилось, уходит на следующую карточку.
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
global.window = {}; ['essays', 'klishe', 'args', 'info'].forEach(f => require('../data/' + f + '.js'));
const W = global.window;
const OUT = path.join(__dirname, '..', 'print'); fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FIELD = { q: 'проблемный вопрос', author: 'автор', pos: 'позиция', kw: 'ключевые слова', hero: 'герой' };
const gap = s => esc(s).replace(/\{(\w+)\}/g, (m, k) => `<span class="g">${FIELD[k] || k}</span>`).replace(/…/g, '<span class="g">…</span>');
const lb = t => `<div class="lb">${esc(t)}</div>`;
const PC = ['#F6DCE3', '#FBE3D3', '#F8EDC4', '#E3F0D2', '#D7ECE6', '#DCE8F6', '#E6E0F5', '#F1DFF0'];
const INK = ['#8A2E48', '#8A4320', '#6B5300', '#3F6B1E', '#1E6650', '#2C5C8F', '#4B3A8F', '#7A2F73'];
const M = { rows: 3, base: 7.4, min: 6.3 };

function logical() {
  const L = [];
  L.push({ kind: 'info', title: 'Сочинение ЕГЭ: карточки', sub: 'задание 27 · для повторения дома', c: ['#EDE6F6', '#3A2B70'], blocks: [
    lb('Что здесь') + `<p>Схема из восьми абзацев и клише к каждому абзацу; виды смысловой связи; критерии и правила «как не потерять баллы»; аргументы для седьмого абзаца. Номер карточки — в левом верхнем углу.</p>`,
    lb('Как резать') + `<p>По пунктирным линиям: 6 карточек на листе. Печатать с одной стороны листа.</p>`,
    lb('Главное') + `<p>Не меньше ${W.EXAM.minWords} слов. Максимум — ${W.EXAM.maxPoints} балла. Позиция автора — ответ на проблемный вопрос. Два примера из текста с пояснениями, связь между ними, своё отношение и аргумент.</p>`,
    lb('Важно') + `<p>Карточки — для подготовки дома. На экзамен их брать нельзя.</p>`] });
  L.push({ kind: 'toc', title: 'Содержание', sub: 'номер карточки — перед названием', c: ['#F8EDC4', '#6B5300'], blocks: [
    lb('Схема и клише по абзацам') + `<div class="ti"><span><b data-k="scheme">00</b> Схема из 8 абзацев</span>${W.KLISHE.map((K, i) => K.dup ? '' : ` · <span><b data-k="kl${i}">00</b> ${K.p === 3 ? '3–4 абзацы: примеры и пояснения' : esc(K.title)}</span>`).join('')}</div>`,
    lb('Смысловая связь') + `<div class="ti">${W.LINKS.map(l => `<span><b data-k="ln${l.id}">00</b> ${esc(l.name)}</span>`).join(' · ')} · <span><b data-k="pairs">00</b> Переход от 6 к 7 абзацу</span></div>`,
    lb('Критерии и баллы') + `<div class="ti"><span><b data-k="crit">00</b> Критерии К1–К10</span> · <span><b data-k="zero">00</b> Когда ставят 0</span> · <span><b data-k="rules">00</b> Как не потерять баллы</span></div>`,
    lb('Аргументы') + `<div class="ti">${W.ARGS.map(a => `<span><b data-k="a${a.id}">00</b> «${esc(a.t)}»</span>`).join(' · ')}</div>`] });

  // схема
  L.push({ kind: 'scheme', title: 'Схема сочинения: 8 абзацев', sub: 'каждый абзац — с красной строки', c: ['#F6DCE3', '#8A2E48'], blocks:
    W.PARTS.map((p, i) => `<div class="sp"><span class="pn" style="background:${PC[i]};color:${INK[i]}">${p.n}</span><b>${esc(p.name)}</b></div>`) });

  // клише по абзацам
  W.KLISHE.forEach((K, i) => {
    if (K.dup) return;
    const pi = (K.p || i + 1) - 1; const bl = [];
    if (K.tip) bl.push(`<div class="tip">${esc(K.tip)}</div>`);
    K.groups.forEach(g => {
      if (g.sec) { bl.push(`<div class="sec">${esc(g.sec)}</div>`); return; }
      if (g.link) { bl.push(lb(g.h) + `<p>${W.LINKS.map(l => esc(l.name)).join(', ')} — подробнее на отдельных карточках.</p>`); return; }
      if (g.words) bl.push(lb(g.h) + (g.hint ? `<p><i>${esc(g.hint)}</i></p>` : '') + `<p>${g.items.map(esc).join(', ')}</p>`);
      else bl.push(lb(g.h) + `<ol>${g.items.map(x => `<li>${gap(x)}</li>`).join('')}</ol>`);
    });
    L.push({ kind: 'kl' + i, title: K.p === 3 ? '3 и 4 абзацы. Пример-иллюстрация + пояснение' : `${K.p} абзац. ${esc(K.title)}`, sub: K.also ? esc(K.also) : '', c: [PC[pi], INK[pi]], blocks: bl });
  });

  // виды связи
  W.LINKS.forEach(l => {
    const bl = [`<p>${esc(l.what)}</p>`, lb('Слова-подсказки') + `<p>${esc(l.words)}</p>`, lb('Клише') + `<ol>${l.items.map(x => `<li>${gap(x)}</li>`).join('')}</ol>`];
    L.push({ kind: 'ln' + l.id, title: 'Связь: ' + esc(l.name), sub: l.alt ? esc(l.alt) : '', c: [PC[4], INK[4]], blocks: bl });
  });
  L.push({ kind: 'pairs', title: 'Переход от 6 к 7 абзацу', sub: 'отношение → аргумент', c: [PC[5], INK[5]], blocks:
    W.PAIRS.map(p => `<div class="pair"><p>${esc(p[0])}</p><p class="p2">${esc(p[1])}</p></div>`) });

  // критерии
  L.push({ kind: 'crit', title: 'Критерии оценивания', sub: `максимум ${W.EXAM.maxPoints} балла`, c: ['#EDE6F6', '#3A2B70'], blocks:
    W.CRITERIA.map(c => `<div class="cr"><b>${esc(c.k)}</b> ${esc(c.name)} <span class="mx">${c.max}</span></div>`) });
  L.push({ kind: 'zero', title: 'Когда ставят 0 баллов', sub: '', c: ['#EDE6F6', '#3A2B70'], blocks:
    [`<ul class="hr">${W.EXAM.zero.map(z => `<li>${esc(z)}</li>`).join('')}</ul>`] });
  L.push({ kind: 'rules', title: 'Как не потерять баллы', sub: 'правило и верный образец', c: ['#FBE3D3', '#8A4320'], blocks:
    W.RULES.map(r => `<div class="ru"><b>${esc(r.c)}. ${esc(r.h)}.</b> ${esc(r.t)}${r.ok ? `<div class="ok">Образец: ${esc(r.ok)}</div>` : ''}</div>`) });

  // аргументы
  W.ARGS.forEach(a => {
    L.push({ kind: 'a' + a.id, title: `${esc(a.a)} «${esc(a.t)}»`, sub: esc(a.g) + ' · ' + a.topics.map(esc).join(', '), c: [PC[6], INK[6]], blocks: [
      lb('Герои') + `<p>${esc(a.heroes)}</p>`, lb('Сюжет') + `<p>${esc(a.plot)}</p>`, lb('Готовый абзац') + `<p>${esc(a.arg)}</p>`] });
  });
  return L;
}

const page = L => `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Сочинение ЕГЭ — карточки</title>
<link rel="stylesheet" href="../assets/fonts.css"><style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Manrope,'DejaVu Sans',sans-serif;color:#2a2228}
.sheet{width:210mm;height:297mm;padding:4mm;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(${M.rows},1fr);break-after:page;overflow:hidden}
.card{border:0.25mm dashed #9a8f9e;padding:2.6mm 3mm;display:flex;flex-direction:column;overflow:hidden;min-height:0}.card.empty{border-color:#f0eef1}
.hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 2mm;padding:1.3mm 2mm;border-radius:1.6mm;margin-bottom:1.5mm}
.hd .n{font:700 10.5pt Lora,serif;min-width:5mm}.hd .tt{font:700 8.2pt Lora,serif;flex:1;line-height:1.2}.hd .st{font-size:6pt;width:100%;opacity:.85}
.bd{flex:1;min-height:0;overflow:hidden;font-size:${M.base}pt;line-height:1.32}.bd p{margin:0 0 0.9mm}
.lb{font-size:.8em;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#7a6f7e;margin:1.2mm 0 0.4mm;border-bottom:0.15mm solid #e5dde8}.lb:first-child{margin-top:0}
ul.hr{margin:0;padding-left:3mm}ul.hr li{margin:0.3mm 0}ol{margin:0;padding-left:3.4mm}ol li{margin:0.25mm 0}
.g{border-bottom:0.2mm solid #A3304E;color:#A3304E;font-size:.9em}.tip{margin-bottom:1mm;background:#FBF4E2;padding:0.8mm 1.5mm;border-radius:0.8mm;font-size:.95em}
.ti{margin-bottom:0.6mm}.ti span{white-space:nowrap}.ti b{color:#A3304E;display:inline-block;min-width:3.6mm}
.sp{display:flex;align-items:center;gap:2mm;margin:0.9mm 0;font-size:1.12em}.pn{display:inline-flex;align-items:center;justify-content:center;width:5.5mm;height:5.5mm;border-radius:50%;font-weight:700;flex:none}
.pair{margin:0 0 1.2mm;padding-left:1.6mm;border-left:0.5mm solid #c9d7ea}.pair p{margin:0}.pair .p2{color:#2C5C8F}
.cr{display:flex;gap:1.5mm;margin:0.6mm 0}.cr .mx{margin-left:auto;font-weight:700;color:#3A2B70}
.sec{font-weight:700;margin:1.6mm 0 0.6mm;padding:0.6mm 1.4mm;background:#F3EEF6;border-radius:0.8mm}
.ru{margin:0 0 1.1mm}.ok{color:#2f6b3a;margin-top:0.3mm}
</style></head><body><div id="root"></div><script>
const M=${JSON.stringify(M)};const L=${JSON.stringify(L)};
const root=document.getElementById('root');const probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;left:0;top:0;display:flex;flex-wrap:wrap';root.appendChild(probe);const CW=101,CH=Math.floor((289/M.rows)*100)/100;
function run(){
const phys=[];
function mk(l,cont){const c=document.createElement('div');c.className='card';c.innerHTML='<div class="hd" style="background:'+l.c[0]+';color:'+l.c[1]+'"><span class="n">00</span><span class="tt">'+l.title+(cont?' <small>(продолжение)</small>':'')+'</span>'+(l.sub&&!cont?'<span class="st">'+l.sub+'</span>':'')+'</div><div class="bd"></div>';c.style.width=CW+'mm';c.style.height=CH+'mm';probe.appendChild(c);return c}
const over=bd=>bd.scrollHeight>bd.clientHeight+0.5;
const put=(bd,blocks)=>{bd.innerHTML=blocks.join('')};
function build(l,fs){const cards=[mk(l,false)];let cur=[];cards[0].querySelector('.bd').style.fontSize=fs+'pt';
 l.blocks.forEach(b=>{const bd=cards[cards.length-1].querySelector('.bd');put(bd,cur.concat([b]));
  if(over(bd)&&cur.length){put(bd,cur);const nc=mk(l,true);nc.querySelector('.bd').style.fontSize=fs+'pt';cards.push(nc);cur=[b];put(nc.querySelector('.bd'),cur)}else cur.push(b)});
 return cards}
L.forEach(l=>{const trial=build(l,M.min);const nmin=trial.length;trial.forEach(c=>c.remove());
 let fs=M.base,res;for(;;){res=build(l,fs);if(res.length<=nmin||fs<=M.min)break;res.forEach(c=>c.remove());fs=Math.round((fs-0.1)*10)/10}
 res.forEach((cc,i)=>phys.push({el:cc,l}))});
const first={};phys.forEach((p,i)=>{const n=String(i+1);p.el.querySelector('.n').textContent=n;if(!(p.l.kind in first))first[p.l.kind]=n});
phys.forEach(p=>p.el.querySelectorAll('[data-k]').forEach(b=>b.textContent=first[b.dataset.k]||'?'));
phys.forEach(p=>{p.el.style.width='';p.el.style.height=''});probe.remove();const N=M.rows*2;
for(let i=0;i<phys.length;i+=N){const s=document.createElement('section');s.className='sheet';phys.slice(i,i+N).forEach(p=>s.appendChild(p.el));while(s.children.length<N){const e=document.createElement('div');e.className='card empty';s.appendChild(e)}root.appendChild(s)}
window.__report={cards:phys.length,sheets:Math.ceil(phys.length/N)};
window.__bad=[...document.querySelectorAll('.bd')].filter(b=>b.scrollHeight>b.clientHeight+1).map(b=>b.closest('.card').querySelector('.tt').textContent);
window.__q=[...document.querySelectorAll('[data-k]')].filter(b=>b.textContent==='?').map(b=>b.dataset.k);
}
Promise.all(['400 8pt Manrope','700 8pt Manrope','700 8pt Lora','400 8pt Lora'].map(f=>document.fonts.load(f,'Сочинение'))).then(run,run);
</script></body></html>`;

(async () => {
  const b = await chromium.launch(); const f = path.join(OUT, 'kartochki.html'); fs.writeFileSync(f, page(logical()));
  const p = await b.newPage(); await p.goto('file://' + f); await p.waitForFunction(() => window.__report, null, { timeout: 60000 });
  const r = await p.evaluate(() => ({ r: window.__report, bad: window.__bad, q: window.__q }));
  await p.pdf({ path: path.join(OUT, 'kartochki.pdf'), width: '210mm', height: '297mm', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  console.log(JSON.stringify(r)); await b.close();
})();
