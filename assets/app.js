/* ===== Сочинение ЕГЭ — путеводитель по заданию 27 ===== */
'use strict';
const CFG=window.APP_CONFIG||{};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е');
const plural=(n,a,b,c)=>{n=Math.abs(n)%100;const n1=n%10;if(n>10&&n<20)return c;if(n1>1&&n1<5)return b;if(n1===1)return a;return c};
const P='ege:', TM='ege:_t';
const SYNCK=/^(nachcheck|mywords|daycheck|cards|builder|hideinstall|klpart|kltab|trn:.+)$/;
const tmap=()=>{try{return JSON.parse(localStorage.getItem(TM)||'{}')}catch(e){return {}}};
const store={get(k,d){try{const v=localStorage.getItem(P+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v));if(SYNCK.test(k)){const t=tmap();t[k]=Date.now();localStorage.setItem(TM,JSON.stringify(t));schedulePush()}}catch(e){}}};
let pushT=null;function schedulePush(){if(!USER)return;clearTimeout(pushT);pushT=setTimeout(()=>pushSync().catch(()=>{}),4000)}
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),1900)};
function copy(text,msg){const done=()=>toast(msg||'Скопировано');
 if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(done,()=>fallback());else fallback();
 function fallback(){const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){toast('Не получилось скопировать')}ta.remove()}}
const ICON={arrow:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 chev:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>'};

/* ===== разделы ===== */
const PAGES=[
 {id:'kriterii',n:'01',cls:'s-krit',t:'Формат и критерии',d:'Задание 27, объём, К1–К10, 22 балла'},
 {id:'nachalo',n:'02',cls:'s-nach',t:'С чего начать',d:'Если непонятно, как приступить к сочинению'},
 {id:'struktura',n:'03',cls:'s-str',t:'Структура сочинения',d:'Схема из 8 абзацев по шагам'},
 {id:'klishe',n:'04',cls:'s-kl',t:'Клише',d:'Фразы для каждого абзаца, автоподстановка'},
 {id:'ideal',n:'05',cls:'s-ideal',t:'Идеальные сочинения',d:'С исходными текстами и разметкой абзацев'},
 {id:'tekst',n:'06',cls:'s-tekst',t:'Работа с текстом',d:'Позиция автора, примеры, виды связи'},
 {id:'trenazhery',n:'07',cls:'s-tren',t:'Тренажёры',d:'Вид связи, порядок абзацев, позиция, карточки'},
 {id:'argumenty',n:'08',cls:'s-args',t:'Банк аргументов',d:'Произведения для 7 абзаца по темам'},
 {id:'bally',n:'09',cls:'s-err',t:'Как не потерять баллы',d:'Правила по критериям и верные образцы'},
 {id:'konstruktor',n:'10',cls:'s-build',t:'Конструктор',d:'Текст → пошаговый черновик из клише'},
 {id:'proverka',n:'11',cls:'s-prov',t:'Проверка сочинения',d:'Счётчик слов и чек-лист по критериям'},
 {id:'den',n:'12',cls:'s-day',t:'День экзамена',d:'План по времени, что взять, чек-лист'}
];
const PG={};PAGES.forEach(p=>PG[p.id]=p);
const PART=n=>window.PARTS.find(x=>x.n===n);
const LINK=id=>window.LINKS.find(x=>x.id===id);
const LINKBYNAME=name=>window.LINKS.find(x=>norm(x.name).startsWith(norm(name).slice(0,6)));

/* ===== отсчёт ===== */
function pd(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}
function countdown(){const now=new Date();const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const main=CFG.examDate?pd(CFG.examDate):null;const days=main?Math.round((main-today)/864e5):null;
 const extra=(CFG.examExtra||[]).map(([d,t])=>({d:pd(d),t})).filter(x=>x.d>=today);
 return {main,days,extra,over:days!=null&&days<0}}
const fmt=d=>d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});

/* ===== подсчёт слов (по правилам ЕГЭ) ===== */
function countWords(t){if(!t)return 0;t=String(t).replace(/<[^>]+>/g,' ');
 t=t.replace(/([А-ЯЁA-Z]\.\s?){1,2}\s?[А-ЯЁA-Z][а-яёa-z-]+/g,'ИОФ');
 const w=t.match(/[А-Яа-яЁёA-Za-z]+(?:-[А-Яа-яЁёA-Za-z]+)*/g);return w?w.length:0}

/* ===== меню и шапка ===== */
function buildMenu(cur){$('#menuList').innerHTML=`<li><a href="#/" class="${!cur?'cur':''}" style="--acc-t:var(--line-2)"><span class="menu-num">Гл</span><span>Главная<small>Отсчёт и содержание</small></span></a></li>`+
 PAGES.map(p=>`<li class="${p.cls}"><a href="#/${p.id}" class="${cur===p.id?'cur':''}"><span class="menu-num">${p.n}</span><span>${p.t}<small>${p.d}</small></span></a></li>`).join('')+
 `<li><a href="#/profil" class="${cur==='profil'?'cur':''}" style="--acc-t:var(--line-2)"><span class="menu-num">Пр</span><span>Профиль и черновики<small>Вход, сохранение прогресса</small></span></a></li>`+
 `<li><a href="#/ustanovka" class="${cur==='ustanovka'?'cur':''}" style="--acc-t:var(--line-2)"><span class="menu-num">Ус</span><span>Установить на телефон<small>Ярлык на экране «Домой»</small></span></a></li>`+
 (IS_ADMIN?`<li><a href="#/admin" class="${cur==='admin'?'cur':''}" style="--acc-t:var(--line-2)"><span class="menu-num">Ад</span><span>Админ<small>Пользователи</small></span></a></li>`:'')}
const drawer=$('#drawer');
$('#menuBtn').onclick=()=>{drawer.classList.add('on');document.body.style.overflow='hidden'};
drawer.addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target.closest('a')){drawer.classList.remove('on');document.body.style.overflow=''}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('on')){drawer.classList.remove('on');document.body.style.overflow=''}});
$('#themeBtn').onclick=()=>{const r=document.documentElement;const n=r.dataset.theme==='night'?'':'night';if(n)r.dataset.theme=n;else delete r.dataset.theme;try{localStorage.setItem('theme',n)}catch(e){}};

/* ===== роутер ===== */
const ROUTES={'':home,kriterii,nachalo,struktura,klishe,ideal,tekst,trenazhery,argumenty,bally,konstruktor,proverka,den,profil,ustanovka,admin};
function route(){const h=decodeURIComponent(location.hash.replace(/^#\/?/,''));const [path,qs]=h.split('?');const [name,...rest]=path.split('/');
 const fn=ROUTES[name]||home;const app=$('#app');const pg=PG[name];app.className=pg?pg.cls:'';
 fn(app,rest.join('/'),qs||'');buildMenu(ROUTES[name]&&name?name:'');
 document.title=(app.dataset.title?app.dataset.title+' — ':'')+'Сочинение ЕГЭ';
 if(!route.keepScroll)window.scrollTo(0,0);route.keepScroll=false;app.focus({preventScroll:true})}
window.addEventListener('hashchange',route);
function head(p,extra){return `<section class="page-head" data-num="${p.n}"><div class="eyebrow">Раздел ${p.n}</div><h1>${p.t}</h1><p>${p.lede||p.d}</p>${extra||''}</section>`}
function pager(id){const i=PAGES.findIndex(p=>p.id===id);const a=PAGES[i-1],b=PAGES[i+1];
 return `<nav class="pager" aria-label="Соседние разделы">${a?`<a href="#/${a.id}" class="${a.cls}"><small>← ${a.n}</small>${a.t}</a>`:'<a href="#/"><small>←</small>Главная</a>'}<a href="#/" class="toc-link" style="flex:0 1 auto;text-align:center"><small>&nbsp;</small>Содержание</a>${b?`<a href="#/${b.id}" class="next ${b.cls}"><small>${b.n} →</small>${b.t}</a>`:`<a href="#/" class="next"><small>→</small>На главную</a>`}</nav>`}
function navTop(id){const i=PAGES.findIndex(p=>p.id===id);const a=PAGES[i-1],b=PAGES[i+1];
 return `<div class="head-actions">${a?`<a class="btn sm" href="#/${a.id}">← Назад</a>`:''}<a class="btn sm" href="#/">Содержание</a>${b?`<a class="btn sm" href="#/${b.id}">Вперёд →</a>`:''}</div>`}

/* ===== исходные тексты ===== */
function renderText(id,opts={}){const T=window.TEXTS[id];if(!T)return '';
 return `<div class="srctext" ${opts.attr||''}>${T.paras.map(p=>{
  if(p[0]==='~')return `<p class="poem">${sentences(p.slice(1),opts)}</p>`;
  if(p[0]==='>')return `<p class="by">${esc(p.slice(1))}</p>`;
  if(p[0]==='*')return `<p class="fn">${esc(p)}</p>`;
  return `<p>${sentences(p,opts)}</p>`}).join('')}</div>`}
function sentences(p,opts){if(!opts.tap)return esc(p);
 const parts=p.split(/(?=\(\d+\))/);return parts.map(s=>{const m=s.match(/^\((\d+)\)/);if(!m)return esc(s);
  return `<span class="sent${(opts.on||[]).includes(+m[1])?' on':''}" data-n="${m[1]}"><sup>${m[1]}</sup>${esc(s.slice(m[0].length))}</span>`}).join('')}

/* ===== установка на экран «Домой» ===== */
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$$('.inst-btn').forEach(b=>b.hidden=false)});
window.addEventListener('appinstalled',()=>{store.set('hideinstall',true);toast('Готово: сайт на экране «Домой»')});
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isAndroid=()=>/android/i.test(navigator.userAgent);
function installSteps(all){
 const ios=['Открыть сайт в <b>Safari</b>.','Нажать кнопку <b>«Поделиться»</b> — квадрат со стрелкой вверх (внизу экрана или в меню «···»).','Пролистать список вниз и нажать <b>«На экран „Домой“»</b>.','Нажать <b>«Добавить»</b>. Если есть переключатель «Открывать как веб-приложение» — оставить включённым.'];
 const and=['Открыть сайт в <b>Chrome</b>.','Нажать <b>⋮</b> (три точки справа вверху).','Выбрать <b>«Добавить на главный экран»</b> или <b>«Установить приложение»</b>.','Подтвердить — иконка «Сочинение» появится на экране.'];
 const pc=['В Chrome или Edge нажать значок установки в адресной строке (монитор со стрелкой) или меню ⋮ → «Установить».'];
 const blk=(t,l)=>`<div><h3 style="margin:10px 0 6px">${t}</h3><ol class="clean">${l.map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
 if(all)return `<div class="grid g2">${blk('iPhone и iPad',ios)}${blk('Android',and)}</div>${blk('Компьютер',pc)}`;
 if(isIOS())return blk('Как добавить на iPhone',ios);if(isAndroid())return blk('Как добавить на Android',and);return `<div class="grid g2">${blk('iPhone',ios)}${blk('Android',and)}</div>`}
function installCard(force){if(!force&&(isStandalone()||store.get('hideinstall',false)))return '';
 return `<div class="card tint s-kl install-card" style="margin-top:14px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><h2 style="margin:0">Не потерять путеводитель</h2>${force?'':'<button class="btn sm ghost" id="hideInst" aria-label="Скрыть">Скрыть</button>'}</div>
 <p style="margin:8px 0 6px">Сайт можно добавить на экран «Домой» как приложение: иконка «Сочинение», запуск в одно касание, работа без интернета.</p>
 <button class="btn primary inst-btn" ${deferredInstall?'':'hidden'}>Установить приложение</button>${installSteps(force)}</div>`}
function bindInstall(root){$$('.inst-btn',root).forEach(b=>b.onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;b.hidden=true});
 const h=$('#hideInst',root);if(h)h.onclick=()=>{store.set('hideinstall',true);h.closest('.install-card').remove()}}
function ustanovka(app){app.dataset.title='Установка на телефон';app.className='s-kl';
 app.innerHTML=`<section class="page-head" data-num=""><div class="eyebrow">Приложение</div><h1>Добавить на экран «Домой»</h1><p>Иконка на рабочем столе, запуск в одно касание, без адресной строки. Разделы, которые уже открывались, работают и без интернета.</p></section>${installCard(true)}
 <div class="note"><b>Важно для iPhone</b>Приложение на экране «Домой» хранит данные отдельно от Safari. Чтобы черновики были и там и там, нужно войти в аккаунт в обоих местах — прогресс подтянется.</div>`;bindInstall(app)}

/* ===== главная ===== */
function home(app){app.dataset.title='';const c=countdown();
 let cnt;
 if(!c.main)cnt=`<div class="lbl">ЕГЭ по русскому языку</div><div class="date">Дата появится, когда опубликуют расписание</div>`;
 else if(c.over)cnt=`<div class="lbl">ЕГЭ по русскому языку</div><div class="big" style="font-size:2rem">Экзамен прошёл</div><div class="sub">Следите за расписанием следующего года: дата нового экзамена появится здесь.</div>`;
 else cnt=`<div class="lbl">До ЕГЭ по русскому</div><div class="big">${c.days===0?'Сегодня':c.days}${c.days?`<small>${plural(c.days,'день','дня','дней')}</small>`:''}</div><div class="date">${fmt(c.main)}${CFG.examDraft?' · по проекту расписания':''}</div>${c.extra.length?`<div class="sub">${c.extra.map(x=>`${x.t}: ${fmt(x.d)}`).join('<br>')}</div>`:''}`;
 app.innerHTML=`<section class="hero"><div class="hero-main"><h1>Сочинение ЕГЭ <span class="hand">задание 27</span></h1><p>Путеводитель по сочинению на ЕГЭ по русскому языку: критерии, схема из восьми абзацев, клише, идеальные сочинения с разбором, тренажёры и конструктор черновика.</p>
 <div class="hero-actions"><a class="btn primary s-krit" href="#/kriterii">Начать ${ICON.arrow}</a><a class="btn s-build" href="#/konstruktor">Конструктор</a></div></div><div class="count">${cnt}</div></section>
 <div class="facts"><div class="fact"><b>150</b><span>слов минимум</span></div><div class="fact"><b>8</b><span>абзацев по схеме</span></div><div class="fact"><b>К1–К10</b><span>критериев</span></div><div class="fact"><b>22</b><span>балла максимум</span></div></div>
 ${installCard(false)}
 <div class="toc-title"><h2>Содержание</h2><a class="small" href="#/profil">Профиль и черновики</a></div>
 <nav class="toc">${PAGES.map(p=>`<a href="#/${p.id}" class="${p.cls}"><span class="n">${p.n}</span><b>${p.t}</b><span>${p.d}</span><span class="go">${ICON.arrow}</span></a>`).join('')}</nav>`;
 bindInstall(app)}

/* ===== 01 критерии ===== */
function kriterii(app){const p=PG.kriterii;app.dataset.title=p.t;const E=window.EXAM;
 const groups=[...new Set(window.CRITERIA.map(c=>c.g))];
 app.innerHTML=head(p,navTop(p.id))+`<div class="stack">
 <div class="card"><h2>Что нужно сделать</h2><p>${esc(E.task)}</p>
 <div class="grid g3" style="margin-top:10px"><div class="fact"><b>${E.minWords}+</b><span>слов, иначе 0 баллов</span></div><div class="fact"><b>${E.maxPoints}</b><span>первичных балла за сочинение</span></div><div class="fact"><b>3 ч 30 мин</b><span>на всю работу (задания 1–27)</span></div></div></div>
 <div class="note warn"><b>Когда ставят 0 баллов</b><ul class="clean">${E.zero.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <div class="card"><h2>Как считают слова</h2><ul class="clean">${E.wordRules.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 <div class="field" style="margin-top:12px"><label for="wq">Быстрый счётчик слов</label><textarea id="wq" rows="3" placeholder="Вставить текст сюда"></textarea><span class="hint" id="wqo">0 слов</span></div></div>
 ${groups.map(g=>`<h2>${g}</h2><div class="grid g2">${window.CRITERIA.filter(c=>c.g===g).map(c=>`<div class="card"><div class="crit"><div class="k">${c.k}</div><div><h3 style="margin:0 0 4px">${esc(c.name)}</h3><span class="tag">максимум ${c.max} ${plural(c.max,'балл','балла','баллов')}</span>
  <p class="small" style="margin:10px 0 6px"><b>Для максимума:</b> ${esc(c.full)}</p><ul class="clean small">${c.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${c.levels?`<p class="small muted" style="margin:6px 0 0">${esc(c.levels)}</p>`:''}</div></div></div>`).join('')}</div>`).join('')}
 <div class="card tint"><h2>Сумма</h2><div class="formula">${window.CRITERIA.map(c=>`<span>${c.k}: ${c.max}</span>`).join('')}<span class="res">= ${window.CRITERIA.reduce((s,c)=>s+c.max,0)}</span></div>
 <p class="small" style="margin:10px 0 0">Подробно о том, как не потерять баллы по каждому критерию, — в разделе <a href="#/bally">«Как не потерять баллы»</a>.</p></div></div>`+pager(p.id);
 const wq=$('#wq');wq.oninput=()=>{const n=countWords(wq.value);$('#wqo').textContent=`${n} ${plural(n,'слово','слова','слов')}${n&&n<150?' — нужно ещё '+(150-n):''}`}}

/* ===== 02 структура ===== */
const SCHEME=[
 [1,'Проблемный вопрос','Ответ на этот вопрос даёт автор текста …','1–2 предложения'],
 [2,'Авторская позиция','Он убеждён, что … (ответ на вопрос)','2–3 предложения'],
 [3,'Пример-иллюстрация № 1 + пояснение','Пересказываем и оцениваем / поясняем. «Читатели понимают …»','5–7 предложений'],
 [4,'Пример-иллюстрация № 2 + пояснение','Пересказываем и оцениваем / поясняем. «Становится ясно …»','5–7 предложений'],
 [5,'Смысловая связь','Отсылка к примерам + вид смысловой связи + пояснение / выходим на читательское восприятие','3–5 предложений'],
 [6,'Собственное отношение к позиции автора','Смотрим на проблемный вопрос и даём ответ на него. «Я согласна с позицией автора и считаю, что …»','2–3 предложения'],
 [7,'Аргумент из жизни / литературы','«Вспомним …»','4–5 предложений'],
 [8,'Заключение','«В заключение хочу сказать о том, что …» (Что следует из того, о чём было сказано?)','2–3 предложения']];
/* ===== 02 с чего начать ===== */
function nachalo(app){const p=PG.nachalo;app.dataset.title=p.t;const ck=store.get('nachcheck',{});
 const CH=['Позиция автора записана одним предложением и отвечает на проблемный вопрос.','Каждый из двух примеров подтверждает именно эту позицию, а не просто «про то же самое».','Примеры разные: из разных частей текста и с разным содержанием.','Понятно, чем связаны два примера, и эта связь тоже подтверждает позицию.','Собственное отношение отвечает на тот же вопрос, а аргумент подтверждает это отношение.','Заключение возвращается к вопросу и позиции автора.'];
 app.innerHTML=head(p,navTop(p.id))+`<div class="stack">
 <div class="card"><h2>Шесть шагов до плана</h2><p class="small muted">Пока план не готов, писать абзацы рано: с планом остаётся только заполнить схему клише.</p><ol class="steps">
  <li><b>Прочитать текст два раза.</b> Первый раз — чтобы понять, о чём он. Второй раз — карандашом отметить места, где автор говорит о главном, и эпизоды, которые запоминаются.</li>
  <li><b>Назвать проблему вопросом.</b> Например: «Как надо относиться к…?», «В чём проявляется…?», «Чем опасна…?». Вопрос касается всего текста, а не одного эпизода.</li>
  <li><b>Найти ответ автора на этот вопрос.</b> Это позиция автора и главная мысль всего сочинения (тезис). Записать её одним предложением. Подсказки: финал текста, слова автора и рассказчика, то, кого автор одобряет и кого осуждает.</li>
  <li><b>Выбрать два эпизода, которые подтверждают именно эту позицию.</b> К каждому эпизоду нужно задать вопрос: «Как это доказывает позицию?» Если ответ не помещается в одно предложение, эпизод не подходит, нужно взять другой.</li>
  <li><b>Определить, как связаны эпизоды:</b> противопоставление, сравнение, причина и следствие, дополнение, детализация.</li>
  <li><b>Выбрать собственное отношение и аргумент</b> из литературы или жизни. Аргумент подтверждает то, что выражено в 6 абзаце.</li></ol></div>
 <div class="card"><h2>Главное правило: позиция и примеры — одна цепочка</h2>
 <p>Позиция автора (2 абзац) — тезис всего сочинения. Оба примера (3 и 4 абзацы) нужны, чтобы его подтвердить. Если пример рассказывает о другом, комментарий получается не к позиции автора, и баллы по К2 и К5 теряются. Аргумент в 7 абзаце тоже работает на тезис: он подтверждает собственное отношение к позиции автора.</p>
 <div class="scheme" style="margin-top:12px">
  <div class="pp2"><span class="n">2</span><div><b>Позиция (тезис)</b><span class="ph">Образец по тексту В. В. Корчагина</span><div class="small">Человека, который отстаивает добро, правду, справедливость, не могут сбить с верного пути никакие трудности. А тот, кто в испытаниях теряет себя и предаёт других, не достоин называться Человеком.</div></div></div>
  <div class="pp3"><span class="n">3</span><div><b>Пример 1 подтверждает вторую часть позиции</b><div class="small">Валерий ради своего спасения обманывает товарищей и кричит: «Я жить хочу!» Так показан тот, кто в испытании потерял себя.</div></div></div>
  <div class="pp4"><span class="n">4</span><div><b>Пример 2 подтверждает первую часть позиции</b><div class="small">Андрей Иванович едва держится на ногах, но делит сухарь на три равные части и не обделяет обманщика. Так показан тот, кто в испытании сохранил себя.</div></div></div>
  <div class="pp5"><span class="n">5</span><div><b>Связь — противопоставление</b><div class="small">Два героя в одной и той же беде выбирают противоположное. Вместе эпизоды отвечают на проблемный вопрос.</div></div></div>
 </div></div>
 <div class="card"><h2>Проверка перед тем, как писать</h2><div class="checks">${CH.map((x,i)=>`<label class="check" style="background:var(--surface);color:var(--ink);border:1px solid var(--line)"><input type="checkbox" data-n="${i}" ${ck[i]?'checked':''}> <span>${esc(x)}</span></label>`).join('')}</div></div>
 <div class="note"><b>Что дальше</b>План готов — можно открыть <a href="#/konstruktor">конструктор</a> или посмотреть <a href="#/struktura">схему из восьми абзацев</a> и <a href="#/klishe">клише</a>.</div></div>`+pager(p.id);
 $$('[data-n]',app).forEach(c=>c.onchange=()=>{ck[c.dataset.n]=c.checked;store.set('nachcheck',ck)})}

function struktura(app){const p=PG.struktura;app.dataset.title=p.t;
 app.innerHTML=head(p,navTop(p.id))+`<div class="stack">
 <div class="card"><h2>Схема: восемь абзацев</h2><p class="small muted">Количество предложений — ориентир по идеальным сочинениям, а не строгое правило.</p>
 <div class="scheme">${SCHEME.map(([n,t,ph,v])=>(n===3?'<div class="grp" style="background:none">Абзацы 3–5 — комментарий</div>':'')+(n===6?'<div class="grp" style="background:none">Абзацы 6–7 — «я»: собственное отношение</div>':'')+`<div class="pp${n}"><span class="n">${n}</span><div><b>${t}</b><span class="ph">${esc(ph)}</span><div class="small muted">${v}</div></div></div>`).join('')}</div></div>
 <div class="note"><b>Главное правило</b>Пояснение к примеру 1 ≠ пояснение к примеру 2 ≠ пояснение смысловой связи ≠ авторская позиция ≠ собственное отношение к авторской позиции. Каждая часть — новая мысль.</div>
 <div class="note"><b>Смысловая связь — «находимся в тексте»</b>Говорим о героях, о читательских чувствах, вызванных поступками этих героев. Можно писать о том, что хотел выразить автор в эпизодах, которые легли в основу примеров-иллюстраций.</div>
 <div class="card"><h2>По шагам</h2><ol class="steps">
  <li>Прочитать текст и определить, о чём он: какую проблему ставит автор. Сформулировать её как <b>вопрос</b>.</li>
  <li>Найти <b>ответ автора</b> на этот вопрос — позицию. Она может быть сказана прямо (публицистика) или видна из поступков героев и слов рассказчика (художественный текст).</li>
  <li>Выбрать <b>два эпизода</b>, которые помогают понять позицию: в каждом — что произошло и что это показывает. Говорим о героях, не обобщаем.</li>
  <li>Определить, <b>как связаны</b> эпизоды: противопоставление, сравнение, причина и следствие, дополнение, детализация.</li>
  <li>Ответить на проблемный вопрос <b>от себя</b> и подобрать <b>аргумент</b> из литературы или жизни.</li>
  <li>Написать <b>заключение</b>: что следует из сказанного.</li></ol></div>
 <div class="card"><h2>Пример плана: текст К. А. Коровина</h2><ol class="clean">
  <li>Как надо относиться к молодым талантливым людям? Ответ на этот вопрос даёт К. А. Коровин.</li>
  <li>Он убеждён… (отвечаем на проблемный вопрос).</li>
  <li>К. А. Коровин вспоминает свой путь становления в профессии. Пишем о поступке пожилого человека, который отметил талант мальчика, будущего художника. <b>Читатели понимают…</b> Говорим о героях, не обобщаем.</li>
  <li>Поступок юного архитектора (приобрёл этюд, поддержал талантливого художника). <b>Автор приводит читателей к мысли о том, что…</b> Говорим о героях, не обобщаем.</li>
  <li>Рассказывая о поступках отца и сына, которые сыграли большую роль в его судьбе, автор показывает, как связаны эти эпизоды. Называем вид связи и поясняем, для чего автор так построил текст.</li>
  <li>Я согласна с автором и считаю, что… (отвечаем на проблемный вопрос за себя).</li>
  <li>Аргумент. Из жизни можно написать, например, о близком человеке, чей талант с детства заметили и поддержали в семье.</li>
  <li>В заключение ещё раз хочу сказать о том, как важно поддерживать юные таланты.</li></ol>
</div></div>`+pager(p.id)}

/* ===== 03 клише ===== */
function myWords(){return store.get('mywords',{})}
function genAuthor(a){a=a.trim();if(!a)return a;const m=a.match(/^(.*?)([А-ЯЁ][а-яё-]+)$/);if(!m)return a;let f=m[2];
 if(/(ий|ой)$/.test(f))f=f.slice(0,-2)+'ого';else if(/ая$/.test(f))f=f.slice(0,-2)+'ой';else if(/(ова|ева|ёва|ина|ына)$/.test(f))f=f.slice(0,-1)+'ой';else if(/ь$/.test(f))f=f.slice(0,-1)+'я';else if(/[бвгджзклмнпрстфхцчшщ]$/.test(f))f=f+'а';return m[1]+f}
function fillTpl(s,vals,html){return s.replace(/(мнению\s+)?\{(\w+)\}/g,(all,pre,k)=>{let v=(vals[k]||'').trim();pre=pre||'';
 if(pre&&k==='author'&&v)v=genAuthor(v);
 if(!html)return pre+(v||'…');return pre+(v?`<span class="fill">${esc(v)}</span>`:`<span class="gap">${esc((window.MYFIELDS.find(f=>f.k===k)||{}).label||k)}</span>`)})}
function fixQ(s){return s.replace(/\?\s*\?/g,'?').replace(/([^.?!…])\s+Ответ на этот вопрос/,'$1? Ответ на этот вопрос')}
function phrase(s,i,vals){const plain=fixQ(fillTpl(s,vals,false));return `<button class="phr" data-copy="${esc(plain)}"><span class="i">${i}</span><span>${fillTpl(esc(s),vals,true)}</span><span class="cp">копировать</span></button>`}
function myWordsBox(){const v=myWords();return `<details class="mywords card" ${Object.values(v).some(Boolean)?'':'open'}><summary><span>Мои слова — подставятся во все фразы</span><span class="tag out">настроить</span></summary>
 <div class="myw">${window.MYFIELDS.map(f=>`<div class="field"><label for="mw-${f.k}">${f.label}</label><input id="mw-${f.k}" data-k="${f.k}" value="${esc(v[f.k]||'')}" placeholder="${esc(f.ph)}"></div>`).join('')}</div>
 <p class="small muted" style="margin:4px 0 0">В фразах «По мнению …» фамилия сама ставится в родительный падеж (Симонов → Симонова). Если вышло неверно — поправить при переписывании.</p></details>`}
function klishe(app,sub){const p=PG.klishe;app.dataset.title=p.t;const tab=['abz','svyaz','pary'].includes(sub)?sub:store.get('kltab','abz');
 app.innerHTML=head(p,navTop(p.id))+`<div class="seg" role="tablist">${[['abz','По абзацам'],['svyaz','Виды связи'],['pary','6 → 7 абзац']].map(([k,t])=>`<button data-t="${k}" aria-pressed="${tab===k}">${t}</button>`).join('')}</div><div id="kb"></div>`+pager(p.id);
 $$('.seg button',app).forEach(b=>b.onclick=()=>{store.set('kltab',b.dataset.t);location.hash='#/klishe/'+b.dataset.t});
 const kb=$('#kb');kb.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(b)copy(b.dataset.copy,'Фраза скопирована')});
 if(tab==='svyaz')return klLinks(kb);if(tab==='pary')return klPairs(kb);
 let cur=store.get('klpart',1);
 const draw=()=>{const vals=myWords();const K=window.KLISHE.find(x=>x.p===cur);
  kb.innerHTML=myWordsBox()+`<div class="parts-nav" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr));margin-top:14px">${window.KLISHE.map(x=>`<button data-p="${x.p}" aria-pressed="${x.p===cur}"><span class="n">${x.p}</span><b>${esc(PART(x.p).short)}</b><small>${PART(x.p).name}</small></button>`).join('')}</div>
  <div class="card tint" style="margin-bottom:14px"><h2 style="margin:0 0 4px">${cur} абзац. ${esc(K.title)}</h2><p style="margin:0">${esc(K.tip)}</p></div>
  <div class="stack">${K.groups.map(g=>g.link?window.LINKS.map(L=>`<div class="kl-group"><h3>${esc(L.name)} <small>${esc(L.alt)}</small></h3>${L.items.map((s,i)=>phrase(s,i+1,vals)).join('')}</div>`).join(''):
   g.sec?`<div class="kl-sec"><h2>${esc(g.sec)}</h2>${g.hint?`<p>${esc(g.hint)}</p>`:''}</div>`:`<div class="kl-group"><h3>${esc(g.h)}</h3>${g.hint?`<p class="small muted" style="margin:0 0 8px">${esc(g.hint)}</p>`:''}${g.words?`<div class="tags">${g.items.map(s=>`<span class="tag out" style="font-size:14px">${esc(s)}</span>`).join('')}</div>`:g.items.map((s,i)=>phrase(s,i+1,vals)).join('')}</div>`).join('')}</div>`;
  $$('.parts-nav button',kb).forEach(b=>b.onclick=()=>{cur=+b.dataset.p;store.set('klpart',cur);draw()});
  $$('.myw input',kb).forEach(inp=>inp.oninput=()=>{const v=myWords();v[inp.dataset.k]=inp.value;store.set('mywords',v);clearTimeout(draw.t);draw.t=setTimeout(()=>{const a=document.activeElement&&document.activeElement.id;draw();if(a){const el=$('#'+a);if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}}},500)})};
 draw()}
function klLinks(kb){const vals=myWords();kb.innerHTML=`<p>Пятый абзац: отсылка к обоим примерам + вид смысловой связи + пояснение. Вспомогательные слова подсказывают вид связи.</p><div class="stack">${window.LINKS.map(L=>`<div class="kl-group"><h3>${esc(L.name)} <small>${esc(L.alt)}</small></h3><p class="small" style="margin:0 0 6px">${esc(L.what)}</p><p class="small"><b>Вспомогательные слова:</b> ${esc(L.words)}</p>${L.items.map((s,i)=>phrase(s,i+1,vals)).join('')}${L.ex?`<p class="small" style="margin:8px 0 4px"><a href="#/ideal/${L.ex}">Пример в идеальном сочинении</a></p>`:''}</div>`).join('')}</div>`}
function klPairs(kb){kb.innerHTML=`<p>Примеры из таблицы преподавателя: как собственное отношение (6 абзац) переходит в литературный аргумент (7 абзац).</p><div class="stack">${window.PAIRS.map(([a,b,id])=>`<div class="card"><div class="pp pp6"><span class="lab">6 абзац</span><span class="txt">${esc(a)}</span></div><div class="pp pp7"><span class="lab">7 абзац — начало</span><span class="txt">${esc(b)}</span></div><div class="actions" style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-copy="${esc(a+' '+b)}">${ICON.copy} Копировать</button>${id?`<a class="btn sm ghost" href="#/argumenty/${id}">Аргумент целиком</a>`:''}</div></div>`).join('')}</div>`}

/* ===== 04 идеальные сочинения ===== */
function klMark(t){return esc(t).replace(/\[\[(.+?)\]\]/g,'<mark class="kl">$1</mark>')}
const plainEss=t=>t.replace(/\[\[|\]\]/g,'');
function essayParas(E){return E.paras.map(([n,t])=>`<div class="pp pp${n}"><span class="lab">${n} — ${esc(PART(n).name)}</span><span class="txt">${klMark(t)}</span></div>`).join('')}
function ideal(app,sub){const p=PG.ideal;app.dataset.title=p.t;
 app.innerHTML=head(p,navTop(p.id))+`<p>Каждый абзац выделен своим цветом и подписан, клише подчёркнуты. Под сочинением — исходный текст и разбор: за что максимальный балл.</p>
 <div class="tags" style="margin:0 0 14px">${window.PARTS.map(x=>`<span class="tag pp${x.n}" style="color:var(--ink)">${x.n} ${esc(x.short)}</span>`).join('')}</div>
 <div class="list">${window.ESSAYS.map((E,i)=>`<details class="essay" id="e-${E.id}" ${sub===E.id?'open':''}><summary><span class="no">${String(i+1).padStart(2,'0')}</span><span><span class="tt">${esc(E.q)}</span><br><span class="src">${esc(E.author)} · связь: ${esc(E.link)}${E.fromPlan?' · по плану преподавателя':''}${E.variant?' · вариант':''}</span></span><span class="chev">${ICON.chev}</span></summary>
  <div class="essay-body">${E.src?`<p class="small muted">${esc(E.src)}</p>`:''}${E.heroes?`<p class="small"><b>Герои:</b> ${esc(E.heroes)}</p>`:''}
  ${essayParas(E)}<p class="small muted">${countWords(E.paras.map(x=>plainEss(x[1])).join(' '))} слов</p>
  ${E.note?`<div class="note"><b>Примечание</b>${esc(E.note)}</div>`:''}
  <div class="card tint" style="margin-top:10px"><h3>За что максимум</h3><ul class="clean">${E.why.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
  ${E.text?`<details style="margin-top:12px"><summary class="btn sm">Исходный текст</summary><div style="margin-top:10px">${renderText(E.text)}</div></details>`:''}
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px"><button class="btn sm" data-ce="${E.id}">${ICON.copy} Копировать сочинение</button><a class="btn sm ghost" href="#/trenazhery/poryadok?e=${E.id}">Собрать по порядку</a></div></div></details>`).join('')}</div>
 <h2>Фрагменты: комментарий и смысловая связь</h2><p>Абзацы 1–5 из материалов преподавателя — образцы комментария к публицистическому и художественному тексту.</p>
 <div class="list">${window.FRAGMENTS.map(F=>`<details class="essay" id="e-${F.id}" ${sub===F.id?'open':''}><summary><span class="no">${esc(F.author.split(' ').pop().slice(0,2))}</span><span><span class="tt">${esc(F.q)}</span><br><span class="src">${esc(F.author)} · ${esc(F.title)} · связь: ${esc(F.link)}</span></span><span class="chev">${ICON.chev}</span></summary>
  <div class="essay-body"><p class="small muted">${esc(F.about)}</p>${essayParas(F)}</div></details>`).join('')}</div>`+pager(p.id);
 app.addEventListener('click',e=>{const b=e.target.closest('[data-ce]');if(!b)return;const E=window.ESSAYS.find(x=>x.id===b.dataset.ce);copy(E.paras.map(x=>plainEss(x[1])).join('\n'),'Сочинение скопировано')});
 if(sub){const el=$('#e-'+sub);if(el)setTimeout(()=>el.scrollIntoView({behavior:'smooth'}),60)}}

/* ===== 05 работа с текстом ===== */
function tekst(app){const p=PG.tekst;app.dataset.title=p.t;
 const ex=id=>{const E=window.ESSAYS.find(x=>x.id===id);return E?E.paras.find(x=>x[0]===5)[1]:''};
 app.innerHTML=head(p,navTop(p.id))+`<div class="stack">
 <div class="card"><h2>1. Как найти проблему и позицию автора</h2><ol class="steps">
  <li>Понять, <b>о чём</b> текст: какой вопрос задаёт себе автор. Обычно проблема видна в главном событии или в рассуждении автора.</li>
  <li>Сформулировать проблему <b>вопросом</b>: «Как надо относиться к…?», «В чём проявляется…?», «Должен ли человек…?».</li>
  <li><b>Публицистика:</b> позиция обычно сказана прямо — ищем слова «я думаю», «важно», «нужно», выводы в конце.</li>
  <li><b>Художественный текст:</b> позиция видна из поступков героев (кого автор одобряет, кого осуждает), из слов рассказчика и из финала.</li>
  <li>Проверка: позиция — это <b>ответ на вопрос</b> из 1 абзаца.</li></ol>
  <div class="note"><b>Клише для художественного текста</b>«Писатель не заявляет свою позицию открыто, однако она становится понятна, если проанализировать поступки главных героев». «… она становится понятна благодаря рассказчику, точку зрения которого автор явно разделяет».</div></div>
 <div class="card"><h2>2. Как выбрать два примера-иллюстрации</h2><ul class="clean">
  <li>Пример — это <b>эпизод</b> текста, который помогает понять позицию автора.</li>
  <li>Два примера — из <b>разных</b> эпизодов: разные герои, разные поступки или разные моменты времени.</li>
  <li>Пример = короткий пересказ («Автор описывает…», «… отмечает, что…») + <b>пояснение</b> («Читатели понимают…», «Становится ясно…», «Автор приводит читателей к мысли о том, что…»).</li>
  <li>Говорим о героях, <b>не обобщаем</b>: пояснение — о том, каким показан герой, что вызывает его поступок у читателей.</li>
  <li>Пересказ не должен быть длинным: важнее пояснение.</li></ul></div>
 <div class="card"><h2>3. Виды смысловой связи</h2><p>В пятом абзаце нужно назвать, как связаны два примера, и объяснить, зачем автор так построил текст.</p>
  <div class="stack">${window.LINKS.map(L=>`<div class="rule"><h3>${esc(L.name)} <span class="tag out">${esc(L.alt)}</span></h3><p style="margin:0 0 4px">${esc(L.what)}</p><p class="small muted" style="margin:0">Подсказка-слова: ${esc(L.words)}</p>${L.ex?`<div class="ok"><b>Образец (5 абзац)</b>${klMark(ex(L.ex))}</div>`:''}</div>`).join('')}</div></div>
 <div class="card tint"><h2>Упражнения</h2><p>Проверить себя можно в разделе «Тренажёры».</p><div style="display:flex;gap:6px;flex-wrap:wrap"><a class="btn sm" href="#/trenazhery/poziciya">Найди позицию автора</a><a class="btn sm" href="#/trenazhery/svyaz">Определи вид связи</a><a class="btn sm" href="#/trenazhery/poryadok">Собери сочинение по порядку</a></div></div></div>`+pager(p.id)}

/* ===== 06 тренажёры ===== */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function trenazhery(app,sub,qs){const p=PG.trenazhery;app.dataset.title=p.t;const tabs=[['svyaz','Вид связи'],['poryadok','Порядок абзацев'],['poziciya','Позиция автора'],['kartochki','Карточки клише']];
 const tab=tabs.some(t=>t[0]===sub)?sub:'svyaz';
 app.innerHTML=head(p,navTop(p.id))+`<div class="seg">${tabs.map(([k,t])=>`<button data-t="${k}" aria-pressed="${tab===k}">${t}</button>`).join('')}</div><div id="tb"></div>`+pager(p.id);
 $$('.seg button',app).forEach(b=>b.onclick=()=>location.hash='#/trenazhery/'+b.dataset.t);
 ({svyaz:trSvyaz,poryadok:trOrder,poziciya:trPos,kartochki:trCards})[tab]($('#tb'),new URLSearchParams(qs))}
function scoreLine(k,total){const s=store.get('trn:'+k,{best:0});return `<p class="small muted">Лучший результат: ${s.best} из ${total}</p>`}
function saveScore(k,n){const s=store.get('trn:'+k,{best:0});if(n>s.best)store.set('trn:'+k,{best:n})}
function trSvyaz(tb){const Q=shuffle(window.LINKQUIZ);let i=0,right=0;
 const opts=['protiv','sravn','prich','dop','detal'];
 const draw=()=>{if(i>=Q.length){saveScore('svyaz',right);tb.innerHTML=`<div class="card"><h2>Готово: ${right} из ${Q.length}</h2>${scoreLine('svyaz',Q.length)}<button class="btn primary" id="again">Ещё раз</button></div>`;$('#again').onclick=()=>trSvyaz(tb);return}
  const q=Q[i];tb.innerHTML=`<div class="card"><p class="small muted">Вопрос ${i+1} из ${Q.length} · ${esc(q.a)}</p><div class="pp pp3"><span class="lab">Пример 1</span><span class="txt">${esc(q.e1)}</span></div><div class="pp pp4"><span class="lab">Пример 2</span><span class="txt">${esc(q.e2)}</span></div>
  <h3 style="margin-top:14px">Какой вид смысловой связи?</h3><div id="qo">${opts.map(o=>`<button class="quiz-opt" data-o="${o}">${esc(LINK(o).name)}</button>`).join('')}</div><div id="qr"></div></div>`;
  $$('#qo button',tb).forEach(b=>b.onclick=()=>{const ok=b.dataset.o===q.ans;if(ok)right++;$$('#qo button',tb).forEach(x=>{x.disabled=true;if(x.dataset.o===q.ans)x.classList.add('right')});if(!ok)b.classList.add('picked');
   $('#qr',tb).innerHTML=`<div class="note"><b>${ok?'Верно':'Правильный ответ'}: ${esc(LINK(q.ans).name)}</b>${esc(q.why)}</div><button class="btn primary" id="nx">Дальше</button>`;$('#nx',tb).onclick=()=>{i++;draw()}})};
 draw()}
function trOrder(tb,qs){const list=window.ESSAYS;let E=list.find(x=>x.id===qs.get('e'))||list[0];
 const start=()=>{let pool=shuffle(E.paras);let placed=[];let miss=0;
  const draw=()=>{const done=placed.length===E.paras.length;
   tb.innerHTML=`<div class="card"><div class="field"><label for="oe">Сочинение</label><select id="oe">${list.map(x=>`<option value="${x.id}" ${x.id===E.id?'selected':''}>${esc(x.author)} — ${esc(x.q)}</option>`).join('')}</select></div>
   <p>Нажимать на абзацы в правильном порядке: от проблемного вопроса до заключения.${miss?` <span class="muted">Промахов: ${miss}</span>`:''}</p>
   <div class="order-done">${placed.map(([n,t])=>`<div class="pp pp${n}"><span class="lab">${n} — ${esc(PART(n).name)}</span><span class="txt">${klMark(t)}</span></div>`).join('')}</div>
   ${done?`<div class="note"><b>Готово</b>Все абзацы на месте${miss?`, промахов: ${miss}`:', без промахов'}.</div><button class="btn primary" id="ag">Ещё раз</button>`:`<h3>Следующий абзац — ${placed.length+1}: ${esc(PART(placed.length+1).name)}?</h3><div class="order-pool">${pool.map((x,k)=>`<button class="ord" data-k="${k}">${esc(plainEss(x[1]).slice(0,220))}${x[1].length>220?'…':''}</button>`).join('')}</div>`}</div>`;
   $('#oe',tb).onchange=e=>{E=list.find(x=>x.id===e.target.value);start()};
   if(done){$('#ag',tb).onclick=start;if(!miss)saveScore('order-'+E.id,1);return}
   $$('.ord',tb).forEach(b=>b.onclick=()=>{const x=pool[+b.dataset.k];if(x[0]===placed.length+1){placed.push(x);pool.splice(+b.dataset.k,1);draw()}else{miss++;b.style.borderColor='var(--krit-d)';toast('Это абзац другой части — попробовать ещё');setTimeout(()=>{b.style.borderColor=''},700)}})};
  draw()};
 start()}
function trPos(tb){const Q=window.POSQUIZ;let i=0,right=0;
 const draw=()=>{if(i>=Q.length){saveScore('poz',right);tb.innerHTML=`<div class="card"><h2>Готово: ${right} из ${Q.length}</h2>${scoreLine('poz',Q.length)}<button class="btn primary" id="again">Ещё раз</button></div>`;$('#again').onclick=()=>trPos(tb);return}
  const q=Q[i];const opts=shuffle([q.ans,...shuffle(Q.filter(x=>x!==q)).slice(0,2).map(x=>x.ans)]);
  tb.innerHTML=`<div class="card"><p class="small muted">Текст ${i+1} из ${Q.length} · ${esc(q.a)}</p><h3>Проблемный вопрос: ${esc(q.q)}</h3>
  ${q.text?`<details><summary class="btn sm">Открыть текст</summary><p class="small muted" style="margin:8px 0">Можно нажать на предложение, где, по-вашему, лучше всего видна позиция автора.</p><div id="tx">${renderText(q.text,{tap:true})}</div></details>`:'<p class="small muted">Исходного текста в материалах нет — ориентир: образец сочинения в разделе «Идеальные сочинения».</p>'}
  <h3 style="margin-top:14px">Какой ответ даёт автор на этот вопрос?</h3><div id="qo">${opts.map((o,k)=>`<button class="quiz-opt" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="qr"></div></div>`;
  const tx=$('#tx',tb);if(tx)tx.onclick=e=>{const s=e.target.closest('.sent');if(s)s.classList.toggle('on')};
  $$('#qo button',tb).forEach(b=>b.onclick=()=>{const ok=opts[+b.dataset.k]===q.ans;if(ok)right++;$$('#qo button',tb).forEach(x=>{x.disabled=true;if(opts[+x.dataset.k]===q.ans)x.classList.add('right')});if(!ok)b.classList.add('picked');
   if(tx&&q.key)q.key.forEach(n=>{const s=$(`.sent[data-n="${n}"]`,tx);if(s)s.classList.add('on')});
   $('#qr',tb).innerHTML=`<div class="note"><b>${ok?'Верно':'Правильный ответ выделен'}</b>${q.keyNote?esc(q.keyNote):'Другие варианты — позиции авторов других текстов.'}</div><button class="btn primary" id="nx">Дальше</button>`;$('#nx',tb).onclick=()=>{i++;draw()}})};
 draw()}
function cardDeck(){const out=[];window.KLISHE.forEach(K=>{if(K.dup)return;K.groups.forEach(g=>{if(g.link||g.words||g.sec)return;g.items.forEach(s=>out.push({id:'k'+K.p+'-'+out.length,f:K.p===3?'Абзацы 3 и 4: примеры и пояснения':`Абзац ${K.p}: ${PART(K.p).short}`,s:g.h,b:s}))})});
 window.LINKS.forEach(L=>L.items.slice(0,4).forEach((s,i)=>out.push({id:'l'+L.id+i,f:'Абзац 5: смысловая связь',s:L.name,b:s})));return out}
function trCards(tb){const all=cardDeck();const st=store.get('cards',{});let mode='learn';
 const draw=()=>{const known=all.filter(c=>st[c.id]==='k').length;const deck=all.filter(c=>mode==='all'||st[c.id]!=='k');const c=deck[Math.floor(Math.random()*deck.length)];
  tb.innerHTML=`<div class="card"><p class="small muted">Знаю: ${known} из ${all.length}. Нажать на карточку, чтобы перевернуть.</p><div class="seg"><button data-m="learn" aria-pressed="${mode==='learn'}">Только невыученные</button><button data-m="all" aria-pressed="${mode==='all'}">Все</button></div>
  ${c?`<div class="flip" id="fl"><div class="flip-in"><div class="flip-f"><span class="small">${esc(c.s)}</span><b>${esc(c.f)}</b><span class="small" style="margin-top:10px">Какое клише здесь подходит?</span></div><div class="flip-b">${esc(c.b)}</div></div></div>
  <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" id="rp">Повторить</button><button class="btn primary" id="kn">Знаю</button></div>`:`<div class="note"><b>Все карточки выучены</b>Можно повторить все или сбросить прогресс.</div>`}
  <p style="margin-top:12px"><button class="btn sm ghost" id="rs">Сбросить прогресс</button></p></div>`;
  $$('.seg button',tb).forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  const fl=$('#fl',tb);if(fl)fl.onclick=()=>fl.classList.toggle('on');
  if(c){$('#kn',tb).onclick=()=>{st[c.id]='k';store.set('cards',st);draw()};$('#rp',tb).onclick=()=>{st[c.id]='r';store.set('cards',st);draw()}}
  $('#rs',tb).onclick=()=>{if(confirm('Сбросить отметки «Знаю»?')){Object.keys(st).forEach(k=>delete st[k]);store.set('cards',st);draw()}}};
 draw()}

/* ===== 07 аргументы ===== */
function argCard(a,open){return `<article class="arg" id="a-${a.id}"><div class="meta">${a.topics.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}<span class="tag out">${a.src==='м'?'из материалов':'школьная программа'}</span></div>
 <h3 class="q">${esc(a.a)} «${esc(a.t)}»<span class="muted small" style="font-family:var(--sans);font-weight:500"> · ${esc(a.g)}</span></h3>
 <p class="small"><b>Герои:</b> ${esc(a.heroes)}</p>
 <details ${open?'open':''}><summary class="small" style="cursor:pointer;font-weight:700">Краткий сюжет</summary><p class="bank-p">${esc(a.plot)}</p></details>
 <div class="pp pp7" style="margin-top:8px"><span class="lab">Готовый 7 абзац</span><span class="txt">${esc(a.arg)}</span></div>
 <div class="actions"><button class="btn sm" data-cp="${esc(a.arg)}">${ICON.copy} Копировать</button></div></article>`}
function argumenty(app,sub){const p=PG.argumenty;app.dataset.title=p.t;let cur='all',q='';
 app.innerHTML=head(p,navTop(p.id))+`<p>Аргументы для 7 абзаца: автор, название, герои, краткий сюжет и готовый абзац. Аргумент лучше пересказать своими словами и связать с мыслью из 6 абзаца.</p>
 <div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="aq" type="search" placeholder="Поиск: автор, произведение, герой, слово"></div>
 <div class="chips" id="ac"><button data-t="all" aria-pressed="true">Все темы</button>${window.TOPICS.map(t=>`<button data-t="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div><div class="list" id="al"></div>`+pager(p.id);
 const draw=()=>{const nq=norm(q);const L=window.ARGS.filter(a=>(cur==='all'||a.topics.includes(cur))&&(!nq||norm(a.a+' '+a.t+' '+a.heroes+' '+a.plot).includes(nq)));
  $('#al').innerHTML=L.map(a=>argCard(a,sub===a.id)).join('')||'<p class="empty">Ничего не найдено</p>'};
 $('#ac').onclick=e=>{const b=e.target.closest('button');if(!b)return;cur=b.dataset.t;$$('#ac button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 $('#aq').oninput=e=>{q=e.target.value;draw()};
 $('#al').onclick=e=>{const b=e.target.closest('[data-cp]');if(b)copy(b.dataset.cp,'Аргумент скопирован')};
 draw();if(sub){const el=$('#a-'+sub);if(el)setTimeout(()=>el.scrollIntoView({behavior:'smooth'}),60)}}

/* ===== 08 как не потерять баллы ===== */
function bally(app){const p=PG.bally;app.dataset.title=p.t;const cs=[...new Set(window.RULES.map(r=>r.c))];
 app.innerHTML=head(p,navTop(p.id))+`<p>По каждому критерию — правило и верный образец из идеальных сочинений.</p>
 ${cs.map(c=>{const C=window.CRITERIA.find(x=>x.k===c);return `<h2>${c}. ${esc(C?C.name:'')}</h2><div class="grid g2">${window.RULES.filter(r=>r.c===c).map(r=>`<div class="rule"><h3>${esc(r.h)}</h3><p style="margin:0">${esc(r.t)}</p><div class="ok"><b>Образец</b>${esc(r.ok)}</div></div>`).join('')}</div>`}).join('')}`+pager(p.id)}

/* ===== проверка текста сочинения ===== */
const STOPW=new Set('этот этого этой этом этих также который которая которые которого которой может можно когда тогда только более менее очень между перед после будет быть было были есть если чтобы потому поэтому своей свою свои своих своим такой такая такие таким такое человек человека автор автора автором текста текст ответ вопрос вопросы позиция позиции согласна согласен считаю мнению читатели читателей понимают становится ясно хочу сказать заключение вспомним пример примере примера'.split(' '));
const MARK={expl:/(понима|ясно|приводит читател|делает вывод|призывает|показыва|убежда|восхища|осужда)/,
 link:/(противопостав|контраст|антитез|сравн|сопостав|причин|следств|дополн|детализ|конкретиз)/,
 att:/(соглас|близк|разделяю|позволю себе не)/};
function splitParas(t){return t.split(/\n+/).map(x=>x.trim()).filter(Boolean)}
function sentSplit(t){return t.replace(/([.!?…])\s+(?=[«"А-ЯЁA-Z—–-])/g,'$1\u0001').split('\u0001').filter(s=>s.trim())}
function stemsOf(t){return norm(t).replace(/[^а-яa-z\s-]/g,' ').split(/\s+/).filter(w=>w.length>4&&!STOPW.has(w)).map(w=>w.slice(0,Math.max(5,w.length-2)))}
function jacc(a,b){const A=new Set(stemsOf(a)),B=new Set(stemsOf(b));if(!A.size||!B.size)return 0;let n=0;A.forEach(x=>{if(B.has(x))n++});return n/Math.min(A.size,B.size)}
function copied(essay,src){if(!src)return [];const w=s=>norm(s).replace(/\(\d+\)/g,' ').replace(/[^а-яa-z\s]/g,' ').split(/\s+/).filter(Boolean);
 const S=w(src),E=w(essay.replace(/«[^»]*»/g,' '));const set=new Set();for(let i=0;i+7<=S.length;i++)set.add(S.slice(i,i+7).join(' '));
 const hits=[];for(let i=0;i+7<=E.length;i++){const g=E.slice(i,i+7).join(' ');if(set.has(g)){hits.push(g);i+=6}}return hits}
function checkEssay(text,opts={}){const paras=opts.paras||splitParas(text);const full=paras.join('\n');const L=[];const add=(lvl,t)=>L.push({lvl,t});
 const n=countWords(full);
 if(n<150)add('bad',`Слов: ${n}. Нужно не меньше 150, иначе задание оценивается в 0 баллов.`);else add('ok',`Слов: ${n} — объём достаточный.`);
 if(paras.length===8)add('ok','8 абзацев — как в схеме.');else add('mid',`Абзацев: ${paras.length}. По схеме их 8: вопрос, позиция, пример 1, пример 2, связь, отношение, аргумент, заключение.`);
 const P=i=>paras[i]||'';
 if(paras.length>=1){if(/\?/.test(P(0))&&/ответ на этот вопрос/i.test(P(0)))add('ok','1 абзац: есть проблемный вопрос и указано, кто на него отвечает.');else add('mid','1 абзац: нужен проблемный вопрос со знаком «?» и фраза «Ответ на этот вопрос даёт …».')}
 if(paras.length>=4){[2,3].forEach(i=>{if(MARK.expl.test(norm(P(i))))add('ok',`${i+1} абзац: есть пояснение к примеру.`);else add('mid',`${i+1} абзац: к примеру нужно пояснение — «Читатели понимают…», «Становится ясно…», «Автор приводит читателей к мысли о том, что…».`)});
  const s3=sentSplit(P(2)).slice(-2).join(' '),s4=sentSplit(P(3)).slice(-2).join(' ');if(jacc(s3,s4)>.6)add('mid','Пояснения к примеру 1 и примеру 2 похожи. Каждое пояснение — новая мысль.')}
 if(paras.length>=5){if(MARK.link.test(norm(P(4))))add('ok','5 абзац: назван вид смысловой связи.');else add('mid','5 абзац: нужно назвать вид смысловой связи (противопоставление, сравнение, аналогия, причинно-следственная связь, дополнение, детализация) и объяснить её.')}
 if(paras.length>=6){if(MARK.att.test(norm(P(5))))add('ok','6 абзац: выражено собственное отношение.');else add('mid','6 абзац: нужно выразить своё отношение: «Я согласна с позицией автора и тоже считаю, что…».');
  if(jacc(P(1),P(5))>.75)add('mid','6 абзац почти повторяет позицию автора. Своё отношение лучше сформулировать своими словами.')}
 if(paras.length>=7){if(/«[^»]+»/.test(P(6))||/жизн|вспомним/i.test(P(6)))add('ok','7 абзац: есть аргумент.');else add('mid','7 абзац: нужен аргумент — произведение (автор, название в кавычках, герой, эпизод) или пример из жизни.')}
 if(/в заключении\s+(хочу|я|ещё|еще|можно|хочется)/i.test(full))add('bad','«В заключение» пишется с буквой «е» на конце.');
 else if(paras.length>=8){if(/^в заключение/i.test(P(7)))add('ok','8 абзац: заключение начинается с «В заключение».');else add('mid','8 абзац: заключение удобно начать с «В заключение хочу сказать о том, что…».')}
 const hits=copied(full,opts.src);if(hits.length)add('mid',`Похоже на переписывание текста: ${hits.length} ${plural(hits.length,'фрагмент','фрагмента','фрагментов')} по 7 слов подряд совпадают с исходным текстом (например: «${hits[0]}…»). Нужно пересказать своими словами или оформить как цитату в кавычках.`);
 else if(opts.src)add('ok','Дословных кусков исходного текста без кавычек не найдено.');
 const cnt={};stemsOf(full).forEach(s=>cnt[s]=(cnt[s]||0)+1);const ign=opts.ignore?stemsOf(opts.ignore):[];
 const names=(full.match(/[^.!?…\s]\s+[А-ЯЁ][а-яё]+/g)||[]).map(x=>x.replace(/^.\s+/,'')).join(' ');ign.push(...stemsOf(names));const lim=Math.max(5,Math.round(countWords(full)/70));
 const rep=Object.entries(cnt).filter(([s,c])=>c>=lim&&!ign.includes(s)).sort((a,b)=>b[1]-a[1]).slice(0,4);
 if(rep.length)add('mid','Частые повторы: '+rep.map(([s,c])=>`«${s}…» ×${c}`).join(', ')+'. Часть можно заменить синонимами или местоимениями.');
 const long=sentSplit(full).filter(s=>countWords(s)>40);if(long.length)add('mid',`Длинные предложения (больше 40 слов): ${long.length}. Их лучше разделить — так меньше риск ошибок.`);
 return {n,L}}
function checksHtml(r){return `<div class="checks">${r.L.map(x=>`<div class="${x.lvl}"><span class="ic">${x.lvl==='ok'?'✓':x.lvl==='bad'?'!':'•'}</span><span>${esc(x.t)}</span></div>`).join('')}</div>`}

/* ===== 09 конструктор ===== */
const BSTEPS=[['Текст','исходный'],['1–2','вопрос, позиция'],['3','пример 1'],['4','пример 2'],['5','связь'],['6–7','я + аргумент'],['8','заключение'],['Готово','черновик']];
const BEMPTY=()=>({text:'',author:'',kind:'hud',q:'',pos:'',p:['','','','','','','',''],e1n:[],e2n:[],link:'',argId:'',step:0,id:null,topic:''});
function konstruktor(app){const p=PG.konstruktor;app.dataset.title=p.t;let B=Object.assign(BEMPTY(),store.get('builder',{}));if(!Array.isArray(B.p)||B.p.length!==8)B.p=BEMPTY().p;
 const save=()=>store.set('builder',B);
 app.innerHTML=head(p,navTop(p.id))+`<div class="note"><b>Как это работает</b>Шаг за шагом: на каждом шаге — подсказка, клише (нажать, чтобы вставить в абзац) и поле для своего текста. В конце черновик собирается целиком и проверяется по правилам. Всё сохраняется автоматически.</div>
 <div class="bsteps" id="bs"></div><div class="bgrid"><div id="bb"></div><aside class="sticky-side" id="bside"></aside></div>`+pager(p.id);
 const vals=()=>({author:B.author,q:B.q,pos:B.pos,kw:'',hero:''});
 const ins=(i,s)=>{const t=fixQ(fillTpl(s,vals(),false));const ta=$('#pa'+i);const cur=ta?ta.value:B.p[i];
  const v=cur.trim()?cur.replace(/\s*$/,' ')+t:t;B.p[i]=v;if(ta){ta.value=v;ta.focus();const k=v.indexOf('…');if(k>=0)ta.setSelectionRange(k,k+1);else ta.setSelectionRange(v.length,v.length)}save();side()};
 const area=(i,ph,rows=5)=>`<div class="field"><label for="pa${i}">Абзац ${i+1}: ${esc(PART(i+1).name)}</label><textarea id="pa${i}" data-i="${i}" rows="${rows}" placeholder="${esc(ph)}">${esc(B.p[i])}</textarea><span class="hint">Многоточие «…» — место для своих слов.</span></div>`;
 const chips=(i,list)=>`<div class="sugg" style="margin-bottom:10px">${list.map(s=>`<button class="phr" data-ins="${i}" data-s="${esc(s)}"><span class="i">+</span><span>${fillTpl(esc(s),vals(),true)}</span></button>`).join('')}</div>`;
 const K=n=>window.KLISHE.find(x=>x.p===n);
 const pick=(n,h)=>(K(n).groups.find(g=>g.h===h)||{items:[]}).items;
 function side(){const full=B.p.filter(x=>x.trim()).join('\n');const n=countWords(full);
  $('#bside').innerHTML=`<div class="card"><div class="wcount">${n}<small>${plural(n,'слово','слова','слов')}</small></div><div class="meter"><i style="width:${Math.min(100,n/3.5)}%"></i></div><p class="small muted">Минимум 150 слов.</p>
  <div class="small">${B.p.map((x,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0"><span>${i+1}. ${esc(PART(i+1).short)}</span><span>${x.trim()?'✓':'—'}</span></div>`).join('')}</div>
  <button class="btn sm" id="sv" style="margin-top:10px">Сохранить черновик</button> <button class="btn sm ghost" id="nw">Новое</button></div>`;
  $('#sv').onclick=async()=>{await saveDraft(B);toast(USER?'Черновик сохранён в аккаунте':'Черновик сохранён в браузере')};
  $('#nw').onclick=()=>{if(confirm('Начать новое сочинение? Текущий черновик останется в профиле, если он был сохранён.')){B=BEMPTY();save();draw()}}}
 function steps(){$('#bs').innerHTML=BSTEPS.map(([a,b],i)=>`<button data-s="${i}" ${i===B.step?'aria-current="step"':''} class="${i<B.step?'done':''}">${a}<span>${b}</span></button>`).join('');
  $$('#bs button').forEach(b=>b.onclick=()=>{B.step=+b.dataset.s;save();draw()})}
 const navB=(back=true,next='Дальше')=>`<div style="display:flex;gap:8px;justify-content:space-between;margin-top:14px">${back?'<button class="btn" id="bk">← Назад</button>':'<span></span>'}${next?`<button class="btn primary" id="fw">${next} →</button>`:''}</div>`;
 function srcPicker(key){if(!B.text.trim())return '<p class="small muted">Исходный текст не вставлен — можно вернуться к первому шагу.</p>';
  return `<details ${B[key].length?'':'open'}><summary class="btn sm">Исходный текст — отметить предложения для примера</summary><div class="srctext" id="sp" style="margin-top:8px">${numbered(B.text).map(([n,s])=>`<span class="sent${B[key].includes(n)?' on':''}" data-n="${n}"><sup>${n}</sup>${esc(s)} </span>`).join('')}</div></details>
  <p class="small">Отмечены предложения: <b id="spn">${B[key].length?B[key].sort((a,b)=>a-b).join(', '):'нет'}</b></p>`}
 function bindPicker(key){const sp=$('#sp');if(!sp)return;sp.onclick=e=>{const s=e.target.closest('.sent');if(!s)return;const n=+s.dataset.n;const k=B[key].indexOf(n);if(k>=0)B[key].splice(k,1);else B[key].push(n);s.classList.toggle('on');$('#spn').textContent=B[key].length?B[key].sort((a,b)=>a-b).join(', '):'нет';save()}}
 function draw(){steps();side();const bb=$('#bb');const s=B.step;
  if(s===0){bb.innerHTML=`<div class="card"><h2>Исходный текст</h2><div class="field"><label for="btx">Текст из варианта ЕГЭ</label><textarea id="btx" rows="12" placeholder="Вставить текст целиком. Номера предложений (1), (2)… можно оставить — тогда предложения легко отмечать.">${esc(B.text)}</textarea></div>
   <div class="grid g2"><div class="field"><label for="bau">Автор текста (И. О. Фамилия)</label><input id="bau" value="${esc(B.author)}" placeholder="К. М. Симонов"></div>
   <div class="field"><label>Какой текст</label><div class="seg" id="bk2" style="margin:0"><button data-k="hud" aria-pressed="${B.kind==='hud'}">Художественный</button><button data-k="pub" aria-pressed="${B.kind==='pub'}">Публицистический</button></div></div></div>
   <p class="small muted">Для тренировки можно взять текст из материалов: <button class="btn sm ghost" data-demo="korovin">Коровин</button> <button class="btn sm ghost" data-demo="simonov">Симонов</button> <button class="btn sm ghost" data-demo="korchagin">Корчагин</button></p>${navB(false)}</div>`;
   $('#btx').oninput=e=>{B.text=e.target.value;save()};$('#bau').oninput=e=>{B.author=e.target.value;save()};
   $$('#bk2 button').forEach(b=>b.onclick=()=>{B.kind=b.dataset.k;save();$$('#bk2 button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
   $$('[data-demo]',bb).forEach(b=>b.onclick=()=>{const T=window.TEXTS[b.dataset.demo];B.text=T.paras.filter(x=>!/^[>*]/.test(x)).map(x=>x.replace(/^~/,'')).join('\n');B.author=T.author;B.kind='hud';save();draw()})}
  if(s===1){bb.innerHTML=`<div class="card"><h2>Проблемный вопрос и позиция автора</h2>
   <div class="field"><label for="bq">Проблемный вопрос</label><input id="bq" value="${esc(B.q)}" placeholder="Как надо относиться к молодым талантливым людям?"><span class="hint">Вопрос о том, над чем размышляет автор. Проверка: в тексте есть ответ на этот вопрос.</span></div>
   <div class="field"><label for="bp">Позиция автора — ответ на этот вопрос</label><input id="bp" value="${esc(B.pos)}" placeholder="молодой талант нужно замечать и поддерживать"><span class="hint">Своими словами, с маленькой буквы — встанет после «убеждён, что».</span></div>
   ${area(0,'Проблемный вопрос + «Ответ на этот вопрос даёт …»',2)}${chips(0,pick(1,'Формула абзаца'))}
   ${area(1,'Авторская позиция',4)}${chips(1,pick(2,B.kind==='pub'?'Публицистический текст':'Художественный текст'))}${navB()}</div>`;
   $('#bq').oninput=e=>{B.q=e.target.value.trim();save()};$('#bp').oninput=e=>{B.pos=e.target.value.trim().replace(/\.$/,'');save()}}
  if(s===2||s===3){const i=s;const key=s===2?'e1n':'e2n';bb.innerHTML=`<div class="card"><h2>Пример-иллюстрация ${s-1}</h2><p class="small">Эпизод текста, который помогает понять позицию автора. Сначала коротко пересказать, затем пояснить: что показывает эпизод. Говорим о героях, не обобщаем.${s===3?' Это должен быть другой эпизод, не тот, что в примере 1.':''}</p>
   ${srcPicker(key)}${area(i,'Пересказ эпизода + пояснение',7)}<h3>Опорные фразы</h3>${chips(i,B.kind==='pub'?pick(3,'Автор (что делает)').map(x=>'Автор '+x.replace(/\s*\(.*?\)/,'')+' …'):pick(3,'Поступки героя').concat(pick(3,'Детали повествования'),pick(3,'Диалог, монолог')))}<h3>Пояснение</h3>${chips(i,pick(3,'Пояснение'))}${navB()}</div>`;bindPicker(key)}
  if(s===4){bb.innerHTML=`<div class="card"><h2>Смысловая связь</h2><p class="small">Как связаны пример 1 и пример 2? Отсылка к обоим примерам + вид связи + пояснение: зачем автор так построил текст, что чувствуют читатели.</p>
   <div class="seg" id="lk">${window.LINKS.map(L=>`<button data-l="${L.id}" aria-pressed="${B.link===L.id}">${esc(L.name)}</button>`).join('')}</div>
   ${B.link?`<div class="note"><b>${esc(LINK(B.link).name)}</b>${esc(LINK(B.link).what)}</div>`:''}${area(4,'Смысловая связь',6)}${B.link?chips(4,LINK(B.link).items):'<p class="small muted">Выбрать вид связи — появятся клише.</p>'}${navB()}</div>`;
   $$('#lk button').forEach(b=>b.onclick=()=>{B.link=b.dataset.l;save();draw()})}
  if(s===5){const sug=suggestArgs(B.q+' '+B.pos+' '+B.p[5]);bb.innerHTML=`<div class="card"><h2>Собственное отношение и аргумент</h2><p class="small">6 абзац: снова посмотреть на проблемный вопрос и ответить на него своими словами. 7 абзац: аргумент, который подтверждает эту мысль.</p>
   ${area(5,'Я согласна с позицией автора и тоже считаю, что …',3)}${chips(5,pick(6,'Согласие').concat(pick(6,'Частичное согласие и несогласие')))}
   ${area(6,'Аргумент из литературы или жизни',6)}<h3>Аргумент из банка</h3><p class="small muted">Подобраны по словам из вопроса и позиции. Нажать — абзац вставится, его лучше пересказать своими словами.</p>
   <div class="sugg">${(sug.length?sug:window.ARGS.slice(0,4)).map(a=>`<button class="phr" data-arg="${a.id}"><span class="i">+</span><span><b>${esc(a.a)} «${esc(a.t)}»</b><br><span class="small muted">${esc(a.topics.join(', '))}</span></span></button>`).join('')}</div>
   <p class="small"><a href="#/argumenty">Весь банк аргументов</a></p><h3>Переход к аргументу</h3>${chips(6,pick(7,'Переход к аргументу'))}${navB()}</div>`;
   $$('[data-arg]',bb).forEach(b=>b.onclick=()=>{const a=window.ARGS.find(x=>x.id===b.dataset.arg);B.argId=a.id;B.p[6]=a.arg;$('#pa6').value=a.arg;save();side();toast('Аргумент вставлен — лучше пересказать своими словами')})}
  if(s===6){bb.innerHTML=`<div class="card"><h2>Заключение</h2><p class="small">Что следует из того, о чём было сказано? Пишется «В заключениЕ».</p>${area(7,'В заключение хочу сказать о том, что …',3)}${chips(7,pick(8,'Начало заключения'))}${navB(true,'Собрать черновик')}</div>`}
  if(s===7){const full=B.p.filter(x=>x.trim()).join('\n');const r=checkEssay(full,{paras:B.p.filter(x=>x.trim()),src:B.text,ignore:B.author});
   bb.innerHTML=`<div class="card"><h2>Черновик</h2><div class="field"><label for="bfin">Можно править прямо здесь — изменения попадут в абзацы</label><textarea id="bfin" class="essay-out">${esc(full)}</textarea></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="bcp">${ICON.copy} Копировать</button><button class="btn" id="bsv">Сохранить черновик</button><button class="btn ghost" id="bre">Проверить ещё раз</button></div></div>
   <div class="card"><h2>Проверка по правилам</h2>${checksHtml(r)}<p class="small muted" style="margin-top:10px">Автоматическая проверка не заменяет преподавателя: она смотрит на объём, части схемы, повторы и дословное переписывание. Грамотность и факты нужно проверить самостоятельно.</p></div>${navB(true,'')}`;
   $('#bfin').oninput=e=>{const ps=splitParas(e.target.value);B.p=Array.from({length:8},(_,k)=>k<7?(ps[k]||''):ps.slice(7).join(' '));save();side()};
   $('#bcp').onclick=()=>copy($('#bfin').value,'Сочинение скопировано');$('#bsv').onclick=async()=>{await saveDraft(B);toast('Черновик сохранён')};$('#bre').onclick=()=>draw()}
  $$('textarea[data-i]',bb).forEach(t=>t.oninput=()=>{B.p[+t.dataset.i]=t.value;save();side()});
  $$('[data-ins]',bb).forEach(b=>b.onclick=()=>ins(+b.dataset.ins,b.dataset.s));
  const bk=$('#bk'),fw=$('#fw');if(bk)bk.onclick=()=>{B.step--;save();draw();window.scrollTo(0,0)};if(fw)fw.onclick=()=>{
   if(B.step===1){if(!B.p[0].trim())B.p[0]=fixQ(fillTpl(pick(1,'Формула абзаца')[0],vals(),false));}
   B.step++;save();draw();window.scrollTo(0,0)};
  if(s===1&&!B.p[0].trim()&&B.q&&B.author){B.p[0]=fixQ(fillTpl(pick(1,'Формула абзаца')[0],vals(),false));$('#pa0').value=B.p[0];save()}}
 draw()}
function numbered(t){const out=[];const s=t.replace(/\s+/g,' ');const re=/\((\d+)\)/g;
 if(re.test(s)){s.split(/(?=\(\d+\))/).forEach(x=>{const m=x.match(/^\((\d+)\)/);if(m)out.push([+m[1],x.slice(m[0].length).trim()]);else if(x.trim()&&out.length)out[out.length-1][1]+=' '+x.trim()});return out}
 sentSplit(s).forEach((x,i)=>out.push([i+1,x.trim()]));return out}
function suggestArgs(t){const st=stemsOf(t);if(!st.length)return [];
 const sc=window.ARGS.map(a=>{const h=stemsOf(a.topics.join(' ')+' '+a.plot+' '+a.arg);let n=0;st.forEach(s=>{if(h.some(x=>x.startsWith(s.slice(0,5))))n++});return [a,n]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
 return sc.slice(0,5).map(x=>x[0])}

/* ===== 10 проверка ===== */
function proverka(app){const p=PG.proverka;app.dataset.title=p.t;const items=window.CRITERIA.map(c=>`${c.k} — ${c.full}`);
 app.innerHTML=head(p,navTop(p.id))+`<div class="bgrid"><div><div class="card"><div class="field"><label for="pt">Текст сочинения (каждый абзац — с новой строки)</label><textarea id="pt" class="essay-out" style="min-height:320px" placeholder="Вставить сочинение сюда">${esc(store.get('provtext',''))}</textarea></div>
 <details><summary class="btn sm">Добавить исходный текст (для проверки на переписывание)</summary><div class="field" style="margin-top:8px"><textarea id="ps" rows="6" placeholder="Исходный текст">${esc(store.get('provsrc',''))}</textarea></div></details>
 <button class="btn primary" id="pgo" style="margin-top:10px">Проверить</button></div><div id="pr" style="margin-top:14px"></div></div>
 <aside class="sticky-side"><div class="card"><div class="wcount" id="pw">0<small>слов</small></div><div class="meter"><i id="pm" style="width:0"></i></div><p class="small muted">Минимум 150 слов.</p></div>
 <div class="card"><h3>Чек-лист по критериям</h3><div class="checks">${items.map((x,i)=>`<label class="check" style="background:var(--surface);color:var(--ink);border:1px solid var(--line)"><input type="checkbox" data-c="${i}"> <span class="small">${esc(x)}</span></label>`).join('')}</div></div></aside></div>`+pager(p.id);
 const upd=()=>{const n=countWords($('#pt').value);$('#pw').innerHTML=`${n}<small>${plural(n,'слово','слова','слов')}</small>`;$('#pm').style.width=Math.min(100,n/3.5)+'%'};
 $('#pt').oninput=()=>{store.set('provtext',$('#pt').value);upd()};$('#ps').oninput=()=>store.set('provsrc',$('#ps').value);upd();
 $('#pgo').onclick=()=>{const r=checkEssay($('#pt').value,{src:$('#ps').value});$('#pr').innerHTML=`<div class="card"><h2>Результат</h2>${checksHtml(r)}<p class="small muted" style="margin-top:10px">Грамотность, факты и точность пересказа нужно проверить самостоятельно — по чек-листу справа.</p></div>`};
 const ck=store.get('provcheck',{});$$('[data-c]',app).forEach(c=>{c.checked=!!ck[c.dataset.c];c.onchange=()=>{ck[c.dataset.c]=c.checked;store.set('provcheck',ck)}})}

/* ===== 11 день экзамена ===== */
function den(app){const p=PG.den;app.dataset.title=p.t;const D=window.DAY;const ck=store.get('daycheck',{});
 app.innerHTML=head(p,navTop(p.id))+`<div class="grid g2" style="align-items:start"><div class="card"><h2>План на 3 часа 30 минут</h2><div class="timeline">${D.plan.map(([t,x])=>`<div><b>${t}</b><br>${esc(x)}</div>`).join('')}</div></div>
 <div><div class="card"><h2>Что взять</h2><ul class="clean">${D.bring.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3 style="margin-top:12px">Что нельзя</h3><ul class="clean">${D.nobring.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <div class="card"><h2>Чек-лист перед сдачей</h2><div class="checks">${D.check.map((x,i)=>`<label class="check" style="background:var(--surface);color:var(--ink);border:1px solid var(--line)"><input type="checkbox" data-d="${i}" ${ck[i]?'checked':''}> <span>${esc(x)}</span></label>`).join('')}</div><button class="btn sm ghost" id="dr" style="margin-top:10px">Снять все галочки</button></div></div></div>
 <div class="note"><b>Счётчик слов</b>Посчитать слова в черновике можно в разделе <a href="#/proverka">«Проверка сочинения»</a>.</div>`+pager(p.id);
 $$('[data-d]',app).forEach(c=>c.onchange=()=>{ck[c.dataset.d]=c.checked;store.set('daycheck',ck)});
 $('#dr').onclick=()=>{Object.keys(ck).forEach(k=>delete ck[k]);store.set('daycheck',ck);den(app)}}

/* ===== аккаунт: Supabase ===== */
let SB=null,USER=null,SBP=null,IS_ADMIN=false;
function loadLib(){return window.supabase&&window.supabase.createClient?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='assets/supabase.js';s.onload=res;s.onerror=()=>rej(new Error('lib'));document.head.appendChild(s)})}
function sb(){if(!CFG.supabaseUrl||!CFG.supabaseAnonKey)return Promise.resolve(null);if(SBP)return SBP;
 SBP=(async()=>{await loadLib();
  SB=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,storageKey:'ege-auth'}});
  const {data}=await SB.auth.getSession();USER=data.session?.user||null;
  SB.auth.onAuthStateChange((ev,s)=>{const was=USER;USER=s?.user||null;updUser();if(!USER){IS_ADMIN=false;buildMenu(curPage())}if(USER&&!was)checkAdmin()});
  updUser();if(USER){checkAdmin();syncNow().then(afterSync).catch(()=>{})}return SB})();
 SBP.catch(()=>{SBP=null});return SBP}
const curPage=()=>{const n=location.hash.replace(/^#\/?/,'').split(/[/?]/)[0];return ROUTES[n]&&n?n:''};
async function checkAdmin(){try{const {data}=await SB.rpc('ege_is_admin');IS_ADMIN=!!data;buildMenu(curPage())}catch(e){IS_ADMIN=false}}
async function pushSync(){const c=await sb().catch(()=>null);if(!c||!USER)return;const t=tmap();const data={};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||!k.startsWith(P)||k===TM)continue;const kk=k.slice(P.length);if(SYNCK.test(kk))data[kk]={v:localStorage.getItem(k),t:t[kk]||0}}
 await c.from('ege_progress').upsert({user_id:USER.id,data,updated_at:new Date().toISOString()})}
async function syncNow(){const c=await sb().catch(()=>null);if(!c||!USER)return false;
 const {data:rows,error}=await c.from('ege_progress').select('data');if(error)return false;
 const remote=(rows&&rows[0]&&rows[0].data)||{};const t=tmap();let changed=false,push=false;
 for(const [k,o] of Object.entries(remote)){if(!SYNCK.test(k)||!o)continue;const lt=t[k]||0;if(o.t>lt){try{localStorage.setItem(P+k,o.v)}catch(e){}t[k]=o.t;changed=true}else if(o.t<lt)push=true}
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(P)&&k!==TM&&SYNCK.test(k.slice(P.length))&&!remote[k.slice(P.length)])push=true}
 try{localStorage.setItem(TM,JSON.stringify(t))}catch(e){}
 if(push)await pushSync();return changed}
function afterSync(changed){if(!changed)return;toast('Прогресс подтянут из аккаунта');const a=document.activeElement;
 if(!/^(INPUT|TEXTAREA|SELECT)$/.test((a&&a.tagName)||'')&&!/^#\/konstruktor/.test(location.hash)){route.keepScroll=true;route()}}
function updUser(){const b=$('#userBtn');b.title=USER?'Профиль: '+USER.email:'Профиль';b.style.background=USER?'var(--args-t)':''}
async function saveDraft(B){const d={id:B.id||('d'+Date.now()),topic:B.q||B.topic||'Без темы',text:B.p.filter(x=>x.trim()).join('\n'),state:B,updated:new Date().toISOString()};B.id=d.id;
 const L=store.get('drafts',[]).filter(x=>x.id!==d.id);L.unshift(d);store.set('drafts',L.slice(0,30));store.set('builder',B);
 const c=await sb().catch(()=>null);if(c&&USER){const {error}=await c.from('ege_drafts').upsert({id:d.id,user_id:USER.id,topic:d.topic,body:d.text,state:B,updated_at:d.updated});if(error)toast('В аккаунт не сохранилось, но черновик есть в браузере')}}
async function listDrafts(){let L=store.get('drafts',[]);const c=await sb().catch(()=>null);
 if(c&&USER){const {data}=await c.from('ege_drafts').select('id,topic,body,state,updated_at').order('updated_at',{ascending:false});if(data){const ids=new Set(data.map(x=>x.id));L=data.map(x=>({id:x.id,topic:x.topic,text:x.body,state:x.state,updated:x.updated_at,cloud:true})).concat(L.filter(x=>!ids.has(x.id)))}}
 return L}

/* ===== профиль ===== */
function profil(app){app.dataset.title='Профиль';app.className='';
 app.innerHTML=`<section class="page-head" style="--acc-t:var(--line-2);--acc-x:var(--ink);--acc-d:var(--muted)" data-num=""><div class="eyebrow">Профиль</div><h1>Черновики и вход</h1><p>Аккаунт нужен, чтобы черновики, галочки, «мои слова» в клише и результаты тренажёров сохранялись и открывались с любого устройства. Без входа всё работает и хранится в этом браузере.</p></section>
 <div class="grid g2" style="align-items:start"><div id="pa"></div><div class="card"><h2 style="margin-top:0">Мои черновики</h2><div id="pd"><p class="muted">Загрузка…</p></div></div></div>`;
 const pa=$('#pa');
 const drawDrafts=()=>listDrafts().then(L=>{$('#pd').innerHTML=L.length?L.map(d=>`<div class="item" style="margin-bottom:8px"><b>${esc(d.topic)}</b><p class="small muted" style="margin:2px 0 8px">${new Date(d.updated).toLocaleString('ru-RU')} · ${countWords(d.text||'')} слов${d.cloud?' · в аккаунте':''}</p><button class="btn sm" data-open="${d.id}">Открыть в конструкторе</button> <button class="btn sm ghost" data-del="${d.id}">Удалить</button></div>`).join(''):'<p class="muted">Пока пусто. Черновик сохраняется кнопкой «Сохранить черновик» в <a href="#/konstruktor">конструкторе</a>.</p>';
  $('#pd').onclick=async e=>{const o=e.target.closest('[data-open]'),dl=e.target.closest('[data-del]');if(!o&&!dl)return;const L2=await listDrafts();
   if(o){const d=L2.find(x=>x.id===o.dataset.open);if(d&&d.state){store.set('builder',Object.assign({},d.state,{step:7,id:d.id}));location.hash='#/konstruktor'}}
   if(dl&&confirm('Удалить черновик?')){store.set('drafts',store.get('drafts',[]).filter(x=>x.id!==dl.dataset.del));const c=await sb().catch(()=>null);if(c&&USER)await c.from('ege_drafts').delete().eq('id',dl.dataset.del);drawDrafts()}}});
 drawDrafts();
 if(!CFG.supabaseUrl||!CFG.supabaseAnonKey){pa.innerHTML=`<div class="card"><h2 style="margin-top:0">Вход</h2><p>Вход пока не подключён. Сайт полностью работает и без него: всё хранится в этом браузере.</p><p class="small muted">Для владельца сайта: инструкция по подключению — в файле SETUP.md в репозитории.</p></div>`;return}
 pa.innerHTML='<div class="card"><p class="muted">Подключение…</p></div>';
 sb().then(async c=>{const spin='<span class="spin"></span> ';
  if(USER){pa.innerHTML=`<div class="card login-box"><h2 style="margin-top:0">Вход выполнен</h2><p><b>${esc(USER.email)}</b></p><p class="small muted">Черновики, галочки, «мои слова» и результаты тренажёров хранятся в аккаунте.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="sn">Синхронизировать сейчас</button><button class="btn ghost" id="lo">Выйти</button>${IS_ADMIN?'<a class="btn" href="#/admin">Админ</a>':''}</div><p class="small" id="sm"></p></div>`;
   $('#lo').onclick=async()=>{await c.auth.signOut();USER=null;IS_ADMIN=false;updUser();profil(app)};
   $('#sn').onclick=async()=>{$('#sm').innerHTML=spin+'Синхронизация…';try{await pushSync();const ch=await syncNow();$('#sm').textContent=ch?'Данные с другого устройства подтянуты.':'Всё сохранено.'}catch(e){$('#sm').textContent='Не получилось: '+e.message}};return}
  const errRu=er=>{const m=(er.message||'')+' '+(er.code||'');
   if(/banned|user_banned/i.test(m))return 'Этот аккаунт заблокирован администратором сайта.';
   if(/Invalid login/i.test(m))return 'Неверная почта или пароль.';
   if(/already registered|already been registered|user_already_exists/i.test(m))return 'Эта почта уже зарегистрирована. Можно войти с паролем'+(CFG.emailsWork?' или восстановить его.':'.');
   if(/rate limit|too many|429|after \d+ seconds/i.test(m))return 'Слишком много попыток. Нужно подождать минуту и попробовать снова.';
   if(/weak|least \d+ char|password should/i.test(m))return 'Пароль слишком простой: нужно не меньше 8 символов.';
   if(/valid email|invalid.*email|email_address_invalid/i.test(m))return 'Адрес почты указан с ошибкой.';
   if(/expired|otp|token/i.test(m))return 'Код не подошёл или устарел. Нужно проверить цифры или запросить новый.';
   if(/sending|smtp|email/i.test(m))return 'Не удалось отправить письмо. Попробуйте чуть позже.';
   return 'Ошибка: '+er.message};
  const done=async msg=>{const r=await c.auth.getUser();USER=r.data.user;updUser();await checkAdmin();try{await syncNow()}catch(e){}toast(msg);profil(app)};
  const card=h=>{pa.innerHTML=`<div class="card login-box">${h}</div>`};
  const timer=btn=>{let left=60;const tick=()=>{if(!btn.isConnected)return;btn.textContent=left>0?`Отправить ещё раз (${left})`:'Отправить ещё раз';btn.disabled=left>0;if(left-->0)setTimeout(tick,1000)};tick();return ()=>{left=60;tick()}};
  function codeStep(em,type){const rec=type==='recovery';
   card(`<h2 style="margin-top:0">Код из письма</h2><p class="small">Письмо отправлено на <b>${esc(em)}</b>. Нужно ввести код из него${rec?' и придумать новый пароль':''}. Письмо может идти пару минут — стоит заглянуть в «Спам» и «Промоакции».</p>
   <form id="cf"><div class="field"><label for="cc">Код из письма</label><input id="cc" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required placeholder="123456" style="letter-spacing:.2em;font-size:20px"></div>
   ${rec?'<div class="field"><label for="np">Новый пароль</label><input id="np" type="password" minlength="8" required autocomplete="new-password" placeholder="не меньше 8 символов"></div>':''}
   <button class="btn primary" type="submit">${rec?'Сохранить пароль и войти':'Подтвердить'}</button></form><p class="small" id="cm" style="margin-top:10px"></p>
   <p class="small"><button class="btn sm ghost" id="cr" disabled>Отправить ещё раз</button> <button class="btn sm ghost" id="cb">Назад</button></p>`);
   const again=timer($('#cr'));$('#cb').onclick=()=>form('login',em);
   $('#cr').onclick=async()=>{again();$('#cm').innerHTML=spin+'Отправка…';const {error}=rec?await c.auth.resetPasswordForEmail(em):await c.auth.resend({type:'signup',email:em});$('#cm').textContent=error?errRu(error):'Письмо отправлено ещё раз.'};
   $('#cf').onsubmit=async e=>{e.preventDefault();$('#cm').innerHTML=spin+'Проверка…';
    const {error}=await c.auth.verifyOtp({email:em,token:$('#cc').value.replace(/\s/g,''),type});
    if(error){$('#cm').textContent=errRu(error);return}
    if(rec){const r=await c.auth.updateUser({password:$('#np').value});if(r.error){$('#cm').textContent=errRu(r.error);return}}
    done(rec?'Пароль изменён':'Почта подтверждена')}}
  function forgot(em0=''){card(`<h2 style="margin-top:0">Восстановление пароля</h2><p class="small">На почту придёт код, по которому можно задать новый пароль.</p>
   <form id="ff"><div class="field"><label for="fe">Почта</label><input id="fe" type="email" required autocomplete="email" value="${esc(em0)}"></div><button class="btn primary" type="submit">Прислать код</button> <button class="btn ghost" type="button" id="fb">Назад</button></form><p class="small" id="fm" style="margin-top:10px"></p>`);
   $('#fb').onclick=()=>form('login',$('#fe').value);
   $('#ff').onsubmit=async e=>{e.preventDefault();const em=$('#fe').value.trim();$('#fm').innerHTML=spin+'Отправка…';const {error}=await c.auth.resetPasswordForEmail(em);if(error){$('#fm').textContent=errRu(error);return}codeStep(em,'recovery')}}
  function form(m,em0=''){const reg=m==='reg';
   card(`<div class="seg" style="margin-bottom:14px"><button data-t="login" aria-pressed="${!reg}">Войти</button><button data-t="reg" aria-pressed="${reg}">Регистрация</button></div>
   <p class="small">${reg&&CFG.emailsWork?'После регистрации на почту придёт код подтверждения.':'Почта и пароль.'} Действия на сайте не отслеживаются — видно только сам факт регистрации.</p>
   <form id="af"><div class="field"><label for="ae">Почта</label><input id="ae" type="email" required autocomplete="email" value="${esc(em0)}" placeholder="name@mail.ru"></div>
   <div class="field"><label for="ap">Пароль</label><input id="ap" type="password" required minlength="8" autocomplete="${reg?'new-password':'current-password'}" placeholder="не меньше 8 символов"></div>
   <button class="btn primary" type="submit">${reg?'Создать аккаунт':'Войти'}</button></form><p class="small" id="am" style="margin-top:10px"></p>
   ${!reg&&CFG.emailsWork?'<p class="small"><button class="btn sm ghost" id="fg">Забыли пароль?</button></p>':''}`);
   pa.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>form(b.dataset.t,$('#ae').value));
   const fg=$('#fg');if(fg)fg.onclick=()=>forgot($('#ae').value);
   $('#af').onsubmit=async e=>{e.preventDefault();const em=$('#ae').value.trim(),pw=$('#ap').value;$('#am').innerHTML=spin+(reg?'Создание аккаунта…':'Проверка…');
    if(reg){const {data,error}=await c.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.origin+location.pathname}});
     if(error){$('#am').textContent=errRu(error);return}
     if(data.session)return done('Аккаунт создан');
     if(data.user&&data.user.identities&&!data.user.identities.length){$('#am').textContent=errRu({message:'already registered'});return}
     return codeStep(em,'signup')}
    const {error}=await c.auth.signInWithPassword({email:em,password:pw});
    if(error){if(/not confirmed/i.test(error.message)){await c.auth.resend({type:'signup',email:em});return codeStep(em,'signup')}$('#am').textContent=errRu(error);return}
    done('Вход выполнен')}}
  form('login')})
 .catch(()=>pa.innerHTML='<div class="card"><p>Не удалось подключиться к серверу входа. Черновики всё равно сохраняются в браузере.</p></div>')}

/* ===== админ ===== */
function admin(app){app.dataset.title='Админ';app.className='';
 app.innerHTML=`<section class="page-head" style="--acc-t:var(--line-2);--acc-x:var(--ink);--acc-d:var(--muted)" data-num=""><div class="eyebrow">Только для администратора</div><h1>Пользователи</h1><p>Кто зарегистрировался. Заблокированный человек не сможет войти и сохранять данные. Удаление стирает аккаунт и все его черновики.</p></section><div id="ad"><p class="muted">Загрузка…</p></div>`;
 const ad=$('#ad');
 sb().then(async c=>{if(!c||!USER){ad.innerHTML='<div class="card"><p>Нужно <a href="#/profil">войти</a> под аккаунтом администратора.</p></div>';return}
  const {data:isA}=await c.rpc('ege_is_admin');if(!isA){ad.innerHTML='<div class="card"><p>У этого аккаунта нет прав администратора.</p></div>';return}
  const load=async()=>{const {data,error}=await c.rpc('ege_admin_users');if(error){ad.innerHTML=`<div class="card"><p>Ошибка: ${esc(error.message)}</p></div>`;return}
   const q=(ad.dataset.q||'');const L=data.filter(u=>!q||norm(u.email).includes(norm(q)));const now=Date.now();
   ad.innerHTML=`<div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><b>Всего: ${data.length}</b><span class="muted small">заблокировано: ${data.filter(u=>u.banned_until&&new Date(u.banned_until)>now).length}</span><input id="aq" placeholder="Поиск по почте" value="${esc(q)}" style="margin-left:auto;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface)"></div>
   <div class="tblwrap"><table class="utable"><thead><tr><th>Почта</th><th>Регистрация</th><th>Последний вход</th><th>Почта подтверждена</th><th></th></tr></thead><tbody>
   ${L.map(u=>{const banned=u.banned_until&&new Date(u.banned_until)>now;return `<tr class="${banned?'banned':''}"><td>${esc(u.email)}${u.is_admin?' <span class="tag">админ</span>':''}${banned?' <span class="tag out">заблокирован</span>':''}</td><td>${new Date(u.created_at).toLocaleDateString('ru-RU')}</td><td>${u.last_sign_in_at?new Date(u.last_sign_in_at).toLocaleString('ru-RU'):'—'}</td><td>${u.email_confirmed_at?'да':'нет'}</td>
    <td style="white-space:nowrap">${u.is_admin?'':`<button class="btn sm" data-ban="${u.id}" data-v="${banned?0:1}">${banned?'Разблокировать':'Заблокировать'}</button> <button class="btn sm ghost" data-del="${u.id}" data-em="${esc(u.email)}">Удалить</button>`}</td></tr>`}).join('')}</tbody></table></div></div>`;
   $('#aq').oninput=e=>{ad.dataset.q=e.target.value;clearTimeout(load.t);load.t=setTimeout(()=>{load().then(()=>{const i=$('#aq');i.focus();i.setSelectionRange(i.value.length,i.value.length)})},300)}};
  ad.onclick=async e=>{const b=e.target.closest('[data-ban]'),d=e.target.closest('[data-del]');
   if(b){const {error}=await c.rpc('ege_admin_set_ban',{target:b.dataset.ban,ban:b.dataset.v==='1'});toast(error?'Ошибка: '+error.message:(b.dataset.v==='1'?'Заблокирован':'Разблокирован'));load()}
   if(d&&confirm('Удалить аккаунт '+d.dataset.em+' и все его черновики? Это нельзя отменить.')){const {error}=await c.rpc('ege_admin_delete',{target:d.dataset.del});toast(error?'Ошибка: '+error.message:'Удалён');load()}};
  load()}).catch(()=>ad.innerHTML='<div class="card"><p>Не удалось подключиться.</p></div>')}

/* ===== подвал и запуск ===== */
$('#footer').innerHTML=`<p style="margin:0 0 6px"><b>Сочинение ЕГЭ</b> — бесплатный путеводитель по заданию 27 ЕГЭ по русскому языку.</p><p style="margin:0">Схема, клише, идеальные сочинения и исходные тексты — по материалам преподавателя русского языка. Критерии — по демоверсии ФИПИ 2027 года.</p>
<p style="margin:8px 0 0"><a href="#/ustanovka">Установить на телефон</a> · Карточки для печати (PDF, 6 на листе A4): <a href="print/kartochki.pdf" target="_blank" rel="noopener">клише, критерии, аргументы</a></p>`;
route();
if(CFG.supabaseUrl)sb().catch(()=>{});
if('serviceWorker' in navigator&&window.isSecureContext)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
