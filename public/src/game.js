'use strict';
// FarmFolio: an investment-club story where coins come from learning, evidence and reasoning.
// There is no passive income and no time skipping. No backend, no dependencies.
const N = 8, KEY = 'farmfolio.v1';
const $ = (s) => document.querySelector(s);
const fmt = (n) => Math.round(n).toLocaleString('en');
const CH = CHAPTERS;

// ---- Buildings: only unlocked ones are ever shown ----
const B = {
  field:   { name: 'Crop plot',   icon: '🌾', cost: 30,  pop: 0, qb: 1, col: '#d9b84a', draw: 'field',    info: 'Plant, water, harvest. +1 coin per first-try answer.' },
  house:   { name: 'House',       icon: '🏠', cost: 40,  pop: 4, qb: 0, col: '#e8795a', draw: 'house',    info: 'Adds 4 people (6 and 8 when upgraded).' },
  barn:    { name: 'Emergency barn', icon: '🛖', cost: 60, pop: 0, qb: 0, col: '#b5523b', draw: 'house',   info: 'Halves coin losses from setbacks like repairs.' },
  shop:    { name: 'Farm shop',   icon: '🏪', cost: 90,  pop: 0, qb: 2, col: '#4aa3df', draw: 'shop',     info: '+2 coins per first-try answer. +10% on goods sold.' },
  coop:    { name: 'Chicken coop', icon: '🐔', cost: 80, pop: 0, qb: 0, col: '#c99a5c', draw: 'coop',     info: 'Feed chickens to collect eggs.' },
  cowpen:  { name: 'Cow pen',     icon: '🐄', cost: 150, pop: 0, qb: 0, col: '#c99a5c', draw: 'cow',      info: 'Feed cows to collect milk.' },
  sheep:   { name: 'Sheep pen',   icon: '🐑', cost: 120, pop: 0, qb: 0, col: '#c99a5c', draw: 'sheep',    info: 'Feed sheep corn to collect wool.' },
  library: { name: 'Research library', icon: '📚', cost: 120, pop: 0, qb: 0, col: '#6b8fd6', draw: 'bank', info: '+3 coins per evidence card you open.' },
  square:  { name: 'Village green', icon: '🌳', cost: 100, pop: 0, qb: 0, col: '#4caf50', draw: 'park',     info: 'Shows devil\'s-advocate tips in group decisions.' },
  bank:    { name: 'Club bank',   icon: '🏦', cost: 150, pop: 0, qb: 0, col: '#cfd8dc', draw: 'bank',     info: '+2% savings interest per chapter.' },
  tower:   { name: 'Grand silo',  icon: '🏗️', cost: 300, pop: 0, qb: 0, col: '#7e57c2', draw: 'tower',    info: 'A landmark for your grand farm.' }
};
const STAGES = ['Homestead', 'Village farm', 'Grand farm'], STAGE_POP = [0, 12, 24];
// Farm loop: water (earned only by learning) grows crops, crops and feed make animal goods, goods sell at the barn.
const CROPS = { wheat: { n: 'Wheat', icon: '🌾', seed: 6, need: 2, out: 'wheat' }, corn: { n: 'Corn', icon: '🌽', seed: 10, need: 3, out: 'corn' } };
const GOODS = { wheat: { n: 'Wheat', icon: '🌾', price: 12 }, corn: { n: 'Corn', icon: '🌽', price: 22 }, egg: { n: 'Eggs', icon: '🥚', price: 16 }, milk: { n: 'Milk', icon: '🥛', price: 34 }, wool: { n: 'Wool', icon: '🧶', price: 48 } };
const ANI = { coop: { feed: { wheat: 1 }, water: 1, out: 'egg' }, cowpen: { feed: { wheat: 2 }, water: 2, out: 'milk' }, sheep: { feed: { corn: 1 }, water: 2, out: 'wool' } };
const RANKS = ['Seedling', 'Sprout', 'Sapling', 'Analyst', 'Treasurer', 'Skeptic', 'Strategist', 'Club Elder'];
const FUND_NAMES = { fund: 'Club Fund', loans: 'loans', upgrade: 'upgrades' };

// ---- State ----
function fresh() {
  const g = Array.from({ length: N }, () => Array(N).fill(null));
  g[3][3] = { t: 'house', l: 1 }; g[4][3] = { t: 'field', l: 1, crop: null, g: 0 }; g[3][4] = { t: 'field', l: 1, crop: null, g: 0 };
  return { acad: {}, ac: { l: null, i: 0, p: 'list' }, water: 4, inv: {}, coins: 100, xp: 0, trust: 50, ev: 0, infl: 1, save: 0, debt: 0, grid: g, ch: 0, st: 0, fl: {}, done: {}, tries: {},
    unl: { b: { field: 1 }, f: {}, c: { wheat: 1 } }, news: {}, sum: null, sub: null, insp: null, tab: 'story', sel: 'field', seen: {} };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !S.grid) S = fresh();
{ const D = fresh(); for (const k in D) if (S[k] === undefined) S[k] = D[k]; S.unl.c = S.unl.c || { wheat: 1 }; if (S.tab === 'city') S.tab = 'farm'; }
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
  gain(30, 25); S.water += 4; items.push('+30 coins, +25 XP and +4 💧 for finishing the chapter');
  (ch.unlock.c || []).forEach((k) => { S.unl.c[k] = 1; items.push(`New crop: ${CROPS[k].icon} ${CROPS[k].n}`); });
  (ch.unlock.b || []).forEach((k) => { S.unl.b[k] = 1; items.push(`New building: ${B[k].icon} ${B[k].name}`); });
  (ch.unlock.f || []).forEach((k) => { S.unl.f[k] = 1; items.push(`New feature: ${FUND_NAMES[k]}`); });
  if (S.save > 0) { const r = 0.04 + 0.02 * Math.min(3, count('bank')), g = Math.round(S.save * r); S.save += g; items.push(`Club Savings earned ${fmt(g)} coins (${Math.round(r * 100)}%)`); }
  if (S.debt > 0) { const g = Math.round(S.debt * 0.1); S.debt += g; items.push(`Your debt grew by ${fmt(g)} coins (10% interest)`); }
  if (ch.infl) { S.infl *= 1 + ch.infl; items.push(`Prices rose ${Math.round(ch.infl * 100)}%: new buildings cost more`); }
  S.sum = { title: ch.title, items }; S.ch++; S.st = 0;
}
function qReward(id, ok1, ok2) { // first-try vs retry; building perks add to first-try only
  const first = !(S.tries[id] > 1);
  if (!S.done[id]) { S.done[id] = 1; const c = first ? ok1 + qBonus() : ok2, x = first ? 10 : 5; gain(c, x); const w = first ? 2 : 1; S.water += w; toast(`+${c} coins, +${x} XP, +${w} 💧`); }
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
  if (S.st === 0 && ch.req && stage() < ch.req.stage) {
    const need = STAGE_POP[ch.req.stage];
    el.innerHTML = head + `<div class="card"><h3>🏗️ Grow your farm first</h3><p>${ch.req.t}</p><div class="bar2"><i style="width:${Math.min(100, pop() / need * 100)}%"></i></div><p class="small">Population ${pop()} of ${need}. Houses add people. Earn coins from lessons, quizzes and your harvest, then build.</p><button class="btn blue" id="tc">Go to the Farm</button></div>` + libraryHtml();
    $('#tc').onclick = () => tab('farm'); return;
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
      const c = 6 + 3 * count('library'); gain(c, 5); S.water += 1; toast(`+${c} coins, +5 XP, +1 💧 for checking evidence`); b.classList.add('open'); b.querySelector('div').textContent = step.cards[i].t; save(); renderTop(); upd();
    }));
    upd();
  } else if (step.k === 'choice') renderChoice(el2, step, cont);
}

function renderChoice(el, step, cont) {
  const sub = S.sub;
  const adv = step.why && count('square') ? `<div class="note">🌳 Village green tip: ask yourself what evidence would change your mind.</div>` : '';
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
  gain(rc, rx); S.water += [0, 1, 3][r.s]; S.ev += r.s; S.trust = Math.max(0, Math.min(100, S.trust + (r.s - 1) * 4));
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


// ---- Club Academy: 8-topic investing course (unlocks with lessons and story) ----
const lAvail = (i) => i === 0 || (S.acad[ACADEMY[i - 1].id] && S.ch >= ACADEMY[i].ch);
const qid = (l, i) => `ac.${l.id}.${i}`;
const srcLinks = (l) => l.src.map((s) => `<a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>`).join(' · ');
function renderAcademy() {
  const el = $('#tab-academy'), a = S.ac;
  if (a.l === null) {
    const shown = ACADEMY.filter((l, i) => lAvail(i)), hidden = ACADEMY.length - shown.length;
    el.innerHTML = `<div class="chap"><span class="mod">F3 · Investing because TikTok said so</span><h2>Club Academy</h2></div>
      <div class="card"><p>Eight short lessons with graded questions. Each one is part of the club's story. Correct answers earn XP and coins, and finishing a lesson also gives 💧 water for your farm.</p>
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
    if (first) { S.acad[l.id] = 1; gain(12, 15); S.water += 3; save(); renderTop(); }
    const nxt = ACADEMY[a.l + 1];
    el.innerHTML = `<div class="card"><h3>${first ? '🎉 Lesson complete!' : 'Lesson reviewed'}</h3><p>${first ? '+12 coins, +15 XP and +3 💧 for finishing. A new story in the News tab is unlocked.' : 'Rewards are given once per lesson.'}</p>${nxt && first ? `<p class="small">${S.ch >= nxt.ch ? 'The next lesson is ready.' : 'The next lesson unlocks when the story reaches the next chapter.'}</p>` : ''}<button class="btn" id="bk">Back to the Academy</button></div>`;
    $('#bk').onclick = back; return;
  }
  const q = l.qs[a.i], id = qid(l, a.i), rw = ACAD_REWARD[q.d], dn = !!S.done[id];
  el.innerHTML = `<div class="chap"><span class="mod">Lesson ${a.l + 1} · Question ${a.i + 1} of ${l.qs.length}</span><h2>${l.title}</h2></div>
    <div class="card"><div class="mod">${ACAD_DIFF[q.d]} · ${q.k} · ${dn ? 'already rewarded' : `+${rw[0]} coins, +${rw[1]} XP`}</div><h3>${q.q}</h3>` + q.o.map((o, i) => `<button class="opt" data-o="${i}">${o}</button>`).join('') + `<div id="fb"></div></div>`;
  let ok = false;
  el.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    if (ok) return; const i = +b.dataset.o; S.tries[id] = (S.tries[id] || 0) + 1;
    if (i !== q.a) { b.classList.add('no'); $('#fb').innerHTML = `<div class="note"><b>Not quite.</b> ${q.e[i]} Try again.</div>`; return; }
    ok = true; b.classList.add('ok');
    let msg = '';
    if (!S.done[id]) { S.done[id] = 1; const f = S.tries[id] === 1, c = f ? rw[0] : Math.floor(rw[0] / 2), x = f ? rw[1] : Math.floor(rw[1] / 2); gain(c, x); msg = `<p class="small">+${c} coins, +${x} XP${f ? '' : ' (half, because of a retry)'}</p>`; renderTop(); }
    save();
    $('#fb').innerHTML = `<div class="good"><b>Correct.</b> ${q.e[q.a]}<br><br><b>The idea:</b> ${q.th}</div><div class="note"><b>Why the others are wrong</b><br>${q.o.map((o, k) => k === q.a ? '' : `• ${o}<br>&nbsp;&nbsp;${q.e[k]}`).filter(Boolean).join('<br>')}</div>${msg}<button class="btn" id="nx">${a.i + 1 >= l.qs.length ? 'Finish the lesson' : 'Next question'}</button>`;
    $('#nx').onclick = () => { S.ac.i++; save(); renderAcademy(); };
  }));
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
  const list = NEWS.filter((n) => (n.les ? !!S.acad[n.les] : S.ch >= n.at)).reverse();
  $('#tab-news').innerHTML = `<div class="card"><h3>Valley News</h3><p class="small">🎭 <b>Fictional game news</b> is invented for the game. 🔬 <b>Real research</b> is labelled, linked and comes with its limits. Answer the question under each story to earn coins and XP once.</p></div>` + list.map((n) => {
    const done = S.news[n.id], body = typeof n.body === 'function' ? n.body(S) : n.body;
    return `<div class="card"><span class="tag ${n.kind}">${n.kind === 'research' ? '🔬 Real research' : '🎭 Fictional game news'}</span> <span class="small">${n.theme}</span><h3>${n.title}</h3><p>${body}</p>${n.link ? `<p class="small"><a href="${n.link}" target="_blank" rel="noopener">Read the original source</a></p>` : ''}<p><b>${n.q}</b></p>` +
      n.o.map((o, i) => `<button class="opt ${done ? (i === n.a ? 'ok' : '') : ''}" data-n="${n.id}" data-o="${i}" ${done ? 'disabled' : ''}>${o}</button>`).join('') + (done ? '<p class="small">✅ Answered</p>' : '') + '</div>';
  }).join('');
  document.querySelectorAll('#tab-news .opt').forEach((b) => (b.onclick = () => {
    const n = NEWS.find((x) => x.id === b.dataset.n), i = +b.dataset.o;
    if (i !== n.a) { b.classList.add('no'); toast('Not quite. Check the evidence and try again.'); return; }
    S.news[n.id] = 1; gain(5, 5); S.water += 1; toast('+5 coins, +5 XP, +1 💧'); save(); render();
  }));
}

// ---- Actions in the city ----
function place(x, y) {
  const c = S.grid[y][x];
  if (c) { S.insp = [x, y]; render(); if (innerWidth < 780) $('#insp').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  S.insp = null; const t = S.sel;
  if (!B[t] || !S.unl.b[t]) return render();
  const p = cost(t); if (S.coins < p) return toast(`Needs ${fmt(p)} coins. Earn more from lessons and evidence.`);
  S.coins -= p; S.grid[y][x] = { t, l: 1 };
  const st = stage(); if (st && !S.seen[st]) { S.seen[st] = 1; toast(`🎉 Your farm is now a ${STAGES[st]}!`); }
  save(); render();
}
const priceOf = (k) => Math.round(GOODS[k].price * (1 + 0.1 * Math.min(3, count('shop'))));
function plantAt(x, y, k) { const c = S.grid[y][x], p = CROPS[k].seed; if (!c || c.crop) return; if (S.coins < p) return toast(`Seeds cost ${p} coins.`); S.coins -= p; c.crop = k; c.g = 0; save(); render(); }
function waterAt(x, y) { const c = S.grid[y][x]; if (!c || !c.crop) return; if (S.water < 1) return toast('Out of water. Learn something to earn more 💧.'); S.water--; c.g++; save(); render(); }
function harvestAt(x, y) { const c = S.grid[y][x], d = CROPS[c.crop]; S.inv[d.out] = (S.inv[d.out] || 0) + c.l; toast(`Harvested ${c.l} ${d.n} ${d.icon}`); c.crop = null; c.g = 0; save(); render(); }
function feedAt(x, y) {
  const c = S.grid[y][x], a = ANI[c.t];
  for (const [k, n] of Object.entries(a.feed)) if ((S.inv[k] || 0) < n) return toast(`Needs ${n} ${GOODS[k].n}. Grow some first.`);
  if (S.water < a.water) return toast('Out of water. Learn something to earn more 💧.');
  for (const [k, n] of Object.entries(a.feed)) S.inv[k] -= n; S.water -= a.water; S.inv[a.out] = (S.inv[a.out] || 0) + c.l; toast(`Collected ${c.l} ${GOODS[a.out].n} ${GOODS[a.out].icon}`); save(); render();
}
function sell(k) { const n = S.inv[k] || 0; if (!n) return; const v = n * priceOf(k); S.coins += v; S.inv[k] = 0; toast(`Sold ${n} ${GOODS[k].n} for ${v} coins`); save(); render(); }
function renderInv() {
  const items = Object.entries(S.inv).filter(([, n]) => n > 0);
  $('#inv').innerHTML = items.length ? items.map(([k, n]) => `<div class="row"><span>${GOODS[k].icon} ${GOODS[k].n} × ${n}</span><button class="btn ghost" data-s="${k}">Sell · ${n * priceOf(k)}</button></div>`).join('') + `<p class="small">Feed animals with grain before selling it. Prices are fixed. Goods are limited by the water you earn from learning.</p>` : `<p class="small">Nothing stored yet. Plant a crop, water it with 💧 from lessons, then harvest.</p>`;
  $('#inv').querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => sell(b.dataset.s)));
}
function upgradeAt(x, y) {
  const c = S.grid[y][x]; if (!c || c.l >= 3) return;
  if (c.l >= 2 && level() < 3) return toast('Level 3 needs player level 3. Earn XP from lessons.');
  const p = cost(c.t, c.l); if (S.coins < p) return toast(`Needs ${fmt(p)} coins.`);
  S.coins -= p; c.l++; save(); render();
}
function demolishAt(x, y) { const c = S.grid[y][x]; if (!c) return; S.coins += Math.round(cost(c.t, c.l) * 0.5); S.grid[y][x] = null; S.insp = null; save(); render(); }
function renderInsp() {
  const el = $('#insp'), q = S.insp, c = q && S.grid[q[1]][q[0]];
  if (!c) { el.innerHTML = ''; S.insp = null; return; }
  const d = B[c.t], up = S.unl.f.upgrade, max = c.l >= 3, p = cost(c.t, c.l);
  let work = '';
  if (c.t === 'field') {
    const def = CROPS[c.crop];
    work = !c.crop ? Object.entries(CROPS).filter(([k]) => S.unl.c[k]).map(([k, o]) => `<button class="btn big" data-plant="${k}" style="margin-bottom:8px">${o.icon} Plant ${o.n} · ${o.seed} coins</button><p class="small" style="margin:-4px 0 8px">Needs ${o.need} 💧 to grow. Sells for ${priceOf(o.out)} each.</p>`).join('')
      : c.g < def.need ? `<div class="bar2"><i style="width:${c.g / def.need * 100}%"></i></div><button class="btn blue big" id="wt" style="margin:8px 0">Water · 1 💧 (${c.g}/${def.need})</button>`
      : `<button class="btn big" id="hv" style="margin:8px 0">${def.icon} Harvest · +${c.l} ${def.n}</button>`;
  } else if (ANI[c.t]) {
    const a = ANI[c.t], feed = Object.entries(a.feed).map(([k, n]) => `${n} ${GOODS[k].icon}`).join(' + ');
    work = `<button class="btn big" id="fd" style="margin:8px 0">Feed · ${feed} + ${a.water} 💧 → +${c.l} ${GOODS[a.out].icon}</button>`;
  }
  el.innerHTML = `<div class="card"><h3>${d.icon} ${d.name}</h3>${work}<div class="note" style="text-align:center;font-weight:800">Level ${c.l}${max ? ' (highest)' : ` → ${c.l + 1}`}</div><p class="small" style="margin-top:0">${d.info}</p>` +
    (up ? `<button class="btn big" id="ug" ${max ? 'disabled' : ''}>${max ? 'Fully upgraded' : `Upgrade · ${fmt(p)} coins`}</button><button class="btn ghost big" id="dm" style="margin-top:8px">Demolish · refund ${fmt(cost(c.t, c.l) * 0.5)}</button>` : '<p class="small">Upgrades unlock later in the story.</p>') + '</div>';
  el.querySelectorAll('[data-plant]').forEach((b) => (b.onclick = () => plantAt(q[0], q[1], b.dataset.plant)));
  if ($('#wt')) $('#wt').onclick = () => waterAt(q[0], q[1]); if ($('#hv')) $('#hv').onclick = () => harvestAt(q[0], q[1]); if ($('#fd')) $('#fd').onclick = () => feedAt(q[0], q[1]);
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
  const c = S.grid[y] && S.grid[y][x], [sx, sy] = iso(x, y), cr = c && c.crop, def = cr && CROPS[cr], p = def ? c.g / def.need : 0;
  poly([[sx, sy + 1], [sx + 29, sy + 16], [sx, sy + 31], [sx - 29, sy + 16]], '#6b4a2b'); poly([[sx, sy + 4], [sx + 25, sy + 16], [sx, sy + 28], [sx - 25, sy + 16]], '#7c5733');
  if (!def) { ctx.strokeStyle = '#8f6a40'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sx + i * 7 - 12, sy + 16 + i * 3.5 + 6); ctx.lineTo(sx + i * 7 + 12, sy + 16 + i * 3.5 - 6); ctx.stroke(); } return; }
  const n = 3 + l; for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) {
    const px = sx + (u - v) * (36 / n) * 0.7, py = sy + 8 + (u + v) * (18 / n) * 0.95 + 3;
    if (p >= 1) { const corn = cr === 'corn'; ctx.strokeStyle = corn ? '#5aa03a' : '#c9a227'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py + 3); ctx.lineTo(px, py - (corn ? 14 : 9)); ctx.stroke(); ctx.fillStyle = corn ? '#f5d142' : '#f0c93a'; ctx.beginPath(); ctx.ellipse(px, py - (corn ? 9 : 10), corn ? 2.5 : 2, corn ? 4 : 4.5, 0, 0, 7); ctx.fill(); }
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
function pen(d, x, y, l) {
  const [sx, sy] = iso(x, y); poly([[sx, sy + 2], [sx + 28, sy + 16], [sx, sy + 30], [sx - 28, sy + 16]], d === 'coop' ? '#e0c878' : '#8ccc55');
  fenceEdges(sx, sy, false);
  if (d === 'coop') { const r = box(x - 0.2, y - 0.2, 12, '#d6b27a', 0.45); roof(r, '#c4452d', 1.15, 9); }
  const slots = [[sx - 4, sy + 20], [sx + 10, sy + 15], [sx - 14, sy + 14]];
  for (let i = 0; i < Math.min(3, l); i++) { const [ax, ay] = slots[i]; if (d === 'coop') chicken(ax, ay); else if (d === 'cow') cow(ax - 2, ay - 2); else sheepAt(ax, ay - 2); }
  fenceEdges(sx, sy, true);
}
function drawBuilding(t, x, y, l) {
  const [sx, sy] = iso(x, y), d = B[t].draw;
  ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(sx, sy + 20, 26, 11, 0, 0, 7); ctx.fill();
  if (d === 'field') return field(x, y, l);
  if (d === 'coop' || d === 'cow' || d === 'sheep') return pen(d, x, y, l);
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

function renderFarm() {
  const st = stage(), next = STAGE_POP[st + 1];
  $('#valley').innerHTML = `<b>${STAGES[st]}</b> · population ${pop()}` + (next ? `<div class="bar2" style="margin:6px 0"><i style="width:${pop() / next * 100}%"></i></div><div class="small">Reach ${next} people for the next stage. Build houses.</div>` : '<div class="small">Your homestead has grown into a grand farm.</div>') +
    `<div class="small">Learning earns 💧 water and coins. Tap a plot or animal pen to plant, water, feed and harvest. Nothing grows by waiting.</div>`;
  if (!B[S.sel] || !S.unl.b[S.sel]) S.sel = 'field';
  $('#palette').innerHTML = Object.entries(B).filter(([k]) => S.unl.b[k]).map(([k, d]) => `<button class="bld ${S.sel === k ? 'sel' : ''}" data-k="${k}"><b>${d.icon} ${d.name}</b>🪙 ${fmt(cost(k))}<br><small>${d.info}</small></button>`).join('');
  $('#palette').querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { S.sel = b.dataset.k; S.insp = null; renderFarm(); renderInsp(); draw(); }));
  renderInsp(); renderInv();
}

function renderTop() {
  $('#water').textContent = S.water;
  $('#coins').textContent = fmt(S.coins); $('#xp').textContent = `${S.xp} · ${RANKS[level() - 1]}`; $('#xp').dataset.s = S.xp; $('#trust').textContent = S.trust;
}
function renderNav() {
  const tabs = [['story', '📖', 'Story'], ['academy', '🎓', 'Academy'], ['farm', '🚜', 'Farm'], ...(S.unl.f.fund ? [['fund', '🏦', 'Club Fund']] : []), ['news', '📰', 'News']];
  $('#nav').innerHTML = tabs.map(([k, i, n]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${i}<span>${n}</span></button>`).join('');
  $('#nav').querySelectorAll('button').forEach((b) => (b.onclick = () => tab(b.dataset.tab)));
}
function render() {
  if (S.tab === 'fund' && !S.unl.f.fund) S.tab = 'story';
  renderTop(); renderNav();
  document.querySelectorAll('.tab').forEach((e) => e.classList.toggle('on', e.id === 'tab-' + S.tab));
  if (S.tab === 'story') renderStory(); if (S.tab === 'academy') renderAcademy(); if (S.tab === 'farm') { renderFarm(); draw(); } if (S.tab === 'fund') renderFund(); if (S.tab === 'news') renderNews();
}
function tab(t) { S.tab = t; render(); }
$('#reset').onclick = () => { if (confirm('Reset all progress?')) { S = fresh(); save(); render(); } };
paintBg(); addEventListener('resize', paintBg);
render();
