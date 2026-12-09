'use strict';
// FarmFolio: an investment-club story where coins come from learning, evidence and reasoning.
// There is no passive income and no time skipping. No backend, no dependencies.
const N = 8, KEY = 'farmfolio.v1';
const $ = (s) => document.querySelector(s);
const fmt = (n) => Math.round(n).toLocaleString('en');
const CH = CHAPTERS;

// ---- Buildings: only unlocked ones are ever shown ----
const B = {
  field:   { name: 'Crop field',  icon: '🌾', cost: 30,  pop: 0, qb: 1, col: '#d9b84a', draw: 'field',    info: '+1 coin per first-try correct answer.' },
  house:   { name: 'House',       icon: '🏠', cost: 40,  pop: 4, qb: 0, col: '#e8795a', draw: 'house',    info: 'Adds 4 people (6 and 8 when upgraded).' },
  barn:    { name: 'Emergency barn', icon: '🛖', cost: 60, pop: 0, qb: 0, col: '#b5523b', draw: 'house',   info: 'Halves coin losses from setbacks like repairs.' },
  shop:    { name: 'Shop',        icon: '🏪', cost: 90,  pop: 0, qb: 2, col: '#4aa3df', draw: 'shop',     info: '+2 coins per first-try correct answer.' },
  library: { name: 'Research library', icon: '📚', cost: 120, pop: 0, qb: 0, col: '#6b8fd6', draw: 'bank', info: '+3 coins per evidence card you open.' },
  square:  { name: 'Town square', icon: '🌳', cost: 100, pop: 0, qb: 0, col: '#4caf50', draw: 'park',     info: 'Shows devil\'s-advocate tips in group decisions.' },
  bank:    { name: 'Club bank',   icon: '🏦', cost: 150, pop: 0, qb: 0, col: '#cfd8dc', draw: 'bank',     info: '+2% savings interest per chapter.' },
  tower:   { name: 'City tower',  icon: '🏢', cost: 300, pop: 0, qb: 0, col: '#7e57c2', draw: 'tower',    info: 'A landmark for your city.' }
};
const STAGES = ['Farm', 'Town', 'City'], STAGE_POP = [0, 12, 24];
const RANKS = ['Seedling', 'Sprout', 'Sapling', 'Analyst', 'Treasurer', 'Skeptic', 'Strategist', 'Club Elder'];
const FUND_NAMES = { fund: 'Club Fund', loans: 'loans', upgrade: 'upgrades' };

// ---- State ----
function fresh() {
  const g = Array.from({ length: N }, () => Array(N).fill(null));
  g[3][3] = { t: 'house', l: 1 }; g[4][3] = { t: 'field', l: 1 }; g[3][4] = { t: 'field', l: 1 };
  return { coins: 100, xp: 0, trust: 50, ev: 0, infl: 1, save: 0, debt: 0, grid: g, ch: 0, st: 0, fl: {}, done: {}, tries: {},
    unl: { b: { field: 1 }, f: {} }, news: {}, sum: null, sub: null, insp: null, tab: 'story', sel: 'field', seen: {} };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !S.grid) S = fresh();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---- Derived ----
const level = () => Math.min(RANKS.length, Math.floor(S.xp / 80) + 1);
const cells = () => S.grid.flatMap((r, y) => r.map((c, x) => c && { c, x, y }).filter(Boolean));
const count = (t) => cells().filter((o) => o.c.t === t).length;
const pop = () => cells().reduce((s, o) => s + (B[o.c.t].pop ? B[o.c.t].pop + 2 * (o.c.l - 1) : 0), 0);
const stage = () => (pop() >= STAGE_POP[2] ? 2 : pop() >= STAGE_POP[1] ? 1 : 0);
const cost = (t, l = 1) => Math.round(B[t].cost * S.infl * l);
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
  save(); paintBg(); addEventListener('resize', paintBg);
render();
}
function finishChapter() {
  const ch = CH[S.ch], items = [];
  gain(30, 25); items.push('+30 coins and +25 XP for finishing the chapter');
  (ch.unlock.b || []).forEach((k) => { S.unl.b[k] = 1; items.push(`New building: ${B[k].icon} ${B[k].name}`); });
  (ch.unlock.f || []).forEach((k) => { S.unl.f[k] = 1; items.push(`New feature: ${FUND_NAMES[k]}`); });
  if (S.save > 0) { const r = 0.04 + 0.02 * Math.min(3, count('bank')), g = Math.round(S.save * r); S.save += g; items.push(`Club Savings earned ${fmt(g)} coins (${Math.round(r * 100)}%)`); }
  if (S.debt > 0) { const g = Math.round(S.debt * 0.1); S.debt += g; items.push(`Your debt grew by ${fmt(g)} coins (10% interest)`); }
  if (ch.infl) { S.infl *= 1 + ch.infl; items.push(`Prices rose ${Math.round(ch.infl * 100)}%: new buildings cost more`); }
  S.sum = { title: ch.title, items }; S.ch++; S.st = 0;
}
function qReward(id, ok1, ok2) { // first-try vs retry; building perks add to first-try only
  const first = !(S.tries[id] > 1);
  if (!S.done[id]) { S.done[id] = 1; const c = first ? ok1 + qBonus() : ok2, x = first ? 10 : 5; gain(c, x); toast(`+${c} coins, +${x} XP`); }
}
const avatar = (w) => { const [e, n] = WHO[w] || WHO.narr; return `<div class="av">${e}</div><div class="bub"><b>${n}</b>`; };
const stepId = (i) => `${CH[S.ch].id}.s${i}`;

function renderStory() {
  const el = $('#tab-story');
  if (S.sum) {
    el.innerHTML = `<div class="card"><h3>🎉 Chapter complete: ${S.sum.title}</h3><ul>${S.sum.items.map((i) => `<li>${i}</li>`).join('')}</ul><button class="btn" id="go">${S.ch >= CH.length ? 'See the club charter' : 'Next chapter'}</button></div>`;
    $('#go').onclick = () => { S.sum = null; save(); render(); }; return;
  }
  const dots = `<div class="dots">${CH.map((c, i) => `<i class="${i < S.ch ? 'd' : i === S.ch ? 'c' : ''}"></i>`).join('')}</div>`;
  if (S.ch >= CH.length) {
    const sc = S.fl;
    el.innerHTML = `${dots}<div class="card"><h3>📜 The FarmFolio charter</h3>
      <p>Your club grew a farm into a ${STAGES[stage()].toLowerCase()} by choosing evidence over hype. Habits you practised:</p>
      <ul><li>Ask who is speaking and what they gain.</li><li>Look for evidence that could prove the claim wrong.</li><li>Write opinions down before the group talks.</li><li>Only risk what you can afford to lose.</li><li>No honest investment guarantees a return.</li></ul>
      <div class="row"><span>Reasoning score</span><b>${S.ev} / ${CH.length * 2}</b></div>
      <div class="row"><span>Club trust</span><b>${S.trust}</b></div>
      <div class="row"><span>Net worth</span><b>${fmt(netWorth())} coins</b></div>
      <p class="small">Your reasoning score counts how well you explained your decisions. It does not depend on whether a bet paid off. You can keep building your ${STAGES[stage()].toLowerCase()} in the City tab. All people, products and prices in this game are fictional.</p></div>` + libraryHtml();
    return;
  }
  const ch = CH[S.ch], step = ch.steps[S.st];
  const head = `${dots}<div class="chap"><span class="mod">Chapter ${S.ch + 1} of ${CH.length} · ${ch.area}</span><h2>${ch.title}</h2></div>`;
  if (S.st === 0 && ch.req && stage() < ch.req.stage) {
    const need = STAGE_POP[ch.req.stage];
    el.innerHTML = head + `<div class="card"><h3>🏗️ Grow your valley first</h3><p>${ch.req.t}</p><div class="bar2"><i style="width:${Math.min(100, pop() / need * 100)}%"></i></div><p class="small">Population ${pop()} of ${need}. Houses add people. Earn coins from lessons and quizzes, then build.</p><button class="btn blue" id="tc">Go to the City</button></div>` + libraryHtml();
    $('#tc').onclick = () => tab('city'); return;
  }
  const body = $('#tab-story');
  body.innerHTML = head + '<div id="step"></div>' + libraryHtml();
  const el2 = $('#step'), id = stepId(S.st);
  const cont = (label = 'Continue') => { el2.insertAdjacentHTML('beforeend', `<button class="btn" id="nx" style="margin-top:12px">${label}</button>`); $('#nx').onclick = nextStep; };
  if (step.k === 'say') { el2.innerHTML = `<div class="card say">${avatar(step.who)}${step.t}</div></div>`; cont(); }
  else if (step.k === 'lesson') {
    el2.innerHTML = `<div class="card lesson-card"><div class="mod">Lesson</div><h3>${step.title}</h3><p>${step.t}</p>${step.widget ? '<div id="wd" class="note"></div>' : ''}<p class="small">Example amounts are invented. This is education, not financial advice.</p></div>`;
    if (step.widget) widget(); cont();
  } else if (step.k === 'quiz') {
    el2.innerHTML = `<div class="card"><div class="mod">Quick check</div><h3>${step.q}</h3>` + step.o.map((o, i) => `<button class="opt" data-o="${i}">${o}</button>`).join('') + `<div id="fb"></div></div>`;
    let ok = false;
    el2.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      if (ok) return; const i = +b.dataset.o; S.tries[id] = (S.tries[id] || 0) + 1;
      if (i !== step.a) { b.classList.add('no'); $('#fb').innerHTML = '<p>Not quite. Think about the evidence and try again.</p>'; return; }
      ok = true; b.classList.add('ok'); qReward(id, 10, 6); save(); renderTop();
      $('#fb').innerHTML = `<div class="good">✅ ${step.why}</div>` + (step.adv && count('square') ? `<div class="note">🌳 ${step.adv}</div>` : ''); cont();
    }));
  } else if (step.k === 'pick') {
    el2.innerHTML = `<div class="card"><div class="mod">Spot the signs</div><h3>${step.q}</h3>` + step.o.map((o, i) => `<button class="opt" data-o="${i}">${o.l}</button>`).join('') + `<button class="btn blue" id="ck" style="margin-top:8px">Check</button><div id="fb"></div></div>`;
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
      const c = 6 + 3 * count('library'); gain(c, 5); toast(`+${c} coins, +5 XP for checking evidence`); b.classList.add('open'); b.querySelector('div').textContent = step.cards[i].t; save(); renderTop(); upd();
    }));
    upd();
  } else if (step.k === 'choice') renderChoice(el2, step, cont);
}

function renderChoice(el, step, cont) {
  const sub = S.sub;
  const adv = step.why && count('square') ? `<div class="note">🌳 Town square tip: ask yourself what evidence would change your mind.</div>` : '';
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
  save(); paintBg(); addEventListener('resize', paintBg);
render();
}
function autoBuild(t) { for (const [x, y] of [[4, 4], [2, 3], [3, 2], [5, 3], [3, 5], [2, 2], [5, 5], [1, 3]]) if (!S.grid[y][x]) { S.grid[y][x] = { t, l: 1 }; return; } }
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

// ---- Club Fund (hidden until unlocked) ----
function renderFund() {
  const el = $('#tab-fund'), r = 0.04 + 0.02 * Math.min(3, count('bank'));
  el.innerHTML = `<div class="grid"><div class="card"><h3>Overview</h3>
    <div class="row"><span>Cash</span><b>🪙 ${fmt(S.coins)}</b></div><div class="row"><span>Club Savings</span><b>${fmt(S.save)}</b></div>
    <div class="row"><span>Debt</span><b class="down">−${fmt(S.debt)}</b></div><div class="row"><b>Net worth</b><b>${fmt(netWorth())}</b></div>
    <p class="small">Prices are ${Math.round((S.infl - 1) * 100)}% higher than at the start. Coins come from learning, evidence and reasoning. Nothing grows just because time passes.</p></div>
    <div class="card"><h3>Club Savings</h3><p class="small">Pays ${Math.round(r * 100)}% each time the club finishes a chapter, on top of earlier interest (compounding). Savings also cover emergencies without borrowing.</p>
    <div class="row"><button class="btn blue" data-d="20">Save 20</button><button class="btn blue" data-d="all">All</button><button class="btn ghost" data-w="20">Take 20</button><button class="btn ghost" data-w="all">All</button></div></div>` +
    (S.unl.f.loans || S.debt > 0 ? `<div class="card"><h3>Debt</h3><p class="small">Debt grows 10% each time you finish a chapter. Repay when you can.</p><div class="row"><span>Owed: <b>${fmt(S.debt)}</b></span><span><button class="btn" data-p="20">Repay 20</button> <button class="btn ghost" data-p="all">All</button></span></div></div>` : '') + '</div>';
  const q = (a, f) => el.querySelectorAll(`[${a}]`).forEach((b) => (b.onclick = () => f(b.getAttribute(a) === 'all' ? Infinity : +b.getAttribute(a))));
  q('data-d', (v) => { v = Math.min(v, S.coins); S.coins -= v; S.save += v; save(); render(); });
  q('data-w', (v) => { v = Math.min(v, S.save); S.save -= v; S.coins += v; save(); render(); });
  q('data-p', (v) => { v = Math.min(v, S.coins, S.debt); S.coins -= v; S.debt -= v; save(); render(); });
}

// ---- News (unlocks with the story) ----
function renderNews() {
  const list = NEWS.filter((n) => S.ch >= n.at).reverse();
  $('#tab-news').innerHTML = `<div class="card"><h3>Valley News</h3><p class="small">🎭 <b>Fictional game news</b> is invented for the game. 🔬 <b>Real research</b> is labelled, linked and comes with its limits. Answer the question under each story to earn coins and XP once.</p></div>` + list.map((n) => {
    const done = S.news[n.id], body = typeof n.body === 'function' ? n.body(S) : n.body;
    return `<div class="card"><span class="tag ${n.kind}">${n.kind === 'research' ? '🔬 Real research' : '🎭 Fictional game news'}</span> <span class="small">${n.theme}</span><h3>${n.title}</h3><p>${body}</p>${n.link ? `<p class="small"><a href="${n.link}" target="_blank" rel="noopener">Read the original source</a></p>` : ''}<p><b>${n.q}</b></p>` +
      n.o.map((o, i) => `<button class="opt ${done ? (i === n.a ? 'ok' : '') : ''}" data-n="${n.id}" data-o="${i}" ${done ? 'disabled' : ''}>${o}</button>`).join('') + (done ? '<p class="small">✅ Answered</p>' : '') + '</div>';
  }).join('');
  document.querySelectorAll('#tab-news .opt').forEach((b) => (b.onclick = () => {
    const n = NEWS.find((x) => x.id === b.dataset.n), i = +b.dataset.o;
    if (i !== n.a) { b.classList.add('no'); toast('Not quite. Check the evidence and try again.'); return; }
    S.news[n.id] = 1; gain(5, 5); toast('+5 coins, +5 XP'); save(); paintBg(); addEventListener('resize', paintBg);
render();
  }));
}

// ---- Actions in the city ----
function place(x, y) {
  const c = S.grid[y][x];
  if (c) { S.insp = [x, y]; render(); return; }
  S.insp = null; const t = S.sel;
  if (!B[t] || !S.unl.b[t]) return paintBg(); addEventListener('resize', paintBg);
render();
  const p = cost(t); if (S.coins < p) return toast(`Needs ${fmt(p)} coins. Earn more from lessons and evidence.`);
  S.coins -= p; S.grid[y][x] = { t, l: 1 };
  const st = stage(); if (st && !S.seen[st]) { S.seen[st] = 1; toast(`🎉 Your farm is now a ${STAGES[st]}!`); }
  save(); paintBg(); addEventListener('resize', paintBg);
render();
}
function upgradeAt(x, y) {
  const c = S.grid[y][x]; if (!c || c.l >= 3) return;
  if (c.l >= 2 && level() < 3) return toast('Level 3 needs player level 3. Earn XP from lessons.');
  const p = cost(c.t, c.l); if (S.coins < p) return toast(`Needs ${fmt(p)} coins.`);
  S.coins -= p; c.l++; save(); paintBg(); addEventListener('resize', paintBg);
render();
}
function demolishAt(x, y) { const c = S.grid[y][x]; if (!c) return; S.coins += Math.round(cost(c.t, c.l) * 0.5); S.grid[y][x] = null; S.insp = null; save(); render(); }
function renderInsp() {
  const el = $('#insp'), q = S.insp, c = q && S.grid[q[1]][q[0]];
  if (!c) { el.innerHTML = ''; S.insp = null; return; }
  const d = B[c.t], up = S.unl.f.upgrade, max = c.l >= 3, p = cost(c.t, c.l);
  el.innerHTML = `<div class="card"><h3>${d.icon} ${d.name}</h3><div class="note" style="text-align:center;font-weight:800">Level ${c.l}${max ? ' (highest)' : ` → ${c.l + 1}`}</div><p class="small" style="margin-top:0">${d.info}</p>` +
    (up ? `<button class="btn big" id="ug" ${max ? 'disabled' : ''}>${max ? 'Fully upgraded' : `Upgrade · ${fmt(p)} coins`}</button><button class="btn ghost big" id="dm" style="margin-top:8px">Demolish · refund ${fmt(cost(c.t, c.l) * 0.5)}</button>` : '<p class="small">Upgrades unlock later in the story.</p>') + '</div>';
  if (up) { $('#ug').onclick = () => upgradeAt(q[0], q[1]); $('#dm').onclick = () => demolishAt(q[0], q[1]); }
}

// ---- Scenic art (canvas, no image files) ----
const W = 720, H = 380;
const cv = $('#c'), ctx = cv.getContext('2d'), TW = 64, TH = 32, OX = 360, OY = 90;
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
  const [sx, sy] = iso(x, y); poly([[sx, sy + 1], [sx + 29, sy + 16], [sx, sy + 31], [sx - 29, sy + 16]], '#6b4a2b'); poly([[sx, sy + 4], [sx + 25, sy + 16], [sx, sy + 28], [sx - 25, sy + 16]], '#7c5733');
  const n = 3 + l; for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) {
    const px = sx + (u - v) * (36 / n) * 0.7, py = sy + 8 + (u + v) * (18 / n) * 0.95 + 3; ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py + 3); ctx.lineTo(px, py - 9); ctx.stroke();
    ctx.fillStyle = '#f0c93a'; ctx.beginPath(); ctx.ellipse(px, py - 10, 2, 4.5, 0, 0, 7); ctx.fill();
  }
}
function drawBuilding(t, x, y, l) {
  const [sx, sy] = iso(x, y), d = B[t].draw;
  ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(sx, sy + 20, 26, 11, 0, 0, 7); ctx.fill();
  if (d === 'field') return field(x, y, l);
  if (t === 'house') cottage(x, y, l, '#f1e4c6', '#c4452d');
  else if (t === 'barn') cottage(x, y, l, '#b5382a', '#6e2a1f', true);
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
    const r = box(x, y, 66 + (l - 1) * 8, '#5a6f9a', 0.6); ctx.fillStyle = '#ffe9a0';
    for (let i = 0; i < 6; i++) { ctx.fillRect(r.d[0] + 5, r.d[1] + 7 + i * 10, 5, 5); ctx.fillRect(r.c[0] + 4, r.c[1] + 7 + i * 10, 5, 5); }
    ctx.strokeStyle = '#ccc'; ctx.beginPath(); ctx.moveTo(r.top[0], r.top[1]); ctx.lineTo(r.top[0], r.top[1] - 14); ctx.stroke();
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
const GREENS = ['#7cc044', '#86c94b', '#72b83c'];
const isPath = (x, y) => (y === 5 && x < 6) || (x === 5 && y >= 2 && y <= 5);
let hov = null;
function draw() {
  const st = stage(); ctx.clearRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, st === 2 ? '#7fae58' : '#6fa83c'); g.addColorStop(1, '#8cc04c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = hs(i, 20) > .5 ? '#ffffff10' : '#00000008'; ctx.beginPath(); ctx.ellipse(hs(i, 21) * W, hs(i, 22) * H, 20 + hs(i, 23) * 40, 8 + hs(i, 24) * 14, 0, 0, 7); ctx.fill(); }
  const near = (px, py) => Math.abs(px - OX) / 290 + Math.abs(py - (OY + 128)) / 150 < 1;
  for (let i = 0; i < 70; i++) { const px = hs(i, 30) * W, py = 20 + hs(i, 31) * (H - 20); if (!near(px, py)) { if (i % 3) tree(ctx, px, py - 10, 1 + hs(i, 32) * .4); else rock(ctx, px, py, 1.3); } }
  for (let d = 0; d < 2 * N - 1; d++) for (let y = 0; y < N; y++) {
    const x = d - y; if (x < 0 || x >= N) continue;
    const [sx, sy] = iso(x, y), hv = hov && hov[0] === x && hov[1] === y, c = S.grid[y][x], k = x * 9 + y;
    const dia = [[sx, sy], [sx + TW / 2, sy + TH / 2], [sx, sy + TH], [sx - TW / 2, sy + TH / 2]];
    poly(dia, isPath(x, y) && !c ? '#c9a46a' : GREENS[Math.floor(hs(x, y) * 3)]);
    if (isPath(x, y) && !c) { ctx.fillStyle = '#a98250'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(sx + (hs(k, i) - .5) * 36, sy + 16 + (hs(i, k) - .5) * 14, 1.6, 0, 7); ctx.fill(); } }
    else if (!c) { ctx.strokeStyle = '#3f7a2a99'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { const px = sx + (hs(k, i + 5) - .5) * 38, py = sy + 16 + (hs(i, k + 3) - .5) * 14; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 1, py - 4); ctx.moveTo(px + 2, py); ctx.lineTo(px + 3, py - 3); ctx.stroke(); } }
    ctx.strokeStyle = '#ffffff1c'; ctx.lineWidth = 1; ctx.beginPath(); dia.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.stroke();
    if (!c && !isPath(x, y)) { const r = hs(x, y + 50); if (r < 0.3) flowers(ctx, sx, sy + 16, k); else if (st < 2 && r > 0.9) tree(ctx, sx, sy + 2, .8); else if (r > 0.82) rock(ctx, sx + 6, sy + 18, .7); }
    if (c) drawBuilding(c.t, x, y, c.l);
    const sel = S.insp && S.insp[0] === x && S.insp[1] === y;
    if ((hv || sel) && !(c && !sel && !hv)) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 8; ctx.beginPath(); dia.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0; }
    if (hv && !c && B[S.sel] && S.unl.b[S.sel]) { ctx.globalAlpha = 0.55; drawBuilding(S.sel, x, y, 1); ctx.globalAlpha = 1; }
  }
}
function tileAt(ev) {
  const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, py = (ev.clientY - r.top) * H / r.height;
  const dx = (px - OX) / (TW / 2), dy = (py - OY - TH / 2) / (TH / 2), x = Math.round((dy + dx) / 2), y = Math.round((dy - dx) / 2);
  return x >= 0 && y >= 0 && x < N && y < N ? [x, y] : null;
}
cv.onmousemove = (e) => { hov = tileAt(e); const c = hov && S.grid[hov[1]][hov[0]]; $('#tip').textContent = c ? `${B[c.t].name} · level ${c.l}` : hov ? 'Empty plot' : ''; draw(); };
cv.onmouseleave = () => { hov = null; draw(); };
cv.onclick = (e) => { const t = tileAt(e); if (t) place(t[0], t[1]); };

function renderCity() {
  const st = stage(), next = STAGE_POP[st + 1];
  $('#valley').innerHTML = `<b>${STAGES[st]}</b> · population ${pop()}` + (next ? `<div class="bar2" style="margin:6px 0"><i style="width:${pop() / next * 100}%"></i></div><div class="small">Reach ${next} people for the next stage. Build houses.</div>` : '<div class="small">Your farm has grown into a city.</div>') +
    `<div class="small">Coins come from lessons, evidence and reasoning. Buildings give perks, not passive income. Tap a building to inspect it.</div>`;
  if (!B[S.sel] || !S.unl.b[S.sel]) S.sel = 'field';
  $('#palette').innerHTML = Object.entries(B).filter(([k]) => S.unl.b[k]).map(([k, d]) => `<button class="bld ${S.sel === k ? 'sel' : ''}" data-k="${k}"><b>${d.icon} ${d.name}</b>🪙 ${fmt(cost(k))}<br><small>${d.info}</small></button>`).join('');
  $('#palette').querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { S.sel = b.dataset.k; S.insp = null; renderCity(); renderInsp(); draw(); }));
  renderInsp();
}

function renderTop() {
  $('#coins').textContent = fmt(S.coins); $('#xp').textContent = `${S.xp} · ${RANKS[level() - 1]}`; $('#trust').textContent = S.trust;
  $('#stage').textContent = `${STAGES[stage()]} · pop ${pop()}`;
}
function renderNav() {
  const tabs = [['story', '📖', 'Story'], ['city', '🏙️', 'City'], ...(S.unl.f.fund ? [['fund', '🏦', 'Club Fund']] : []), ['news', '📰', 'News']];
  $('#nav').innerHTML = tabs.map(([k, i, n]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${i}<span>${n}</span></button>`).join('');
  $('#nav').querySelectorAll('button').forEach((b) => (b.onclick = () => tab(b.dataset.tab)));
}
function render() {
  if (S.tab === 'fund' && !S.unl.f.fund) S.tab = 'story';
  renderTop(); renderNav();
  document.querySelectorAll('.tab').forEach((e) => e.classList.toggle('on', e.id === 'tab-' + S.tab));
  if (S.tab === 'story') renderStory(); if (S.tab === 'city') { renderCity(); draw(); } if (S.tab === 'fund') renderFund(); if (S.tab === 'news') renderNews();
}
function tab(t) { S.tab = t; render(); }
$('#reset').onclick = () => { if (confirm('Reset all progress?')) { S = fresh(); save(); render(); } };
paintBg(); addEventListener('resize', paintBg);
render();
