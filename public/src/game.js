'use strict';
// Coin Valley: learn money basics by growing a farm into a city. No backend, no dependencies.
const N = 8, KEY = 'coinvalley.v1';
const $ = (s) => document.querySelector(s);
const fmt = (n) => Math.round(n).toLocaleString('en');

// ---- Static definitions ----
const B = {
  field:    { name: 'Crop field', icon: '🌾', cost: 40,   inc: 7,   up: 1,  pop: 0, need: 0,  stage: 0, lvl: 1, col: '#d9b84a', info: 'Cheap steady income.' },
  house:    { name: 'House',      icon: '🏠', cost: 70,   inc: 4,   up: 1,  pop: 4, need: 0,  stage: 0, lvl: 1, col: '#e8795a', info: 'Adds 4 people. Pays rent.' },
  shop:     { name: 'Shop',       icon: '🏪', cost: 140,  inc: 20,  up: 5,  pop: 0, need: 4,  stage: 1, lvl: 1, col: '#4aa3df', info: 'Needs 4 people each.' },
  park:     { name: 'Park',       icon: '🌳', cost: 200,  inc: 0,  up: 2,  pop: 0, need: 0,  stage: 1, lvl: 2, col: '#4caf50', info: '+3% income each (max 5).' },
  bank:     { name: 'Bank',       icon: '🏦', cost: 500,  inc: 10,  up: 8,  pop: 0, need: 6,  stage: 1, lvl: 2, col: '#cfd8dc', info: '+0.1%/mo savings rate each (max 3).' },
  workshop: { name: 'Workshop',   icon: '🏭', cost: 320,  inc: 45,  up: 12, pop: 0, need: 8,  stage: 1, lvl: 3, col: '#8d6e63', info: 'Needs 8 people each.' },
  tower:    { name: 'Office tower', icon: '🏢', cost: 1200, inc: 160, up: 40, pop: 0, need: 20, stage: 2, lvl: 4, col: '#7e57c2', info: 'City only. Needs 20 people.' }
};
const ASSETS = {
  bond:  { name: 'Bonds',        icon: '🛡️', mu: 0.003, vol: 0.006, note: 'Low risk, low return' },
  index: { name: 'Index fund',   icon: '📈', mu: 0.006, vol: 0.035, note: 'Medium risk, spread out' },
  start: { name: 'Startup stake', icon: '🚀', mu: 0.010, vol: 0.12,  note: 'High risk, can lose a lot' }
};
const STAGES = ['Farm', 'Town', 'City'];

// ---- State ----
function fresh() {
  const g = Array.from({ length: N }, () => Array(N).fill(null));
  g[3][3] = { t: 'house', l: 1 }; g[4][3] = { t: 'field', l: 1 }; g[3][4] = { t: 'field', l: 1 };
  return { coins: 200, xp: 0, month: 1, infl: 1, inflRate: 0.004, save: 0, savePct: 20, loans: [],
    inv: { bond: { u: 0, p: 1 }, index: { u: 0, p: 1 }, start: { u: 0, p: 1 } },
    shock: 0, shockLeft: 0, grid: g, done: {}, log: ['Welcome! You have a small farm and 200 coins.'], rep: '', sel: 'field', tab: 'learn' };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !S.grid) S = fresh();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---- Derived values ----
const level = () => Math.floor(S.xp / 50) + 1;
const cells = () => S.grid.flatMap((r, y) => r.map((c, x) => c && { c, x, y }).filter(Boolean));
const count = (t) => cells().filter((o) => o.c.t === t).length;
const pop = () => cells().reduce((s, o) => s + B[o.c.t].pop * o.c.l, 0);
const stage = () => (pop() >= 40 ? 2 : pop() >= 10 ? 1 : 0);
const cost = (t, l = 1) => Math.round(B[t].cost * S.infl * l);
const loanDebt = () => S.loans.reduce((s, l) => s + l.bal, 0);
const invValue = () => Object.values(S.inv).reduce((s, a) => s + a.u * a.p, 0);
const netWorth = () => S.coins + S.save + invValue() - loanDebt();
const maxLoan = () => 300 * level();
const saveRate = () => 0.003 + 0.001 * Math.min(3, count('bank'));
const lv = (c) => 1 + 0.8 * (c.l - 1);

function economy() {
  const P = pop();
  const need = cells().reduce((s, o) => s + B[o.c.t].need, 0);
  const fill = need ? Math.min(1, P / need) : 1;
  const park = 1 + 0.03 * Math.min(5, count('park'));
  const price = 1 + 0.6 * (S.infl - 1);
  let inc = 0, up = 0;
  cells().forEach(({ c }) => {
    const d = B[c.t];
    inc += d.inc * lv(c) * (d.need ? fill : 1) * park * price;
    up += d.up * lv(c) * S.infl;
  });
  const pay = S.loans.reduce((s, l) => s + l.pmt, 0);
  return { inc, up, pay, fill, pop: P };
}

// ---- Toast / log ----
let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
function log(m) { S.log.unshift(`M${S.month}: ${m}`); S.log.length = Math.min(S.log.length, 60); }
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

// ---- Random events ----
const EVENTS = [
  { t: 'Harvest boom: cheaper food, bonus coins.', f: () => { const b = 30 * S.infl; S.coins += b; return `+${fmt(b)} coins`; } },
  { t: 'Repair bill: the road needs fixing.', f: () => { const b = Math.round(60 * S.infl); S.coins -= b; return `-${fmt(b)} coins. An emergency fund helps here.`; } },
  { t: 'Inflation spike: prices climb faster.', f: () => { S.inflRate = Math.min(0.02, S.inflRate + 0.008); return 'Costs rise faster for a while. Cash loses value.'; } },
  { t: 'Prices cool down.', f: () => { S.inflRate = Math.max(0.002, S.inflRate - 0.003); return 'Inflation eases.'; } },
  { t: 'Market boom: investors feel confident.', f: () => { S.shock = 0.03; S.shockLeft = 3; return 'Asset prices drift up for 3 months.'; } },
  { t: 'Recession: spending falls.', f: () => { S.shock = -0.04; S.shockLeft = 3; return 'Asset prices drift down for 3 months. Stay diversified.'; } },
  { t: 'Tax-free bonus from a festival.', f: () => { const b = 50 * S.infl; S.coins += b; return `+${fmt(b)} coins`; } },
  { t: 'Storm damages a building.', f: () => { const b = Math.round(100 * S.infl); S.coins -= b; return `-${fmt(b)} coins in repairs.`; } }
];

function nextMonth() {
  const e = economy();
  let net = e.inc - e.up;
  S.coins += net;
  // loan payments
  S.loans.forEach((l) => { const i = l.bal * l.rate; const p = Math.min(l.bal, l.pmt - i); S.coins -= Math.min(l.bal + i, l.pmt); l.bal = Math.max(0, l.bal - p); });
  S.loans = S.loans.filter((l) => l.bal > 0.5);
  // auto-save share of positive net income
  const sv = net > 0 ? Math.min(S.coins, net * S.savePct / 100) : 0;
  if (sv > 0) { S.coins -= sv; S.save += sv; }
  // savings interest, inflation, markets
  const intr = S.save * saveRate(); S.save += intr;
  S.infl *= 1 + S.inflRate; S.inflRate += (0.004 - S.inflRate) * 0.15;
  Object.entries(ASSETS).forEach(([k, a]) => { const r = a.mu + a.vol * gauss() + (S.shockLeft > 0 ? S.shock : 0); S.inv[k].p = Math.max(0.05, S.inv[k].p * (1 + r)); });
  if (S.shockLeft > 0) S.shockLeft--;
  let ev = '';
  if (Math.random() < 0.3) { const x = EVENTS[Math.floor(Math.random() * EVENTS.length)]; ev = `${x.t} ${x.f()}`; log(ev); }
  // overdraft: forced emergency loan at a high rate
  if (S.coins < 0) {
    const amt = Math.ceil(-S.coins / 10) * 10;
    S.coins += amt; S.loans.push({ bal: amt, rate: 0.04, pmt: Math.ceil(amt / 6 + amt * 0.04) , emergency: true });
    log(`Cash ran out. Emergency loan of ${fmt(amt)} at 4%/mo. Save more to avoid this.`); ev += ' Emergency loan taken!';
  }
  S.month++;
  S.rep = `Income ${fmt(e.inc)} − costs ${fmt(e.up)} − loans ${fmt(e.pay)}. Saved ${fmt(sv)}. Interest +${fmt(intr)}. Prices ${(S.inflRate * 100).toFixed(1)}%/mo.` + (e.fill < 1 ? ` Shops lack customers (${Math.round(e.fill * 100)}% staffed). Build houses.` : '');
  if (ev) toast(ev);
  checkWin();
  save(); render();
}
let won = false;
function checkWin() { if (!won && stage() === 2 && netWorth() >= 10000) { won = true; toast('🏆 You built a thriving city and 10,000 net worth!'); log('Goal reached: a city with net worth over 10,000.'); } }

// ---- Actions ----
function place(x, y) {
  const c = S.grid[y][x], t = S.sel;
  if (t === 'demolish') { if (c) { S.coins += cost(c.t, c.l) * 0.5; S.grid[y][x] = null; log(`Demolished ${B[c.t].name}.`); } }
  else if (t === 'upgrade') {
    if (!c) return toast('Nothing to upgrade here.');
    if (c.l >= 3) return toast('Already max level.');
    const p = cost(c.t, c.l); if (S.coins < p) return toast(`Need ${fmt(p)} coins.`);
    S.coins -= p; c.l++; log(`Upgraded ${B[c.t].name} to level ${c.l}.`);
  } else {
    if (c) return toast('Tile is taken.');
    const d = B[t]; if (d.stage > stage()) return toast(`Needs ${STAGES[d.stage]} stage.`);
    if (d.lvl > level()) return toast(`Needs player level ${d.lvl}. Earn XP in Learn.`);
    const p = cost(t); if (S.coins < p) return toast(`Need ${fmt(p)} coins. Saving up is a skill.`);
    S.coins -= p; S.grid[y][x] = { t, l: 1 };
    if (stage() > 0 && !S.seen) S.seen = {};
    const st = stage(); if (!S.seen) S.seen = {}; if (st && !S.seen[st]) { S.seen[st] = 1; toast(`🎉 Your valley is now a ${STAGES[st]}!`); log(`Reached ${STAGES[st]} stage.`); }
  }
  checkWin(); save(); render();
}
function deposit(a) { a = Math.min(a === Infinity ? S.coins : a, S.coins); if (a <= 0) return; S.coins -= a; S.save += a; save(); render(); }
function withdraw(a) { a = Math.min(a === Infinity ? S.save : a, S.save); if (a <= 0) return; S.save -= a; S.coins += a; save(); render(); }
function borrow(a) {
  if (loanDebt() + a > maxLoan()) return toast(`Loan limit is ${fmt(maxLoan())} at your level.`);
  S.coins += a; S.loans.push({ bal: a, rate: 0.012, pmt: Math.ceil(a / 12 + a * 0.012) });
  log(`Borrowed ${fmt(a)} at 1.2%/mo over about 12 months.`); save(); render();
}
function repay(i) { const l = S.loans[i]; if (!l) return; if (S.coins < l.bal) return toast('Not enough cash to repay in full.'); S.coins -= l.bal; S.loans.splice(i, 1); log('Loan repaid early.'); save(); render(); }
function trade(k, units, buy) {
  const a = S.inv[k], v = units * a.p;
  if (buy) { if (S.coins < v) return toast('Not enough coins.'); S.coins -= v; a.u += units; }
  else { units = Math.min(units, a.u); if (units <= 0) return; S.coins += units * a.p; a.u -= units; }
  save(); render();
}

// ---- Lessons ----
let open = null, qi = 0;
function renderLearn() {
  const el = $('#tab-learn');
  const doneN = LESSONS.filter((l) => S.done[l.id]).length;
  if (open === null) {
    el.innerHTML = `<div class="card"><h3>Your path</h3><div class="bar2"><i style="width:${doneN / LESSONS.length * 100}%"></i></div>
      <p class="small">${doneN}/${LESSONS.length} lessons done. Each quiz answer earns XP and coins. Level ${level()} unlocks new buildings. Example amounts only.</p></div><div class="grid">` +
      LESSONS.map((l, i) => `<div class="card lesson"><div><div class="mod">${l.module}</div><b>${l.title}</b>${S.done[l.id] ? ' ✅' : ''}</div><button class="btn ${S.done[l.id] ? 'ghost' : ''}" data-l="${i}">${S.done[l.id] ? 'Review' : 'Start'}</button></div>`).join('') + '</div>';
    el.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { open = +b.dataset.l; qi = -1; renderLearn(); }));
    return;
  }
  const l = LESSONS[open];
  if (qi < 0) {
    el.innerHTML = `<div class="card"><div class="mod">${l.module}</div><h3>${l.title}</h3><p>${l.text}</p><button class="btn" id="go">Take the quiz</button> <button class="btn ghost" id="back">Back</button></div>`;
    $('#go').onclick = () => { qi = 0; renderLearn(); }; $('#back').onclick = () => { open = null; renderLearn(); };
    return;
  }
  if (qi >= l.qs.length) {
    const first = !S.done[l.id];
    if (first) { S.done[l.id] = 1; S.xp += 20; S.coins += 50; log(`Finished lesson "${l.title}": +20 XP, +50 coins.`); save(); renderTop(); }
    el.innerHTML = `<div class="card"><h3>${first ? '🎉 Lesson complete!' : 'Reviewed!'}</h3><p>${first ? '+20 bonus XP and +50 coins.' : 'Rewards are given once per lesson.'}</p><button class="btn" id="back">Continue</button></div>`;
    $('#back').onclick = () => { open = null; render(); }; return;
  }
  const q = l.qs[qi];
  el.innerHTML = `<div class="card"><div class="mod">Question ${qi + 1}/${l.qs.length}</div><h3>${q.q}</h3>` + q.o.map((o, i) => `<button class="opt" data-o="${i}">${o}</button>`).join('') + '<p id="fb"></p></div>';
  let answered = false;
  el.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    if (answered) return; const i = +b.dataset.o, ok = i === q.a;
    if (!ok) { b.classList.add('no'); $('#fb').textContent = 'Not quite. Try again.'; return; }
    answered = true; b.classList.add('ok'); $('#fb').innerHTML = `✅ ${q.why} <br><br><button class="btn" id="nx">Continue</button>`;
    if (!S.done[q.id]) { S.done[q.id] = 1; S.xp += 10; S.coins += 20; save(); renderTop(); toast('+10 XP, +20 coins'); }
    $('#nx').onclick = () => { qi++; renderLearn(); };
  }));
}

// ---- Money tab ----
function renderMoney() {
  const e = economy();
  const real = (saveRate() - S.inflRate) * 100;
  $('#tab-money').innerHTML = `<div class="grid">
  <div class="card"><h3>Overview</h3>
    <div class="row"><span>Cash</span><b>🪙 ${fmt(S.coins)}</b></div>
    <div class="row"><span>Savings</span><b>${fmt(S.save)}</b></div>
    <div class="row"><span>Investments</span><b>${fmt(invValue())}</b></div>
    <div class="row"><span>Debt</span><b class="down">−${fmt(loanDebt())}</b></div>
    <div class="row"><span><b>Net worth</b></span><b>${fmt(netWorth())}</b></div>
    <p class="small">Goal: reach City stage and 10,000 net worth.</p></div>
  <div class="card"><h3>Budget</h3>
    <div class="row"><span>Monthly income</span><b class="up">+${fmt(e.inc)}</b></div>
    <div class="row"><span>Upkeep &amp; costs</span><b class="down">−${fmt(e.up)}</b></div>
    <div class="row"><span>Loan payments</span><b class="down">−${fmt(e.pay)}</b></div>
    <label>Auto-save ${S.savePct}% of profit<input type="range" id="sp" min="0" max="80" step="5" value="${S.savePct}"></label>
    <p class="small">Pay yourself first. Savings protect you from emergency loans.</p></div>
  <div class="card"><h3>Savings account</h3>
    <p class="small">Interest ${(saveRate() * 100).toFixed(1)}%/mo, compounding. Prices rise ${(S.inflRate * 100).toFixed(1)}%/mo. Real return: <b class="${real >= 0 ? 'up' : 'down'}">${real.toFixed(1)}%</b>. Price index ${S.infl.toFixed(2)}.</p>
    <div class="row"><button class="btn blue" data-d="50">Deposit 50</button><button class="btn blue" data-d="all">All</button><button class="btn ghost" data-w="50">Withdraw 50</button><button class="btn ghost" data-w="all">All</button></div></div>
  <div class="card"><h3>Loans</h3>
    <p class="small">Rate 1.2%/mo. Limit ${fmt(maxLoan())} (grows with level). Repaid over about 12 months.</p>
    <div class="row"><button class="btn" data-b="100">Borrow 100</button><button class="btn" data-b="500">Borrow 500</button></div>` +
    S.loans.map((l, i) => `<div class="row"><span>${l.emergency ? '🚨 ' : ''}Owe ${fmt(l.bal)} @ ${(l.rate * 100).toFixed(1)}%, pay ${fmt(l.pmt)}/mo</span><button class="btn ghost" data-r="${i}">Repay</button></div>`).join('') + `</div>
  <div class="card" style="grid-column:1/-1"><h3>Investments</h3><p class="small">Prices move every month. Past gains are not a promise. Spread your money.</p>` +
    Object.entries(ASSETS).map(([k, a]) => `<div class="row"><span>${a.icon} <b>${a.name}</b> <small>${a.note}</small><br>Price ${(S.inv[k].p * 10).toFixed(2)} · You hold ${S.inv[k].u.toFixed(1)} (${fmt(S.inv[k].u * S.inv[k].p)} coins)</span>
      <span><button class="btn blue" data-by="${k}">Buy 100</button> <button class="btn ghost" data-sl="${k}">Sell all</button></span></div>`).join('') + '</div></div>';
  const q = (s, f) => document.querySelectorAll(`#tab-money [${s}]`).forEach((b) => (b.onclick = () => f(b.getAttribute(s))));
  $('#sp').onchange = (ev) => { S.savePct = +ev.target.value; save(); render(); };
  q('data-d', (v) => deposit(v === 'all' ? Infinity : +v)); q('data-w', (v) => withdraw(v === 'all' ? Infinity : +v));
  q('data-b', (v) => borrow(+v)); q('data-r', (v) => repay(+v));
  q('data-by', (k) => trade(k, 100 / S.inv[k].p, true)); q('data-sl', (k) => trade(k, S.inv[k].u, false));
}

// ---- City rendering (isometric canvas) ----
const cv = $('#c'), ctx = cv.getContext('2d'), TW = 64, TH = 32, OX = 320, OY = 70;
const iso = (x, y) => [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2];
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f))); return `rgb(${c(16)},${c(8)},${c(0)})`; }
function poly(pts, fill) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
function box(x, y, h, col, w = 0.8) {
  const m = (1 - w) / 2, [cx, cy] = iso(x + m, y + m), s = w;
  const a = [cx, cy], b = [cx + TW / 2 * s, cy + TH / 2 * s], c = [cx, cy + TH * s], d = [cx - TW / 2 * s, cy + TH / 2 * s];
  const up = (p) => [p[0], p[1] - h];
  poly([d, c, up(c), up(d)], shade(col, 0.8)); poly([c, b, up(b), up(c)], shade(col, 0.62)); poly([up(a), up(b), up(c), up(d)], shade(col, 1.08));
  return { a: up(a), b: up(b), c: up(c), d: up(d), top: [cx, cy - h + TH / 2 * s] };
}
function drawBuilding(t, x, y, l, st) {
  const [sx, sy] = iso(x, y);
  if (t === 'field') {
    poly([[sx, sy + 2], [sx + 28, sy + 16], [sx, sy + 30], [sx - 28, sy + 16]], '#c8a24a');
    ctx.strokeStyle = '#7bb23a'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sx + i * 8 - 10, sy + 16 + i * 4 - 9 + 12); ctx.lineTo(sx + i * 8 + 10, sy + 16 + i * 4 + 9 - 4 - 8); ctx.stroke(); }
    return;
  }
  if (t === 'park') {
    poly([[sx, sy + 2], [sx + 28, sy + 16], [sx, sy + 30], [sx - 28, sy + 16]], '#7ccf6a');
    [[-10, 14], [10, 18], [0, 8]].forEach(([dx, dy]) => { ctx.fillStyle = '#6d4c41'; ctx.fillRect(sx + dx - 2, sy + dy, 4, 10); ctx.fillStyle = '#2e8b3e'; ctx.beginPath(); ctx.arc(sx + dx, sy + dy - 2, 8, 0, 7); ctx.fill(); });
    return;
  }
  const h = { house: 22, shop: 26, bank: 30, workshop: 24, tower: 70 }[t] + (l - 1) * 8 + (t === 'tower' ? 0 : 0);
  const col = B[t].col, r = box(x, y, h, col, t === 'tower' ? 0.6 : 0.78);
  if (t === 'house') { const pk = [r.top[0], r.top[1] - 14]; poly([r.d, r.c, pk], '#b23a2e'); poly([r.c, r.b, pk], '#8d2c22'); }
  if (t === 'shop') { poly([r.d, r.c, [r.c[0], r.c[1] + 7], [r.d[0], r.d[1] + 7]], '#ff7043'); poly([r.c, r.b, [r.b[0], r.b[1] + 7], [r.c[0], r.c[1] + 7]], '#d84315'); }
  if (t === 'bank') { ctx.fillStyle = '#546e7a'; for (let i = 0; i < 3; i++) ctx.fillRect(r.d[0] + 8 + i * 8, r.d[1] + 6, 4, 16); }
  if (t === 'workshop') { ctx.fillStyle = '#4e342e'; ctx.fillRect(r.top[0] + 8, r.top[1] - 22, 8, 22); ctx.fillStyle = '#9e9e9e55'; ctx.beginPath(); ctx.arc(r.top[0] + 12, r.top[1] - 28, 7, 0, 7); ctx.fill(); }
  if (t === 'tower' || t === 'house' || t === 'workshop') { ctx.fillStyle = '#fff8'; const n = t === 'tower' ? 6 : 1; for (let i = 0; i < n; i++) ctx.fillRect(r.d[0] + 7, r.d[1] + 8 + i * 10, 5, 5); }
  if (l > 1) { ctx.fillStyle = '#ffc800'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('★'.repeat(l - 1), r.top[0] - 8, r.top[1] - 6); }
}
const SKY = ['#9be0ff', '#b4d9f2', '#c9cfe0'], GR = ['#8ed45a', '#98c96a', '#9fb88a'];
let hov = null;
function draw() {
  const st = stage(); ctx.clearRect(0, 0, 640, 360);
  const g = ctx.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, SKY[st]); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 360);
  for (let d = 0; d < 2 * N - 1; d++) for (let y = 0; y < N; y++) {
    const x = d - y; if (x < 0 || x >= N) continue;
    const [sx, sy] = iso(x, y), hv = hov && hov[0] === x && hov[1] === y;
    poly([[sx, sy], [sx + TW / 2, sy + TH / 2], [sx, sy + TH], [sx - TW / 2, sy + TH / 2]], hv ? '#d7f5a8' : ((x + y) % 2 ? shade(GR[st], 0.96) : GR[st]));
    poly([[sx - TW / 2, sy + TH / 2], [sx, sy + TH], [sx, sy + TH + 6], [sx - TW / 2, sy + TH / 2 + 6]], '#7a5c3a');
    poly([[sx + TW / 2, sy + TH / 2], [sx, sy + TH], [sx, sy + TH + 6], [sx + TW / 2, sy + TH / 2 + 6]], '#5e4529');
    const c = S.grid[y][x]; if (c) drawBuilding(c.t, x, y, c.l, st);
    if (hv && !c && S.sel in B) { ctx.globalAlpha = 0.5; drawBuilding(S.sel, x, y, 1, st); ctx.globalAlpha = 1; }
  }
}
function tileAt(ev) {
  const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) * 640 / r.width, py = (ev.clientY - r.top) * 360 / r.height;
  const dx = (px - OX) / (TW / 2), dy = (py - OY - TH / 2) / (TH / 2);
  const x = Math.round((dy + dx) / 2), y = Math.round((dy - dx) / 2);
  return x >= 0 && y >= 0 && x < N && y < N ? [x, y] : null;
}
cv.onmousemove = (e) => { hov = tileAt(e); const c = hov && S.grid[hov[1]][hov[0]]; $('#tip').textContent = c ? `${B[c.t].name} lvl ${c.l}` : hov ? 'Empty tile' : ''; draw(); };
cv.onmouseleave = () => { hov = null; draw(); };
cv.onclick = (e) => { const t = tileAt(e); if (t) place(t[0], t[1]); };

function renderPalette() {
  const st = stage();
  $('#palette').innerHTML = Object.entries(B).map(([k, d]) => {
    const lock = d.stage > st || d.lvl > level();
    return `<button class="bld ${S.sel === k ? 'sel' : ''} ${lock ? 'lock' : ''}" data-k="${k}"><b>${d.icon} ${d.name}</b>🪙 ${fmt(cost(k))}<br><small>${lock ? `🔒 ${d.stage > st ? STAGES[d.stage] + ' stage' : 'Level ' + d.lvl}` : d.info}</small></button>`;
  }).join('') + ['upgrade', 'demolish'].map((k) => `<button class="bld ${S.sel === k ? 'sel' : ''}" data-k="${k}"><b>${k === 'upgrade' ? '⬆️ Upgrade' : '🧹 Demolish'}</b><small>${k === 'upgrade' ? 'Click a building. Up to level 3.' : 'Refund 50%.'}</small></button>`).join('');
  $('#palette').querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { S.sel = b.dataset.k; renderPalette(); }));
}

function renderTop() {
  $('#coins').textContent = fmt(S.coins); $('#xp').textContent = `${S.xp} (Lv ${level()})`; $('#month').textContent = S.month;
  $('#stage').textContent = `${STAGES[stage()]} · pop ${economy().pop}`;
}
function render() {
  renderTop(); renderPalette(); draw();
  $('#report').textContent = S.rep || 'Press Next month to collect income and pay costs.';
  $('#log').innerHTML = S.log.map((l) => `<li>${l}</li>`).join('');
  if (S.tab === 'money') renderMoney();
  if (S.tab === 'learn' && open === null) renderLearn();
}
function tab(t) {
  S.tab = t; document.querySelectorAll('.tab').forEach((e) => e.classList.toggle('on', e.id === 'tab-' + t));
  document.querySelectorAll('.bar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
  if (t === 'learn') renderLearn(); if (t === 'money') renderMoney(); if (t === 'city') draw();
}
document.querySelectorAll('.bar button').forEach((b) => (b.onclick = () => tab(b.dataset.tab)));
$('#next').onclick = nextMonth;
let timer; $('#auto').onchange = (e) => { clearInterval(timer); if (e.target.checked) timer = setInterval(nextMonth, 6000); };
$('#tab-log .card').insertAdjacentHTML('beforeend', '<button class="btn red" id="reset" style="margin-top:12px">Reset game</button>');
$('#reset').onclick = () => { if (confirm('Reset all progress?')) { S = fresh(); won = false; open = null; save(); tab('learn'); render(); } };
render(); tab(S.tab || 'learn');
