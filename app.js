{
const $ = id => document.getElementById(id);
// Имя в Telegram, куда приходят заявки, без @. Например: 'moe_imya'. Если пусто, запись закрыта.
const KONTAKT = 'aexhmc';
// Ссылка на бота для кнопки «Поделиться».
const SSYLKA = 'https://t.me/dom_tarot_bot';
// Адрес бота в Cloudflare: там хранится игра и счётчик посетителей. На компьютере (localhost) работает проверочный сервер.
const SCHET = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.origin : 'https://matritsa-bot.anisiaxp.workers.dev';
const zv = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0⭐';
const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';

// ---------- Telegram: подключаем отдельно, чтобы приложение работало, даже если telegram.org недоступен ----------
let tg = null, stranitsa = 'igra';
const sc = document.createElement('script');
sc.src = 'https://telegram.org/js/telegram-web-app.js';
sc.async = true;
sc.onload = () => {
  tg = window.Telegram && Telegram.WebApp;
  if (!tg || !tg.initData) { tg = null; return igra.bezTelegram(); }
  tg.ready(); tg.expand();
  try { tg.setHeaderColor('#0B0716'); tg.setBackgroundColor('#0B0716'); } catch (e) {}
  tg.BackButton.onClick(() => $('okno').open ? $('okno').close() : $('list').open ? $('list').close() : otkryt('igra'));
  nazad(); schet('app'); igra.vhod();
};
sc.onerror = () => igra.bezTelegram();
document.head.append(sc);
// Счётчик: сообщаем боту только «что сделали» (открыли, рассчитали).
const schet = tip => { if (SCHET && tg) fetch(SCHET.replace(/\/+$/, '') + '/schet', { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ tip, initData: tg.initData }) }).catch(() => {}); };
const tuk = () => { try { tg && tg.HapticFeedback.impactOccurred('light'); } catch (e) {} };
const nazad = () => { if (tg) tg.BackButton[$('okno').open || $('list').open || stranitsa !== 'igra' ? 'show' : 'hide'](); };
// Прежняя версия хранила в телефоне имена и даты. Теперь истории нет, поэтому убираем их.
try { localStorage.removeItem('matritsa-istoriya'); } catch (e) {}

// ---------- Страницы ----------
function otkryt(s) {
  if (igra.zanyata()) return;
  stranitsa = s;
  igra.pokazat(s); $('razbory').hidden = s !== 'razbory'; $('para').hidden = s !== 'para';
  document.querySelectorAll('nav button').forEach(b => b.dataset.str === s ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0); nazad();
  if (s === 'razbory') { risovatRazbory(); schet('ceny'); }
}
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) { otkryt(b.dataset.str); tuk(); } };
function podelit(txt) {
  tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(SSYLKA)}&text=${encodeURIComponent(txt)}`);
}
// Запрос к серверу игры. Ответ: { ok, status, d }. status 0: нет связи.
async function server(put, dop = {}) {
  const st = new AbortController(), chasy = setTimeout(() => st.abort(), 15000);
  try {
    const r = await fetch(SCHET + '/igra/' + put, { method: 'POST', signal: st.signal, body: JSON.stringify({ initData: tg.initData, poyas: -new Date().getTimezoneOffset(), ...dop }) });
    return { ok: r.ok, status: r.status, d: await r.json() };
  } catch (e) { return { ok: false, status: 0, d: {} }; } finally { clearTimeout(chasy); }
}
const igra = Igra({ server, schet, tuk, otkryt, podelit, nazad, SSYLKA });
StranitsaPary({ tuk, kRazboru: id => { otkryt('razbory'); const a = $('usl-' + id); a.querySelector('details').open = true; a.scrollIntoView({ block: 'start' }); } });

// ---------- Разборы и цены ----------
const usluga = id => USLUGI.find(u => u.id === id);
// Две кнопки: главная выставляет счёт в звёздах, под ней вторая открывает личный чат.
const knopkiOplaty = u => `<button class="glav" type="button" data-zvezdy="${u.id}">Оплатить ${zv(tsena(u).zvezdy).replace("⭐", "звёзд")}</button><button class="vtor" type="button" data-zakaz="${u.id}">Оплатить другим способом</button>`;
let narisovanoNg = null; // с новогодними ценами нарисована страница или с обычными
function risovatRazbory() {
const ng = USLUGI.some(u => tsena(u).ng);
if (ng === narisovanoNg) return;
narisovanoNg = ng;
$('razbory').innerHTML = `<header><h1>Разборы</h1><p>Нажми на разбор, чтобы увидеть, что ты получишь.</p></header>` + (ng ? `<section class="vmeste ng"><h2>Новогодние цены</h2><p>Действуют до 7 января включительно. С\u00a08\u00a0января личная матрица, совместимость и один вопрос будут стоить по ${rub(usluga('lich').cena)}. Расклад таро остаётся ${rub(usluga('taro').cena)}.</p></section>` : '') + USLUGI.map(u => `<article class="usluga" id="usl-${u.id}"><details>
  <summary><span class="nazv">${u.name}</span><span class="cena">${zv(tsena(u).zvezdy)}<small>или ${rub(tsena(u).cena)}</small></span>${tsena(u).ng ? `<span class="srok ng-srok">Новогодняя цена до 7 января, потом ${rub(u.cena)}</span>` : ''}${u.srok ? `<span class="srok">${u.srok}</span>` : ''}<span class="kratko">${u.kratko}</span></summary>
  <div class="telo"><h3>Что ты получишь</h3><dl>${(u.razdely || u.vnutri).map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>${u.gluboko ? `<h3 class="glub">Глубже о каждом аркане матрицы</h3><dl>${u.gluboko.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>` : ''}
  ${u.zagPrimer ? `<button class="vtor" type="button" data-primer="${u.id}">Посмотреть пример</button>` : ''}</div></details>${knopkiOplaty(u)}</article>`).join('') +
  `<section class="vmeste"><h2>Как проходит оплата</h2><ul><li><b>Звёздами.</b> Это внутренние деньги Telegram. Если их не хватает, Telegram сам предложит купить.</li><li><b>Другим способом.</b> Кнопка откроет личный чат со мной, там договоримся.</li><li><b>Когда придёт разбор.</b> В течение 2 часов после оплаты. Личная матрица придёт файлом в чат с ботом. Время для часового расклада таро выберем вместе в чате.</li><li><b>Если что-то не так.</b> Напиши мне, и я верну звёзды или пришлю разбор заново.</li></ul><button class="vtor" type="button" data-zakaz="vopros-mne">Написать мне в Telegram</button></section><p class="melko">Матрица и таро помогают посмотреть на ситуацию со стороны. Это не медицинская, юридическая или финансовая консультация.</p>`;
}
risovatRazbory();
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
  okno('Пример: ' + u.zagPrimer, h + `<p class="melko">Это пример. Твой разбор будет другим: по твоим датам и картам.</p>${knopkiOplaty(u)}`);
}
function okno(zag, telo) {
  $('okno-zag').textContent = zag; $('okno-telo').innerHTML = telo;
  if (!$('okno').open) $('okno').showModal();
  $('okno').scrollTop = 0; nazad();
}
// Оплата звёздами. Счёт и цену даёт бот, окно оплаты показывает сам Telegram.
let platim = false;
const chatKnopka = u => `<button class="vtor" type="button" data-zakaz="${u.id}">Оплатить другим способом</button>`;
async function zvezdami(u, b) {
  if (platim) return;
  if (!tg) return okno('Открой приложение в Telegram', '<p>Звёздами можно заплатить только внутри Telegram. Открой приложение через бота @dom_tarot_bot.</p>' + chatKnopka(u));
  if (!tg.isVersionAtLeast('6.1')) return okno('Обнови Telegram', '<p>Эта версия Telegram не умеет платить звёздами. Обнови приложение и попробуй ещё раз.</p>' + chatKnopka(u));
  const bylo = b.textContent; platim = b.disabled = true; b.textContent = 'Открываем оплату…'; schet('zvezdy');
  const gotovo = () => { platim = b.disabled = false; b.textContent = bylo; };
  try {
    // Разбор приходит сообщением от бота, поэтому сначала убеждаемся, что писать человеку можно.
    const ya = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (!(ya && ya.allows_write_to_pm) && tg.isVersionAtLeast('6.9') && !await new Promise(r => tg.requestWriteAccess(r))) return okno('Нужно разрешение', '<p>Покупка приходит сообщением от бота. Разреши ему писать тебе и нажми оплату ещё раз.</p>');
    const r = await server('oplata', { id: u.id });
    if (r.d.kupleno) return okno('Этот разбор уже твой', '<p>Он оплачен, файл лежит в чате с ботом. Если не можешь его найти, напиши боту <b>/razbor</b>, и он пришлёт ещё раз.</p>');
    if (r.d.oshibka === 'data') return okno('Сначала дата рождения', '<p>Разбор составляется по твоей дате. Введи её на вкладке «Матрица» и возвращайся сюда.</p><button class="glav" type="button" data-k-date>Ввести дату</button>');
    if (r.status === 403) return okno('Приложение открыто слишком давно', '<p>Закрой его, открой заново через бота и повтори оплату. Звёзды не списаны.</p>');
    if (!r.ok || !r.d.ssylka) return okno('Счёт не открылся', '<p>Проверь интернет и попробуй ещё раз. Звёзды не списаны.</p>' + chatKnopka(u));
    tg.openInvoice(r.d.ssylka, s => {
      if (s === 'paid') okno('Оплата прошла, спасибо!', u.id === 'lich' ? '<p>Полный разбор придёт файлом в чат с ботом в течение 2 часов.</p><p>Если файла нет, напиши боту <b>/razbor</b>.</p>' : `<p>Теперь напиши мне в личный чат. ${u.id === 'taro' ? 'Выберем время для расклада.' : 'Разбор придёт в течение 2 часов после того, как ты пришлёшь всё нужное.'}</p><button class="glav" type="button" data-kupleno="${u.id}">Написать в личный чат</button>`);
      else if (s === 'pending') okno('Оплата обрабатывается', '<p>Как только она пройдёт, бот пришлёт сообщение в чат.</p>');
      else if (s === 'failed') okno('Оплата не прошла', '<p>Попробуй ещё раз или выбери другой способ.</p>' + chatKnopka(u));
    });
  } catch (e) { okno('Счёт не открылся', '<p>Попробуй ещё раз. Звёзды не списаны.</p>' + chatKnopka(u)); } finally { gotovo(); }
}
const vChat = txt => { const url = `https://t.me/${KONTAKT}?text=${encodeURIComponent(txt)}`; if (tg) tg.openTelegramLink(url); else window.open(url, '_blank', 'noopener'); };
function zakaz(u) {
  if (!KONTAKT) return okno('Запись скоро откроется', '<p>Сейчас записаться ещё нельзя. Загляни чуть позже.</p>');
  schet(u ? 'oplata' : 'vopros');
  vChat(u ? `Здравствуйте! Хочу оплатить другим способом: ${u.name}, ${rub(tsena(u).cena)}.` : 'Здравствуйте! У меня вопрос о разборах.');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-primer],[data-zakaz],[data-zvezdy],[data-kupleno],[data-k-date]');
  if (!b) return;
  tuk();
  const d = b.dataset;
  if (d.primer) primer(usluga(d.primer));
  else if (d.zvezdy) zvezdami(usluga(d.zvezdy), b);
  else if (d.kupleno) vChat(`Здравствуйте! Оплата звёздами прошла: ${usluga(d.kupleno).name}.`);
  else if ('kDate' in d) { $('okno').close(); otkryt('igra'); }
  else zakaz(usluga(d.zakaz));
});
$('okno-zakr').onclick = () => $('okno').close();
$('okno').onclick = e => { if (e.target === $('okno')) $('okno').close(); };
$('okno').addEventListener('close', nazad);

otkryt('igra');
}
