{
const $ = id => document.getElementById(id);
// Имя в Telegram, куда приходят заявки, без @. Например: 'moe_imya'. Если пусто, запись закрыта.
const KONTAKT = 'aexhmc';
// Ссылка на бота для кнопки «Поделиться».
const SSYLKA = 'https://t.me/dom_tarot_bot';
// Адрес бота в Cloudflare для счётчика посетителей, например 'https://imya.workers.dev'. Если пусто, ничего не считается.
const SCHET = 'https://matritsa-bot.anisiaxp.workers.dev';
const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';

// ---------- Telegram: подключаем отдельно, чтобы приложение работало, даже если telegram.org недоступен ----------
let tg = null, stranitsa = 'glavnaya';
const sc = document.createElement('script');
sc.src = 'https://telegram.org/js/telegram-web-app.js';
sc.async = true;
sc.onload = () => {
  tg = window.Telegram && Telegram.WebApp;
  if (!tg || !tg.initData) { tg = null; return; }
  tg.ready(); tg.expand();
  try { tg.setHeaderColor('#0B0716'); tg.setBackgroundColor('#0B0716'); } catch (e) {}
  tg.BackButton.onClick(() => $('okno').open ? $('okno').close() : otkryt('glavnaya'));
  nazad(); schet('app');
};
document.head.append(sc);
// Сообщаем боту только «что сделали» (открыли, рассчитали). Дата рождения и арканы не отправляются.
const schet = tip => { if (SCHET && tg) fetch(SCHET.replace(/\/+$/, '') + '/schet', { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ tip, initData: tg.initData }) }).catch(() => {}); };
const tuk = () => { try { tg && tg.HapticFeedback.impactOccurred('light'); } catch (e) {} };
const nazad = () => { if (tg) tg.BackButton[$('okno').open || stranitsa !== 'glavnaya' ? 'show' : 'hide'](); };
// Прежняя версия хранила в телефоне имена и даты. Теперь истории нет, поэтому убираем их.
try { localStorage.removeItem('matritsa-istoriya'); } catch (e) {}

// ---------- Две страницы ----------
function otkryt(s) {
  stranitsa = s;
  for (const k of ['glavnaya', 'razbory']) $(k).hidden = k !== s;
  document.querySelectorAll('nav button').forEach(b => b.dataset.str === s ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0); nazad();
  if (s === 'razbory') schet('ceny');
}
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) { otkryt(b.dataset.str); tuk(); } };

// ---------- Бесплатный расчёт: визитка и центр ----------
const spisok = (a, kl) => `<ul class="${kl}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
function arkan(n, metka, chto, tekst) {
  const a = ARKANY[n], r = RAZBOR[n];
  return `<section class="arkan"><div class="verh">${karta(n)}<div><p class="metka">${metka}</p><h2>${n}. ${a.name}</h2><p class="tiho">${chto}</p></div></div>
    ${tekst.map(t => `<p>${t}</p>`).join('')}
    <h3>В плюсе</h3>${spisok(r.p, 'plus')}<h3>В минусе</h3>${spisok(r.m, 'minus')}
    <h3>Как заметить, что ты в минусе</h3><p>${r.z}</p>
    <h3>Как вернуться в плюс</h3><p>${a.sovet} Твой урок: ${a.urok[0].toLowerCase() + a.urok.slice(1)}</p></section>`;
}
let poslednie = null;
function pokazat(d) {
  const { A, E } = Calc.matritsa(d.d, d.m, d.y).t, v = RAZBOR[A], c = RAZBOR[E];
  poslednie = { A, E };
  const stroka = (n, gde, chto) => `<div class="glavn"><b class="cifra">${n}</b><div><h3>${ARKANY[n].name}</h3><p class="metka">${gde}</p><p>${chto}</p></div></div>`;
  $('itog').innerHTML = `<section class="vmeste"><h2>Твои главные арканы</h2>${stroka(E, 'Центр', 'Это ты внутри: твой характер, то, чем ты живёшь и где тебе спокойно.')}${stroka(A, 'Визитка', 'Это ты в социуме: каким человеком тебя видят люди и какое первое впечатление ты производишь.')}</section>` + (A === E
    ? arkan(E, 'Центр и визитка', 'У тебя один аркан в двух местах: и внутри, и в глазах людей.', [c.c, v.v]) +
      `<section class="vmeste"><h2>Что это значит</h2><p>Снаружи и внутри одна энергия, поэтому тебя легко понять. Но и плюсы, и минусы звучат вдвое громче: отдохнуть от этого аркана негде.</p><p>Силы возвращает: ${c.sila}.</p></section>`
    : arkan(E, 'Центр', 'Какой ты человек внутри.', [c.c]) + arkan(A, 'Визитка', 'Каким человеком тебя видят в социуме.', [v.v]) +
      `<section class="vmeste"><h2>Как они работают вместе</h2><p><b>Внутри:</b> ${c.vn}. <b>В глазах людей:</b> ${v.sn}.</p><p>Люди ждут от тебя ${v.zh}. А силы тебе возвращает другое: ${c.sila}. Если долго жить только визиткой, копится усталость, и близкие не понимают, откуда она.</p></section>`) +
    `<section class="dalshe"><h2>Это 2 аркана из твоей матрицы</h2><p>В полном разборе ещё таланты, деньги, отношения, предназначение, прогноз на год и другие темы.</p>
    <button class="glav" type="button" id="k-razboram">Смотреть разборы</button><button class="vtor" type="button" id="podelit">Поделиться</button></section>`;
  $('itog').hidden = false;
  $('itog').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
$('itog').onclick = e => { if (e.target.id === 'k-razboram') { otkryt('razbory'); tuk(); } else if (e.target.id === 'podelit') podelit(); };

function podelit() {
  const { A, E } = poslednie; // дату рождения в сообщение не добавляем
  const txt = `Мои арканы\nЦентр: ${E}, ${ARKANY[E].name}\nВизитка: ${A}, ${ARKANY[A].name}\nА какие у тебя?`;
  if (tg) tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(SSYLKA)}&text=${encodeURIComponent(txt)}`);
  else if (navigator.share) navigator.share({ text: txt + '\n' + SSYLKA }).catch(() => {});
  else kopir(txt + '\n' + SSYLKA);
}
function kopir(txt) {
  const ok = s => { $('podelit').textContent = s; setTimeout(() => { if ($('podelit')) $('podelit').textContent = 'Поделиться'; }, 2000); };
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => ok('Скопировано, вставь в чат'), () => ok('Не удалось скопировать'));
}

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
function oshibka(t) { $('osh1').textContent = t; $('data1').setAttribute('aria-invalid', !!t); }
$('forma').onsubmit = e => {
  e.preventDefault();
  const v = $('data1').value, d = Calc.data(v);
  oshibka(d ? '' : v ? 'Такой даты нет. Проверь день, месяц и год, например 05.03.1994.' : 'Впиши дату рождения.');
  if (!d) { $('itog').hidden = true; return $('data1').focus(); }
  $('data1').blur(); tuk(); pokazat(d); schet('raschet');
};

// ---------- Разборы и цены ----------
const usluga = id => USLUGI.find(u => u.id === id);
$('razbory').innerHTML = `<header><h1>Разборы</h1><p>Нажми на разбор, чтобы увидеть, что ты получишь. В каждом есть пример.</p></header>` + USLUGI.map(u => `<article class="usluga"><details>
  <summary><span class="nazv">${u.name}</span><span class="cena">${rub(u.cena)}</span>${u.srok ? `<span class="srok">${u.srok}</span>` : ''}<span class="kratko">${u.kratko}</span></summary>
  <div class="telo"><h3>Что ты получишь</h3><dl>${(u.razdely || u.vnutri).map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
  <button class="vtor" type="button" data-primer="${u.id}">Посмотреть пример</button></div></details><button class="glav" type="button" data-zakaz="${u.id}">Перейти к оплате</button></article>`).join('') +
  `<section class="vmeste"><h2>Как проходит оплата</h2><p>Кнопка откроет личный чат со мной в Telegram. Там договоримся об оплате и обо всех деталях.</p><button class="vtor" type="button" data-zakaz="vopros-mne">Написать мне в Telegram</button></section><p class="melko">Матрица и таро помогают посмотреть на ситуацию со стороны. Это не медицинская, юридическая или финансовая консультация.</p>`;
const uejt = (f, name, podp) => `<figure><img src="uejt/${f}.webp" width="320" height="548" alt="${name}, карта таро Уэйта" loading="lazy"><figcaption><b>${name}</b>${podp}</figcaption></figure>`;
function primer(u) {
  schet('primer');
  let h = `<p class="tiho">${u.kto}</p>`;
  if (u.razdely) {
    const t = tochki(Calc, u);
    h += u.razdely.map(([z, , k, txt, sov]) => `<section class="tema"><h3>${z}</h3><div class="ryad">${k.map(([p, podp]) => uejt(t[p] % 22, t[p] + '. ' + MASTI[t[p] % 22], podp)).join('')}</div><p>${txt}</p><p class="sovet"><b>Совет.</b> ${sov}</p></section>`).join('');
  } else {
    h += u.karty.map(([f, name, mesto, txt]) => `<section class="tema karta-stroka">${uejt(f, name, '')}<div><h3>${mesto}</h3><p>${txt}</p></div></section>`).join('') + `<p class="sovet"><b>Вывод.</b> ${u.itog}</p>`;
  }
  okno('Пример: ' + u.zagPrimer, h + `<p class="melko">Это пример. Твой разбор будет другим: по твоим датам и картам.</p><button class="glav" type="button" data-zakaz="${u.id}">Перейти к оплате: ${rub(u.cena)}</button>`);
}
function okno(zag, telo) {
  $('okno-zag').textContent = zag; $('okno-telo').innerHTML = telo;
  if (!$('okno').open) $('okno').showModal();
  $('okno').scrollTop = 0; nazad();
}
function zakaz(u) {
  if (!KONTAKT) return okno('Запись скоро откроется', '<p>Сейчас записаться ещё нельзя. Загляни чуть позже.</p>');
  schet(u ? 'oplata' : 'vopros');
  const url = `https://t.me/${KONTAKT}?text=${encodeURIComponent(u ? `Здравствуйте! Хочу оплатить: ${u.name}, ${rub(u.cena)}.` : 'Здравствуйте! У меня вопрос о разборах.')}`;
  if (tg) tg.openTelegramLink(url); else window.open(url, '_blank', 'noopener');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-primer],[data-zakaz]');
  if (!b) return;
  tuk();
  b.dataset.primer ? primer(usluga(b.dataset.primer)) : zakaz(usluga(b.dataset.zakaz));
});
$('okno-zakr').onclick = () => $('okno').close();
$('okno').onclick = e => { if (e.target === $('okno')) $('okno').close(); };
$('okno').addEventListener('close', nazad);

$('veer').innerHTML = [2, 17, 7].map(n => karta(n)).join('');
otkryt('glavnaya');
}
