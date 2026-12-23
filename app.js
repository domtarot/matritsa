{
const $ = id => document.getElementById(id);
// Ссылка на бота для кнопки «Поделиться». Впишите свою, например 'https://t.me/moy_bot'. Пусто — отправится только текст.
const SSYLKA = '';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// ---------- Telegram: подключаем отдельно, чтобы приложение работало, даже если telegram.org недоступен ----------
let tg = null;
const sc = document.createElement('script');
sc.src = 'https://telegram.org/js/telegram-web-app.js';
sc.async = true;
sc.onload = () => {
  tg = window.Telegram && Telegram.WebApp;
  if (!tg || !tg.initData) { tg = null; return; }
  tg.ready(); tg.expand();
  try { tg.setHeaderColor('#0B0716'); tg.setBackgroundColor('#0B0716'); } catch (e) {}
  tg.BackButton.onClick(() => $('okno').open ? $('okno').close() : domoy());
  if (!$('itog').hidden) tg.BackButton.show();
};
document.head.append(sc);
const tuk = () => { try { tg && tg.HapticFeedback.impactOccurred('light'); } catch (e) {} };

// ---------- Память телефона ----------
const KLYUCH = 'matritsa-istoriya';
const chitat = () => { try { return JSON.parse(localStorage.getItem(KLYUCH)) || []; } catch (e) { return []; } };
const pisat = v => { try { localStorage.setItem(KLYUCH, JSON.stringify(v)); } catch (e) {} };

// ---------- Схема ----------
const FIO = '#A067E8', SIN = '#5B7CF0', GOL = '#3FC3E8', ZEL = '#5CC97B', ZHE = '#FFD34E', ORA = '#FF9A4A', KRA = '#F25C69', KREM = '#F6EFE4';
const mesta = {}; // ключ точки -> [x, y, радиус, цвет]
{
  const ugly = { A: 180, F: 225, B: 270, G: 315, C: 0, H: 45, D: 90, I: 135 };
  const naKruge = (g, r) => [210 + r * Math.cos(g * Math.PI / 180), 210 + r * Math.sin(g * Math.PI / 180)];
  for (const k in ugly) {
    const pr = 'ABCD'.includes(k), g = ugly[k];
    mesta[k] = [...naKruge(g, 170), 19, { A: FIO, B: FIO, C: KRA, D: KRA }[k] || KREM];
    mesta[k + 2] = [...naKruge(g, 133), 14, pr && 'AB'.includes(k) ? SIN : KREM];
    mesta[k + 1] = [...naKruge(g, 103), 13, { A: GOL, B: GOL, C: ORA, D: ORA }[k] || KREM];
    if ('AB'.includes(k)) mesta[k + 3] = [...naKruge(g, 64), 12, ZEL];
  }
  mesta.E = [210, 210, 24, ZHE]; mesta.E2 = [248, 210, 12, KREM]; mesta.E3 = [276, 210, 12, KREM];
  mesta.X = [261, 261, 12, KREM]; mesta.L = [235, 287, 12, KREM]; mesta.M = [287, 235, 12, KREM];
}
const NAZV = {
  A: 'Портрет личности', A1: 'Отношения с детьми и родителями', A2: 'Чему учишься у родителей', A3: 'Сердце: материальное',
  B: 'Высшая суть', B1: 'Талант, который видят другие', B2: 'Главный талант', B3: 'Сердце: духовное',
  C: 'Материальная карма', C1: 'Вход в деньги', C2: 'Денежный урок', D: 'Кармическая задача', D1: 'Вход в отношения', D2: 'Урок из прошлого',
  E: 'Характер и зона комфорта', E2: 'Сила рода', E3: 'Общий центр силы',
  F: 'Дар рода отца', F1: 'Дар рода отца: в жизни', F2: 'Дар рода отца: корень', G: 'Дар рода матери', G1: 'Дар рода матери: в жизни', G2: 'Дар рода матери: корень',
  H: 'Задача рода отца', H1: 'Задача рода отца: в жизни', H2: 'Задача рода отца: корень', I: 'Задача рода матери', I1: 'Задача рода матери: в жизни', I2: 'Задача рода матери: корень',
  X: 'Баланс любви и денег', L: 'Линия любви', M: 'Линия денег'
};
function shema(t, vozr) {
  const P = k => mesta[k][0].toFixed(1) + ' ' + mesta[k][1].toFixed(1);
  const poly = s => `<path d="M${[...s].map(P).join('L')}Z"/>`;
  let s = `<svg viewBox="0 0 420 420" role="group" aria-label="Схема матрицы"><g fill="none" stroke="#8F7BC4" stroke-width="1.6">${poly('AFBGCHDI')}${poly('ABCD')}${poly('FGHI')}
    <path d="M${P('A')}L${P('C')}M${P('B')}L${P('D')}M${P('F')}L${P('H')}M${P('G')}L${P('I')}"/></g>
    <path d="M${P('D1')}L${P('C1')}" stroke="#FF4FA8" stroke-width="2.5" fill="none"/>`;
  if (vozr != null) { // метка «ты сейчас» на внешнем контуре
    const v = vozr % 80, i = Math.floor(v / 10), a = mesta[Calc.UGLY[i]], b = mesta[Calc.UGLY[(i + 1) % 8]], q = Math.min(.8, Math.max(.2, v % 10 / 10));
    const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q, dx = x - 210, dy = y - 210, d = Math.hypot(dx, dy);
    s += `<circle cx="${x}" cy="${y}" r="6" fill="#FF4FA8" stroke="#fff" stroke-width="2"/><text x="${x + dx / d * 24}" y="${y + dy / d * 18 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#FF8CC6">${Math.floor(vozr)}</text>`;
  }
  for (const k in mesta) {
    const [x, y, r, c] = mesta[k];
    s += `<g class="tochka" data-k="${k}" tabindex="0" role="button" aria-label="${NAZV[k]}: ${t[k]}"><circle cx="${x}" cy="${y}" r="${r + 4}" fill="#000" fill-opacity="0"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#3B2A26" stroke-width="2"/><text x="${x}" y="${y + (r > 20 ? 8 : r > 15 ? 6.5 : 5.3)}" text-anchor="middle" font-size="${r > 20 ? 23 : r > 15 ? 19 : 15}" font-weight="800" fill="#2B1D1A">${t[k]}</text></g>`;
  }
  return s + '</svg>';
}

// ---------- Разделы: [заголовок, пояснение, [[точка, подпись, поле или поля текста], …]] ----------
const LICH = [
  ['Личность и характер', 'Каким тебя видят, что внутри и где тебе спокойно.', [['A', 'Первое впечатление', 'sut'], ['B', 'Что внутри', 'plus'], ['E', 'Характер и зона комфорта', 'sut minus']]],
  ['Таланты', 'То, что дано с рождения и просит применения.', [['B', 'Дар свыше', 'talant'], ['B2', 'Главный талант', 'talant'], ['B1', 'Талант, который видят другие', 'talant']]],
  ['Кармический хвост', 'Три энергии внизу матрицы — привычный сценарий, который стоит перерасти.', [['D1', 'Как это проявляется', 'minus'], ['D2', 'Что повторяется', 'minus'], ['D', 'Главная задача', 'urok sovet']]],
  ['Любовь и отношения', 'Как строятся близкие отношения и что в них помогает.', [['D1', 'С чем входишь в отношения', 'love'], ['L', 'Что нужно в паре', 'love'], ['X', 'Что держит баланс', 'sovet']]],
  ['Деньги и дело', 'Через что приходит доход и что его тормозит.', [['C1', 'Вход в деньги', 'money'], ['M', 'Подходящее дело', 'money'], ['X', 'Что открывает поток', 'plus'], ['C', 'Что тормозит', 'minus']]],
  ['Родители и дети', 'Чему учат родители и чему учат дети.', [['A', 'Для чего ты родителям', 'plus'], ['A2', 'Урок отношений с родителями', 'urok'], ['A1', 'Что важно передать детям', 'urok sovet']]],
  ['Род отца', 'Верхняя точка — дар, нижняя — задача рода.', [['F', 'Дар', 'talant'], ['F1', 'Как дар проявляется', 'plus'], ['H', 'Задача', 'urok'], ['H1', 'Чего избегать', 'minus']]],
  ['Род матери', 'Верхняя точка — дар, нижняя — задача рода.', [['G', 'Дар', 'talant'], ['G1', 'Как дар проявляется', 'plus'], ['I', 'Задача', 'urok'], ['I1', 'Чего избегать', 'minus']]],
  ['Источник силы', 'Где брать энергию, когда она кончилась.', [['E', 'Личная сила', 'plus'], ['E2', 'Сила рода', 'plus'], ['E3', 'Общий центр', 'sovet']]]
];
const PARA = [
  ['Зачем вы встретились', 'Общая энергия двоих.', [['A', 'Какими вас видят', 'para'], ['B', 'Что вас вдохновляет', 'plus'], ['E', 'Сердце пары', 'para']]],
  ['Любовь', 'Что сближает вас двоих.', [['D1', 'Вход в отношения', 'para'], ['L', 'Что питает чувства', 'love'], ['X', 'Что держит баланс', 'sovet']]],
  ['Деньги пары', 'Как вам вместе приходить к достатку.', [['C1', 'Вход в деньги', 'money'], ['M', 'Общее дело', 'money'], ['C', 'Что тормозит', 'minus']]],
  ['Где бывают ссоры', 'Общий хвост показывает повторяющийся сценарий.', [['D1', 'С чего начинается', 'minus'], ['D2', 'Что повторяется', 'minus'], ['D', 'Урок для двоих', 'urok sovet']]],
  ['Семья и дети', 'Что вы передаёте дальше.', [['A2', 'Урок от родителей', 'urok'], ['A1', 'Что важно детям', 'plus'], ['E2', 'Сила двух родов', 'plus']]]
];
const DETI = [
  ['Какой это ребёнок', 'Характер и то, с чем он пришёл.', [['A', 'Как проявляется', 'kid'], ['E', 'Что внутри', 'kid']]],
  ['Таланты', 'Что стоит заметить и поддержать.', [['B', 'Дар с рождения', 'talant'], ['B2', 'Главный талант', 'talant'], ['B1', 'Что видно окружающим', 'plus']]],
  ['Как воспитывать', 'Подход, который работает именно с ним.', [['A1', 'Как общаться', 'kid'], ['A2', 'Чему он учит родителей', 'urok sovet']]],
  ['Где нужна поддержка', 'Не приговор, а подсказка для взрослых.', [['D1', 'Чему помочь научиться', 'urok'], ['D2', 'Что подсказать', 'sovet'], ['D', 'Главная задача', 'urok']]],
  ['Будущее дело', 'Направления, где ему будет легче.', [['C1', 'Склонности', 'money'], ['M', 'Подходящее дело', 'money']]],
  ['Дары рода', 'Что досталось от семьи.', [['F', 'От рода отца', 'talant'], ['G', 'От рода матери', 'talant']]]
];
const CHAKRY = [['Сахасрара', 'миссия', FIO], ['Аджна', 'судьба, окружение', SIN], ['Вишудха', 'слово, самовыражение', GOL], ['Анахата', 'отношения', ZEL], ['Манипура', 'статус, воля', ZHE], ['Свадхистана', 'радость, влечение', ORA], ['Муладхара', 'тело, опора', KRA]];

const tekstPolya = (n, polya) => polya.split(' ').map(p => ARKANY[n][p]).join(' ');
function razdely(spis, t) {
  return spis.map(([z, o, p]) => `<details data-t="${p.map(x => x[0])}"><summary>${z}</summary><div class="telo"><p>${o}</p>${p.map(([k, nadp, pole]) =>
    `<div class="punkt"><button class="chislo" type="button" data-n="${t[k]}" data-nadp="${nadp}">${t[k]}</button><div><h3>${nadp}</h3><small>${ARKANY[t[k]].name}</small><p>${tekstPolya(t[k], pole)}</p></div></div>`).join('')}</div></details>`).join('');
}
const kol = (n, nadp) => `<button class="chislo" type="button" data-n="${n}" data-nadp="${nadp}">${n}</button>`;
function celi(c, rezh) {
  const k = rezh === 'para' ? ['Для вас двоих', 'Для семьи и общества', 'Общий путь'] : ['Личное, до 40 лет', 'Для людей, 40–60 лет', 'Духовное, после 60 лет'];
  const r = [[k[0], `Небо ${c.nebo} + Земля ${c.zemlya}`, c.lichnoe], [k[1], `Мужское ${c.muzh} + Женское ${c.zhen}`, c.soc], [k[2], `${c.lichnoe} + ${c.soc}`, c.duh], ['Планетарное', `${c.soc} + ${c.duh}`, c.planet]];
  return `<div class="celi">${r.map(([a, b, n]) => `<div class="cel"><h3>${a}<small>${b}</small></h3>${kol(n, a)}<p><b>${ARKANY[n].name}.</b> ${ARKANY[n].talant}</p></div>`).join('')}</div>`;
}
const chakry = m => `<table><thead><tr><th></th><th>Физика</th><th>Энергия</th><th>Эмоции</th></tr></thead><tbody>${m.chakry.map((r, i) => `<tr style="--c:${CHAKRY[i][2]}"><th scope="row">${CHAKRY[i][0]}<small>${CHAKRY[i][1]}</small></th>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">Итог</th>${m.summa.map(v => `<td>${v}</td>`).join('')}</tr></tfoot></table>`;

// ---------- Шкала возраста ----------
const podpis = i => { const d = Math.floor(i / 8) * 10, g = [0, 1, 2.5, 3.5, 5, 6, 7.5, 8.5, 10], f = x => String(d + x).replace('.', ','); return `${f(g[i % 8])}–${f(g[i % 8 + 1])}`; };
function goda(m, des, tek) {
  return m.shkala.slice(des * 8, des * 8 + 8).map((s, j) => { const i = des * 8 + j; return `<button type="button" class="${i === tek ? 'tek' : ''}" data-n="${s.v}" data-nadp="Возраст ${podpis(i)}" data-god="1"><b>${s.v}</b><small>${podpis(i)}</small></button>`; }).join('');
}

// ---------- Экран итога ----------
let tekushiy = null;
function pokazat(z) {
  const a = Calc.data(z.d1), b = z.r === 'para' ? Calc.data(z.d2) : null;
  if (!a || (z.r === 'para' && !b)) return;
  let m = Calc.matritsa(a.d, a.m, a.y), v = null, tek = null;
  if (b) m = Calc.para(m, Calc.matritsa(b.d, b.m, b.y)); else { v = Calc.vozrast(a); tek = Calc.otrezok(v); }
  tekushiy = { z, m, tek };
  const im = z.r === 'para' ? [z.i1, z.i2].filter(Boolean).join(' и ') : z.i1;
  const zag = { lich: 'Матрица судьбы', para: 'Матрица пары', deti: 'Детская матрица' }[z.r];
  const n = tek != null ? m.shkala[tek].v : m.t.E;
  $('itog').innerHTML = `<button class="nazad" type="button" id="nazad">‹ Новый расчёт</button>
    <h1>${im ? esc(im) + ': ' : ''}${im ? zag.toLowerCase() : zag}</h1>
    <div class="shema" id="shema">${shema(m.t, v)}</div>
    <p class="podsk">Нажми на любой круг, чтобы прочитать о нём${v != null ? '. Розовая метка — возраст сейчас' : ''}.</p>
    <section><div class="seychas">${karta(n)}<div><h2>${tek != null ? 'Энергия сейчас' : 'Сердце пары'}: ${n}</h2><p>${ARKANY[n][z.r === 'para' ? 'para' : z.r === 'deti' ? 'kid' : 'god']}</p>${tek != null ? `<p class="melko">Возраст ${podpis(tek)}</p>` : ''}</div></div></section>
    <section><h2>Расшифровка</h2>${razdely({ lich: LICH, para: PARA, deti: DETI }[z.r], m.t)}</section>
    <section><h2>Предназначение</h2>${celi(m.cel, z.r)}</section>
    <section><h2>Карта энергий по чакрам</h2>${chakry(m)}<p class="melko">Таблица показывает числа метода. Она не определяет болезни: с вопросами о здоровье нужно идти к врачу.</p></section>
    ${tek != null ? `<section><h2>Прогноз по возрасту</h2><div class="desyat" id="desyat">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<button type="button" data-d="${i}" aria-pressed="${i === Math.floor(tek / 8)}">${i * 10}–${i * 10 + 10}</button>`).join('')}</div><div class="goda" id="goda">${goda(m, Math.floor(tek / 8), tek)}</div>${v >= 80 ? '<p class="melko">После 80 лет круг начинается заново.</p>' : ''}</section>` : ''}
    <div class="knopki"><button class="glav" type="button" id="podelit">Поделиться</button><button class="vtor" type="button" id="eshe">Рассчитать ещё</button></div>`;
  $('vvod').hidden = true; $('itog').hidden = false; scrollTo(0, 0);
  if (tg) tg.BackButton.show();
}
function domoy() { $('itog').hidden = true; $('vvod').hidden = false; istoriya(); scrollTo(0, 0); if (tg) tg.BackButton.hide(); }

function okno(n, nadp, god) {
  const a = ARKANY[n], rz = tekushiy.z.r;
  const dop = god && rz !== 'deti' ? [['В этом возрасте', a.god]] : rz === 'para' ? [['В паре', a.para]] : rz === 'deti' ? [['Для родителей', a.kid]] : [];
  $('okno-telo').innerHTML = `<div class="verh">${karta(n)}<div><small>${nadp}</small><h2>${n}. ${a.name}</h2><p>${a.sut}</p></div></div><dl>${[...dop, ['В плюсе', a.plus], rz === 'deti' ? ['Чему учиться', a.urok] : ['В минусе', a.minus], ['Совет', a.sovet]].map(([x, y]) => `<dt>${x}</dt><dd>${y}</dd>`).join('')}</dl>`;
  $('okno').showModal(); $('okno').scrollTop = 0; tuk();
}
function podelit() {
  const { z, m, tek } = tekushiy, t = m.t;
  // Имя и дату рождения в сообщение не добавляем.
  const txt = `${z.r === 'para' ? 'Наша матрица пары' : z.r === 'deti' ? 'Матрица ребёнка' : 'Моя матрица судьбы'}\nЦентр: ${t.E}, ${ARKANY[t.E].name}\nТалант: ${t.B2}, ${ARKANY[t.B2].name}\nКармический хвост: ${t.D1}-${t.D2}-${t.D}${tek != null ? `\nЭнергия сейчас: ${m.shkala[tek].v}, ${ARKANY[m.shkala[tek].v].name}` : ''}`;
  if (tg && SSYLKA) tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(SSYLKA)}&text=${encodeURIComponent(txt)}`);
  else if (navigator.share) navigator.share({ text: SSYLKA ? txt + '\n' + SSYLKA : txt }).catch(() => {});
  else kopir(txt + (SSYLKA ? '\n' + SSYLKA : ''));
}
function kopir(txt) {
  const ok = s => { $('podelit').textContent = s; setTimeout(() => { if ($('podelit')) $('podelit').textContent = 'Поделиться'; }, 2000); };
  const p = navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject();
  p.then(() => ok('Скопировано, вставь в чат'), () => {
    const q = document.createElement('textarea'); q.value = txt; document.body.append(q); q.select();
    const u = document.execCommand('copy'); q.remove(); ok(u ? 'Скопировано, вставь в чат' : 'Не удалось скопировать');
  });
}

$('itog').addEventListener('click', e => {
  const el = e.target.closest('[data-k],[data-n],[data-d],button');
  if (!el) return;
  const { m, tek } = tekushiy;
  if (el.dataset.k) okno(m.t[el.dataset.k], NAZV[el.dataset.k]);
  else if (el.dataset.n) okno(+el.dataset.n, el.dataset.nadp, el.dataset.god);
  else if (el.dataset.d) {
    document.querySelectorAll('#desyat button').forEach(b => b.setAttribute('aria-pressed', b === el));
    $('goda').innerHTML = goda(m, +el.dataset.d, tek);
  } else if (el.id === 'podelit') podelit();
  else if (el.id === 'nazad' || el.id === 'eshe') domoy();
});
$('itog').addEventListener('keydown', e => { const k = e.target.dataset.k; if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); okno(tekushiy.m.t[k], NAZV[k]); } });
// открыт раздел — на схеме горят только его точки
$('itog').addEventListener('toggle', e => {
  if (!e.target.dataset.t) return;
  if (e.target.open) document.querySelectorAll('#itog details[open]').forEach(d => { if (d !== e.target) d.open = false; });
  const o = document.querySelector('#itog details[open]'), t = o ? o.dataset.t.split(',') : [];
  $('shema').classList.toggle('vyb', !!o);
  document.querySelectorAll('.tochka').forEach(p => p.classList.toggle('gorit', t.includes(p.dataset.k)));
}, true);
$('okno-zakr').onclick = () => $('okno').close();
$('okno').onclick = e => { if (e.target === $('okno')) $('okno').close(); };

// ---------- Экран ввода ----------
let rezhim = 'lich';
function vkladka(r) {
  rezhim = r;
  document.querySelectorAll('.vkladki button').forEach(b => b.setAttribute('aria-selected', b.dataset.r === r));
  $('vtoroy').hidden = r !== 'para';
  $('l-imya1').textContent = r === 'deti' ? 'Имя ребёнка' : r === 'para' ? 'Твоё имя' : 'Имя';
}
document.querySelector('.vkladki').onclick = e => { const b = e.target.closest('button'); if (b) { vkladka(b.dataset.r); tuk(); } };
for (const i of [1, 2]) $('data' + i).addEventListener('input', e => {
  const el = e.target; oshibka(i, '');
  if (e.inputType && e.inputType.startsWith('delete')) return;
  let s = el.value.replace(/[^\d.,/ -]/g, '').replace(/[,/ -]/g, '.');
  if (/^\d{4}\.\d{1,2}\.\d{1,2}$/.test(s)) s = s.split('.').reverse().map(x => x.padStart(2, '0')).join('.');
  const ch = s.split('.');
  if (ch.length > 1) { ch[0] = ch[0].padStart(2, '0'); if (ch.length > 2) ch[1] = ch[1].padStart(2, '0'); s = ch.join(''); }
  s = s.slice(0, 8);
  el.value = s.length >= 4 ? `${s.slice(0, 2)}.${s.slice(2, 4)}.${s.slice(4)}` : s.length >= 2 ? `${s.slice(0, 2)}.${s.slice(2)}` : s;
});
function oshibka(i, t) { $('osh' + i).textContent = t; $('data' + i).setAttribute('aria-invalid', !!t); }
$('forma').onsubmit = e => {
  e.preventDefault();
  let plohoy = null;
  for (const i of rezhim === 'para' ? [1, 2] : [1]) {
    const v = $('data' + i).value, ok = Calc.data(v);
    oshibka(i, ok ? '' : v ? 'Такой даты нет. Проверь день, месяц и год, например 05.03.1994.' : 'Впиши дату рождения.');
    if (!ok && !plohoy) plohoy = $('data' + i);
  }
  if (plohoy) return plohoy.focus();
  const z = { r: rezhim, i1: $('imya1').value.trim(), d1: $('data1').value };
  if (rezhim === 'para') { z.i2 = $('imya2').value.trim(); z.d2 = $('data2').value; }
  const k = JSON.stringify(z);
  pisat([z, ...chitat().filter(x => JSON.stringify(x) !== k)].slice(0, 8));
  document.activeElement && document.activeElement.blur(); tuk();
  pokazat(z);
};
function istoriya() {
  const h = chitat();
  $('istoriya').hidden = !h.length;
  $('spisok').innerHTML = h.map((z, i) => `<button type="button" data-i="${i}"><span>${esc([z.i1, z.i2].filter(Boolean).join(' и ') || 'Без имени')}<br><small>${esc([z.d1, z.d2].filter(Boolean).join(' и '))}</small></span><small>${{ lich: 'Личная', para: 'Пара', deti: 'Детская' }[z.r] || ''}</small></button>`).join('');
}
$('spisok').onclick = e => { const b = e.target.closest('button'); if (b) pokazat(chitat()[b.dataset.i]); };
$('steret').onclick = () => { pisat([]); istoriya(); };
$('veer').innerHTML = [2, 17, 7].map(karta).join('');
vkladka('lich'); istoriya();
}
