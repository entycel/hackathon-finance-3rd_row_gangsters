'use strict';
// Harvest Club: an investment-club story where coins come from learning, evidence and reasoning.
// There is no passive income and no time skipping. No backend, no dependencies.
const N = 8, KEY = 'harvestclub.v1';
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
    unl: { b: { field: 1 }, f: {} }, news: {}, sum: null, sub: null, tab: 'story', sel: 'field', seen: {} };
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
  save(); render();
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
    el.innerHTML = `${dots}<div class="card"><h3>📜 The Harvest Club charter</h3>
      <p>Your club grew a farm into a ${STAGES[stage()].toLowerCase()} by choosing evidence over hype. Habits you practised:</p>
      <ul><li>Ask who is speaking and what they gain.</li><li>Look for evidence that could prove the claim wrong.</li><li>Write opinions down before the group talks.</li><li>Only risk what you can afford to lose.</li><li>No honest investment guarantees a return.</li></ul>
      <div class="row"><span>Reasoning score</span><b>${S.ev} / ${CH.length * 2}</b></div>
      <div class="row"><span>Club trust</span><b>${S.trust}</b></div>
      <div class="row"><span>Net worth</span><b>${fmt(netWorth())} coins</b></div>
      <p class="small">Your reasoning score counts how well you explained your decisions. It does not depend on whether a bet paid off. You can keep building your ${STAGES[stage()].toLowerCase()} in the City tab. All people, products and prices in this game are fictional.</p></div>` + libraryHtml();
    return;
  }
  const ch = CH[S.ch], step = ch.steps[S.st];
  const head = `${dots}<div class="mod">Chapter ${S.ch + 1} of ${CH.length} · ${ch.area}</div><h2 style="margin:4px 0 12px">${ch.title}</h2>`;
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
    el2.innerHTML = `<div class="card"><div class="mod">Lesson</div><h3>${step.title}</h3><p>${step.t}</p>${step.widget ? '<div id="wd" class="note"></div>' : ''}<p class="small">Example amounts are invented. This is education, not financial advice.</p></div>`;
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
  save(); render();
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
    S.news[n.id] = 1; gain(5, 5); toast('+5 coins, +5 XP'); save(); render();
  }));
}

// ---- Actions in the city ----
function place(x, y) {
  const c = S.grid[y][x], t = S.sel;
  if (t === 'demolish') { if (c) { S.coins += Math.round(cost(c.t, c.l) * 0.5); S.grid[y][x] = null; } }
  else if (t === 'upgrade') {
    if (!c) return toast('Nothing to upgrade here.');
    if (c.l >= 3) return toast('Already at the highest level.');
    if (c.l >= 2 && level() < 3) return toast('Level 3 buildings need player level 3. Earn XP from lessons.');
    const p = cost(c.t, c.l); if (S.coins < p) return toast(`Needs ${fmt(p)} coins.`);
    S.coins -= p; c.l++;
  } else {
    if (!S.unl.b[t]) return;
    if (c) return toast('That tile is taken.');
    const p = cost(t); if (S.coins < p) return toast(`Needs ${fmt(p)} coins. Earn more from lessons and evidence.`);
    S.coins -= p; S.grid[y][x] = { t, l: 1 };
    const st = stage(); if (st && !S.seen[st]) { S.seen[st] = 1; toast(`🎉 Your valley is now a ${STAGES[st]}!`); }
  }
  save(); render();
}

// ---- City rendering (isometric canvas) ----
const cv = $('#c'), ctx = cv.getContext('2d'), TW = 64, TH = 32, OX = 320, OY = 30;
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
function tree(sx, sy, s = 1) { ctx.fillStyle = '#6d4c41'; ctx.fillRect(sx - 2 * s, sy + 10, 4 * s, 9 * s); ctx.fillStyle = '#2e8b3e'; ctx.beginPath(); ctx.arc(sx, sy + 8, 8 * s, 0, 7); ctx.fill(); }
function drawBuilding(t, x, y, l) {
  const [sx, sy] = iso(x, y), d = B[t].draw;
  if (d === 'field') {
    poly([[sx, sy + 2], [sx + 28, sy + 16], [sx, sy + 30], [sx - 28, sy + 16]], '#c8a24a'); ctx.strokeStyle = '#7bb23a'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sx + i * 8 - 10, sy + 16 + i * 4 + 3); ctx.lineTo(sx + i * 8 + 10, sy + 16 + i * 4 - 3); ctx.stroke(); }
    return;
  }
  if (d === 'park') { poly([[sx, sy + 2], [sx + 28, sy + 16], [sx, sy + 30], [sx - 28, sy + 16]], '#7ccf6a'); tree(sx - 10, sy + 6); tree(sx + 10, sy + 10); tree(sx, sy); return; }
  const h = { house: 22, shop: 26, bank: 30, tower: 70 }[d] + (l - 1) * 8, col = B[t].col, r = box(x, y, h, col, d === 'tower' ? 0.6 : 0.78);
  if (d === 'house') { const pk = [r.top[0], r.top[1] - 14]; poly([r.d, r.c, pk], t === 'barn' ? '#7b2f20' : '#b23a2e'); poly([r.c, r.b, pk], t === 'barn' ? '#5e2418' : '#8d2c22'); }
  if (d === 'shop') { poly([r.d, r.c, [r.c[0], r.c[1] + 7], [r.d[0], r.d[1] + 7]], '#ff7043'); poly([r.c, r.b, [r.b[0], r.b[1] + 7], [r.c[0], r.c[1] + 7]], '#d84315'); }
  if (d === 'bank') { ctx.fillStyle = t === 'library' ? '#3d5a99' : '#546e7a'; for (let i = 0; i < 3; i++) ctx.fillRect(r.d[0] + 8 + i * 8, r.d[1] + 6, 4, 16); }
  if (d === 'tower' || d === 'house') { ctx.fillStyle = '#fff8'; const n = d === 'tower' ? 6 : 1; for (let i = 0; i < n; i++) ctx.fillRect(r.d[0] + 7, r.d[1] + 8 + i * 10, 5, 5); }
  if (l > 1) { ctx.fillStyle = '#ffc800'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('★'.repeat(l - 1), r.top[0] - 8, r.top[1] - 6); }
}
const SKY = ['#9be0ff', '#b4d9f2', '#c9cfe0'], GR = ['#8ed45a', '#98c96a', '#a9b79a'];
let hov = null;
function draw() {
  const st = stage(); ctx.clearRect(0, 0, 640, 310);
  const g = ctx.createLinearGradient(0, 0, 0, 310); g.addColorStop(0, SKY[st]); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 310);
  for (let d = 0; d < 2 * N - 1; d++) for (let y = 0; y < N; y++) {
    const x = d - y; if (x < 0 || x >= N) continue;
    const [sx, sy] = iso(x, y), hv = hov && hov[0] === x && hov[1] === y, c = S.grid[y][x];
    poly([[sx, sy], [sx + TW / 2, sy + TH / 2], [sx, sy + TH], [sx - TW / 2, sy + TH / 2]], hv ? '#d7f5a8' : ((x + y) % 2 ? shade(GR[st], 0.96) : GR[st]));
    poly([[sx - TW / 2, sy + TH / 2], [sx, sy + TH], [sx, sy + TH + 6], [sx - TW / 2, sy + TH / 2 + 6]], '#7a5c3a');
    poly([[sx + TW / 2, sy + TH / 2], [sx, sy + TH], [sx, sy + TH + 6], [sx + TW / 2, sy + TH / 2 + 6]], '#5e4529');
    if (!c && !hv && (x * 7 + y * 13) % (st === 0 ? 4 : st === 1 ? 8 : 99) === 0) tree(sx, sy + 4, st === 0 ? 1 : 0.8);
    if (c) drawBuilding(c.t, x, y, c.l);
    if (hv && !c && B[S.sel]) { ctx.globalAlpha = 0.5; drawBuilding(S.sel, x, y, 1); ctx.globalAlpha = 1; }
  }
}
function tileAt(ev) {
  const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) * 640 / r.width, py = (ev.clientY - r.top) * 310 / r.height;
  const dx = (px - OX) / (TW / 2), dy = (py - OY - TH / 2) / (TH / 2), x = Math.round((dy + dx) / 2), y = Math.round((dy - dx) / 2);
  return x >= 0 && y >= 0 && x < N && y < N ? [x, y] : null;
}
cv.onmousemove = (e) => { hov = tileAt(e); const c = hov && S.grid[hov[1]][hov[0]]; $('#tip').textContent = c ? `${B[c.t].name} level ${c.l}` : hov ? 'Empty tile' : ''; draw(); };
cv.onmouseleave = () => { hov = null; draw(); };
cv.onclick = (e) => { const t = tileAt(e); if (t) place(t[0], t[1]); };

function renderCity() {
  const st = stage(), next = STAGE_POP[st + 1];
  $('#valley').innerHTML = `<b>${STAGES[st]}</b> · population ${pop()}` + (next ? `<div class="bar2" style="margin:6px 0"><i style="width:${pop() / next * 100}%"></i></div><div class="small">Reach ${next} people for the next stage. Build houses.</div>` : '<div class="small">Your valley is a city.</div>') +
    `<div class="small">Coins come from lessons, evidence and reasoning. Buildings give perks, not passive income.</div>`;
  if (!B[S.sel] && S.sel !== 'upgrade' && S.sel !== 'demolish') S.sel = 'field';
  $('#palette').innerHTML = Object.entries(B).filter(([k]) => S.unl.b[k]).map(([k, d]) => `<button class="bld ${S.sel === k ? 'sel' : ''}" data-k="${k}"><b>${d.icon} ${d.name}</b>🪙 ${fmt(cost(k))}<br><small>${d.info}</small></button>`).join('') +
    (S.unl.f.upgrade ? ['upgrade', 'demolish'].map((k) => `<button class="bld ${S.sel === k ? 'sel' : ''}" data-k="${k}"><b>${k === 'upgrade' ? '⬆️ Upgrade' : '🧹 Demolish'}</b><small>${k === 'upgrade' ? 'Click a building. Up to level 3.' : 'Refunds 50%.'}</small></button>`).join('') : '');
  $('#palette').querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { S.sel = b.dataset.k; renderCity(); }));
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
render();
