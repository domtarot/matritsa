// Экран игры. Правила здесь не проверяются: что открыто и что можно открыть, решает сервер (bot/ishodnik/igra.js).
// pril: связь с остальным приложением (Telegram, страницы, запросы к серверу), см. app.js.
function Igra(pril) {
const $ = id => document.getElementById(id), spokoyno = matchMedia('(prefers-reduced-motion:reduce)').matches;
const zhdat = ms => new Promise(r => setTimeout(r, spokoyno ? 0 : ms));
const slovo = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const VSEGO = PORYADOK.length;
const PODSK = 'Нажмите на открытый круг, чтобы прочитать о нём';
const NET_SVYAZI = 'Нет связи с сервером. Проверьте интернет и нажмите ещё раз.';
let t = {}, poryadok = [], mozhno = false, kogda = 0; // открытые числа, порядок их открытия, можно ли открыть, когда откроется следующая
let ekran = 'zagruzka', stranitsa = 'igra', zanyato = false, zapros = false, taymer = 0, obnovleno = 0;
const est = k => k in t, skolko = () => poryadok.length, vse = () => skolko() >= VSEGO;
const gotova = l => l.t.every(est);
const gotovye = () => LINII.filter(gotova).length;
const cvet = k => { const [, c, tx] = chakra(k); return `--c:${c};--t:${tx}`; };
// У Силы и Справедливости на картах Уэйта напечатаны VIII и XI, а в методе 11 и 8: берём копии без номера.
const kartinka = n => `uejt/${n === 8 || n === 11 ? 'i' + n : n % 22}.webp`;

// ---------- Схема ----------
const P = k => MESTA[k][0].toFixed(1) + ' ' + MESTA[k][1].toFixed(1);
const put = (s, z = '') => `M${s.map(P).join('L')}${z}`;
const SET = [put([...'AFBGCHDI'], 'Z'), put([...'ABCD'], 'Z'), put([...'FGHI'], 'Z'), put(['A', 'C']), put(['B', 'D']), put(['F', 'H']), put(['G', 'I'])];
$('veer').innerHTML = [2, 1, 7].map(n => `<img class="karta" src="${kartinka(n)}" width="320" height="545" alt="">`).join('');
function shema() {
  let s = `<svg viewBox="12 14 396 392" role="group" aria-label="Матрица судьбы, ${VSEGO} позиции"><defs>${Object.entries(CHAKRY).map(([k, c]) => `<radialGradient id="s-${k}"><stop offset=".4" stop-color="${c[1]}" stop-opacity=".45"/><stop offset="1" stop-color="${c[1]}" stop-opacity="0"/></radialGradient>`).join('')}</defs>
  <path class="set" d="${SET.join('')}"/><path class="set2" d="${put(['D1', 'L', 'X', 'M', 'C1'])}"/>
  <path class="znak" d="M250 309c-9-5-6.500-11.500-2.700-11.500 1.700 0 2.700 1.500 2.700 2.500 0-1 1-2.500 2.700-2.500 3.800 0 6.300 6.500-2.700 11.500Z"/>
  <path class="znak" d="M306.500 247.500c-2-2-7-1.800-7 1.200 0 3.400 7.400 1.900 7.400 5.300 0 3.200-5.400 3.300-7.700 1M303 244.300v14.400"/>
  <path class="liniya" id="liniya" pathLength="1"/>`;
  for (const k in MESTA) {
    const [x, y, r] = MESTA[k], q = r / 13;
    s += `<g class="tochka" data-k="${k}" tabindex="0" role="button" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="${cvet(k)}"><circle r="${r + 6}" fill="transparent"/><circle class="svet" r="${r * 1.6}" fill="url(#s-${CH[k] || 'net'})"/><circle class="fon" r="${r}"/><circle class="cvet" r="${r}"/><circle class="kolco" r="${r}"/>
    <text class="num" dy=".35em" font-size="${r > 20 ? 26 : r > 15 ? 20 : 15.5}"></text><g transform="scale(${q.toFixed(2)})"><g class="zamok"><path class="duzhka" d="M-3 -.6V-3a3 3 0 0 1 6 0V-.6"/><rect class="telo" x="-4.600" y="-.8" width="9.200" height="7" rx="1.500"/></g></g></g>`;
  }
  $('kamera').innerHTML = s + '</svg>';
}
const tochka = k => $('kamera').querySelector(`[data-k="${k}"]`);

// ---------- Движение ----------
const anim = (el, kadry, ms, o = {}) => el.animate(kadry, { duration: spokoyno ? 1 : ms, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both', ...o });
function kamera(k) { // null: вернуться ко всей матрице
  const el = $('kamera'), W = el.offsetWidth, H = el.offsetHeight, svg = el.firstElementChild, m = svg.getBoundingClientRect(), e = el.getBoundingClientRect();
  let v = 'translate(0px,0px) scale(1)';
  if (k) { const sh = Math.min(m.width / 396, m.height / 392), x = m.left - e.left + m.width / 2 + (MESTA[k][0] - 210) * sh, y = m.height / 2 + (MESTA[k][1] - 210) * sh, z = 2.5;
    v = `translate(${W / 2 - x * z}px,${H / 2 - y * z}px) scale(${z})`; }
  el.style.transition = spokoyno ? 'none' : 'transform 1s cubic-bezier(.65,0,.2,1)'; el.style.transform = v;
}
async function raskryt(k) {
  const g = tochka(k), q = s => g.querySelector(s), a = [];
  g.parentNode.append(g); // поверх соседей
  a.push(anim(q('.zamok'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0)' }], 420, { easing: 'ease-in-out' }));
  await zhdat(430);
  a.push(anim(q('.duzhka'), [{ transform: 'none' }, { transform: 'translate(1px,-3px) rotate(24deg)' }], 420));
  await zhdat(380);
  q('.num').textContent = t[k];
  a.push(anim(q('.zamok'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(9px)' }], 420, { easing: 'ease-in' }));
  a.push(anim(q('.cvet'), [{ opacity: 1, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 900, { delay: 240 }));
  a.push(anim(q('.svet'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.5)', offset: .45 }, { opacity: 1, transform: 'scale(1)' }], 1500, { delay: 300 }));
  a.push(anim(q('.kolco'), [{ opacity: .9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3.2)' }], 1300, { delay: 380 }));
  a.push(anim(q('.num'), [{ opacity: 0, filter: 'blur(5px)' }, { opacity: 1, filter: 'blur(0)' }], 700, { delay: 620 }));
  await zhdat(1750);
  g.classList.add('otkr'); a.forEach(x => x.cancel());
}

// ---------- Состояние ----------
function prinyat(s) { // ответ сервера
  t = {}; poryadok = [];
  for (const o of s.otkryto || []) { t[o.k] = o.n; poryadok.push(o.k); }
  mozhno = !!s.mozhno; kogda = Date.now() + (s.cherez || 0) * 1000; obnovleno = Date.now();
}
const pokazatEkran = () => { for (const k of ['zagruzka', 'start', 'igra']) $(k).hidden = stranitsa !== 'igra' || k !== ekran; $('spisok').hidden = stranitsa !== 'spisok'; if (stranitsa === 'spisok') spisok(); };
function naEkran(e) { ekran = e; pokazatEkran(); }
function soobshenie(txt, knopka) { $('zagr-tekst').textContent = txt; $('zagr-knopka').innerHTML = knopka; naEkran('zagruzka'); }
const bezTelegram = () => soobshenie('Игра сохраняет прогресс в Telegram, поэтому открывается через бота. Разборы можно посмотреть и здесь.', `<a class="glav" href="${pril.SSYLKA}">Открыть бота</a>`);
const ustarel = () => soobshenie('Приложение давно открыто, и Telegram просит войти заново. Закройте его и откройте ещё раз, прогресс сохранён.', '');
async function vhod() {
  soobshenie('Открываем вашу матрицу…', '');
  const r = await pril.server('vhod');
  if (r.status === 403) return ustarel();
  if (!r.ok) return soobshenie('Не получилось загрузить матрицу. Прогресс не потерян.', '<button class="glav" type="button" id="snova">Попробовать ещё раз</button>');
  if (!r.d.igrok) return naEkran('start');
  prinyat(r.d); shema(); obnovit(); naEkran('igra');
}
async function osvezhit() { // тихо, когда вернулись в приложение или наступил новый день
  if (zanyato || zapros || ekran !== 'igra') return;
  zapros = true; const r = await pril.server('vhod'); zapros = false;
  if (zanyato || ekran !== 'igra') return;
  obnovleno = Date.now();
  if (r.status === 403) return ustarel();
  if (!r.ok) return;
  if (!r.d.igrok) return naEkran('start');
  prinyat(r.d); obnovit(); if (stranitsa === 'spisok') spisok();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - obnovleno > 30000) osvezhit(); });

function podskaz(txt, beda) { $('podskaz').textContent = txt; $('podskaz').classList.toggle('oshibka-seti', !!beda); }
function obnovit() {
  const sled = PORYADOK.find(k => !est(k));
  for (const k in MESTA) { const g = tochka(k), o = est(k);
    g.classList.toggle('otkr', o); g.classList.toggle('sled', mozhno && !zanyato && sled === k);
    g.querySelector('.num').textContent = o ? t[k] : '';
    g.setAttribute('aria-label', o ? `${POZ[k][1]}: ${t[k]} аркан` : 'Закрытая позиция'); }
  $('igra').classList.toggle('sborka', !skolko());
  $('schet').textContent = `Вы раскрыли ${skolko()} из ${VSEGO} позиций`;
  $('risochki').innerHTML = PORYADOK.map((_, i) => `<i${poryadok[i] ? ` style="background:${chakra(poryadok[i])[1]}"` : ''}></i>`).join('');
  $('ostalos').textContent = `${Math.round(skolko() / VSEGO * 100)} %. Осталось ${VSEGO - skolko()}. Линии: ${gotovye()} из ${LINII.length}`;
  if (!$('podskaz').textContent.trim()) podskaz(PODSK);
  knopka();
}
function knopka(zhdem) {
  const b = $('otkryt'); clearInterval(taymer);
  b.disabled = !!zhdem || zanyato || (!mozhno && !vse());
  if (zhdem) { b.textContent = 'Открываем…'; return; }
  if (vse()) { b.textContent = 'Открыть полный разбор'; return; }
  if (mozhno) { b.textContent = 'Разблокировать следующий аркан'; return; }
  const d = x => String(x).padStart(2, '0');
  const tik = () => { const s = Math.max(0, Math.ceil((kogda - Date.now()) / 1000));
    b.innerHTML = `Следующий аркан доступен завтра<small>через ${d(Math.floor(s / 3600))}:${d(Math.floor(s / 60) % 60)}:${d(s % 60)}</small>`;
    if (!s) { clearInterval(taymer); setTimeout(osvezhit, 1500); } };
  taymer = setInterval(tik, 1000); tik();
}

// ---------- Открытие ----------
async function otkrytSled() {
  if (zanyato || zapros || !mozhno) return;
  zapros = true; podskaz('\u00a0'); knopka(true); pril.tuk();
  const bylo = new Set(poryadok), linii = LINII.filter(gotova), nag = nagrady().filter(x => x[1]).map(x => x[0]);
  const r = await pril.server('otkryt'); zapros = false;
  if (r.status === 403) return ustarel();
  if (!r.ok) { knopka(); return podskaz(NET_SVYAZI, true); }
  if (!r.d.igrok) return naEkran('start');
  const novye = r.d.otkryto.filter(o => !bylo.has(o.k)), k = novye.length ? novye[novye.length - 1].k : null;
  if (!k) { prinyat(r.d); obnovit(); return podskaz('Сегодня аркан уже открыт'); }
  zanyato = true; tochka(k).classList.remove('sled'); knopka(true);
  t[k] = novye[novye.length - 1].n;
  scrollTo({ top: 0, behavior: spokoyno ? 'auto' : 'smooth' });
  kamera(k); await zhdat(950);
  await raskryt(k);
  zanyato = false; prinyat(r.d); obnovit(); podskaz(PODSK);
  trakt(k, true, nagrady().filter(x => x[1] && !nag.includes(x[0]))); kamera(null);
  const novLinii = LINII.filter(l => gotova(l) && !linii.includes(l)), konec = vse();
  $('list').addEventListener('close', async () => {
    if (stranitsa !== 'igra') return; // ушли в разборы: линии ждут в «Моих арканах»
    for (const l of novLinii) { await liniyaGotova(l); if (stranitsa !== 'igra') return; }
    if (konec) final();
  }, { once: true });
}
async function liniyaGotova(l) {
  zanyato = true;
  const p = $('liniya'); p.setAttribute('d', put(l.t));
  const a = anim(p, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], 1300, { easing: 'ease-in-out' });
  podskaz(`Раскрыто: ${l.n.toLowerCase()}`);
  await zhdat(1700);
  zanyato = false; okno(liniyaHtml(l, true)); a.cancel(); obnovit(); podskaz(PODSK);
  await new Promise(r => $('list').addEventListener('close', r, { once: true }));
}

// ---------- Экраны чтения ----------
function okno(h) { $('telo').innerHTML = h; if (!$('list').open) $('list').showModal(); $('list').scrollTop = 0; pril.nazad(); }
const ul = (a, k) => `<ul class="${k}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
// Закрытая часть: глубокое продолжение этого же аркана (glubina.js). Под размытием не платный текст, а общие слова об аркане:
// платного текста в приложении нет, поэтому подсмотреть его нельзя.
const ZAMOK = '<svg viewBox="0 0 20 22" width="18" height="20" aria-hidden="true"><path d="M6 10V6.500a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="3" y="9.500" width="14" height="11" rx="2.500" fill="currentColor"/></svg>';
const CENA = USLUGI.find(u => u.id === 'lich');
function polnyy(zag, txt, zagolovki, nn, nachala = []) {
  const fon = i => { const a = ARKANY[nn[i % nn.length]], p = [a.urok, a.minus, a.sut, a.sovet, a.plus]; return [0, 1, 2].map(d => p[(i + d) % 5]).join(' '); };
  return `<section class="zakryto" aria-label="Закрытая часть, открывается в полном разборе"><h2>${zag}</h2>${zagolovki.map((z, i) => `<h3>${ZAMOK}<span>${z}</span></h3>${nachala[i] ? `<p class="nachalo">${nachala[i]}</p>` : ''}<p class="blur" aria-hidden="true">${fon(i)}</p>`).join('')}</section>
  <section class="polnyy"><span class="zamok-b">${ZAMOK}</span><h2>Это только начало вашего разбора</h2><p>${txt}</p><button class="glav" type="button" data-razbor>Открыть полный разбор</button><p class="tiho-m">${CENA.zvezdy}\u00a0⭐ или ${CENA.cena}\u00a0₽, личный разбор всей матрицы</p></section><button class="vtor" type="button" data-zakr>Вернуться к матрице</button>`;
}
const nagradaHtml = a => a.map(([n]) => `<div class="nagrada">${zvezda(true)}<span>${n}<small>Новая награда</small></span></div>`).join('');
function trakt(k, novyy, nag = []) {
  const n = t[k], a = ARKANY[n], [gde, zag, pole] = POZ[k], r = RAZBOR[n], glav = k === 'E';
  // Своей трактовки для этой позиции пока нет: берём общие слова об аркане из teksty.js и razbor.js.
  const x = TRAKT[k + '-' + n] || { t: a[pole], p: r.p.slice(0, 3), m: r.m.slice(0, 3), h: a.plus, b: a.minus, v: r.z };
  okno((novyy ? `<div class="pozdr"><h2>${glav ? 'Поздравляем! Вы открыли свой главный аркан!' : 'Поздравляем! Сегодня вы открыли новый аркан!'}</h2><p>${glav ? 'Это центральная энергия вашей Матрицы судьбы. Она символически отражает основные качества, особенности личности и направления внутреннего развития.' : `Сегодня вам открылась позиция ${gde}.`}</p></div>${nagradaHtml(nag)}` : '') +
    `<div class="lico" style="${cvet(k)}"><img class="karta" src="${kartinka(n)}" width="320" height="545" alt="Карта «${a.name}»"><div><span class="kruzhok">${n}</span><h2 id="list-zag">${zag}: ${n}${glav ? '' : ' аркан'}</h2><p class="imya">${a.name}</p>${chakra(k)[0] ? `<p>Чакра ${chakra(k)[0]}</p>` : ''}</div></div>
    <p>${x.t}</p><h3>В плюсе</h3>${ul(x.p, 'plus')}<h3>В минусе</h3>${ul(x.m, 'minus')}<h3>Что помогает</h3><p>${x.h}</p><h3>Что мешает</h3><p>${x.b}</p><h3>Подумайте об этом</h3><p class="vopros">${x.v}</p>` +
    polnyy(`Глубже о вашем ${n} аркане`, 'Вы узнали основные проявления своего аркана. Его убеждения, негативный сценарий и выход из него открываются в полном разборе.',
      ZAKRYTO.find(([p]) => p.split(' ').includes(k)).slice(1).map(z => z.replace('#', n)), [n], [`«${GLUBINA[n].u}». Эта мысль кажется просто чертой характера, но…`, GLUBINA[n].s]));
}
function liniyaHtml(l, novyy) {
  const nn = l.t.map(k => t[k]), o = liniyaTekst(l.n, nn, t);
  return (novyy ? `<div class="pozdr"><h2>Поздравляем! Вы полностью раскрыли ${l.v}!</h2>${o ? '<p>Теперь вам доступна общая интерпретация взаимодействия трёх арканов.</p>' : ''}</div>` : '') +
    `<div class="troe">${nn.map(n => `<figure><img class="karta" src="${kartinka(n)}" width="320" height="545" alt=""><figcaption><b>${n}</b>${ARKANY[n].name}</figcaption></figure>`).join('')}</div><h2 id="list-zag">${o ? o.z : l.n}</h2>` +
    (o ? `<p>${o.t}</p><h3>Как энергии дополняют друг друга</h3><p>${o.d}</p><h3>Где они спорят</h3><p>${o.k}</p><h3>Сильная сторона сочетания</h3><p>${o.s}</p><h3>Как это видно в жизни</h3><p>${o.j}</p>`
      : `<p>Общая трактовка этого сочетания готовится и появится здесь. Каждый аркан линии можно перечитать отдельно:</p>${l.t.map(k => `<button class="stroka" type="button" data-chit="${k}" style="${cvet(k)}"><span class="kruzhok">${t[k]}</span><span>${POZ[k][1]}<small>${ARKANY[t[k]].name}</small></span></button>`).join('')}`) +
    polnyy('Глубже об этой линии', 'Вы увидели три аркана одной линии. Что они запускают вместе и как это изменить, открывается в полном разборе.', ZAKRYTO_LINIYA, nn);
}
function final() {
  const kopiya = $('kamera').innerHTML.replace(/id="(s-|liniya)/g, 'id="f-$1').replace(/tabindex="0" role="button"/g, '').replace(/url\((&quot;|")?#s-/g, 'url($1#f-s-').replace(/data-k="/g, 'data-f="');
  okno(`<div class="pozdr"><h2 id="list-zag">Поздравляем! Ваша матрица полностью раскрыта!</h2><p>Все замки открыты. Арканы и линии остаются с вами, к ним можно вернуться в любой день.</p></div><div style="margin:0 -16px 12px">${kopiya}</div>
    <dl class="itogi"><div><dt>Открыто арканов</dt><dd>${VSEGO}</dd></div><div><dt>Раскрыто линий</dt><dd>${LINII.length}</dd></div><div><dt>Разных арканов в матрице</dt><dd>${new Set(Object.values(t)).size}</dd></div></dl>` +
    polnyy('Глубже о вашей матрице', 'Теперь видна вся картина. Полный разбор покажет, как её части связаны между собой.', ZAKRYTO_VSYO, [t.E, t.A, t.B, t.C, t.D]));
}

// ---------- Мои арканы ----------
const zvezda = da => `<svg viewBox="0 0 44 44" aria-hidden="true"><g fill="${da ? '#FFD34E' : 'none'}" fill-opacity=".18" stroke="${da ? '#FFD34E' : '#6B559C'}" stroke-width="1.2"><path d="M22 4L40 22L22 40L4 22Z"/><path d="M9.300 9.300H34.700V34.700H9.300Z"/></g><circle cx="22" cy="22" r="6" fill="${da ? '#FFD34E' : 'none'}" stroke="${da ? '#FFD34E' : '#6B559C'}"/></svg>`;
const nagrady = () => { const n = skolko(), pol = Math.ceil(VSEGO / 2); return [['Первое открытие', n > 1, 'Откройте первую закрытую позицию'], ['Первая линия', gotovye() > 0, 'Раскройте любую линию целиком'], ['Пять позиций', n >= 5, 'Откройте 5 позиций'], ['Десять позиций', n >= 10, 'Откройте 10 позиций'], ['Половина матрицы', n >= pol, `Откройте ${pol} позиций`], ['Вся матрица', n >= VSEGO, 'Раскройте все позиции']]; };
function spisok() {
  if (!skolko()) { $('spisok').innerHTML = '<h1>Мои арканы</h1><p class="net">Здесь появятся ваши арканы, когда матрица будет рассчитана.</p>'; return; }
  $('spisok').innerHTML = `<h1>Мои арканы</h1><p class="net">Открытое остаётся с вами навсегда.</p><section><h2>Открытые позиции</h2>${[...poryadok].reverse().map(k => `<button class="stroka" type="button" data-chit="${k}" style="${cvet(k)}"><span class="kruzhok">${t[k]}</span><span>${POZ[k][1]}<small>${ARKANY[t[k]].name}</small></span></button>`).join('')}</section>
    <section><h2>Линии</h2>${LINII.map((l, i) => { const n = l.t.filter(est).length; return `<button class="stroka" type="button" data-lin="${i}" ${n < 3 ? 'disabled' : ''}><span class="tri">${l.t.map(k => `<i class="${est(k) ? 'da' : ''}" style="${cvet(k)}"></i>`).join('')}</span><span>${l.n}<small>${n < 3 ? `Открыто ${n} из 3` : 'Раскрыта, можно читать'}</small></span></button>`; }).join('')}</section>
    <section><h2>Награды</h2>${nagrady().map(([n, da, kak]) => `<div class="stroka">${zvezda(da)}<span class="${da ? '' : 'net'}">${n}<small>${da ? 'Получена' : kak}</small></span></div>`).join('')}</section>
    <button class="vtor" type="button" id="podelit" style="margin-top:12px">Поделиться</button>
    <section><h2>Мои данные</h2><p>На сервере хранятся ваша дата рождения, номер в Telegram, открытые позиции и покупки, если они были. Ошиблись датой или хотите начать заново? Удалите данные.</p><button class="vtor" type="button" id="udalit">Удалить мои данные</button></section>`;
}
function sprosit() {
  okno(`<h2 id="list-zag">Удалить данные?</h2><p>Сотрутся дата рождения и все открытые арканы: ${skolko()} из ${VSEGO}. Вернуть их не получится, игра начнётся с начала.</p><p>Если вы покупали полный разбор, сначала сохраните файл из чата с ботом: прислать его ещё раз бот уже не сможет.</p><p class="oshibka-seti" id="udal-osh" role="alert"></p><button class="glav" type="button" data-zakr>Оставить всё как есть</button><button class="vtor" type="button" id="udalit-da">Удалить навсегда</button>`);
}
async function udalit(b) {
  b.disabled = true; b.textContent = 'Удаляем…';
  const r = await pril.server('udalit');
  if (!r.ok) { b.disabled = false; b.textContent = 'Удалить навсегда'; $('udal-osh').textContent = r.status === 403 ? 'Закройте приложение, откройте его заново и повторите.' : NET_SVYAZI; return; }
  t = {}; poryadok = []; mozhno = false; clearInterval(taymer); $('data1').value = ''; $('soglasie').checked = false;
  $('list').close(); ekran = 'start'; pril.otkryt('igra');
}

// ---------- Нажатия ----------
const oshibka = (txt, pole) => { $('osh').textContent = txt; $('data1').setAttribute('aria-invalid', pole === 'data1'); if (pole) $(pole).focus(); };
$('data1').addEventListener('input', e => {
  const el = e.target; oshibka('');
  if (e.inputType && e.inputType.startsWith('delete')) return;
  let s = el.value.replace(/[^\d.,/ -]/g, '').replace(/[,/ -]/g, '.');
  if (/^\d{4}\.\d{1,2}\.\d{1,2}$/.test(s)) s = s.split('.').reverse().map(x => x.padStart(2, '0')).join('.');
  const ch = s.split('.');
  if (ch.length > 1) { ch[0] = ch[0].padStart(2, '0'); if (ch.length > 2) ch[1] = ch[1].padStart(2, '0'); s = ch.join(''); }
  s = s.slice(0, 8);
  el.value = s.length >= 4 ? `${s.slice(0, 2)}.${s.slice(2, 4)}.${s.slice(4)}` : s.length >= 2 ? `${s.slice(0, 2)}.${s.slice(2)}` : s;
});
$('soglasie').onchange = () => oshibka('');
$('forma').onsubmit = async e => {
  e.preventDefault();
  if (zapros) return;
  const v = $('data1').value;
  if (!Calc.data(v)) return oshibka(v ? 'Такой даты нет. Проверьте день, месяц и год, например 05.03.1994.' : 'Впишите дату рождения.', 'data1');
  if (!$('soglasie').checked) return oshibka('Без согласия прогресс сохранить нельзя. Поставьте галочку.', 'soglasie');
  const b = $('rasschitat'); zapros = b.disabled = true; b.textContent = 'Рассчитываем…'; pril.tuk();
  const r = await pril.server('novaya', { data: v, soglasie: true });
  zapros = b.disabled = false; b.textContent = 'Рассчитать мою матрицу';
  if (r.status === 403) return ustarel();
  if (!r.ok) return oshibka(r.d.oshibka === 'data' ? 'Такой даты нет. Проверьте день, месяц и год.' : NET_SVYAZI);
  $('data1').blur(); pril.schet('raschet');
  if (r.d.otkryto.length > 1) { prinyat(r.d); shema(); obnovit(); return naEkran('igra'); } // игра уже начата на другом устройстве
  t = {}; poryadok = []; mozhno = false; zanyato = true; shema(); obnovit(); naEkran('igra'); scrollTo(0, 0);
  t = { E: r.d.otkryto[0].n };
  await zhdat(900); await raskryt('E');
  zanyato = false; prinyat(r.d); obnovit();
  await zhdat(500); if (stranitsa === 'igra' && !zanyato && !$('list').open) trakt('E', true);
};
$('otkryt').onclick = () => vse() ? pril.otkryt('razbory') : otkrytSled();
function nazhat(k) {
  if (zanyato) return;
  if (est(k)) return trakt(k);
  const n = PORYADOK.filter(x => !est(x)).indexOf(k) + (mozhno ? 0 : 1);
  podskaz(n > 1 ? `Эта позиция откроется через ${n} ${slovo(n, 'день', 'дня', 'дней')}` : n ? 'Эта позиция откроется завтра' : 'Эту позицию можно открыть сейчас');
}
$('kamera').onclick = e => { const g = e.target.closest('.tochka'); if (g) nazhat(g.dataset.k); };
$('kamera').onkeydown = e => { const g = e.target.closest('.tochka'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); nazhat(g.dataset.k); } };
$('zagruzka').onclick = e => { if (e.target.id === 'snova') vhod(); };
$('spisok').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.chit) trakt(b.dataset.chit); else if (b.dataset.lin) okno(liniyaHtml(LINII[b.dataset.lin]));
  else if (b.id === 'udalit') sprosit();
  else if (b.id === 'podelit') pril.podelit(`Мой главный аркан: ${t.E}, ${ARKANY[t.E].name}\nРаскрыто ${skolko()} из ${VSEGO} позиций моей матрицы судьбы.\nА какой у тебя?`);
};
$('telo').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('razbor' in b.dataset) { stranitsa = 'razbory'; $('list').close(); pril.otkryt('razbory'); }
  else if ('zakr' in b.dataset) $('list').close();
  else if (b.dataset.chit) trakt(b.dataset.chit);
  else if (b.id === 'udalit-da') udalit(b);
};
$('zakryt').onclick = () => $('list').close();
$('list').onclick = e => { if (e.target === $('list')) $('list').close(); };
$('list').addEventListener('close', () => { if (!zanyato) podskaz(PODSK); pril.nazad(); });

return { vhod, bezTelegram, zanyata: () => zanyato, pokazat: s => { stranitsa = s; pokazatEkran(); } };
}
