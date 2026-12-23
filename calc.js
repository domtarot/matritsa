// Расчёт матрицы судьбы (22 аркана). Без сети: всё считается в телефоне.
(function (root) {
  // Число больше 22 сворачиваем сложением цифр, пока не станет 22 или меньше.
  function sv(n) {
    while (n > 22) n = String(n).split('').reduce((s, d) => s + +d, 0);
    return n;
  }
  const UGLY = ['A', 'F', 'B', 'G', 'C', 'H', 'D', 'I']; // по кругу: 0, 10, 20 … 70 лет
  const GRAN = [0, 1, 2.5, 3.5, 5, 6, 7.5, 8.5]; // границы отрезков внутри десятка лет

  // Точки, которые выводятся из готовых: предназначения, чакры.
  function itogi(t) {
    const nebo = sv(t.B + t.D), zemlya = sv(t.A + t.C), lichnoe = sv(nebo + zemlya);
    const muzh = sv(t.F + t.H), zhen = sv(t.G + t.I), soc = sv(muzh + zhen);
    const duh = sv(lichnoe + soc), planet = sv(soc + duh);
    const ch = [[t.A, t.B], [t.A2, t.B2], [t.A1, t.B1], [t.A3, t.B3], [t.E, t.E], [t.C1, t.D1], [t.C, t.D]]
      .map(([f, e]) => [f, e, sv(f + e)]);
    const summa = [0, 1, 2].map(i => sv(ch.reduce((s, r) => s + r[i], 0)));
    return { cel: { nebo, zemlya, lichnoe, muzh, zhen, soc, duh, planet }, chakry: ch, summa };
  }

  function matritsa(d, m, y) {
    const t = {};
    t.A = sv(d); t.B = sv(m);
    t.C = sv(String(y).split('').reduce((s, x) => s + +x, 0));
    t.D = sv(t.A + t.B + t.C);
    t.E = sv(t.A + t.B + t.C + t.D);
    t.F = sv(t.A + t.B); t.G = sv(t.B + t.C); t.H = sv(t.C + t.D); t.I = sv(t.D + t.A);
    t.E2 = sv(t.F + t.G + t.H + t.I); // родовой центр
    t.E3 = sv(t.E + t.E2);            // общий центр
    for (const k of 'ABCD') { t[k + 1] = sv(t[k] + t.E); t[k + 2] = sv(t[k] + t[k + 1]); }
    for (const k of 'AB') t[k + 3] = sv(t[k + 1] + t.E);
    for (const k of 'FGHI') { t[k + 1] = sv(t[k] + t.E2); t[k + 2] = sv(t[k] + t[k + 1]); }
    t.X = sv(t.C1 + t.D1); t.L = sv(t.X + t.D1); t.M = sv(t.X + t.C1);
    const shkala = [];
    UGLY.forEach((k, i) => {
      const a = t[k], b = t[UGLY[(i + 1) % 8]], s5 = sv(a + b), s2 = sv(a + s5), s7 = sv(s5 + b);
      [a, sv(a + s2), s2, sv(s2 + s5), s5, sv(s5 + s7), s7, sv(s7 + b)]
        .forEach((v, j) => shkala.push({ ot: i * 10 + GRAN[j], v }));
    });
    return { t, shkala, ...itogi(t) };
  }

  // Матрица пары: одинаковые точки двух людей складываются.
  function para(p, q) {
    const t = {};
    for (const k in p.t) t[k] = sv(p.t[k] + q.t[k]);
    return { t, ...itogi(t) };
  }

  // «дд.мм.гггг» -> {d,m,y} или null, если такой даты нет, она в будущем или раньше 1900 года.
  function data(s, now = new Date()) {
    const r = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(String(s).trim());
    if (!r) return null;
    const [d, m, y] = r.slice(1).map(Number), x = new Date(y, m - 1, d);
    if (y < 1900 || x.getMonth() !== m - 1 || x.getDate() !== d || x > now) return null;
    return { d, m, y };
  }

  // Возраст в годах с долями: 31 год и 6 месяцев = 31.5
  function vozrast({ d, m, y }, now = new Date()) {
    let let_ = now.getFullYear() - y;
    let dr = new Date(now.getFullYear(), m - 1, d);
    if (dr > now) { let_--; dr = new Date(now.getFullYear() - 1, m - 1, d); }
    const next = new Date(dr.getFullYear() + 1, m - 1, d);
    return let_ + (now - dr) / (next - dr);
  }
  // Номер отрезка шкалы (0–63); после 80 лет круг начинается заново.
  function otrezok(v) {
    v %= 80;
    const j = v % 10;
    let i = 7;
    while (GRAN[i] > j) i--;
    return Math.floor(v / 10) * 8 + i;
  }
  const api = { sv, matritsa, para, data, vozrast, otrezok, UGLY };
  if (typeof module !== 'undefined') module.exports = api; else root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
