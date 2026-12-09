'use strict';
// FarmFolio: an investment-club story where coins come from learning, evidence and reasoning.
// There is no passive income and no time skipping. No backend, no dependencies.
const N = 14, KEY = 'farmfolio.v1';
const $ = (s) => document.querySelector(s);
const fmt = (n) => Math.round(n).toLocaleString('en');
const CH = CHAPTERS;

// ---- Buildings: only unlocked ones are ever shown ----
const B = {
  field:   { name: 'Crop plot',   icon: '🌾', cost: 30,  pop: 0, qb: 1, col: '#d9b84a', draw: 'field',    info: 'Plant, grow with ☀️, harvest. +1 coin per first-try answer.' },
  barn:    { name: 'Barn',        icon: '🛖', cost: 60,  sun: 2, pop: 0, qb: 0, col: '#b5523b', draw: 'house',   info: 'Houses 2 cows per level. Halves coin losses from setbacks.' },
  shop:    { name: 'Farm shop',   icon: '🏪', cost: 90,  pop: 0, qb: 2, col: '#4aa3df', draw: 'shop',     info: '+2 coins per first-try answer. +10% on goods sold.' },
  coop:    { name: 'Chicken coop', icon: '🐔', cost: 80, pop: 0, qb: 0, col: '#c99a5c', draw: 'coop',     info: 'Houses 4 chickens per level.' },
  pigsty:  { name: 'Pigsty',      icon: '🐖', cost: 110, sun: 2, pop: 0, qb: 0, col: '#c99a5c', draw: 'pig',      info: 'Houses 2 pigs per level.' },
  sheep:   { name: 'Sheep pen',   icon: '🐑', cost: 120, sun: 1, pop: 0, qb: 0, col: '#c99a5c', draw: 'sheep',    info: 'Houses 3 sheep per level.' },
};
const STAGES = ['Homestead', 'Village farm', 'Grand farm'];
const ZONES = [{ n: 'Home meadow', x: 0, y: 0, ch: 0 }, { n: 'Orchard', x: 7, y: 0, ch: 2 }, { n: 'Pasture', x: 0, y: 7, ch: 4 }, { n: 'Riverside', x: 7, y: 7, ch: 6 }];
const zoneOf = (x, y) => ZONES[(y >= 7 ? 2 : 0) + (x >= 7 ? 1 : 0)], zoneOpen = (x, y) => S.ch >= zoneOf(x, y).ch, isWater = (x, y) => x >= 7 && y >= 7 && (x + y === 19 || x + y === 20);
// Farm loop: coins from learning buy plots, seeds, animals and homes. Sunlight (slow real-time refill, capped) grows crops and pays for bigger builds.
const SUN_CAP = 12, SUN_MS = 15 * 60000;
const CROPS = {
  wheat: { n: 'Wheat', icon: '🌾', seed: 6, need: 2, out: 'wheat', stalk: '#c9a227', fruit: '#f0c93a', h: 9, shape: 'e' },
  carrot: { n: 'Carrots', icon: '🥕', seed: 8, need: 2, out: 'carrot', stalk: '#4f9a2b', fruit: '#ff8c1a', h: 4, shape: 'g' },
  corn: { n: 'Corn', icon: '🌽', seed: 10, need: 3, out: 'corn', stalk: '#5aa03a', fruit: '#f5d142', h: 14, shape: 'e' },
  tomato: { n: 'Tomatoes', icon: '🍅', seed: 12, need: 3, out: 'tomato', stalk: '#3f8a2b', fruit: '#e0392b', h: 8, shape: 'c' },
  pumpkin: { n: 'Pumpkins', icon: '🎃', seed: 16, need: 4, out: 'pumpkin', stalk: '#3f8a2b', fruit: '#f28c1f', h: 3, shape: 'C' },
  strawberry: { n: 'Strawberries', icon: '🍓', seed: 20, need: 4, out: 'strawberry', stalk: '#3f8a2b', fruit: '#e0306a', h: 5, shape: 'c' }
};
const GOODS = { wheat: { n: 'Wheat', icon: '🌾', price: 12 }, carrot: { n: 'Carrots', icon: '🥕', price: 17 }, corn: { n: 'Corn', icon: '🌽', price: 22 }, tomato: { n: 'Tomatoes', icon: '🍅', price: 28 }, pumpkin: { n: 'Pumpkins', icon: '🎃', price: 40 }, strawberry: { n: 'Strawberries', icon: '🍓', price: 52 },
  egg: { n: 'Eggs', icon: '🥚', price: 16 }, milk: { n: 'Milk', icon: '🥛', price: 34 }, wool: { n: 'Wool', icon: '🧶', price: 40 }, ham: { n: 'Ham', icon: '🥓', price: 50 } };
// Animals have homes that set how many you can keep. There is no human population.
const ANIM = { chicken: { n: 'Chicken', icon: '🐔', buy: 20, home: 'coop', cap: 4, feed: { wheat: 1 }, out: 'egg' }, cow: { n: 'Cow', icon: '🐄', buy: 60, home: 'barn', cap: 2, feed: { wheat: 2 }, out: 'milk' },
  sheep: { n: 'Sheep', icon: '🐑', buy: 45, home: 'sheep', cap: 3, feed: { carrot: 2 }, out: 'wool' }, pig: { n: 'Pig', icon: '🐖', buy: 70, home: 'pigsty', cap: 2, feed: { pumpkin: 1 }, out: 'ham' } };
const HOME = { coop: 'chicken', barn: 'cow', sheep: 'sheep', pigsty: 'pig' };
const RANKS = ['Seedling', 'Sprout', 'Sapling', 'Analyst', 'Treasurer', 'Skeptic', 'Strategist', 'Club Elder'];
const FUND_NAMES = { fund: 'Club Fund', loans: 'loans', upgrade: 'upgrades' };

// ---- State ----
function fresh() {
  const g = Array.from({ length: N }, () => Array(N).fill(null));
  g[2][3] = { t: 'field', l: 1, crop: null, g: 0 }; g[3][2] = { t: 'field', l: 1, crop: null, g: 0 };
  return { acad: {}, ac: { l: null, i: 0, p: 'list' }, sun: 5, sunT: Date.now(), mk: { day: '', a: 0 }, dl: { day: '', q: 0, ev: 0, fm: 0, all: 0 }, animals: {}, inv: {}, coins: 100, xp: 0, trust: 50, ev: 0, infl: 1, save: 0, debt: 0, grid: g, ch: 0, st: 0, fl: {}, done: {}, tries: {},
    unl: { b: { field: 1 }, f: {}, c: { wheat: 1 }, a: {} }, news: {}, sum: null, sub: null, insp: null, tab: 'story', sel: 'field', seen: {} };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !S.grid) S = fresh();
{ const D = fresh(); for (const k in D) if (S[k] === undefined) S[k] = D[k]; S.unl.c = S.unl.c || { wheat: 1 }; if (S.tab === 'city') S.tab = 'farm';
  if (S.grid.length < N) { const old = S.grid, ng = Array.from({ length: N }, () => Array(N).fill(null)); old.forEach((r, y) => r.forEach((c, x) => { if (c) ng[y][x] = c; })); S.grid = ng; } delete S.own;
  [['library', 60], ['square', 50], ['bank', 75], ['tower', 150]].forEach(([t, v]) => { S.grid.forEach((r) => r.forEach((c, i) => { if (c && c.t === t) { r[i] = null; S.coins += v; } })); delete S.unl.b[t]; });
  S.grid.forEach((r) => r.forEach((c, i) => { if (c && c.t === 'house') r[i] = null; })); delete S.unl.b.house; delete S.streak; delete S.best; delete S.last;
  S.unl.a = S.unl.a || {}; S.animals = S.animals || {}; S.dl = S.dl || { day: '', q: 0, ev: 0, fm: 0, all: 0 };
  if (S.unl.b.cowpen) { delete S.unl.b.cowpen; S.unl.a.cow = 1; }
  S.grid.forEach((r) => r.forEach((c) => { if (c && c.t === 'cowpen') c.t = 'barn'; }));
  CH.slice(0, S.ch).forEach((ch) => { (ch.unlock.c || []).forEach((k) => (S.unl.c[k] = 1)); (ch.unlock.a || []).forEach((k) => (S.unl.a[k] = 1)); (ch.unlock.b || []).forEach((k) => (S.unl.b[k] = 1)); }); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---- Derived ----
const level = () => Math.min(RANKS.length, Math.floor(S.xp / 80) + 1);
const cells = () => S.grid.flatMap((r, y) => r.map((c, x) => c && { c, x, y }).filter(Boolean));
const count = (t) => cells().filter((o) => o.c.t === t).length;
const zonesOpen = () => ZONES.filter((z) => S.ch >= z.ch).length;
const stage = () => (zonesOpen() >= 4 ? 2 : zonesOpen() >= 2 ? 1 : 0);
const unlCh = (kind, k) => { const i = CH.findIndex((c) => (c.unlock[kind] || []).includes(k)); return i < 0 ? 0 : i + 1; };
const cost = (t, l = 1, m) => Math.round(B[t].cost * S.infl * l * (m === 'raw' ? 1 : m === 'up' ? (FX().upgrade || 1) : (FX().build || 1)));
const seedCost = (k) => Math.round(CROPS[k].seed * (FX().seedFree && (S.animals.cow || S.animals.pig) ? 1 : (FX().seed || 1)));
const animCost = (a) => { const f = FX().animal; return Math.round(ANIM[a].buy * (typeof f === 'number' ? f : f && f[a]) || ANIM[a].buy); };
const sunCost = () => FX().sun || 1;
const qBonus = () => Math.min(8, cells().reduce((s, o) => s + B[o.c.t].qb * o.c.l, 0));
const netWorth = () => S.coins + S.save - S.debt;
const loss = (n) => (count('barn') ? Math.round(n / 2) : n);

let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }
function gain(c, x) { S.coins += c; S.xp += x; }

// ---- Story runner ----
function nextStep() {
  S.sub = null; S.st++;
  if (S.st >= CH[S.ch].steps.length) finishChapter();
  save(); render();
}
function finishChapter() {
  const ch = CH[S.ch], items = [];
  gain(30, 25); items.push('+30 coins and +25 XP for finishing the chapter');
  (ch.unlock.c || []).forEach((k) => { S.unl.c[k] = 1; items.push(`New crop: ${CROPS[k].icon} ${CROPS[k].n}`); });
  (ch.unlock.a || []).forEach((k) => { S.unl.a[k] = 1; items.push(`Animals you can now buy: ${ANIM[k].icon} ${ANIM[k].n}s`); });
  (ch.unlock.b || []).forEach((k) => { S.unl.b[k] = 1; items.push(`New building: ${B[k].icon} ${B[k].name}`); });
  (ch.unlock.f || []).forEach((k) => { S.unl.f[k] = 1; items.push(`New feature: ${FUND_NAMES[k]}`); });
  ZONES.filter((z) => z.ch === S.ch + 1).forEach((z) => items.push(`New zone to explore: ${z.n}`));
  if (S.save > 0) { const r = 0.04, g = Math.round(S.save * r); S.save += g; items.push(`Club Savings earned ${fmt(g)} coins (${Math.round(r * 100)}%)`); }
  if (S.debt > 0) { const ir = 0.1 * (FX().loan || 1), g = Math.round(S.debt * ir); S.debt += g; items.push(`Your debt grew by ${fmt(g)} coins (${Math.round(ir * 100)}% interest)`); }
  if (ch.infl) { S.infl *= 1 + ch.infl; items.push(`Prices rose ${Math.round(ch.infl * 100)}%: new buildings cost more`); }
  S.sum = { title: ch.title, items }; S.ch++; S.st = 0;
}
function qReward(id, ok1, ok2) { // first-try vs retry; building perks add to first-try only
  const first = !(S.tries[id] > 1);
  if (!S.done[id]) { S.done[id] = 1; const c = first ? ok1 + qBonus() : ok2, x = first ? 10 : 5; gain(c, x); toast(`+${c} coins, +${x} XP`); }
}
const avatar = (w) => { const [e, n] = WHO[w] || WHO.narr; return `<div class="av">${e}</div><div class="bub"><b>${n}</b>`; };
const stepId = (i) => `${CH[S.ch].id}.s${i}`;


// ---- Daily tasks ----
function dayRoll() { const t = dkey(); if (S.dl.day === t) return; S.dl = { day: t, q: 0, ev: 0, fm: 0, all: 0 }; save(); }
function dTick(k) { dayRoll(); if (S.dl[k]) return; S.dl[k] = 1; if (S.dl.q && S.dl.ev && S.dl.fm && !S.dl.all) { S.dl.all = 1; S.sun = Math.min(SUN_CAP, S.sun + 2); toast('All three daily tasks done: +2 ☀️'); } save(); }
function dailyQ() { return DAILY[dayNo() % DAILY.length]; }
function dailyHtml() {
  dayRoll(); const d = dailyQ(), s = SRC[d.s], L = S.dl, done = L.q;
  const task = (ok, t) => `<li class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${t}</li>`;
  return `<div class="card daily"><h3>📅 Today's tasks</h3>
    <ul class="tasks">${task(L.q, 'Answer today\'s question')}${task(L.ev, 'Open one evidence card or finish one Academy question')}${task(L.fm, 'Harvest a crop or feed an animal')}</ul>
    <p class="small">Do all three for +2 ☀️. The question changes every day and comes from real research.</p>
    <div class="note">📰 <b>Real info:</b> ${d.f}<br><span class="small">Source: <a href="${s.u}" target="_blank" rel="noopener">${s.t}</a></span></div>
    <p><b>${d.q}</b></p><div id="dopts">${d.o.map((o, i) => `<button class="opt" data-d="${i}" ${done ? 'disabled' : ''}>${o}</button>`).join('')}</div><div id="dfb">${done ? `<p class="small">Done for today. ${d.w}</p>` : ''}</div></div>`;
}
function dailyBind() {
  const d = dailyQ(); let tried = 0;
  document.querySelectorAll('#dopts .opt').forEach((b) => b.onclick = () => {
    const i = +b.dataset.d; if (S.dl.q) return;
    if (i !== d.a) { tried++; b.classList.add('no'); b.disabled = true; $('#dfb').innerHTML = '<p>Not quite. Think about who gains and what is missing, then try again.</p>'; return; }
    const c = tried ? 4 : 8; gain(c, tried ? 5 : 10); S.dl.q = 1; dTick('q'); toast(`+${c} coins, +${tried ? 5 : 10} XP`); save(); render();
  });
}
function renderStory() { renderStory0(); const el = $('#tab-story'); el.insertAdjacentHTML('afterbegin', dailyHtml()); dailyBind(); }
function renderStory0() {
  const el = $('#tab-story');
  if (S.sum) {
    el.innerHTML = `<div class="card"><h3>🎉 Chapter complete: ${S.sum.title}</h3><ul>${S.sum.items.map((i) => `<li>${i}</li>`).join('')}</ul><button class="btn" id="go">${S.ch >= CH.length ? 'See the club charter' : 'Next chapter'}</button></div>`;
    $('#go').onclick = () => { S.sum = null; save(); render(); }; return;
  }
  const dots = `<div class="dots">${CH.map((c, i) => `<i class="${i < S.ch ? 'd' : i === S.ch ? 'c' : ''}"></i>`).join('')}</div>`;
  if (S.ch >= CH.length) {
    const sc = S.fl;
    el.innerHTML = `${dots}<div class="card"><h3>📜 The FarmFolio charter</h3>
      <p>Your club grew a small farm into a ${STAGES[stage()].toLowerCase()} by choosing evidence over hype. Habits you practised:</p>
      <ul><li>Ask who is speaking and what they gain.</li><li>Look for evidence that could prove the claim wrong.</li><li>Write opinions down before the group talks.</li><li>Only risk what you can afford to lose.</li><li>No honest investment guarantees a return.</li></ul>
      <div class="row"><span>Reasoning score</span><b>${S.ev} / ${CH.length * 2}</b></div>
      <div class="row"><span>Club trust</span><b>${S.trust}</b></div>
      <div class="row"><span>Net worth</span><b>${fmt(netWorth())} coins</b></div>
      <p class="small">Your reasoning score counts how well you explained your decisions. It does not depend on whether a bet paid off. You can keep building your ${STAGES[stage()].toLowerCase()} in the Farm tab. All people, products and prices in this game are fictional.</p></div>` + libraryHtml();
    return;
  }
  const ch = CH[S.ch], step = ch.steps[S.st];
  const head = `${dots}<div class="chap"><span class="mod">Chapter ${S.ch + 1} of ${CH.length} · ${ch.area}</span><h2>${ch.title}</h2></div>`;

  const body = $('#tab-story');
  body.innerHTML = head + '<div id="step"></div>' + libraryHtml();
  const el2 = $('#step'), id = stepId(S.st);
  const cont = (label = 'Continue') => { el2.insertAdjacentHTML('beforeend', `<button class="btn" id="nx" style="margin-top:12px">${label}</button>`); $('#nx').onclick = nextStep; };
  if (step.k === 'say') { el2.innerHTML = `<div class="card say">${avatar(step.who)}${step.t}</div></div>`; cont(); }
  else if (step.k === 'lesson') {
    el2.innerHTML = `<div class="card lesson-card"><div class="mod">Lesson</div><h3>${step.title}</h3><p>${step.t}</p>${step.widget ? '<div id="wd" class="note"></div>' : ''}<p class="small">Example amounts are invented. This is education, not financial advice.</p></div>`;
    if (step.widget) widget(); cont();
  } else if (step.k === 'quiz') {
    el2.innerHTML = `<div class="card"><div class="mod">${step.club ? "Club discussion" : "Quick check"}</div><h3>${step.q}</h3>` + step.o.map((o, i) => `<button class="opt" data-o="${i}">${o}</button>`).join('') + `<div id="fb"></div></div>`;
    let ok = false;
    el2.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      if (ok) return; const i = +b.dataset.o; S.tries[id] = (S.tries[id] || 0) + 1;
      if (i !== step.a) { b.classList.add('no'); $('#fb').innerHTML = '<p>Not quite. Think about the evidence and try again.</p>'; return; }
      ok = true; b.classList.add('ok'); qReward(id, 10, 6); save(); renderTop();
      $('#fb').innerHTML = `<div class="good">✅ ${step.why}</div>` + (step.src ? `<p class="small">Source: <a href="${step.src.u}" target="_blank" rel="noopener">${step.src.t}</a></p>` : '') + (step.adv && count('square') ? `<div class="note">🌳 ${step.adv}</div>` : ''); cont();
    }));
  } else if (step.k === 'pick') {
    el2.innerHTML = `<div class="card"><div class="mod">${step.club ? "Club discussion" : "Spot the signs"}</div><h3>${step.q}</h3>` + step.o.map((o, i) => `<button class="opt" data-o="${i}">${o.l}</button>`).join('') + `<button class="btn blue" id="ck" style="margin-top:8px">Check</button><div id="fb"></div></div>`;
    const sel = new Set();
    el2.querySelectorAll('.opt').forEach((b) => (b.onclick = () => { if (b.disabled) return; const i = +b.dataset.o; sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('sel'); }));
    $('#ck').onclick = () => {
      const good = step.o.every((o, i) => !!o.c === sel.has(i)); S.tries[id] = (S.tries[id] || 0) + 1;
      if (!good) { $('#fb').innerHTML = '<p>Not quite. Some selections are missing or extra. Try again.</p>'; return; }
      qReward(id, 10, 6); save(); renderTop(); el2.querySelectorAll('.opt').forEach((b) => (b.disabled = true)); $('#ck').remove();
      $('#fb').innerHTML = `<div class="good">✅ ${step.why}</div>`; cont();
    };
  } else if (step.k === 'evidence') {
    el2.innerHTML = `<div class="card"><div class="mod">Investigate</div><h3>${step.q}</h3><div class="ev">` + step.cards.map((c, i) => `<button class="evc ${S.done[id + '.' + i] ? 'open' : ''}" data-c="${i}"><b>${c.h}</b><div>${S.done[id + '.' + i] ? c.t : 'Tap to open'}</div></button>`).join('') + `</div><div id="fb" class="small"></div></div>`;
    const opened = () => step.cards.filter((c, i) => S.done[id + '.' + i]).length;
    const upd = () => { $('#fb').textContent = `${opened()} of ${step.need} needed opened. Each new card earns coins and XP.`; if (opened() >= step.need && !$('#nx')) cont(); };
    el2.querySelectorAll('.evc').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.c; if (S.done[id + '.' + i]) return; S.done[id + '.' + i] = 1;
      const c = 6; gain(c, 5); toast(`+${c} coins, +5 XP for checking evidence`); dTick('ev'); b.classList.add('open'); b.querySelector('div').textContent = step.cards[i].t; save(); renderTop(); upd();
    }));
    upd();
  } else if (step.k === 'choice') renderChoice(el2, step, cont);
}

function renderChoice(el, step, cont) {
  const sub = S.sub;
  const adv = '';
  if (!sub) {
    el.innerHTML = `<div class="card"><div class="mod">Club decision</div><h3>${step.q}</h3><p class="small">You earn reasoning rewards for how you explain your choice, not for how it turns out.</p>` + step.opts.map((o, i) => { const bad = o.req && !o.req(S); return `<button class="opt" data-o="${i}" ${bad ? 'disabled' : ''}>${o.l}${bad ? ` <small>(${o.reqT})</small>` : ''}</button>`; }).join('') + '</div>';
    el.querySelectorAll('.opt').forEach((b) => (b.onclick = () => { S.sub = { i: +b.dataset.o }; save(); render(); })); return;
  }
  const o = step.opts[sub.i];
  if (!sub.done) {
    el.innerHTML = `<div class="card"><div class="mod">Your choice</div><h3>${o.l}</h3><p><b>${step.why.q}</b></p>` + step.why.o.map((r, i) => `<button class="opt" data-r="${i}">${r.l}</button>`).join('') + adv + '</div>';
    el.querySelectorAll('.opt').forEach((b) => (b.onclick = () => applyChoice(step, o, step.why.o[+b.dataset.r]))); return;
  }
  el.innerHTML = `<div class="card"><h3>What happened</h3><p>${o.out}</p><div class="${sub.s === 2 ? 'good' : 'note'}"><b>Your reasoning: ${['weak', 'partly sound', 'strong'][sub.s]}.</b> ${step.why.fb}<br>${sub.s ? `Reward: +${sub.c} coins, +${sub.x} XP.` : 'No reasoning reward this time. Hype and gut feeling are not evidence.'}</div><p class="small">The outcome shows a consequence. It does not prove the decision was good or bad.</p></div>`;
  cont();
}
function applyChoice(step, o, r) {
  let c = o.coins || 0, sv = o.save || 0;
  if (o.setback) { if (c < 0) c = loss(-c) * -1; if (sv < 0) sv = loss(-sv) * -1; }
  S.coins = Math.max(0, S.coins + c); S.save = Math.max(0, S.save + sv); S.debt += o.loan || 0;
  Object.assign(S.fl, o.flag || {});
  if (o.build) autoBuild(o.build);
  const rc = [0, 6, 15][r.s], rx = [0, 6, 15][r.s];
  gain(rc, rx); S.ev += r.s; S.trust = Math.max(0, Math.min(100, S.trust + (r.s - 1) * 4));
  S.sub = { i: step.opts.indexOf(o), done: 1, s: r.s, c: rc, x: rx };
  save(); render();
}
function autoBuild(t) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (zoneOpen(x, y) && !isWater(x, y) && !S.grid[y][x] && !isPath(x, y)) { S.grid[y][x] = { t, l: 1 }; return; } }
function libraryHtml() {
  const done = CH.filter((c, i) => i < S.ch);
  if (!done.length) return '';
  return `<details class="lib"><summary>📚 Review past lessons (${done.length})</summary>` + done.map((c) => { const l = c.steps.find((s) => s.k === 'lesson'); return `<div class="card"><div class="mod">${c.area}</div><b>${l.title}</b><p>${l.t}</p></div>`; }).join('') + '</details>';
}
function widget() {
  const w = $('#wd'); w.innerHTML = `<b>Try it (example numbers):</b> 100 coins at <b id="rv">5</b>% a year for <b id="yv">10</b> years<br><input type="range" id="r" min="0" max="10" value="5"><input type="range" id="y" min="0" max="40" value="10"><div id="ro"></div>`;
  const u = () => { const r = +$('#r').value, y = +$('#y').value; $('#rv').textContent = r; $('#yv').textContent = y; const v = 100 * Math.pow(1 + r / 100, y), p = 100 / Math.pow(1.03, y); $('#ro').innerHTML = `Savings grow to <b>${v.toFixed(0)}</b> coins. If prices rise 3% a year, 100 coins of cash in a jar buys what <b>${p.toFixed(0)}</b> would buy today.`; };
  $('#r').oninput = u; $('#y').oninput = u; u();
}


// ---- Club Academy: 8-topic investing course (unlocks with lessons and story) ----
const lAvail = (i) => i === 0 || (S.acad[ACADEMY[i - 1].id] && S.ch >= ACADEMY[i].ch);
const qid = (l, i) => `ac.${l.id}.${i}`;
const srcLinks = (l) => l.src.map((s) => `<a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>`).join(' · ');
function renderAcademy() {
  const el = $('#tab-academy'), a = S.ac;
  if (a.l === null) {
    const shown = ACADEMY.filter((l, i) => lAvail(i)), hidden = ACADEMY.length - shown.length;
    el.innerHTML = `<div class="chap"><span class="mod">F3 · Investing because TikTok said so</span><h2>Club Academy</h2></div>
      <div class="card"><p>Eight short lessons with graded questions. Each one is part of the club's story. Correct answers earn XP and coins you can spend on your farm.</p>
      <p class="small">📘 Source-based ideas are marked and linked in each lesson. 🎭 Club scenarios are fictional. All money here is fictional. This is education, not personal advice. Canadian and US guides are not Lithuanian rules, so check your own national regulator.</p></div>` +
      shown.map((l) => { const i = ACADEMY.indexOf(l), n = l.qs.filter((q, k) => S.done[qid(l, k)]).length; return `<div class="card say"><div class="av">${S.acad[l.id] ? '✅' : '🎓'}</div><div class="bub"><b>Lesson ${i + 1} of ${ACADEMY.length}</b>${l.title}<div class="small">${n}/${l.qs.length} questions answered</div></div><button class="btn ${S.acad[l.id] ? 'ghost' : ''}" data-l="${i}">${S.acad[l.id] ? 'Review' : n ? 'Continue' : 'Start'}</button></div>`; }).join('') +
      (hidden ? `<p class="small" style="color:#fff6dc;text-shadow:0 1px 3px #000a">More lessons unlock as you finish lessons and story chapters.</p>` : '<div class="card"><h3>🎉 Course complete</h3><p>You finished the Club Academy. Keep checking the News tab for stories linked to your lessons.</p></div>');
    el.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { const l = ACADEMY[+b.dataset.l]; S.ac = { l: +b.dataset.l, i: Math.max(0, l.qs.findIndex((q, k) => !S.done[qid(l, k)])), p: 'read' }; save(); renderAcademy(); }));
    return;
  }
  const l = ACADEMY[a.l], back = () => { S.ac = { l: null, i: 0, p: 'list' }; save(); renderAcademy(); };
  if (a.p === 'read') {
    el.innerHTML = `<div class="chap"><span class="mod">Lesson ${a.l + 1} of ${ACADEMY.length}</span><h2>${l.title}</h2></div><div class="card"><div class="mod">🎭 Fictional club scenario</div><p>${l.scene}</p></div>
      <div class="card lesson-card"><div class="mod">📘 Source-based ideas</div>${l.learn.map((p) => `<p>${p}</p>`).join('')}<p class="small">Sources: ${srcLinks(l)}</p><p class="small">Rewritten in the game's own words. Not Lithuanian regulation. Fictional money only. Not personal advice.</p></div>
      <button class="btn" id="go">Start the questions</button> <button class="btn ghost" id="bk">Back</button>`;
    $('#go').onclick = () => { S.ac.p = 'quiz'; save(); renderAcademy(); }; $('#bk').onclick = back; return;
  }
  if (a.i >= l.qs.length) {
    const first = !S.acad[l.id];
    if (first) { S.acad[l.id] = 1; gain(12, 15); save(); renderTop(); }
    const nxt = ACADEMY[a.l + 1];
    el.innerHTML = `<div class="card"><h3>${first ? '🎉 Lesson complete!' : 'Lesson reviewed'}</h3><p>${first ? '+12 coins and +15 XP for finishing. A new story in the News tab is unlocked.' : 'Rewards are given once per lesson.'}</p>${nxt && first ? `<p class="small">${S.ch >= nxt.ch ? 'The next lesson is ready.' : 'The next lesson unlocks when the story reaches the next chapter.'}</p>` : ''}<button class="btn" id="bk">Back to the Academy</button></div>`;
    $('#bk').onclick = back; return;
  }
  const q = l.qs[a.i], id = qid(l, a.i), rw = ACAD_REWARD[q.d], dn = !!S.done[id];
  el.innerHTML = `<div class="chap"><span class="mod">Lesson ${a.l + 1} · Question ${a.i + 1} of ${l.qs.length}</span><h2>${l.title}</h2></div>
    <div class="card"><div class="mod">${ACAD_DIFF[q.d]} · ${q.k} · ${dn ? 'already rewarded' : `+${rw[0]} coins, +${rw[1]} XP`}</div><h3>${q.q}</h3>` + q.o.map((o, i) => `<button class="opt" data-o="${i}">${o}</button>`).join('') + `<div id="fb"></div></div>`;
  let ok = false;
  el.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    if (ok) return; const i = +b.dataset.o; S.tries[id] = (S.tries[id] || 0) + 1;
    if (i !== q.a) { b.classList.add('no'); $('#fb').innerHTML = `<div class="note"><b>Not quite.</b> ${q.e[i]} Try again.</div>`; return; }
    ok = true; b.classList.add('ok'); dTick('ev');
    let msg = '';
    if (!S.done[id]) { S.done[id] = 1; const f = S.tries[id] === 1, c = f ? rw[0] : Math.floor(rw[0] / 2), x = f ? rw[1] : Math.floor(rw[1] / 2); gain(c, x); msg = `<p class="small">+${c} coins, +${x} XP${f ? '' : ' (half, because of a retry)'}</p>`; renderTop(); }
    save();
    $('#fb').innerHTML = `<div class="good"><b>Correct.</b> ${q.e[q.a]}<br><br><b>The idea:</b> ${q.th}</div><div class="note"><b>Why the others are wrong</b><br>${q.o.map((o, k) => k === q.a ? '' : `• ${o}<br>&nbsp;&nbsp;${q.e[k]}`).filter(Boolean).join('<br>')}</div>${msg}<button class="btn" id="nx">${a.i + 1 >= l.qs.length ? 'Finish the lesson' : 'Next question'}</button>`;
    $('#nx').onclick = () => { S.ac.i++; save(); renderAcademy(); };
  }));
}

// ---- Club Fund (hidden until unlocked) ----
function renderFund() {
  const el = $('#tab-fund'), r = 0.04;
  el.innerHTML = `<div class="grid"><div class="card"><h3>Overview</h3>
    <div class="row"><span>Cash</span><b>🪙 ${fmt(S.coins)}</b></div><div class="row"><span>Club Savings</span><b>${fmt(S.save)}</b></div>
    <div class="row"><span>Debt</span><b class="down">−${fmt(S.debt)}</b></div><div class="row"><b>Net worth</b><b>${fmt(netWorth())}</b></div>
    <p class="small">Prices are ${Math.round((S.infl - 1) * 100)}% higher than at the start. Coins come from learning, evidence and reasoning. Sunlight ☀️ refills slowly with time, but it only powers growth and never pays coins by itself.</p></div>
    <div class="card"><h3>Club Savings</h3><p class="small">Pays ${Math.round(r * 100)}% each time the club finishes a chapter, on top of earlier interest (compounding). Savings also cover emergencies without borrowing.</p>
    <div class="row"><button class="btn blue" data-d="20">Save 20</button><button class="btn blue" data-d="all">All</button><button class="btn ghost" data-w="20">Take 20</button><button class="btn ghost" data-w="all">All</button></div></div>` +
    (S.unl.f.loans || S.debt > 0 ? `<div class="card"><h3>Debt</h3><p class="small">Debt grows 10% each time you finish a chapter. Repay when you can.</p><div class="row"><span>Owed: <b>${fmt(S.debt)}</b></span><span><button class="btn" data-p="20">Repay 20</button> <button class="btn ghost" data-p="all">All</button></span></div></div>` : '') + '</div>';
  const q = (a, f) => el.querySelectorAll(`[${a}]`).forEach((b) => (b.onclick = () => f(b.getAttribute(a) === 'all' ? Infinity : +b.getAttribute(a))));
  q('data-d', (v) => { v = Math.min(v, S.coins); S.coins -= v; S.save += v; save(); render(); });
  q('data-w', (v) => { v = Math.min(v, S.save); S.save -= v; S.coins += v; save(); render(); });
  q('data-p', (v) => { v = Math.min(v, S.coins, S.debt); S.coins -= v; S.debt -= v; save(); render(); });
}

// ---- News (unlocks with the story) ----
function mkToday() { return MARKET[dayNo() % MARKET.length]; }
function marketHtml() {
  const e = mkToday(), t = dkey(); if (S.mk.day !== t) S.mk = { day: t, a: 0 }; const done = S.mk.a;
  return `<div class="card"><span class="tag fiction">🎭 Fictional game news · live today</span> <span class="small">${e.cat}</span><h3>📰 ${e.t}</h3>
    <p><b>1. Check the source.</b> ${e.src}</p>
    <p><b>2. Spot the hype.</b> ${e.leo}<br><span class="small">Maya: "What is the evidence, and how long will it last?" · Sam: "Who gains if we follow this?"</span></p>
    <p><b>3. Write your view first, then talk.</b> <span class="small">Each member writes a guess and a reason before the group compares. Then answer for the club:</span></p>
    <p><b>${e.q}</b></p>` + e.o.map((o, i) => `<button class="opt ${done && i === e.a ? 'ok' : ''}" data-m="${i}" ${done ? 'disabled' : ''}>${o}</button>`).join('') + (done ? `<p class="small">✅ ${e.w}</p>` : '<p class="small">Earn 6 coins for sound reasoning. The reward does not depend on whether the market makes you a profit.</p>') + `<p><b>4. Then act.</b> What it does today: ${e.eff}</p><p class="small">The effect lasts only today and prices return to normal tomorrow. These prices are consequences. They are not the score.</p></div>
    <details class="lib"><summary>📚 All headlines the valley can print (one is live per day)</summary>${MARKET.map((m) => `<div class="card"><div class="mod">${m.cat}</div><b>${m.t}</b><p class="small">${m.eff}</p></div>`).join('')}</details>`;
}
function marketBind() {
  const e = mkToday(); let tried = 0;
  document.querySelectorAll('#tab-news [data-m]').forEach((b) => (b.onclick = () => {
    if (S.mk.a) return; const i = +b.dataset.m;
    if (i !== e.a) { tried++; b.classList.add('no'); b.disabled = true; toast('Not quite. Think about the evidence and try again.'); return; }
    const c = tried ? 3 : 6; gain(c, 3); S.mk.a = 1; toast(`+${c} coins`); save(); render();
  }));
}
function renderNews() {
  const list = NEWS.filter((n) => (n.les ? !!S.acad[n.les] : S.ch >= n.at)).reverse();
  $('#tab-news').innerHTML = marketHtml() + `<div class="card"><h3>Valley News</h3><p class="small">🎭 <b>Fictional game news</b> is invented for the game. 🔬 <b>Real research</b> is labelled, linked and comes with its limits. Answer the question under each story to earn coins and XP once.</p></div>` + list.map((n) => {
    const done = S.news[n.id], body = typeof n.body === 'function' ? n.body(S) : n.body;
    return `<div class="card"><span class="tag ${n.kind}">${n.kind === 'research' ? '🔬 Real research' : '🎭 Fictional game news'}</span> <span class="small">${n.theme}</span><h3>${n.title}</h3><p>${body}</p>${n.link ? `<p class="small"><a href="${n.link}" target="_blank" rel="noopener">Read the original source</a></p>` : ''}<p><b>${n.q}</b></p>` +
      n.o.map((o, i) => `<button class="opt ${done ? (i === n.a ? 'ok' : '') : ''}" data-n="${n.id}" data-o="${i}" ${done ? 'disabled' : ''}>${o}</button>`).join('') + (done ? '<p class="small">✅ Answered</p>' : '') + '</div>';
  }).join('');
  marketBind();
  document.querySelectorAll('#tab-news .opt[data-n]').forEach((b) => (b.onclick = () => {
    const n = NEWS.find((x) => x.id === b.dataset.n), i = +b.dataset.o;
    if (i !== n.a) { b.classList.add('no'); toast('Not quite. Check the evidence and try again.'); return; }
    S.news[n.id] = 1; gain(5, 5); toast('+5 coins, +5 XP'); save(); render();
  }));
}

// ---- Actions in the city ----
function place(x, y) {
  const c = S.grid[y][x];
  if (c) { S.insp = [x, y]; render(); if (innerWidth < 780) $('#insp').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  if (!zoneOpen(x, y)) return toast(`${zoneOf(x, y).n} opens after chapter ${zoneOf(x, y).ch}.`);
  if (isWater(x, y)) return toast('Water. Nothing can be built here.');
  S.insp = null; const t = S.sel;
  if (!B[t] || !S.unl.b[t]) return render();
  const p = cost(t), sc = B[t].sun || 0; if (S.coins < p) return toast(`Needs ${fmt(p)} coins. Earn more from lessons and evidence.`); if (S.sun < sc) return noSun(sc);
  S.coins -= p; S.sun -= sc; S.grid[y][x] = { t, l: 1 };
  const st = stage(); if (st && !S.seen[st]) { S.seen[st] = 1; toast(`🎉 Your farm is now a ${STAGES[st]}!`); }
  save(); render();
}
const priceOf = (k) => Math.max(1, Math.round(GOODS[k].price * (1 + 0.1 * Math.min(3, count('shop'))) * ((FX().sell || {})[k] || 1)));
function tickSun() { const now = Date.now(); if (S.sun >= SUN_CAP) { S.sun = SUN_CAP; S.sunT = now; return; } const n = Math.floor((now - S.sunT) / SUN_MS); if (n > 0) { S.sun = Math.min(SUN_CAP, S.sun + n); S.sunT += n * SUN_MS; if (S.sun >= SUN_CAP) S.sunT = now; } }
const sunIn = () => (S.sun >= SUN_CAP ? 0 : Math.max(1, Math.ceil((S.sunT + SUN_MS - Date.now()) / 60000)));
const capOf = (a) => cells().filter((o) => HOME[o.c.t] === a).reduce((s, o) => s + ANIM[a].cap * o.c.l, 0);
const animalsN = () => Object.values(S.animals).reduce((s, n) => s + n, 0);
const animalCap = () => Object.keys(ANIM).reduce((s, a) => s + capOf(a), 0);
const noSun = (n) => toast(`Needs ${n} ☀️ sunlight. It refills slowly, about every ${SUN_MS / 60000} minutes.`);
function plantAt(x, y, k) { const c = S.grid[y][x], p = seedCost(k); if (!c || c.crop) return; if (S.coins < p) return toast(`Seeds cost ${p} coins.`); S.coins -= p; c.crop = k; c.g = 0; save(); render(); }
function growAt(x, y) { const c = S.grid[y][x]; if (!c || !c.crop) return; const sc = sunCost(); if (S.sun < sc) return noSun(sc); S.sun -= sc; c.g++; save(); render(); }
function harvestAt(x, y) { const c = S.grid[y][x], d = CROPS[c.crop]; const u = stoch(c.l * ((FX().yield || {})[c.crop] || 1)); S.inv[d.out] = (S.inv[d.out] || 0) + u; toast(u ? `Harvested ${u} ${d.n} ${d.icon}` : `The ${d.n.toLowerCase()} failed today (see the news)`); c.crop = null; c.g = 0; dTick('fm'); save(); render(); }
function buyAnimal(a) { const d = ANIM[a]; if (!S.unl.a[a]) return; if ((S.animals[a] || 0) >= capOf(a)) return toast(`No room. Build or upgrade a ${B[d.home].name.toLowerCase()}.`); if (S.coins < animCost(a)) return toast(`A ${d.n.toLowerCase()} costs ${animCost(a)} coins.`); S.coins -= animCost(a); S.animals[a] = (S.animals[a] || 0) + 1; save(); render(); }
function feedAll(a) {
  const d = ANIM[a], have = S.animals[a] || 0, fm = FX().feed || 1, fd = Object.entries(d.feed).map(([f, n]) => [f, Math.max(1, Math.ceil(n * fm))]); if (!have) return toast(`You have no ${d.n.toLowerCase()}s yet.`);
  let k = have; for (const [f, n] of fd) k = Math.min(k, Math.floor((S.inv[f] || 0) / n));
  if (k < 1) return toast(`Needs ${fd.map(([f, n]) => `${n} ${GOODS[f].n}`).join(' + ')} per animal. Grow some first.`);
  const om = (FX().out || {})[d.out], noCool = !cells().some((o) => o.c.t === 'barn' && o.c.l >= 2), u = stoch(k * (om && (!FX().cool || noCool) ? om : 1));
  for (const [f, n] of fd) S.inv[f] -= n * k; S.inv[d.out] = (S.inv[d.out] || 0) + u; toast(`Collected ${u} ${GOODS[d.out].n} ${GOODS[d.out].icon}`); dTick('fm'); save(); render();
}
function sell(k) { const n = S.inv[k] || 0; if (!n) return; const v = n * priceOf(k); S.coins += v; S.inv[k] = 0; toast(`Sold ${n} ${GOODS[k].n} for ${v} coins`); save(); render(); }
function renderInv() {
  const items = Object.entries(S.inv).filter(([, n]) => n > 0);
  $('#inv').innerHTML = items.length ? items.map(([k, n]) => `<div class="row"><span>${GOODS[k].icon} ${GOODS[k].n} × ${n}</span><button class="btn ghost" data-s="${k}">Sell · ${n * priceOf(k)}</button></div>`).join('') + `<p class="small">Feed animals with crops before selling them. Prices are fixed. Goods are limited by sunlight, which refills slowly.</p>` : `<p class="small">Nothing stored yet. Plant a crop, grow it with ☀️ sunlight, then harvest.</p>`;
  $('#inv').insertAdjacentHTML('afterbegin', `<div class="note" style="margin-top:0">📰 <b>Today (fictional):</b> ${mkToday().t}<br><span class="small">${mkToday().eff} See the News tab to decide with the club.</span></div>`);
  $('#inv').querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => sell(b.dataset.s)));
}
function upgradeAt(x, y) {
  const c = S.grid[y][x]; if (!c || c.l >= 3) return;
  if (c.l >= 2 && level() < 3) return toast('Level 3 needs player level 3. Earn XP from lessons.');
  const p = cost(c.t, c.l, 'up'), sc = c.l >= 2 ? 2 : 0; if (S.coins < p) return toast(`Needs ${fmt(p)} coins.`); if (S.sun < sc) return noSun(sc);
  S.coins -= p; S.sun -= sc; c.l++; save(); render();
}
function demolishAt(x, y) { const c = S.grid[y][x]; if (!c) return; S.coins += Math.round(cost(c.t, c.l, 'raw') * 0.5); S.grid[y][x] = null; S.insp = null; save(); render(); }
function renderInsp() {
  const el = $('#insp'), q = S.insp, c = q && S.grid[q[1]][q[0]];
  if (!c) { el.innerHTML = ''; S.insp = null; return; }
  const d = B[c.t], up = S.unl.f.upgrade, max = c.l >= 3, p = cost(c.t, c.l, 'up');
  let work = '';
  if (c.t === 'field') {
    const def = CROPS[c.crop];
    work = !c.crop ? Object.entries(CROPS).filter(([k]) => S.unl.c[k]).map(([k, o]) => `<button class="btn big" data-plant="${k}" style="margin-bottom:8px">${o.icon} Plant ${o.n} · ${seedCost(k)} coins</button><p class="small" style="margin:-4px 0 8px">Needs ${o.need} ☀️ to grow. Sells for ${priceOf(o.out)} each.</p>`).join('')
      : c.g < def.need ? `<div class="bar2"><i style="width:${c.g / def.need * 100}%"></i></div><button class="btn blue big" id="wt" style="margin:8px 0">Grow · ${sunCost()} ☀️ (${c.g}/${def.need})</button>`
      : `<button class="btn big" id="hv" style="margin:8px 0">${def.icon} Harvest · +${c.l} ${def.n}</button>`;
  } else if (HOME[c.t]) {
    const a = HOME[c.t], d2 = ANIM[a], have = S.animals[a] || 0, cap = capOf(a), feed = Object.entries(d2.feed).map(([k, n]) => `${n} ${GOODS[k].icon}`).join(' + ');
    work = `<div class="note" style="margin-top:0">${d2.icon} ${d2.n}s housed: <b>${have} / ${cap}</b></div>` + (S.unl.a[a] ? `<button class="btn big" data-buy="${a}" ${have >= cap ? 'disabled' : ''} style="margin-bottom:8px">Buy ${d2.n.toLowerCase()} · ${animCost(a)} coins</button><button class="btn blue big" data-feed="${a}" style="margin-bottom:8px">Feed all · ${feed} each → ${GOODS[d2.out].icon}</button>` : `<p class="small">${d2.n}s become available later in the story.</p>`);
  }
  el.innerHTML = `<div class="card"><h3>${d.icon} ${d.name}</h3>${work}<div class="note" style="text-align:center;font-weight:800">Level ${c.l}${max ? ' (highest)' : ` → ${c.l + 1}`}</div><p class="small" style="margin-top:0">${d.info}</p>` +
    (up ? `<button class="btn big" id="ug" ${max ? 'disabled' : ''}>${max ? 'Fully upgraded' : `Upgrade · ${fmt(p)} coins${c.l >= 2 ? ' + 2 ☀️' : ''}`}</button><button class="btn ghost big" id="dm" style="margin-top:8px">Demolish · refund ${fmt(cost(c.t, c.l, 'raw') * 0.5)}</button>` : '<p class="small">Upgrades unlock later in the story.</p>') + '</div>';
  el.querySelectorAll('[data-plant]').forEach((b) => (b.onclick = () => plantAt(q[0], q[1], b.dataset.plant)));
  if ($('#wt')) $('#wt').onclick = () => growAt(q[0], q[1]); el.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => buyAnimal(b.dataset.buy))); el.querySelectorAll('[data-feed]').forEach((b) => (b.onclick = () => feedAll(b.dataset.feed))); if ($('#hv')) $('#hv').onclick = () => harvestAt(q[0], q[1]);
  if (up) { $('#ug').onclick = () => upgradeAt(q[0], q[1]); $('#dm').onclick = () => demolishAt(q[0], q[1]); }
}

// ---- Scenic art (canvas, no image files) ----
const W = 720, H = 400;
const cv = $('#c'), ctx = cv.getContext('2d'), TW = 64, TH = 32, OX = 0, OY = 0;
const iso = (x, y) => [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2];
const hs = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f))); return `rgb(${c(16)},${c(8)},${c(0)})`; }
function poly(pts, fill, c = ctx) { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fillStyle = fill; c.fill(); }
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function tree(c, x, y, s = 1) {
  c.fillStyle = '#00000022'; c.beginPath(); c.ellipse(x, y + 18 * s, 14 * s, 5 * s, 0, 0, 7); c.fill();
  c.fillStyle = '#6b4a2b'; c.fillRect(x - 2.5 * s, y + 6 * s, 5 * s, 12 * s);
  [['#2f7a2c', 0, 0, 13], ['#3f9232', -7, 4, 10], ['#4aa63a', 7, 3, 10], ['#69c24c', -2, -6, 8]].forEach(([col, dx, dy, r]) => { c.fillStyle = col; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); });
}
function flowers(c, x, y, k) { const cols = ['#ffffff', '#ffd23f', '#c78bff', '#ff8fb1']; for (let i = 0; i < 3; i++) { c.fillStyle = cols[(k + i) % 4]; c.beginPath(); c.arc(x + (hs(k, i) - .5) * 26, y + (hs(i, k) - .5) * 12, 1.8, 0, 7); c.fill(); } }
function rock(c, x, y, s = 1) { c.fillStyle = '#8d8f80'; c.beginPath(); c.ellipse(x, y, 9 * s, 6 * s, 0, 0, 7); c.fill(); c.fillStyle = '#b3b5a3'; c.beginPath(); c.ellipse(x - 2 * s, y - 2 * s, 5 * s, 3 * s, 0, 0, 7); c.fill(); }
// Fixed page backdrop
function paintBg() {
  const b = $('#bg'); b.width = innerWidth; b.height = innerHeight; const c = b.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, b.height); g.addColorStop(0, '#5f9a35'); g.addColorStop(1, '#79b543'); c.fillStyle = g; c.fillRect(0, 0, b.width, b.height);
  for (let i = 0; i < 260; i++) { const x = hs(i, 1) * b.width, y = hs(i, 2) * b.height; c.fillStyle = hs(i, 3) > .5 ? '#ffffff12' : '#00000008'; c.beginPath(); c.ellipse(x, y, 30 + hs(i, 4) * 50, 12 + hs(i, 5) * 20, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 160; i++) flowers(c, hs(i, 6) * b.width, hs(i, 7) * b.height, i);
  for (let i = 0; i < 14; i++) rock(c, hs(i, 8) * b.width, hs(i, 9) * b.height, 1.2);
  for (let i = 0; i < Math.ceil(b.width / 60); i++) { tree(c, i * 60 + hs(i, 10) * 30, 18 + hs(i, 11) * 30, 1.5); }
  for (let i = 0; i < 9; i++) { tree(c, 20 + hs(i, 12) * 60, 100 + i * (b.height / 9), 1.4); tree(c, b.width - 20 - hs(i, 13) * 60, 100 + i * (b.height / 9), 1.4); }
}
// Buildings
function roof(r, col, k = 1.1, hgt = 16) {
  const cx = (r.a[0] + r.c[0]) / 2, cy = (r.a[1] + r.c[1]) / 2, e = (p) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k + 2], d = e(r.d), c = e(r.c), b = e(r.b), pk = [r.top[0], r.top[1] - hgt];
  poly([d, c, pk], col); poly([c, b, pk], shade(col, 0.72));
  ctx.strokeStyle = '#00000030'; ctx.lineWidth = 1;
  for (let t = 0.2; t < 1; t += 0.2) { ctx.beginPath(); let p = lerp(d, pk, t), q = lerp(c, pk, t); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); p = lerp(c, pk, t); q = lerp(b, pk, t); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
  return pk;
}
function cottage(x, y, l, wall, roofCol, barn) {
  const h = 20 + (l - 1) * 5, r = box(x, y, h, wall, 0.76);
  ctx.fillStyle = barn ? '#ffffffcc' : '#4d8a3a'; ctx.fillRect(r.d[0] + 6, r.d[1] + 7, 6, 8); ctx.fillStyle = '#fff3c0'; ctx.fillRect(r.d[0] + 7, r.d[1] + 8, 4, 6);
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(r.c[0] + 5, r.c[1] + 6, 7, h - 7);
  if (barn) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.c[0] + 5, r.c[1] + 6); ctx.lineTo(r.c[0] + 12, r.c[1] + h - 2); ctx.moveTo(r.c[0] + 12, r.c[1] + 6); ctx.lineTo(r.c[0] + 5, r.c[1] + h - 2); ctx.stroke(); }
  const pk = roof(r, roofCol, 1.12, 15 + (l - 1) * 2);
  if (!barn) { ctx.fillStyle = '#a89f8d'; ctx.fillRect(pk[0] + 7, pk[1] - 4, 6, 14); ctx.fillStyle = '#6e675a'; ctx.fillRect(pk[0] + 6, pk[1] - 6, 8, 3); }
  return r;
}
function field(x, y, l) {
  const c = S.grid[y] && S.grid[y][x], [sx, sy] = iso(x, y), cr = c && c.crop, def = cr && CROPS[cr], p = def ? c.g / def.need : 0;
  poly([[sx, sy + 1], [sx + 29, sy + 16], [sx, sy + 31], [sx - 29, sy + 16]], '#6b4a2b'); poly([[sx, sy + 4], [sx + 25, sy + 16], [sx, sy + 28], [sx - 25, sy + 16]], '#7c5733');
  if (!def) { ctx.strokeStyle = '#8f6a40'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sx + i * 7 - 12, sy + 16 + i * 3.5 + 6); ctx.lineTo(sx + i * 7 + 12, sy + 16 + i * 3.5 - 6); ctx.stroke(); } return; }
  const n = 3 + l; for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) {
    const px = sx + (u - v) * (36 / n) * 0.7, py = sy + 8 + (u + v) * (18 / n) * 0.95 + 3;
    if (p >= 1) { const sh = def.shape, hh = def.h; ctx.strokeStyle = def.stalk; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py + 3); ctx.lineTo(px, py - hh + 2); ctx.stroke(); ctx.fillStyle = def.fruit; ctx.beginPath();
      if (sh === 'e') ctx.ellipse(px, py - hh, hh > 10 ? 2.5 : 2, hh > 10 ? 4 : 4.5, 0, 0, 7); else if (sh === 'g') { ctx.moveTo(px - 3, py); ctx.lineTo(px + 3, py); ctx.lineTo(px, py + 7); ctx.closePath(); } else if (sh === 'C') ctx.ellipse(px, py + 1, 5, 3.5, 0, 0, 7); else ctx.arc(px, py - hh + 3, 3, 0, 7); ctx.fill(); }
    else { const h = p >= 0.5 ? 8 : 3; ctx.strokeStyle = '#4f9a2b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py + 3); ctx.lineTo(px, py + 3 - h); ctx.moveTo(px, py + 3 - h * .6); ctx.lineTo(px + 3, py + 3 - h * .9); ctx.moveTo(px, py + 3 - h * .5); ctx.lineTo(px - 3, py + 3 - h * .8); ctx.stroke(); }
  }
  if (p >= 1) { ctx.fillStyle = '#fff6dc'; ctx.strokeStyle = '#e9b53b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy - 6, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.font = '13px sans-serif'; ctx.fillStyle = '#000'; ctx.fillText(def.icon, sx - 7, sy - 1); }
}
function fenceEdges(sx, sy, front) {
  const P = [[sx, sy + 3], [sx + 27, sy + 16], [sx, sy + 29], [sx - 27, sy + 16]], idx = front ? [1, 2] : [3, 0];
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2;
  idx.forEach((i) => { const a = P[i], b = P[(i + 1) % 4]; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 5); ctx.lineTo(b[0], b[1] - 5); ctx.moveTo(a[0], a[1] - 9); ctx.lineTo(b[0], b[1] - 9); ctx.stroke(); ctx.fillStyle = '#8a5f36'; [a, lerp(a, b, .5), b].forEach((q) => ctx.fillRect(q[0] - 1.5, q[1] - 11, 3, 12)); });
}
function chicken(x, y) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, 5, 4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + 4, y - 4, 2.6, 0, 7); ctx.fill(); ctx.fillStyle = '#d33'; ctx.fillRect(x + 3, y - 8, 2, 2); ctx.fillStyle = '#f5a623'; ctx.fillRect(x + 6, y - 4, 2, 1.5); }
function cow(x, y) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, 11, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.ellipse(x - 3, y - 1, 3, 2, 0, 0, 7); ctx.ellipse(x + 3, y + 2, 2.5, 2, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 11, y - 3, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#f2b6b6'; ctx.fillRect(x + 12, y - 2, 4, 3); ctx.fillStyle = '#555'; [[-6, 5], [-2, 6], [4, 6], [8, 5]].forEach(([a, b]) => ctx.fillRect(x + a, y + b - 1, 2, 5)); }
function sheepAt(x, y) { ctx.fillStyle = '#f4f1e8'; [[-5, 0], [0, -2], [5, 0], [0, 3], [-2, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(x + a, y + b, 5, 0, 7); ctx.fill(); }); ctx.fillStyle = '#3d3a36'; ctx.beginPath(); ctx.arc(x + 9, y - 1, 3, 0, 7); ctx.fill(); ctx.fillRect(x - 4, y + 5, 2, 4); ctx.fillRect(x + 3, y + 5, 2, 4); }
function pig(x, y) { ctx.fillStyle = '#f4a6b4'; ctx.beginPath(); ctx.ellipse(x, y, 8, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + 8, y - 1, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#d97a8c'; ctx.fillRect(x + 10, y, 3, 3); ctx.fillStyle = '#e88a9b'; ctx.fillRect(x + 6, y - 6, 3, 3); ctx.fillStyle = '#c77'; [[-4, 4], [4, 4]].forEach(([a, b]) => ctx.fillRect(x + a, y + b, 2, 4)); }
function pen(d, x, y, t) {
  const [sx, sy] = iso(x, y); poly([[sx, sy + 2], [sx + 28, sy + 16], [sx, sy + 30], [sx - 28, sy + 16]], d === 'coop' ? '#e0c878' : d === 'pig' ? '#a98f64' : '#8ccc55');
  fenceEdges(sx, sy, false);
  if (d === 'coop') { const r = box(x - 0.2, y - 0.2, 12, '#d6b27a', 0.45); roof(r, '#c4452d', 1.15, 9); }
  const n = Math.min(3, (S.animals && S.animals[HOME[t]]) || 0), slots = [[sx - 4, sy + 20], [sx + 10, sy + 15], [sx - 14, sy + 14]];
  for (let i = 0; i < n; i++) { const [ax, ay] = slots[i]; if (d === 'coop') chicken(ax, ay); else if (d === 'pig') pig(ax - 4, ay - 2); else sheepAt(ax, ay - 2); }
  fenceEdges(sx, sy, true);
}
function drawBuilding(t, x, y, l) {
  const [sx, sy] = iso(x, y), d = B[t].draw;
  ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(sx, sy + 20, 26, 11, 0, 0, 7); ctx.fill();
  if (d === 'field') return field(x, y, l);
  if (d === 'coop' || d === 'pig' || d === 'sheep') return pen(d, x, y, t);
  if (t === 'barn') { cottage(x, y, l, '#b5382a', '#6e2a1f', true); if ((S.animals && S.animals.cow) > 0) cow(sx + 22, sy + 24); }
  else if (d === 'park') {
    poly([[sx, sy + 1], [sx + 29, sy + 16], [sx, sy + 31], [sx - 29, sy + 16]], '#d8cfbf'); ctx.fillStyle = '#4aa7d9'; ctx.beginPath(); ctx.ellipse(sx, sy + 17, 11, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#bfe6f7'; ctx.beginPath(); ctx.ellipse(sx, sy + 15, 5, 2.5, 0, 0, 7); ctx.fill();
    tree(ctx, sx - 22, sy + 4, .7); tree(ctx, sx + 22, sy + 6, .7);
  } else if (d === 'shop') {
    const r = box(x, y, 12 + (l - 1) * 4, '#c99a5c', 0.7);
    for (let i = 0; i < 6; i++) { const a = lerp(r.d, r.c, i / 6), b = lerp(r.d, r.c, (i + 1) / 6); poly([[a[0], a[1] - 6], [b[0], b[1] - 6], [b[0], b[1] + 6], [a[0], a[1] + 6]], i % 2 ? '#fff' : '#d94a3a'); }
    for (let i = 0; i < 6; i++) { const a = lerp(r.c, r.b, i / 6), b = lerp(r.c, r.b, (i + 1) / 6); poly([[a[0], a[1] - 6], [b[0], b[1] - 6], [b[0], b[1] + 6], [a[0], a[1] + 6]], i % 2 ? '#e9e1d0' : '#b53a2d'); }
    ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.arc(r.top[0] - 8, r.top[1] + 12, 3, 0, 7); ctx.arc(r.top[0], r.top[1] + 14, 3, 0, 7); ctx.fill();
  } else if (d === 'bank') {
    const lib = t === 'library', r = box(x, y, 26 + (l - 1) * 5, '#ddd5c2', 0.78);
    ctx.fillStyle = '#f7f1e3'; for (let i = 0; i < 3; i++) ctx.fillRect(r.d[0] + 7 + i * 8, r.d[1] + 5, 4, 18 + (l - 1) * 5);
    poly([[r.d[0] - 3, r.d[1] + 1], [r.c[0], r.c[1] + 3], [r.b[0] + 3, r.b[1] + 1], [r.a[0], r.a[1] - 3]], lib ? '#3f6fb5' : '#8a7a4a');
    ctx.fillStyle = lib ? '#ffd966' : '#ffcf40'; ctx.beginPath(); ctx.arc(r.top[0], r.top[1] + 1, 4, 0, 7); ctx.fill();
  } else if (d === 'tower') {
    const h = 58 + (l - 1) * 8, by = sy + 16; ctx.fillStyle = '#d9d3c3'; ctx.fillRect(sx - 13, by - h, 26, h); ctx.fillStyle = '#b9b3a0'; ctx.fillRect(sx + 3, by - h, 10, h);
    ctx.fillStyle = '#c9c2ae'; ctx.beginPath(); ctx.ellipse(sx, by, 13, 6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#9d977f'; ctx.lineWidth = 1.5; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(sx - 13, by - i * h / 5); ctx.lineTo(sx + 13, by - i * h / 5); ctx.stroke(); }
    ctx.fillStyle = '#b5382a'; ctx.beginPath(); ctx.ellipse(sx, by - h, 13, 6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(sx - 13, by - h); ctx.quadraticCurveTo(sx, by - h - 26, sx + 13, by - h); ctx.fill();
  }
  if (l > 1 && d !== 'field') { ctx.fillStyle = '#ffc800'; ctx.strokeStyle = '#7a5200'; ctx.font = 'bold 12px sans-serif'; const tx = sx - 10, ty = sy - (B[t].draw === 'tower' ? 82 : 44); ctx.strokeText('★'.repeat(l - 1), tx, ty); ctx.fillText('★'.repeat(l - 1), tx, ty); }
}
function box(x, y, h, col, w = 0.8) {
  const m = (1 - w) / 2, [cx, cy] = iso(x + m, y + m), s = w;
  const a = [cx, cy], b = [cx + TW / 2 * s, cy + TH / 2 * s], c = [cx, cy + TH * s], d = [cx - TW / 2 * s, cy + TH / 2 * s];
  const up = (p) => [p[0], p[1] - h];
  poly([d, c, up(c), up(d)], shade(col, 0.88)); poly([c, b, up(b), up(c)], shade(col, 0.68)); poly([up(a), up(b), up(c), up(d)], shade(col, 1.06));
  return { a: up(a), b: up(b), c: up(c), d: up(d), top: [cx, cy - h + TH / 2 * s] };
}
const ZCOL = [['#7cc044', '#86c94b', '#72b83c'], ['#8bb83a', '#94c243', '#80ad33'], ['#8fd05a', '#98d863', '#86c650'], ['#7cc06a', '#86c874', '#70b862']];
const isPath = (x, y) => x < 7 && y < 7 && ((y === 5 && x < 6) || (x === 5 && y >= 2 && y <= 5));
const cam = { x: 0, y: 128, z: 1 };
const clampCam = () => { cam.z = Math.max(0.5, Math.min(1.8, cam.z)); cam.x = Math.max(-520, Math.min(520, cam.x)); cam.y = Math.max(-60, Math.min(520, cam.y)); };
function homeCam() { cam.x = 0; cam.y = 128; cam.z = 1; }
let hov = null;
function draw() {
  const st = stage(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); clampCam();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, st === 2 ? '#7fae58' : '#6fa83c'); g.addColorStop(1, '#8cc04c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.x * cam.z, H / 2 - cam.y * cam.z);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = hs(i, 20) > .5 ? '#ffffff10' : '#00000008'; ctx.beginPath(); ctx.ellipse(-800 + hs(i, 21) * 1600, -200 + hs(i, 22) * 1000, 20 + hs(i, 23) * 40, 8 + hs(i, 24) * 14, 0, 0, 7); ctx.fill(); }
  for (let i = 0; i < 150; i++) { const px = -800 + hs(i, 30) * 1600, py = -200 + hs(i, 31) * 1000, tx = (px / 32 + (py - 16) / 16) / 2, ty = ((py - 16) / 16 - px / 32) / 2; if (tx > -2 && tx < N + 1 && ty > -2 && ty < N + 1) continue; if (i % 3) tree(ctx, px, py - 10, 1 + hs(i, 32) * .4); else rock(ctx, px, py, 1.3); }
  for (let d = 0; d < 2 * N - 1; d++) for (let y = 0; y < N; y++) {
    const x = d - y; if (x < 0 || x >= N) continue;
    const [sx, sy] = iso(x, y), hv = hov && hov[0] === x && hov[1] === y, c = S.grid[y][x], k = x * 9 + y, zi = (y >= 7 ? 2 : 0) + (x >= 7 ? 1 : 0), water = isWater(x, y);
    const dia = [[sx, sy], [sx + TW / 2, sy + TH / 2], [sx, sy + TH], [sx - TW / 2, sy + TH / 2]];
    poly(dia, water ? '#4aa7d9' : isPath(x, y) && !c ? '#c9a46a' : ZCOL[zi][Math.floor(hs(x, y) * 3)]);
    if (water) { ctx.strokeStyle = '#bfe6f7'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx - 10, sy + 14); ctx.lineTo(sx - 2, sy + 12); ctx.moveTo(sx + 2, sy + 20); ctx.lineTo(sx + 12, sy + 18); ctx.stroke(); }
    else if (isPath(x, y) && !c) { ctx.fillStyle = '#a98250'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(sx + (hs(k, i) - .5) * 36, sy + 16 + (hs(i, k) - .5) * 14, 1.6, 0, 7); ctx.fill(); } }
    else if (!c) { ctx.strokeStyle = '#3f7a2a99'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { const px = sx + (hs(k, i + 5) - .5) * 38, py = sy + 16 + (hs(i, k + 3) - .5) * 14; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 1, py - 4); ctx.moveTo(px + 2, py); ctx.lineTo(px + 3, py - 3); ctx.stroke(); } }
    ctx.strokeStyle = '#ffffff1c'; ctx.lineWidth = 1; ctx.beginPath(); dia.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.stroke();
    if (!c && !water && !isPath(x, y)) { const r = hs(x, y + 50); if (r < 0.3) flowers(ctx, sx, sy + 16, k); else if (r > (zi === 1 ? 0.7 : 0.9)) { tree(ctx, sx, sy + 2, .8); if (zi === 1) { ctx.fillStyle = '#e0392b'; [[-6, -2], [4, -6], [0, 4]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(sx + a, sy - 10 + b, 2, 0, 7); ctx.fill(); }); } } else if (r > 0.82) rock(ctx, sx + 6, sy + 18, .7); }
    if (!zoneOpen(x, y)) poly(dia, '#10241077');
    if (c) drawBuilding(c.t, x, y, c.l);
    const sel = S.insp && S.insp[0] === x && S.insp[1] === y;
    if ((hv || sel) && !(c && !sel && !hv)) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 8; ctx.beginPath(); dia.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0; }
    if (hv && !c && zoneOpen(x, y) && !water && B[S.sel] && S.unl.b[S.sel]) { ctx.globalAlpha = 0.55; drawBuilding(S.sel, x, y, 1); ctx.globalAlpha = 1; }
  }
  ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif';
  ZONES.forEach((z) => { const [lx, ly] = iso(z.x + 3.5, z.y + 3.5), t = S.ch >= z.ch ? z.n : `🔒 ${z.n} · after chapter ${z.ch}`, w = ctx.measureText(t).width + 18; ctx.fillStyle = S.ch >= z.ch ? '#fff6dccc' : '#2b2b2bcc'; ctx.fillRect(lx - w / 2, ly - 4, w, 24); ctx.fillStyle = S.ch >= z.ch ? '#3a2a14' : '#fff'; ctx.fillText(t, lx, ly + 13); });
  ctx.textAlign = 'start';
}
function toWorld(ev) { const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, py = (ev.clientY - r.top) * H / r.height; return [(px - W / 2) / cam.z + cam.x, (py - H / 2) / cam.z + cam.y]; }
function tileAt(ev) { const [wx, wy] = toWorld(ev), dx = wx / (TW / 2), dy = (wy - TH / 2) / (TH / 2), x = Math.round((dy + dx) / 2), y = Math.round((dy - dx) / 2); return x >= 0 && y >= 0 && x < N && y < N ? [x, y] : null; }
const ptrs = new Map(); let drag = null, pinch = 0;
cv.style.touchAction = 'none';
cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); drag = { x: e.clientX, y: e.clientY, moved: false }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); drag.moved = true; } };
cv.onpointermove = (e) => {
  const r = cv.getBoundingClientRect(), k = W / r.width;
  if (ptrs.has(e.pointerId)) {
    const o = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) cam.z *= d / pinch; pinch = d; draw(); return; }
    if (drag && (drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5)) { drag.moved = true; cam.x -= (e.clientX - o[0]) * k / cam.z; cam.y -= (e.clientY - o[1]) * k / cam.z; hov = null; draw(); return; }
  }
  if (e.pointerType === 'mouse') { hov = tileAt(e); const c = hov && S.grid[hov[1]][hov[0]]; $('#tip').textContent = c ? `${B[c.t].name} · level ${c.l}` : hov ? (zoneOpen(hov[0], hov[1]) ? (isWater(hov[0], hov[1]) ? 'Water' : 'Empty plot') : `${zoneOf(hov[0], hov[1]).n} · opens after chapter ${zoneOf(hov[0], hov[1]).ch}`) : ''; draw(); }
};
cv.onpointerup = (e) => { const was = drag && !drag.moved && ptrs.size === 1; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (was) { const t = tileAt(e); if (t) place(t[0], t[1]); } if (!ptrs.size) drag = null; };
cv.onpointercancel = (e) => { ptrs.delete(e.pointerId); drag = null; pinch = 0; };
cv.onpointerleave = () => { hov = null; if (!ptrs.size) draw(); };
cv.onwheel = (e) => { e.preventDefault(); cam.z *= e.deltaY < 0 ? 1.12 : 1 / 1.12; draw(); };
function zoomBy(f) { cam.z *= f; draw(); }
$('#zin').onclick = () => zoomBy(1.25); $('#zout').onclick = () => zoomBy(0.8); $('#zhome').onclick = () => { homeCam(); draw(); };

function renderFarm() {
  const st = stage();
  $('#valley').innerHTML = `<b>${STAGES[st]}</b>` + ZONES.map((z) => `<div class="row"><span>${S.ch >= z.ch ? '✅' : '🔒'} ${z.n}</span><small>${S.ch >= z.ch ? 'open' : 'after chapter ' + z.ch}</small></div>`).join('') +
    `<div class="row"><span>🐾 Animals</span><b>${animalsN()} / ${animalCap()} housed</b></div><div class="small">Drag the map to move around it. Scroll, pinch or use + and − to zoom. Answers earn coins. Sunlight ☀️ refills slowly and powers growth and bigger builds.</div>`;
  if (!B[S.sel] || !S.unl.b[S.sel]) S.sel = 'field';
  const lock = (n, icon, why) => `<div class="bld locked"><b>🔒 ${icon} ${n}</b><small>${why}</small></div>`;
  const chTxt = (k, kind) => { const c = unlCh(kind, k); return c ? `Unlocks after chapter ${c}` : 'Locked'; };
  $('#palette').innerHTML = '<h4 class="ph">Buildings</h4>' + Object.entries(B).map(([k, d]) => S.unl.b[k] ? `<button class="bld ${S.sel === k ? 'sel' : ''}" data-k="${k}"><b>${d.icon} ${d.name}</b>🪙 ${fmt(cost(k))}${d.sun ? ` · ☀️ ${d.sun}` : ''}<br><small>${d.info}</small></button>` : lock(d.name, d.icon, `${chTxt(k, 'b')}<br>${d.info}`)).join('') +
    '<h4 class="ph">Crops (plant them in a crop plot)</h4>' + Object.entries(CROPS).map(([k, d]) => S.unl.c[k] ? `<div class="bld open"><b>${d.icon} ${d.n}</b>🪙 ${seedCost(k)} seed · ☀️ ${d.need} to grow<br><small>Sells for ${priceOf(d.out)}</small></div>` : lock(d.n, d.icon, chTxt(k, 'c'))).join('') +
    '<h4 class="ph">Animals (buy them in their home)</h4>' + Object.entries(ANIM).map(([k, d]) => S.unl.a[k] ? `<div class="bld open"><b>${d.icon} ${d.n}</b>🪙 ${animCost(k)} · home: ${B[d.home].name}<br><small>Fed with crops, gives ${GOODS[d.out].n.toLowerCase()}</small></div>` : lock(d.n + 's', d.icon, chTxt(k, 'a'))).join('');
  $('#palette').querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { S.sel = b.dataset.k; S.insp = null; renderFarm(); renderInsp(); draw(); }));
  renderInsp(); renderInv();
}

function renderTop() {
  tickSun(); $('#sun').textContent = `${S.sun}/${SUN_CAP}`; $('#sunp').title = S.sun >= SUN_CAP ? 'Sunlight is full' : `Sunlight refills 1 every ${SUN_MS / 60000} min. Next in about ${sunIn()} min`;
  $('#coins').textContent = fmt(S.coins); 
}
function renderNav() {
  const tabs = [['story', '📖', 'Story'], ['academy', '🎓', 'Academy'], ['farm', '🚜', 'Farm'], ...(S.unl.f.fund ? [['fund', '🏦', 'Club Fund']] : []), ['news', '📰', 'News']];
  $('#nav').innerHTML = tabs.map(([k, i, n]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${i}<span>${n}</span></button>`).join('');
  $('#nav').querySelectorAll('button').forEach((b) => (b.onclick = () => tab(b.dataset.tab)));
}
function render() {
  if (S.tab === 'fund' && !S.unl.f.fund) S.tab = 'story';
  tickSun(); renderTop(); renderNav();
  document.querySelectorAll('.tab').forEach((e) => e.classList.toggle('on', e.id === 'tab-' + S.tab));
  if (S.tab === 'story') renderStory(); if (S.tab === 'academy') renderAcademy(); if (S.tab === 'farm') { renderFarm(); draw(); } if (S.tab === 'fund') renderFund(); if (S.tab === 'news') renderNews();
}
function tab(t) { S.tab = t; render(); }
$('#reset').onclick = () => { if (confirm('Reset all progress?')) { S = fresh(); save(); render(); } };
paintBg(); addEventListener('resize', paintBg);
render();
setInterval(() => { if (document.visibilityState === 'visible') renderTop(); }, 30000);
