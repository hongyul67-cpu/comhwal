/* 컴활 1급 필기 개념게임 - 엔진 */
'use strict';

const DATA = window.COMHWAL_DATA || {};
const SUBJECT_ORDER = ['comp', 'excel', 'access'];
const STORE_KEY = 'comhwal_progress_v1';

let state = {
  subject: 'comp',
  unit: null,      // unit object
  mode: null,
  // 게임 진행
  queue: [],
  idx: 0,
  score: 0,
  combo: 0,
  correct: 0,
  wrong: 0,
  answered: false,
};

/* ---------- 저장/진행 ---------- */
function loadProg() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveProg(p) { localStorage.setItem(STORE_KEY, JSON.stringify(p)); }
let PROG = loadProg();
// 구조: PROG = { totXp, totStar, units:{ 'comp/sys':{best, stars, xp} } }
PROG.units = PROG.units || {};
PROG.totXp = PROG.totXp || 0;
PROG.totStar = PROG.totStar || 0;
PROG.wrong = PROG.wrong || {};   // 누적 오답: key → {subj, unitId, kind:'quiz'|'ox', q}

/* ---------- 누적 오답 ---------- */
function wrongKey(subj, unitId, kind, text) { return subj + '|' + unitId + '|' + kind + '|' + String(text).slice(0, 60); }
function markWrong(subj, unitId, kind, text) {
  PROG.wrong[wrongKey(subj, unitId, kind, text)] = { subj: subj, unitId: unitId, kind: kind, q: text };
  saveProg(PROG);
}
function clearWrong(subj, unitId, kind, text) {
  var k = wrongKey(subj, unitId, kind, text);
  if (PROG.wrong[k]) { delete PROG.wrong[k]; saveProg(PROG); }
}
// 저장된 오답 → 실제 문항으로 복원 (못 찾으면 null)
function resolveWrong(w) {
  var subj = DATA[w.subj];
  if (!subj || !subj.ready) return null;
  var unit = subj.units.filter(function (u) { return u.id === w.unitId; })[0];
  if (!unit) return null;
  var src = (w.kind === 'quiz')
    ? (unit.quiz || []).filter(function (x) { return String(x.q).slice(0, 60) === String(w.q).slice(0, 60); })[0]
    : (unit.ox || []).filter(function (x) { return String(x.s).slice(0, 60) === String(w.q).slice(0, 60); })[0];
  return src ? { w: w, unit: unit, src: src } : null;
}
// 예전 질문으로 남은 복습 기록도 새 문구로 풀고 지울 수 있게 연결한다.
function migrateWrongQuestions() {
  let changed = false;
  SUBJECT_ORDER.forEach(sid => {
    (DATA[sid]?.units || []).forEach(unit => {
      ['quiz', 'ox'].forEach(kind => {
        (unit[kind] || []).forEach(item => {
          if (!item.previousQuestion) return;
          const oldKey = wrongKey(sid, unit.id, kind, item.previousQuestion);
          const entry = PROG.wrong[oldKey];
          if (!entry) return;
          const question = kind === 'quiz' ? item.q : item.s;
          const newKey = wrongKey(sid, unit.id, kind, question);
          if (oldKey === newKey) return;
          PROG.wrong[newKey] = { ...entry, q: question };
          delete PROG.wrong[oldKey];
          changed = true;
        });
      });
    });
  });
  if (changed) saveProg(PROG);
}
migrateWrongQuestions();

// 복원 가능한 오답만 반환. 문제 텍스트가 바뀌어 못 찾는 옛 기록은 정리(자가 치유).
function wrongList() {
  var out = [], pruned = false;
  Object.keys(PROG.wrong).forEach(function (k) {
    if (resolveWrong(PROG.wrong[k])) out.push(PROG.wrong[k]);
    else { delete PROG.wrong[k]; pruned = true; }
  });
  if (pruned) saveProg(PROG);
  return out;
}

function unitKey(subj, unitId) { return subj + '/' + unitId; }

function recordResult(pct, xpGain) {
  if (!state.unit) {                 // 오답 복습 등 특정 단원이 아닌 경우: XP만 적립
    PROG.totXp += xpGain; saveProg(PROG); updateHeader();
    return;
  }
  const key = unitKey(state.subject, state.unit.id);
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const rec = PROG.units[key] || { best: 0, stars: 0, xp: 0 };
  const newStars = Math.max(rec.stars, stars);
  PROG.totStar += (newStars - rec.stars);      // 별은 최고기록 증가분만 누적
  rec.best = Math.max(rec.best, pct);
  rec.stars = newStars;
  rec.xp += xpGain;
  PROG.units[key] = rec;
  PROG.totXp += xpGain;
  saveProg(PROG);
  updateHeader();
}

function updateHeader() {
  document.getElementById('totStar').textContent = PROG.totStar;
  document.getElementById('totXp').textContent = PROG.totXp;
}

/* ---------- 유틸 ---------- */
const $ = (id) => document.getElementById(id);
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }
function toast(txt, color) {
  const t = $('toast');
  t.textContent = txt;
  t.style.color = color || 'var(--gold)';
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}

/* ---------- 홈 렌더 ---------- */
function renderSubjects() {
  const box = $('subjects');
  box.innerHTML = '';
  SUBJECT_ORDER.forEach(sid => {
    const s = DATA[sid];
    if (!s) return;
    const el = document.createElement('div');
    el.className = 'subject' + (sid === state.subject ? ' on' : '') + (s.ready ? '' : ' soon');
    el.innerHTML = `<div class="ico">${s.icon}</div><div class="nm">${s.name}</div>
      <div class="st">${s.ready ? s.units.length + '개 단원' : '준비 중'}</div>
      ${s.ready ? '' : '<div class="soonlab">SOON</div>'}`;
    if (s.ready) el.onclick = () => { state.subject = sid; renderHome(); };
    box.appendChild(el);
  });
}

function renderUnits() {
  const s = DATA[state.subject];
  const box = $('units');
  box.innerHTML = '';
  $('unitTitle').textContent = s.name + ' · 단원 선택';
  s.units.forEach(u => {
    const key = unitKey(state.subject, u.id);
    const rec = PROG.units[key] || { best: 0, stars: 0 };
    const nQ = (u.quiz ? u.quiz.length : 0) + (u.ox ? u.ox.length : 0);
    const starTxt = '★★★'.slice(0, rec.stars) + '☆☆☆'.slice(0, 3 - rec.stars);
    const el = document.createElement('div');
    el.className = 'unit';
    el.innerHTML = `<div class="star">${rec.stars ? starTxt : ''}</div>
      <div class="uico">${u.icon}</div>
      <div class="unm">${u.name}</div>
      <div class="cnt">카드 ${u.cards.length} · 문제 ${nQ}</div>
      <div class="bar"><i style="width:${rec.best}%"></i></div>`;
    el.onclick = () => openUnit(u);
    box.appendChild(el);
  });
}

function renderHome() {
  hide('modeSel'); hide('game'); hide('result'); show('home');
  renderSubjects();
  renderReviewBar();
  renderUnits();
}
function renderReviewBar() {
  var box = $('reviewBar');
  if (!box) return;
  var n = wrongList().length;
  if (!n) { box.innerHTML = ''; box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  box.innerHTML = '<div class="revcard">' +
    '<div><div class="revnm">🔁 오답 복습</div>' +
    '<div class="revds">틀렸던 문제 <b>' + n + '개</b>만 다시 풀어요 · 맞히면 목록에서 빠져요</div></div>' +
    '<button class="btn" onclick="startReview()">복습 시작</button></div>';
}
function goHome() { renderHome(); }

/* ---------- 수업 슬라이드 (선생님용) ----------
   원고는 lesson.js · lesson-plus.js, 화면은 links 의 공용 board-pro.js 다.
   저장소에 사본을 두지 않는다 — 화면을 고쳐야 하면 links 저장소에서 고친다.

   ▸ 1급 / 2급
     슬라이드마다 g(급수)가 붙어 있고, 2급 수업에서는 g===1 인 것을 뺀다.
     예전 뷰어는 탭으로 갈랐는데 공용 뷰어에는 탭이 없어서
     단원 칸은 1급(전부)으로 두고 「전체 이어서」를 급수별로 두 칸 만든다.
     2급에서 빠지는 단원·장수는 각 칸 설명에 적어 둔다.

   ▸ 슬라이드 끝의 「… 개념게임으로 확인」 은 원고의 go:['글','링크'] 다.
     공용 뷰어에는 그 칸이 없으므로 정답 해설(anse) 끝에 링크로 붙인다 —
     열리는 시점(정답 공개)은 예전과 같고 ?rc= 도 그대로 넘어간다. */
function bdRc(url) {
  var rc = new URLSearchParams(location.search).get('rc');
  if (!rc) return url;
  return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'rc=' + encodeURIComponent(rc);
}
function bdSlide(s) {
  if (!s.go) return s;
  var o = {}; for (var k in s) o[k] = s[k];
  o.anse = (s.anse || '') + '<a href="' + bdRc(s.go[1]) + '" target="_blank" rel="noopener" ' +
    'style="display:block;text-align:center;margin-top:12px;padding:11px;border-radius:11px;' +
    'background:linear-gradient(135deg,#0e9f6e,#3ad995);color:#e6f7ee;font-weight:800;' +
    'text-decoration:none">' + s.go[0] + ' ↗</a>';
  return o;
}
function openBoard() {
  if (!window.BoardPro || !(window.LESSON || []).length) {
    alert('수업자료를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.'); return;
  }
  var U = window.UNITS || [];
  var ALL = window.LESSON.map(bdSlide);
  var deckOf = function (idx) { return idx.map(function (i) { return ALL[i]; }); };

  var menu = U.map(function (u) {
    var n2 = (u.idx2 || u.idx).length;
    var note = u.only1 ? ' · <b>1급 전용</b>'
             : (n2 < u.idx.length ? ' · 2급 수업에서는 ' + n2 + '장' : '');
    return { icon: '📘', title: u.name,
             desc: '슬라이드 ' + u.idx.length + '장' + note,
             run: { kind: 'lesson', deck: deckOf(u.idx) } };
  });

  var all1 = [], all2 = [], only1 = [];
  U.forEach(function (u) {
    all1 = all1.concat(u.idx);
    all2 = all2.concat(u.idx2 || u.idx);
    if (u.only1) only1.push(u.name);
  });
  menu.push({ icon: '📚', wide: true, title: '전체 이어서 — 1급 수업 (' + all1.length + '장)',
              desc: '컴퓨터 일반 · 스프레드시트 · 데이터베이스까지 모두 나옵니다.',
              run: { kind: 'lesson', deck: deckOf(all1) } });
  menu.push({ icon: '📗', wide: true, title: '전체 이어서 — 2급 수업 (' + all2.length + '장)',
              desc: '스프레드시트까지만 나옵니다.' +
                    (only1.length ? ' (1급 전용이라 빠짐 : ' + only1.join(' · ') + ')' : ''),
              run: { kind: 'lesson', deck: deckOf(all2) } });
  menu.push({ icon: '⬜', wide: true, title: '빈 칠판', desc: '슬라이드 없이 판서만.',
              run: { kind: 'blank' } });

  BoardPro.open({
    /* 슬라이드의 fig:'키' — figs.js 그림(배우기 카드와 같은 그림). 못 불러오면 옛 svg 가 나온다.
       figq:1 은 그 장의 빈칸·퀴즈 답이 되는 이름표(ans)를 ? 로 가린다 */
    fig: function (s) {
      if (!s.fig || !window.FIG || !FIG.has(s.fig)) return '';
      return FIG.svgOf(s.fig, s.figq ? { labels: false } : {});
    },
    title: '📽️ 컴퓨터활용능력 · 수업 슬라이드',
    sub: '요점 → <b>발문</b> → 퀴즈 → 정답을 하나씩 엽니다. 화면 어디든 바로 판서됩니다.<br>' +
         '요점 속 <b>파란 빈칸</b>은 눌러야 답이 보입니다.',
    menu: menu
  });
}

/* ---------- 그림 (figs.js) ----------
   figs.js 의 cards 가 카드 앞면 글자(t)와 같으면 그 카드의 그림이다.
   · 단원을 열면 모드 단추 아래 「🖼️ 그림으로 먼저 보기」(접을 수 있음 · 접은 상태는 그 기기에 기억)
   · 개념 카드를 뒤집으면(설명 쪽) 카드 아래에 그 카드의 그림 — 앞면에서는 안 보인다(답이 보이니까)
   · 퀴즈·OX·매칭에는 그림을 쓰지 않는다 */
var FIGKEY = 'comhwal_fig_open';
function figsOfCard(term) {
  var F = window.FIGS || {}, out = [];
  if (!window.FIG) return out;
  Object.keys(F).forEach(function (k) { if ((F[k].cards || []).indexOf(term) >= 0) out.push(k); });
  return out;
}
function figsOfUnit(u) {
  var seen = {}, out = [];
  u.cards.forEach(function (c) { figsOfCard(c.t).forEach(function (k) { if (!seen[k]) { seen[k] = 1; out.push(k); } }); });
  return out;
}
function renderUnitFigs(u) {
  var box = $('unitFigs'), keys = figsOfUnit(u);
  if (!box) return;
  if (!keys.length) { box.innerHTML = ''; return; }
  var open = true;
  try { open = localStorage.getItem(FIGKEY) !== '0'; } catch (e) {}
  box.innerHTML = '<details class="ufig"' + (open ? ' open' : '') + '><summary>🖼️ 그림으로 먼저 보기 ' +
    '<small>(' + keys.length + '장 · 누르면 크게)</small></summary>' + FIG.gallery(keys) + '</details>';
  box.querySelector('details').addEventListener('toggle', function (e) {
    try { localStorage.setItem(FIGKEY, e.target.open ? '1' : '0'); } catch (er) {}
  });
}

/* ---------- 모드 선택 ---------- */
function openUnit(u) {
  state.unit = u;
  hide('home'); hide('game'); hide('result'); show('modeSel');
  $('modeUnitName').textContent = DATA[state.subject].icon + ' ' + u.name;
  renderUnitFigs(u);
}

/* ---------- 게임 공통 ---------- */
function beginGame(mode, label) {
  state.mode = mode;
  state.idx = 0; state.score = 0; state.combo = 0;
  state.correct = 0; state.wrong = 0; state.answered = false;
  state.startTime = Date.now();
  hide('modeSel'); hide('home'); hide('result'); show('game');
  $('gameLabel').textContent = label;
  hide('nextBtn');
}
function updateHud(total) {
  $('hudLeft').textContent = (state.idx + 1) + ' / ' + total;
  $('pgFill').style.width = ((state.idx) / total * 100) + '%';
  $('hudScore').textContent = state.score + '점';
  const c = $('hudCombo');
  if (state.combo >= 2) { c.classList.remove('hidden'); c.textContent = '🔥 ' + state.combo; }
  else c.classList.add('hidden');
}
function quitGame() {
  if (state.mode === 'cards' || confirm('게임을 그만두시겠어요? 진행 중인 점수는 저장되지 않아요.')) {
    if (state.unit) openUnit(state.unit); else renderHome();
  }
}

/* ============ 1) 개념 카드 ============ */
function conceptText(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function startCards() {
  beginGame('cards', '🃏 개념 카드');
  state.queue = state.unit.cards.slice();
  $('hudScore').classList.add('hidden');
  renderCard();
}
function renderCard() {
  const total = state.queue.length;
  const c = state.queue[state.idx];
  const fk = figsOfCard(c.t);
  updateHud(total);
  $('hudScore').classList.add('hidden');
  $('hudCombo').classList.add('hidden');
  $('stage').innerHTML = `
    <div class="flip"><div class="flipinner" id="flipEl" onclick="flipCard()">
      <div class="face front"><div class="tlabel">용어</div><div class="term">${conceptText(c.t)}</div>
        <div class="hint">👆 탭하면 설명이 나와요</div></div>
      <div class="face back"><div class="tlabel">설명</div><div class="def">${conceptText(c.d)}</div>
        ${fk.length ? '<div class="fignote">🖼️ 아래에 그림이 있어요</div>' : ''}</div>
    </div></div>
    ${fk.length ? '<div class="cardfig hidden" id="cardFig"><div class="fighd">🖼️ 그림으로 보기</div>' + FIG.gallery(fk) + '</div>' : ''}
    <div class="row" style="gap:10px">
      <button class="btn ghost" style="flex:1" onclick="prevCard()" ${state.idx === 0 ? 'disabled' : ''}>← 이전</button>
      <button class="btn" style="flex:1" onclick="nextCard()">${state.idx === total - 1 ? '완료 ✓' : '다음 →'}</button>
    </div>`;
}
function flipCard() {
  var on = $('flipEl').classList.toggle('flipped');
  var f = $('cardFig'); if (f) f.classList.toggle('hidden', !on);
}
function prevCard() { if (state.idx > 0) { state.idx--; renderCard(); } }
function nextCard() {
  if (state.idx < state.queue.length - 1) { state.idx++; renderCard(); }
  else {
    // 학습 완료 - 소량 XP
    recordResult(0, state.queue.length * 2);
    showSimpleDone('🃏', '카드 학습 완료!', '개념 ' + state.queue.length + '개를 훑어봤어요', state.queue.length * 2);
  }
}

/* ============ 2) 스피드 퀴즈 (4지선다 + 타이머) ============ */
let quizTimer = null, quizTimeLeft = 0;
function startQuiz() {
  beginGame('quiz', '⚡ 스피드 퀴즈');
  $('hudScore').classList.remove('hidden');
  const items = shuffle(state.unit.quiz).map(q => {
    // 보기 순서 섞기 (정답 추적)
    const opts = q.o.map((t, i) => ({ t, correct: i === q.a }));
    const sh = shuffle(opts);
    return { q: q.q, opts: sh, ans: sh.findIndex(o => o.correct), ex: q.ex };
  });
  state.queue = items;
  renderQuiz();
}
function renderQuiz() {
  const total = state.queue.length;
  const item = state.queue[state.idx];
  state.answered = false;
  updateHud(total);
  const opts = item.opts.map((o, i) =>
    `<div class="opt" data-i="${i}" onclick="answerQuiz(${i})">
       <div class="k">${'ABCD'[i]}</div><div>${o.t}</div></div>`).join('');
  $('stage').innerHTML = `
    <div class="qcard">
      <div class="row" style="justify-content:space-between">
        <div class="qnum">Q${state.idx + 1}</div>
        <div class="qnum" id="timerLab">⏱ 20</div>
      </div>
      <div class="qtext">${item.q}</div>
      <div class="opts" id="opts">${opts}</div>
      <div id="expBox"></div>
    </div>`;
  hide('nextBtn');
  startQuizTimer();
}
function startQuizTimer() {
  clearInterval(quizTimer);
  quizTimeLeft = 20;
  $('timerLab').textContent = '⏱ 20';
  quizTimer = setInterval(() => {
    quizTimeLeft--;
    const lab = $('timerLab');
    if (lab) lab.textContent = '⏱ ' + quizTimeLeft;
    if (quizTimeLeft <= 5 && lab) lab.style.color = 'var(--no)';
    if (quizTimeLeft <= 0) { clearInterval(quizTimer); answerQuiz(-1); }
  }, 1000);
}
function answerQuiz(sel) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(quizTimer);
  const item = state.queue[state.idx];
  const correct = sel === item.ans;
  document.querySelectorAll('#opts .opt').forEach((el, i) => {
    el.classList.add('locked');
    el.onclick = null;
    if (i === item.ans) el.classList.add('correct');
    else if (i === sel) el.classList.add('wrong');
    else el.classList.add('dim');
  });
  if (correct) {
    state.combo++; state.correct++;
    const bonus = Math.max(0, quizTimeLeft) * 2;           // 빨리 맞출수록 보너스
    const comboBonus = (state.combo - 1) * 5;
    const gain = 10 + bonus + comboBonus;
    state.score += gain;
    toast('정답! +' + gain, 'var(--ok)');
  } else {
    state.combo = 0; state.wrong++;
    toast(sel === -1 ? '시간 초과!' : '오답', 'var(--no)');
  }
  // 누적 오답 기록/해제
  (function () {
    var subj = item.subj || state.subject;
    var uid = item.unitId || (state.unit && state.unit.id);
    if (!uid) return;
    if (correct) clearWrong(subj, uid, 'quiz', item.q); else markWrong(subj, uid, 'quiz', item.q);
  })();
  $('hudScore').textContent = state.score + '점';
  $('expBox').innerHTML = `<div class="exp ${correct ? 'ok' : 'no'}">
    <b>${correct ? '✅ 정답' : '❌ ' + (sel === -1 ? '시간 초과' : '오답')}</b>${item.ex}</div>`;
  show('nextBtn');
  $('nextBtn').textContent = state.idx === state.queue.length - 1 ? '결과 보기 →' : '다음 →';
}

/* ============ 3) OX 퀴즈 ============ */
function startOX() {
  beginGame('ox', '⭕ OX 퀴즈');
  $('hudScore').classList.remove('hidden');
  state.queue = shuffle(state.unit.ox);
  renderOX();
}
function renderOX() {
  const total = state.queue.length;
  const item = state.queue[state.idx];
  state.answered = false;
  updateHud(total);
  $('stage').innerHTML = `
    <div class="qcard">
      <div class="qnum">Q${state.idx + 1} · 맞으면 O, 틀리면 X</div>
      <div class="qtext" style="min-height:80px;display:flex;align-items:center">${item.s}</div>
      <div class="oxbtns">
        <button class="oxbtn o" data-v="true" onclick="answerOX(true)">O</button>
        <button class="oxbtn x" data-v="false" onclick="answerOX(false)">X</button>
      </div>
      <div id="expBox"></div>
    </div>`;
  hide('nextBtn');
}
function answerOX(val) {
  if (state.answered) return;
  state.answered = true;
  const item = state.queue[state.idx];
  const correct = val === item.a;
  document.querySelectorAll('.oxbtn').forEach(b => {
    b.onclick = null;
    const bv = b.dataset.v === 'true';
    if (bv === item.a) b.classList.add('correct');
    else if (bv === val) b.classList.add('wrong');
  });
  if (correct) {
    state.combo++; state.correct++;
    const gain = 10 + (state.combo - 1) * 5;
    state.score += gain;
    toast('정답! +' + gain, 'var(--ok)');
  } else {
    state.combo = 0; state.wrong++;
    toast('오답', 'var(--no)');
  }
  // 누적 오답 기록/해제
  (function () {
    var subj = item.subj || state.subject;
    var uid = item.unitId || (state.unit && state.unit.id);
    if (!uid) return;
    if (correct) clearWrong(subj, uid, 'ox', item.s); else markWrong(subj, uid, 'ox', item.s);
  })();
  $('hudScore').textContent = state.score + '점';
  $('expBox').innerHTML = `<div class="exp ${correct ? 'ok' : 'no'}">
    <b>${correct ? '✅ 정답 (' + (item.a ? 'O' : 'X') + ')' : '❌ 오답 (정답: ' + (item.a ? 'O' : 'X') + ')'}</b>${item.ex}</div>`;
  show('nextBtn');
  $('nextBtn').textContent = state.idx === state.queue.length - 1 ? '결과 보기 →' : '다음 →';
}

/* ============ 4) 용어 매칭 ============ */
let matchSel = null, matchDone = 0, matchTotal = 0, matchTries = 0;
function startMatch() {
  beginGame('match', '🔗 용어 매칭');
  $('hudScore').classList.add('hidden');
  $('hudCombo').classList.add('hidden');
  const pool = shuffle(state.unit.cards).slice(0, 5); // 한 판 5쌍
  matchTotal = pool.length; matchDone = 0; matchTries = 0; matchSel = null;
  const lefts = shuffle(pool.map((c, i) => ({ id: i, txt: c.t })));
  const rights = shuffle(pool.map((c, i) => ({ id: i, txt: c.d })));
  $('hudLeft').textContent = '0 / ' + matchTotal + ' 쌍';
  $('pgFill').style.width = '0%';
  $('stage').innerHTML = `
    <div class="matchgrid">
      <div class="mcol" id="mLeft">${lefts.map(l =>
        `<div class="mitem" data-side="L" data-id="${l.id}" onclick="pickMatch(this)">${conceptText(l.txt)}</div>`).join('')}</div>
      <div class="mcol" id="mRight">${rights.map(r =>
        `<div class="mitem" data-side="R" data-id="${r.id}" onclick="pickMatch(this)">${conceptText(r.txt)}</div>`).join('')}</div>
    </div>
    <div style="text-align:center;color:var(--tx2);font-size:13px;margin-top:14px">
      왼쪽 용어와 오른쪽 설명을 짝지어 보세요</div>`;
  hide('nextBtn');
}
function pickMatch(el) {
  if (el.classList.contains('done')) return;
  if (!matchSel) {
    matchSel = el; el.classList.add('sel'); return;
  }
  if (matchSel === el) { el.classList.remove('sel'); matchSel = null; return; }
  if (matchSel.dataset.side === el.dataset.side) { // 같은 쪽 다시 선택 → 교체
    matchSel.classList.remove('sel'); matchSel = el; el.classList.add('sel'); return;
  }
  matchTries++;
  if (matchSel.dataset.id === el.dataset.id) { // 정답
    matchSel.classList.add('done'); el.classList.add('done');
    matchSel.classList.remove('sel');
    matchSel = null; matchDone++;
    $('hudLeft').textContent = matchDone + ' / ' + matchTotal + ' 쌍';
    $('pgFill').style.width = (matchDone / matchTotal * 100) + '%';
    toast('짝!', 'var(--ok)');
    if (matchDone === matchTotal) {
      const acc = Math.round(matchTotal / matchTries * 100);
      const xp = matchTotal * 4;
      recordResult(acc, xp);
      setTimeout(() => el.isConnected && !$('game').classList.contains('hidden') && showSimpleDone('🔗', '매칭 완료!',
        '정확도 ' + acc + '% · 시도 ' + matchTries + '회', xp), 400);
    }
  } else { // 오답
    const a = matchSel, b = el;
    a.classList.add('bad'); b.classList.add('bad');
    a.classList.remove('sel');
    matchSel = null;
    setTimeout(() => { a.classList.remove('bad'); b.classList.remove('bad'); }, 350);
  }
}

/* ============ 5) 오답 복습 (퀴즈·OX 혼합) ============ */
function startReview() {
  var list = wrongList();
  if (!list.length) return;
  beginGame('review', '🔁 오답 복습');
  state.unit = null;                       // 특정 단원이 아님
  $('hudScore').classList.remove('hidden');
  var q = [];
  list.forEach(function (w) {
    var r = resolveWrong(w); if (!r) return;
    var src = r.src;
    if (w.kind === 'quiz') {
      var opts = shuffle(src.o.map(function (t, i) { return { t: t, correct: i === src.a }; }));
      q.push({ kind: 'quiz', subj: w.subj, unitId: w.unitId, q: src.q, opts: opts,
        ans: opts.findIndex(function (o) { return o.correct; }), ex: src.ex });
    } else {
      q.push({ kind: 'ox', subj: w.subj, unitId: w.unitId, s: src.s, a: src.a, ex: src.ex });
    }
  });
  if (!q.length) { alert('복습할 오답을 찾지 못했어요.'); renderHome(); return; }
  state.queue = shuffle(q);
  renderReviewItem();
}
function renderReviewItem() {
  var it = state.queue[state.idx];
  if (it.kind === 'quiz') renderQuiz(); else renderOX();
}

/* ============ 결과 화면 ============ */
function nextStep() {
  if (state.idx < state.queue.length - 1) {
    state.idx++;
    if (state.mode === 'quiz') renderQuiz();
    else if (state.mode === 'ox') renderOX();
    else if (state.mode === 'review') renderReviewItem();
  } else {
    finishQuizLike();
  }
}
function finishQuizLike() {
  const total = state.correct + state.wrong;
  const pct = total ? Math.round(state.correct / total * 100) : 0;
  const xp = state.correct * 5 + Math.floor(state.score / 10);
  recordResult(pct, xp);
  state.lastResult = { total, pct };
  /* 랭킹전 — 채점 후 RP 정산 */
  if (window.RankKit) RankKit.award(pct, '컴활 1급 필기 개념');
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const emoji = pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 40 ? '👍' : '💪';
  const msg = pct >= 90 ? '완벽해요!' : pct >= 70 ? '잘했어요!' : pct >= 40 ? '조금만 더!' : '복습이 필요해요';
  hide('game'); show('result');
  $('result').innerHTML = `
    <div class="result">
      <div class="big">${emoji}</div>
      <div class="score">${state.score}점</div>
      <div class="sub">${msg}</div>
      <div class="stars">${'⭐'.repeat(stars)}${'▫️'.repeat(3 - stars)}</div>
      <div class="rstats">
        <div class="rstat"><div class="v" style="color:var(--ok)">${state.correct}</div><div class="l">정답</div></div>
        <div class="rstat"><div class="v" style="color:var(--no)">${state.wrong}</div><div class="l">오답</div></div>
        <div class="rstat"><div class="v">${pct}%</div><div class="l">정답률</div></div>
        <div class="rstat"><div class="v" style="color:var(--goldtx)">+${xp}</div><div class="l">XP</div></div>
      </div>
      ${submitButtonHtml()}
      <div class="row" style="justify-content:center;margin-top:20px">
        ${state.unit ? '<button class="btn sec" onclick="openUnit(state.unit)">단원으로</button>'
                     : '<button class="btn sec" onclick="goHome()">🏠 처음으로</button>'}
        <button class="btn" onclick="retryMode()">다시 도전</button>
      </div>
    </div>`;
}

/* ---------- 결과 제출 (교사 링크로 배포 시에만 노출) ---------- */
function submitEnabled() {
  return !!(window.ResultCollector && ResultCollector.config && ResultCollector.config.endpoint);
}
function submitButtonHtml() {
  
  return `<div class="row" style="justify-content:center;margin-top:6px">
      <button class="btn" id="submitBtn" style="background:#16a34a"
        onclick="submitResult()">📤 선생님께 결과 제출</button></div>`;
}
function submitGuide() {
  alert(['이 링크로는 제출이 되지 않아요.', '',
    '선생님이 나눠 준 제출용 링크(주소 뒤에 ?rc=... 가 붙은 링크)로',
    '들어와야 반·번호를 입력하고 결과를 보낼 수 있습니다.', '',
    '연습은 지금 이대로 계속 하셔도 됩니다.'].join(String.fromCharCode(10)));
}
function submitResult() {
  if (!submitEnabled()) { submitGuide(); return; }
  const modeName = { quiz: '스피드퀴즈', ox: 'OX', cards: '개념카드', match: '매칭' }[state.mode] || '';
  const subj = DATA[state.subject].short;
  // 시트 탭을 '과목 · 단원'으로 분리 (교사가 단원별로 확인 가능)
  // 시트 탭은 하나로 — 과목·단원·모드는 mode 로 보낸다 (규약 §1 ①)
  ResultCollector.config.tool = '컴활 1급 마스터';
  const r = state.lastResult || { total: state.correct + state.wrong, pct: 0 };
  ResultCollector.open({
    score: state.score,
    correct: state.correct,
    total: r.total,
    durationSec: Math.round((Date.now() - (state.startTime || Date.now())) / 1000),
    labels: { correct: '맞힘', total: '문항수' },
    mode: subj + ' · ' + state.unit.name + ' — ' + (modeName || '학습'),
    extra: [state.unit.name + ' 개념 학습'],
  });
}
function showSimpleDone(emoji, title, sub, xp) {
  hide('game'); show('result');
  $('result').innerHTML = `
    <div class="result">
      <div class="big">${emoji}</div>
      <div class="score" style="font-size:26px">${title}</div>
      <div class="sub">${sub}</div>
      <div class="sub" style="color:var(--goldtx);margin-top:10px;font-weight:700">+${xp} XP</div>
      <div class="row" style="justify-content:center;margin-top:20px">
        <button class="btn sec" onclick="openUnit(state.unit)">단원으로</button>
        <button class="btn" onclick="retryMode()">다시</button>
      </div>
    </div>`;
}
function retryMode() {
  const m = state.mode;
  if (m === 'cards') startCards();
  else if (m === 'quiz') startQuiz();
  else if (m === 'ox') startOX();
  else if (m === 'match') startMatch();
  else if (m === 'review') { if (wrongList().length) startReview(); else renderHome(); }
}

/* ---------- init ---------- */
updateHeader();
renderHome();
