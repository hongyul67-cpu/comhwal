/* ══════════════════════════════════════════════════════════════
   컴활 1급 필기 개념게임 — 그림 모음 (보조01 · 2026-10-01)
   공용 그리기 도우미 links/fig.js 를 쓴다. 이 파일은 index.html(개념 카드) · 수업 슬라이드가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', cards:['카드 앞면 글자'…], draw:function(){ … } }
       cards — data/*.js 의 cards[].t 와 **똑같이**. 그 카드를 뒤집으면 설명 아래에 그림이 나오고,
               그 카드가 든 단원의 「🖼️ 그림으로 먼저 보기」에 나온다.
     순서 = 화면에 나오는 순서.
   수업 슬라이드는 lesson.js · lesson-plus.js 의 fig:'키' 로 부른다(app.js 의 openBoard).
   figq:1 인 장은 정답 이름표(ans:true)를 ? 로 가린다 — 그 장의 빈칸·퀴즈 답이 그림에 보이는 곳.

   그림 내용은 카드(data/*.js) · 슬라이드(lesson*.js) 본문을 옮긴 것이다.
   강의 PDF(필기 3권)는 그림 위주라 글자로 대조할 수 있는 것이 차례 수준뿐이다.
   카드에 없는 수치를 쓴 곳은 캡션에 「예시」라고 적었다.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C;
  var t = F.t, box = F.box, line = F.line, arrow = F.arrow, callout = F.callout;
  var LIGHT = { blue: C.blueL, red: C.redL, green: C.greenL, orange: C.orangeL, purple: C.purpleL, sub: C.grayL, ink: C.grayL };

  /* ── 작은 도우미 ─────────────────────────── */
  /* 색 이름으로 칸 하나: 옅은 채움 + 진한 테두리 + 굵은 글자 */
  function chip(x, y, w, h, txt, col, o) {
    o = o || {}; col = col || 'blue';
    return box(x, y, w, h, { fill: o.fill || LIGHT[col], c: C[col], w: o.w || 1.6, r: o.r == null ? 8 : o.r,
      label: txt, size: o.size || 15, lc: o.lc || C.ink, b: o.b, ans: o.ans });
  }
  /* 표 한 칸 */
  function cell(x, y, w, h, v, o) {
    o = o || {};
    var s = box(x, y, w, h, { fill: o.fill || '#fff', c: o.c || C.grayM, w: o.w || 1.2, r: 0 });
    if (v === '' || v == null) return s;
    var tx = o.a === 's' ? x + 6 : (o.a === 'e' ? x + w - 6 : x + w / 2);
    return s + t(tx, y + h / 2, v, { a: o.a || 'm', size: o.size || 15, b: o.b, c: o.tc || C.ink, halo: false, ans: o.ans });
  }
  /* 표: rows = [[값 | {v,fill,tc,b,ans,c,size}]…], o.cw = 폭(수 또는 배열), o.rh = 높이, o.head = 첫 줄 머리 */
  function grid(x, y, rows, o) {
    o = o || {};
    var s = '', rh = o.rh || 28, yy = y;
    rows.forEach(function (r, ri) {
      var xx = x;
      r.forEach(function (v, ci) {
        var cw = Array.isArray(o.cw) ? o.cw[ci] : (o.cw || 60);
        var c = (v !== null && typeof v === 'object') ? v : { v: v };
        var head = (o.head && ri === 0);
        s += cell(xx, yy, cw, rh, c.v, { fill: c.fill || (head ? C.grayL : '#fff'), tc: c.tc, b: c.b || head,
          size: c.size || o.size, a: c.a || o.a, ans: c.ans, c: c.c, w: c.w });
        xx += cw;
      });
      yy += rh;
    });
    return s;
  }
  /* 엑셀 모양 시트 — 열 문자(A B C…)와 행 번호가 붙는다. o.c0 = 첫 열 문자, o.r0 = 첫 행 번호 */
  function sheet(x, y, rows, o) {
    o = o || {};
    var n = rows[0].length, cw = o.cw || 64, rn = o.rn || 28, r0 = o.r0 || 1, c0 = (o.c0 || 'A').charCodeAt(0);
    var cws = [rn].concat(Array.isArray(cw) ? cw : Array.apply(null, Array(n)).map(function () { return cw; }));
    var hs = { fill: C.grayL, size: 13, tc: C.sub };
    var hdr = [{ v: '', fill: C.grayL }];
    for (var i = 0; i < n; i++) hdr.push({ v: String.fromCharCode(c0 + i), fill: C.grayL, size: 13, tc: C.sub });
    var body = rows.map(function (r, i) { return [{ v: String(r0 + i), fill: hs.fill, size: 13, tc: C.sub }].concat(r); });
    return grid(x, y, [hdr].concat(body), { cw: cws, rh: o.rh || 26, size: o.size || 14 });
  }
  /* 가로 대괄호(아래로 벌어진 ㄷ) + 글자 */
  function brace(x1, x2, y, txt, o) {
    o = o || {};
    var c = o.c || C.sub, up = o.up ? -1 : 1;
    return F.path('M' + x1 + ',' + (y - 6 * up) + ' V' + y + ' H' + x2 + ' V' + (y - 6 * up), { c: c, w: 1.4 }) +
      (txt ? t((x1 + x2) / 2, y + 14 * up, txt, { a: 'm', size: o.size || 14, c: o.tc || C.ink, b: o.b, ans: o.ans }) : '');
  }
  function divider(x, y1, y2) { return line(x, y1, x, y2, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  function hdiv(x1, x2, y) { return line(x1, y, x2, y, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3) + '" fill="' + (c || C.ink) + '"/>'; }
  /* 아이콘 */
  function pc(x, y, o) {
    o = o || {}; var c = o.c || C.ink;
    return box(x - 22, y - 24, 44, 30, { fill: o.fill || C.blueL, c: c, r: 3, w: 1.6 }) +
      line(x, y + 6, x, y + 13, { c: c, w: 2 }) + line(x - 11, y + 14, x + 11, y + 14, { c: c, w: 2.2 });
  }
  function server(x, y, o) {
    o = o || {}; var c = o.c || C.ink;
    return box(x - 17, y - 26, 34, 52, { fill: o.fill || C.grayL, c: c, r: 4, w: 1.6 }) +
      line(x - 10, y - 12, x + 10, y - 12, { c: c, w: 1.4 }) + line(x - 10, y - 2, x + 10, y - 2, { c: c, w: 1.4 }) +
      dot(x + 8, y + 14, 3, o.led || C.green);
  }
  function person(x, y, o) {
    o = o || {}; var c = o.c || C.ink, f = o.fill || '#fff';
    return F.path('M' + (x - 13) + ',' + (y + 12) + ' Q' + x + ',' + (y - 20) + ' ' + (x + 13) + ',' + (y + 12) + ' Z', { c: c, w: 1.8, fill: f }) +
      F.circle(x, y - 15, 7.5, { fill: f, c: c, w: 1.8 });
  }
  function page(x, y, w, h, o) {
    o = o || {}; var f = o.f || 10, c = o.c || C.ink;
    return F.poly([[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h]], { close: 1, fill: o.fill || '#fff', c: c, w: 1.4 }) +
      F.poly([[x + w - f, y], [x + w - f, y + f], [x + w, y + f]], { close: 1, c: c, w: 1.2, fill: C.grayL });
  }
  function keyI(x, y, c) {
    return F.circle(x, y, 7, { fill: '#fff', c: c, w: 2.4 }) + line(x + 7, y, x + 32, y, { c: c, w: 2.8 }) +
      line(x + 25, y, x + 25, y + 7, { c: c, w: 2.8 }) + line(x + 31, y, x + 31, y + 8, { c: c, w: 2.8 });
  }
  function lockI(x, y, c, open) {
    return F.path('M' + (x - 7) + ',' + (y - 1) + ' V' + (y - 9) + ' A7,7 0 0 1 ' + (x + 7) + ',' + (y - 9) + (open ? ' V' + (y - 13) : ' V' + (y - 1)), { c: c, w: 2.6 }) +
      box(x - 11, y - 2, 22, 17, { fill: c, c: c, r: 3, w: 1 });
  }
  function check(x, y, c) { return F.poly([[x - 7, y], [x - 2, y + 6], [x + 8, y - 7]], { c: c || C.green, w: 3 }); }
  function cross(x, y, c) { c = c || C.red; return line(x - 7, y - 7, x + 7, y + 7, { c: c, w: 3 }) + line(x + 7, y - 7, x - 7, y + 7, { c: c, w: 3 }); }
  function arcPts(cx, cy, rx, ry, a0, a1, k) {
    var p = [];
    for (var i = 0; i <= k; i++) { var a = a0 + (a1 - a0) * i / k; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return p;
  }
  /* 비트 칸 줄 */
  function bits(x, y, s, o) {
    o = o || {}; var w = o.w || 26, h = o.h || 30, out = '';
    for (var i = 0; i < s.length; i++) {
      var col = (o.cols && o.cols[i]) || o.col || 'blue';
      out += box(x + i * w, y, w, h, { fill: LIGHT[col] || col, c: C[col] || C.ink, w: 1.2, r: 0, label: s[i], size: o.size || 15, lc: (o.tcs && o.tcs[i]) || C.ink });
    }
    return out;
  }

  return {

  /* ═════════════ 컴퓨터 일반 ═════════════ */

  /* ─── 컴퓨터 시스템 ─── */
  stored: { cards: ['프로그램 내장방식', 'ENIAC', 'EDSAC'],
    cap: '외부 프로그램 방식(ENIAC)과 프로그램 내장 방식 — 프로그램도 메모리에 넣고 하나씩 꺼내 실행한다',
    draw: function () {
      var s = t(118, 26, 'ENIAC — 외부 프로그램', { a: 'm', b: 1, size: 16 }) +
        t(360, 26, '프로그램 내장 방식', { a: 'm', b: 1, size: 16, c: C.blue }) + divider(236, 14, 236);
      /* 배선판 */
      s += box(20, 50, 124, 104, { fill: C.grayL, c: C.sub, r: 6 });
      var px = [40, 72, 104, 128], py = [70, 102, 134];
      px.forEach(function (x) { py.forEach(function (y) { s += dot(x, y, 4, C.ink); }); });
      s += F.path('M40,70 C60,110 90,60 104,102', { c: C.red, w: 2.4 }) + F.path('M72,70 C80,130 120,120 128,134', { c: C.blue, w: 2.4 }) +
        F.path('M40,134 C60,100 110,100 128,70', { c: C.green, w: 2.4 });
      s += arrow(146, 102, 172, 102) + box(174, 78, 52, 48, { fill: '#fff', c: C.ink, label: '계산', size: 15 });
      s += t(118, 180, '프로그램 = 손으로 꽂는 배선', { a: 'm', size: 14 }) +
        t(118, 206, '바꾸려면 선을 다시 꽂는다', { a: 'm', size: 14, c: C.red, b: 1 });
      /* 메모리 안의 프로그램 */
      s += box(254, 46, 112, 136, { fill: '#fff', c: C.blue, label: '', w: 1.8 }) + t(310, 62, '주기억장치', { a: 'm', size: 14, b: 1 });
      ['명령 1', '명령 2', '명령 3', '데이터'].forEach(function (v, i) {
        s += box(266, 76 + i * 25, 88, 21, { fill: i < 3 ? C.blueL : C.orangeL, c: i < 3 ? C.blue : C.orange, r: 3, w: 1.2, label: v, size: 13, b: 0 });
      });
      s += arrow(368, 118, 396, 118, { c: C.blue }) + box(398, 94, 64, 48, { fill: C.greenL, c: C.green, label: 'CPU', size: 16 });
      s += t(430, 160, '차례로 꺼내\n실행', { a: 'm', size: 13, c: C.sub });
      s += t(360, 206, '프로그램도 메모리에 저장', { a: 'm', size: 14 }) +
        t(360, 228, 'EDSAC · 케임브리지, 1949년', { a: 'm', size: 13, c: C.blue, b: 1 });
      return F.svg(480, 246, s);
    } },

  gen: { cards: ['세대별 소자', '집적회로(IC)'],
    cap: '세대별 주요 소자와 집적도 — 세대가 올라갈수록 한 칩에 더 많이 넣는다',
    draw: function () {
      var s = '', lab = [['1세대', '진공관'], ['2세대', '트랜지스터'], ['3세대', 'IC'], ['4세대', 'LSI'], ['5세대', 'VLSI']];
      lab.forEach(function (v, i) {
        var x = 10 + i * 93;
        s += box(x, 20, 86, 58, { fill: i === 2 ? C.orangeL : C.blueL, c: i === 2 ? C.orange : C.blue }) +
          t(x + 43, 38, v[0], { a: 'm', size: 14, c: C.sub, halo: false }) + t(x + 43, 60, v[1], { a: 'm', size: 15, b: 1, halo: false });
      });
      s += arrow(20, 94, 462, 94, { c: C.sub, w: 1.6 }) + t(240, 110, '작고 · 빠르고 · 싸게', { a: 'm', size: 13, c: C.sub });
      s += t(16, 140, '집적도 — 한 칩에 넣은 소자 수', { size: 15, b: 1 });
      var nm = ['SSI', 'MSI', 'LSI', 'VLSI', 'ULSI'];
      nm.forEach(function (v, i) {
        var h = 14 + i * 13, x = 100 + i * 72;
        s += box(x, 236 - h, 56, h, { fill: C.greenL, c: C.green, r: 2, w: 1.4 }) + t(x + 28, 236 - h - 12, v, { a: 'm', size: 15, b: 1 });
      });
      s += line(90, 236, 470, 236, { c: C.ink, w: 1.6 });
      return F.svg(480, 250, s);
    } },

  digana: { cards: ['디지털 컴퓨터', '아날로그 컴퓨터', '하이브리드 컴퓨터'],
    cap: '디지털은 셀 수 있는 값(계단), 아날로그는 연속된 값(곡선) — 하이브리드는 둘을 합친 것',
    draw: function () {
      var s = t(121, 24, '디지털 — 셀 수 있는 값', { a: 'm', b: 1, c: C.blue }) + t(359, 24, '아날로그 — 연속된 값', { a: 'm', b: 1, c: C.orange }) + divider(240, 12, 160);
      s += arrow(30, 132, 222, 132, { c: C.sub, w: 1.4, head: 8 }) + arrow(30, 132, 30, 44, { c: C.sub, w: 1.4, head: 8 });
      s += F.path('M30,118 H58 V96 H86 V74 H114 V92 H142 V62 H170 V84 H198 V70 H216', { c: C.blue, w: 2.8 });
      s += arrow(262, 132, 458, 132, { c: C.sub, w: 1.4, head: 8 }) + arrow(262, 132, 262, 44, { c: C.sub, w: 1.4, head: 8 });
      var p = []; for (var i = 0; i <= 40; i++) { var x = 262 + i * 4.8; p.push([x, 90 - 30 * Math.sin(i / 40 * Math.PI * 2.2)]); }
      s += F.poly(p, { c: C.orange, w: 2.8 });
      s += t(121, 152, '숫자·문자 · 논리회로 · 정밀도 높음', { a: 'm', size: 13, c: C.sub });
      s += t(359, 152, '전압·전류·온도 · 증폭회로 · 특수 목적', { a: 'm', size: 13, c: C.sub });
      s += box(70, 176, 340, 40, { fill: C.purpleL, c: C.purple, label: '하이브리드 = 디지털 + 아날로그 장점', size: 15 });
      return F.svg(480, 232, s);
    } },

  bits: { cards: ['바이트(Byte)', '워드(Word)'],
    cap: '비트 8개가 1바이트(니블 2개) — 워드는 CPU가 한 번에 처리하는 단위 (워드 길이는 흔히 쓰는 값)',
    draw: function () {
      var s = t(110, 52, '비트 8개', { a: 'e', size: 15, b: 1 }) + t(368, 52, '← 0 또는 1', { size: 13, c: C.sub });
      s += bits(120, 36, '10110010', { w: 30, h: 32, col: 'blue' });
      s += brace(122, 238, 76, '니블 (4비트)', { size: 13 }) + brace(242, 358, 76, '니블 (4비트)', { size: 13 });
      s += brace(120, 360, 104, '1 바이트 = 8비트 · 문자 하나', { size: 15, b: 1, c: C.blue, tc: C.blue });
      s += t(16, 150, '워드 — CPU가 한 번에 처리하는 단위', { size: 15, b: 1 });
      [['하프워드', 2, 'orange'], ['풀워드', 4, 'green'], ['더블워드', 8, 'purple']].forEach(function (v, i) {
        var y = 166 + i * 34;
        s += t(106, y + 13, v[0], { a: 'e', size: 15, b: 1 });
        for (var k = 0; k < v[1]; k++) s += box(116 + k * 36, y, 36, 26, { fill: LIGHT[v[2]], c: C[v[2]], r: 0, w: 1.2 });
        s += t(116 + v[1] * 36 + 8, y + 13, v[1] + '바이트', { size: 14, c: C.sub, halo: false });
      });
      return F.svg(480, 272, s);
    } },

  datahier: { cards: ['자료 구성 단위'],
    cap: '물리 단위(비트→블록)와 논리 단위(필드→레코드→파일→데이터베이스)',
    draw: function () {
      var s = t(80, 24, '물리 단위', { a: 'm', b: 1, c: C.blue }) + t(330, 24, '논리 단위', { a: 'm', b: 1, c: C.green }) + divider(166, 12, 262);
      ['비트', '니블 (4비트)', '바이트 (8비트)', '워드', '블록'].forEach(function (v, i) {
        s += box(22, 40 + i * 42, 116, 30, { fill: C.blueL, c: C.blue, label: v, size: 14 });
        if (i) s += arrow(80, 40 + i * 42 - 12, 80, 40 + i * 42 - 1, { c: C.sub, w: 1.4, head: 8 });
      });
      s += t(80, 252, '아래로 갈수록 큼', { a: 'm', size: 13, c: C.sub });
      /* 표 = 파일 */
      var X = 188, Y = 56;
      s += box(X + 10, Y + 10, 204, 84, { fill: '#fff', c: C.grayM, r: 0 }) + box(X + 5, Y + 5, 204, 84, { fill: '#fff', c: C.grayM, r: 0 });
      s += grid(X, Y, [['학번', '이름', '학과'], ['2601', '김철수', '기계'], ['2602', '이영희', '전자']], { cw: [64, 70, 70], rh: 28, head: 1, size: 14 });
      s += box(X, Y + 28, 204, 28, { fill: 'none', c: C.blue, w: 2.6, r: 0 }) + box(X + 64, Y + 56, 70, 28, { fill: 'none', c: C.orange, w: 2.6, r: 0 });
      s += box(X - 6, Y - 6, 216, 96, { fill: 'none', c: C.green, w: 2, r: 4, dash: '6 4' });
      s += callout(X + 132, Y + 72, 418, 150, '필드', { tc: C.orange, b: 1, c: C.orange });
      s += callout(X + 204, Y + 42, 418, 42, '레코드', { tc: C.blue, b: 1, c: C.blue });
      s += callout(X + 210, Y + 88, 418, 110, '파일', { tc: C.green, b: 1, c: C.green });
      s += t(290, 196, '파일 여럿을 모은 것 =', { a: 'm', size: 14 }) + t(290, 222, '데이터베이스', { a: 'm', size: 16, b: 1, c: C.green, ans: true });
      s += t(290, 250, '필드 < 레코드 < 파일 < DB', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 268, s);
    } },

  /* ─── 자료의 표현 ─── */
  codes: { cards: ['BCD 코드', 'ASCII 코드', 'EBCDIC 코드', '유니코드(Unicode)'],
    cap: '문자 코드의 비트 수 — 존 비트 + 데이터 비트 (ASCII 3+4 · EBCDIC 4+4 는 흔히 쓰는 구성)',
    draw: function () {
      var s = box(150, 12, 16, 16, { fill: C.orangeL, c: C.orange, r: 0, w: 1.2 }) + t(172, 20, '존 비트', { size: 14 }) +
        box(250, 12, 16, 16, { fill: C.blueL, c: C.blue, r: 0, w: 1.2 }) + t(272, 20, '데이터(숫자) 비트', { size: 14 });
      var rows = [['BCD', 2, 4, '6비트 · 64가지'], ['ASCII', 3, 4, '7비트 · 128가지'], ['EBCDIC', 4, 4, '8비트 · 256가지'], ['UTF-16', 0, 16, '코드 단위 16비트']];
      rows.forEach(function (r, i) {
        var y = 44 + i * 52, cols = [];
        for (var k = 0; k < r[1] + r[2]; k++) cols.push(i === 3 ? 'purple' : (k < r[1] ? 'orange' : 'blue'));
        s += t(14, y + 8, r[0], { size: 16, b: 1 }) + t(14, y + 30, r[3], { size: 13, c: C.sub });
        for (var j = 0; j < cols.length; j++) s += box(134 + j * 20, y + 2, 20, 26, { fill: LIGHT[cols[j]], c: C[cols[j]], r: 0, w: 1.1 });
      });
      s += t(134, 248, '유니코드 코드 포인트 하나에 16비트 단위 1~2개', { size: 13, c: C.purple });
      return F.svg(480, 262, s);
    } },

  parity: { cards: ['패리티 체크(Parity)'],
    cap: '짝수 패리티 — 1의 개수를 짝수로 맞춰 보낸다. 받은 쪽이 홀수면 오류! (어느 비트인지는 모른다)',
    draw: function () {
      var s = t(16, 22, '데이터 7비트 + 패리티 1비트 (짝수 패리티)', { size: 15, b: 1 });
      var send = '1011000', recv = '1001000';
      s += t(100, 62, '보낸 값', { a: 'e', size: 15, b: 1 }) + bits(110, 46, send + '1', { w: 30, h: 32, cols: ['blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'orange'] });
      s += t(362, 55, '1의 개수 4', { size: 14 }) + t(362, 75, '짝수 ✔', { size: 15, b: 1, c: C.green });
      s += arrow(230, 84, 230, 114, { c: C.sub }) + t(242, 99, '전송 중 한 비트가 바뀜', { size: 13, c: C.sub });
      s += t(100, 136, '받은 값', { a: 'e', size: 15, b: 1 }) + bits(110, 120, recv + '1', { w: 30, h: 32, cols: ['blue', 'blue', 'red', 'blue', 'blue', 'blue', 'blue', 'orange'] });
      s += t(362, 129, '1의 개수 3', { size: 14 }) + t(362, 149, '홀수 → 오류!', { size: 15, b: 1, c: C.red });
      s += callout(186, 150, 186, 176, '여기가 바뀌었지만', { a: 'm', c: C.red, size: 13 });
      s += box(60, 196, 360, 38, { fill: C.grayL, c: C.sub, label: '검출은 되지만, 어느 비트인지 몰라 교정은 못 한다', size: 14, b: 0 });
      s += t(335, 36, '패리티', { a: 'm', size: 13, c: C.orange, b: 1 });
      return F.svg(480, 248, s);
    } },

  hamming: { cards: ['해밍 코드(Hamming)'],
    cap: '해밍 코드 — 검사 비트 여러 개가 서로 겹쳐 지켜서, 틀린 자리까지 짚어 고친다 (7비트 예)',
    draw: function () {
      var s = t(16, 22, '검사 비트(P) 3개 + 데이터(D) 4개', { size: 15, b: 1 });
      var nm = ['P1', 'P2', 'D3', 'P4', 'D5', 'D6', 'D7'];
      nm.forEach(function (v, i) {
        var x = 130 + i * 44, p = v[0] === 'P';
        s += box(x, 38, 44, 32, { fill: i === 4 ? C.redL : (p ? C.orangeL : C.blueL), c: i === 4 ? C.red : (p ? C.orange : C.blue), r: 0, w: 1.2, label: v, size: 14 });
      });
      var grp = [['P1 이 지키는 자리', [0, 2, 4, 6], '✗'], ['P2 가 지키는 자리', [1, 2, 5, 6], '✔'], ['P4 가 지키는 자리', [3, 4, 5, 6], '✗']];
      grp.forEach(function (g, j) {
        var y = 88 + j * 34;
        s += t(120, y + 11, g[0], { a: 'e', size: 13 });
        g[1].forEach(function (k) { s += dot(152 + k * 44, y + 11, 6, g[2] === '✗' ? C.red : C.green); });
        s += t(452, y + 11, g[2], { a: 'm', size: 18, b: 1, c: g[2] === '✗' ? C.red : C.green });
      });
      s += box(40, 196, 400, 44, { fill: C.greenL, c: C.green, label: '틀린 검사 P1 + P4 → 1 + 4 = 5번 비트 → 뒤집어 교정', size: 15 });
      return F.svg(480, 254, s);
    } },

  crc: { cards: ['CRC(순환중복검사)'],
    cap: 'CRC — 데이터를 정해진 다항식으로 나눈 나머지를 붙여 보내고, 받는 쪽이 다시 나눠 확인한다',
    draw: function () {
      var s = t(16, 22, '보내는 쪽', { size: 15, b: 1 });
      s += box(16, 36, 220, 34, { fill: C.blueL, c: C.blue, label: '데이터', size: 15, r: 0 }) + box(236, 36, 70, 34, { fill: C.orangeL, c: C.orange, label: 'CRC', size: 15, r: 0 });
      s += t(271, 88, '다항식으로 나눈 나머지', { a: 'm', size: 13, c: C.orange });
      s += arrow(320, 53, 360, 53) + server(400, 56, {}) + t(400, 100, '받는 쪽', { a: 'm', size: 14, b: 1 });
      s += t(16, 128, '연속으로 망가진 비트(집단 오류)', { size: 15, b: 1 });
      s += bits(16, 142, '10110', { w: 26, h: 30, col: 'blue' }) + bits(146, 142, '0000', { w: 26, h: 30, col: 'red' }) + bits(250, 142, '101', { w: 26, h: 30, col: 'blue' });
      s += brace(146, 250, 182, '집단 오류', { c: C.red, tc: C.red, b: 1 });
      s += box(28, 212, 424, 36, { fill: C.greenL, c: C.green, label: '다시 나눠 나머지가 맞지 않으면 → 오류 검출', size: 15 });
      return F.svg(480, 262, s);
    } },

  fixfloat: { cards: ['고정 소수점', '부동 소수점'],
    cap: '고정 소수점(정수)은 부호+정수, 부동 소수점(실수)은 부호+지수부+가수부 (아래 숫자는 예시)',
    draw: function () {
      var s = t(16, 22, '고정 소수점 — 정수', { size: 16, b: 1, c: C.blue });
      s += box(16, 36, 50, 38, { fill: C.redL, c: C.red, label: '부호', size: 14, r: 0 }) + box(66, 36, 398, 38, { fill: C.blueL, c: C.blue, label: '정수 부분', size: 15, r: 0 });
      s += t(16, 92, '범위 좁음 · 계산 빠름 · 음수는 부호와 절대값 / 1의 보수 / 2의 보수', { size: 13, c: C.sub });
      s += hdiv(16, 464, 112);
      s += t(16, 138, '부동 소수점 — 실수', { size: 16, b: 1, c: C.green });
      s += box(16, 152, 50, 38, { fill: C.redL, c: C.red, label: '부호', size: 14, r: 0 }) + box(66, 152, 120, 38, { fill: C.orangeL, c: C.orange, label: '지수부', size: 15, r: 0 }) +
        box(186, 152, 278, 38, { fill: C.greenL, c: C.green, label: '가수부', size: 15, r: 0 });
      s += t(16, 212, '예) 123.4 = 0.1234 × 10³', { size: 15 }) + callout(245, 212, 300, 232, '가수 1234 · 지수 3', { size: 14 });
      s += t(16, 246, '범위 넓음 · 계산 느림', { size: 13, c: C.sub });
      return F.svg(480, 262, s);
    } },

  complement: { cards: ['보수(Complement)', '고정 소수점'],
    cap: '보수 — 0↔1 을 뒤집으면 1의 보수, 거기에 1을 더하면 2의 보수. 뺄셈을 덧셈으로 한다',
    draw: function () {
      var s = '';
      s += t(96, 40, '5', { a: 'e', size: 15, b: 1 }) + bits(110, 24, '0101', { w: 34, h: 32 });
      s += t(260, 40, '원래 수 (2진수)', { size: 14, c: C.sub });
      s += arrow(178, 60, 178, 84, { c: C.sub, w: 1.6 }) + t(190, 72, '0 ↔ 1 뒤집기', { size: 13, c: C.sub });
      s += bits(110, 88, '1010', { w: 34, h: 32, col: 'orange' }) + t(260, 104, '1의 보수', { size: 15, b: 1, c: C.orange });
      s += arrow(178, 124, 178, 148, { c: C.sub, w: 1.6 }) + t(190, 136, '+ 1', { size: 14, c: C.sub, b: 1 });
      s += bits(110, 152, '1011', { w: 34, h: 32, col: 'green' }) + t(260, 168, '2의 보수 (= −5)', { size: 15, b: 1, c: C.green });
      s += hdiv(16, 464, 200);
      s += t(16, 224, '7 − 5 = 7 + (−5) :  0111 + 1011 = 1 0010', { size: 15 });
      s += t(16, 250, '넘친 1 은 버림 → 0010 = 2 ✔  (뺄셈을 덧셈으로)', { size: 14, c: C.blue, b: 1 });
      return F.svg(480, 266, s);
    } },

  /* ─── 중앙처리장치 ─── */
  cpu: { cards: ['제어장치(CU)', '연산장치(ALU)', '레지스터(Register)', '프로그램 카운터(PC)', '명령어 레지스터(IR)', '누산기(AC)', 'MAR', 'MBR'],
    cap: 'CPU 안 — 제어장치(명령 해석·지시), 연산장치(계산·비교), 레지스터(가장 빠른 임시 기억)',
    draw: function () {
      var s = box(12, 30, 326, 222, { fill: '#fff', c: C.blue, w: 2.2, r: 12 }) + t(24, 16, 'CPU (중앙처리장치)', { size: 16, b: 1, c: C.blue });
      s += box(24, 44, 158, 128, { fill: C.orangeL, c: C.orange }) + t(103, 60, '제어장치', { a: 'm', b: 1, size: 16, halo: false, ans: true });
      ['PC', 'IR', '해독기'].forEach(function (v, i) { s += box(34, 74 + i * 32, 64, 26, { fill: '#fff', c: C.orange, r: 4, w: 1.2, label: v, size: 14 }); });
      ['MAR', 'MBR'].forEach(function (v, i) { s += box(108, 74 + i * 32, 64, 26, { fill: '#fff', c: C.orange, r: 4, w: 1.2, label: v, size: 14 }); });
      s += box(192, 44, 136, 128, { fill: C.greenL, c: C.green }) + t(260, 60, '연산장치', { a: 'm', b: 1, size: 16, halo: false, ans: true });
      ['가산기', '누산기(AC)', '보수기'].forEach(function (v, i) { s += box(204, 74 + i * 32, 112, 26, { fill: '#fff', c: C.green, r: 4, w: 1.2, label: v, size: 14 }); });
      s += box(24, 182, 304, 58, { fill: C.purpleL, c: C.purple }) + t(176, 200, '레지스터', { a: 'm', b: 1, size: 16, halo: false }) +
        t(176, 222, 'CPU 안 가장 빠른 임시 기억 장소', { a: 'm', size: 13, halo: false });
      s += box(372, 70, 96, 140, { fill: C.blueL, c: C.blue, label: '주기억\n장치', size: 16 });
      s += arrow(340, 118, 370, 118, { c: C.ink, w: 1.8, head: 9, both: true }) + arrow(340, 162, 370, 162, { c: C.ink, w: 1.8, head: 9, both: true });
      s += t(420, 228, '주소·데이터', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 262, s);
    } },

  fetch: { cards: ['프로그램 카운터(PC)', '명령어 레지스터(IR)', 'MAR', 'MBR'],
    cap: '명령 하나를 꺼내는 순서 — PC의 주소 → MAR → 메모리 → MBR → IR → 해독, 그리고 PC 는 다음 주소로',
    draw: function () {
      var s = '';
      s += chip(16, 36, 92, 44, 'PC', 'orange') + t(62, 94, '다음 명령 주소', { a: 'm', size: 13, c: C.sub });
      s += chip(160, 36, 92, 44, 'MAR', 'orange') + t(206, 94, '주소를 담음', { a: 'm', size: 13, c: C.sub });
      s += box(318, 24, 146, 150, { fill: C.blueL, c: C.blue }) + t(391, 40, '주기억장치', { a: 'm', b: 1, size: 15, halo: false });
      ['100  명령 A', '101  명령 B', '102  명령 C'].forEach(function (v, i) {
        s += box(330, 54 + i * 34, 122, 28, { fill: i === 1 ? C.orangeL : '#fff', c: i === 1 ? C.orange : C.grayM, r: 3, w: 1.2, label: v, size: 13, b: i === 1 });
      });
      s += chip(160, 124, 92, 44, 'MBR', 'orange') + t(154, 146, '읽은 내용', { a: 'e', size: 13, c: C.sub });
      s += chip(160, 206, 92, 44, 'IR', 'green') + t(206, 264, '지금 실행할 명령', { a: 'm', size: 13, c: C.sub });
      s += chip(318, 206, 110, 44, '해독 → 실행', 'green', { size: 15 });
      s += arrow(110, 58, 158, 58) + F.num(134, 44, 1, { c: C.blue });
      s += arrow(254, 58, 328, 90) + F.num(284, 60, 2, { c: C.blue });
      s += arrow(328, 106, 254, 142) + F.num(292, 138, 3, { c: C.blue });
      s += arrow(206, 170, 206, 204) + F.num(224, 187, 4, { c: C.blue });
      s += arrow(254, 228, 316, 228) + F.num(286, 214, 5, { c: C.blue });
      s += F.route([[62, 104], [62, 228], [150, 228]], { c: C.sub, w: 1.4, head: 8, dash: '5 4' }) +
        t(58, 150, 'PC + 1', { a: 'e', size: 14, b: 1, c: C.orange });
      return F.svg(480, 280, s);
    } },

  acc: { cards: ['누산기(AC)', '연산장치(ALU)'],
    cap: '누산기 — 가산기의 결과를 다시 받아 두는 곳. 3 + 4 + 5 를 하면 중간 결과 7 이 여기 머문다',
    draw: function () {
      var s = t(16, 22, '3 + 4 + 5 를 계산하는 중', { size: 15, b: 1 });
      s += chip(40, 56, 130, 56, '', 'green') + t(105, 72, '누산기 (AC)', { a: 'm', size: 14, b: 1, halo: false }) + t(105, 96, '7', { a: 'm', size: 22, b: 1, c: C.green, halo: false });
      s += chip(310, 56, 130, 56, '', 'blue') + t(375, 72, '다음 값', { a: 'm', size: 14, b: 1, halo: false }) + t(375, 96, '5', { a: 'm', size: 22, b: 1, c: C.blue, halo: false });
      s += F.poly([[160, 150], [320, 150], [290, 200], [190, 200]], { close: 1, fill: C.orangeL, c: C.orange, w: 1.8 }) + t(240, 174, '가산기', { a: 'm', size: 16, b: 1, halo: false });
      s += arrow(105, 114, 200, 148, { c: C.green }) + arrow(375, 114, 280, 148, { c: C.blue });
      s += F.route([[240, 202], [240, 232], [20, 232], [20, 84], [38, 84]], { c: C.orange, w: 2.2 });
      s += t(250, 246, '결과 12 → 다시 누산기로', { size: 14, b: 1, c: C.orange });
      return F.svg(480, 262, s);
    } },

  clock: { cards: ['클럭 속도(Clock)', 'MIPS'],
    cap: '클럭 — 1초에 몇 번 똑딱이는지(Hz). MIPS — 1초에 처리하는 명령 수(백만 단위)',
    draw: function () {
      var s = t(16, 22, '클럭 펄스', { size: 15, b: 1 }), p = 'M20,90';
      for (var i = 0; i < 10; i++) { var x = 20 + i * 44; p += ' H' + (x + 22) + ' V50 H' + (x + 44) + ' V90'; }
      s += F.path(p, { c: C.blue, w: 2.6 });
      s += brace(20, 460, 104, '1초 동안 몇 번 반복하나 = 클럭 속도 (Hz)', { size: 15, b: 1, tc: C.blue, c: C.blue });
      s += t(240, 146, '1 GHz = 1초에 10억 번 — 높을수록 빠르다', { a: 'm', size: 14 });
      s += hdiv(16, 464, 166);
      s += t(16, 190, 'MIPS', { size: 16, b: 1, c: C.green });
      s += t(76, 190, '= 1초에 처리하는 명령 수(백만 단위)', { size: 14 });
      s += t(16, 220, '예) 100 MIPS = 1초에 명령 1억 개', { size: 14, c: C.sub });
      return F.svg(480, 238, s);
    } },

  /* ─── 기억장치 ─── */
  memtree: { cards: ['ROM', 'RAM', 'DRAM', 'SRAM', '플래시 메모리(Flash)'],
    cap: '반도체 메모리의 갈래 — ROM 은 전원을 꺼도 남고(비휘발), RAM 은 사라진다(휘발)',
    draw: function () {
      var s = chip(170, 14, 140, 38, '반도체 메모리', 'ink', { fill: C.grayL });
      s += F.poly([[240, 52], [240, 66], [120, 66], [120, 80]], { c: C.sub, w: 1.6 }) + F.poly([[240, 66], [360, 66], [360, 80]], { c: C.sub, w: 1.6 });
      s += chip(40, 80, 160, 54, '', 'green') + t(120, 96, 'ROM', { a: 'm', size: 17, b: 1, halo: false }) + t(120, 118, '비휘발 · 읽기 전용', { a: 'm', size: 13, halo: false });
      s += chip(280, 80, 160, 54, '', 'orange') + t(360, 96, 'RAM', { a: 'm', size: 17, b: 1, halo: false }) + t(360, 118, '휘발 · 읽고 쓰기', { a: 'm', size: 13, halo: false });
      s += F.poly([[120, 134], [120, 158]], { c: C.sub, w: 1.6 });
      s += box(30, 158, 180, 80, { fill: '#fff', c: C.green, w: 1.4 }) + t(120, 178, 'BIOS 저장', { a: 'm', size: 14, b: 1, halo: false }) +
        t(120, 204, '플래시 메모리', { a: 'm', size: 15, b: 1, c: C.green, halo: false }) + t(120, 224, 'EEPROM 계열 · USB·SSD', { a: 'm', size: 13, halo: false });
      s += F.poly([[360, 134], [360, 146], [310, 146], [310, 158]], { c: C.sub, w: 1.6 }) + F.poly([[360, 146], [410, 146], [410, 158]], { c: C.sub, w: 1.6 });
      s += box(250, 158, 118, 80, { fill: '#fff', c: C.orange, w: 1.4 }) + t(309, 178, 'DRAM', { a: 'm', size: 16, b: 1, halo: false }) +
        t(309, 202, '재충전 필요', { a: 'm', size: 13, halo: false }) + t(309, 222, '주기억장치용', { a: 'm', size: 13, halo: false });
      s += box(372, 158, 100, 80, { fill: '#fff', c: C.orange, w: 1.4 }) + t(422, 178, 'SRAM', { a: 'm', size: 16, b: 1, halo: false }) +
        t(422, 202, '빠름 · 비쌈', { a: 'm', size: 13, halo: false }) + t(422, 222, '캐시용', { a: 'm', size: 13, halo: false });
      return F.svg(480, 252, s);
    } },

  hier: { cards: ['기억장치 속도 순서', '캐시 메모리(Cache)'],
    cap: '기억장치 층 — 위로 갈수록 빠르지만 작고 비싸다. 그래서 층층이 나눠 쓴다',
    draw: function () {
      var s = '', lv = [['레지스터', C.redL, C.red], ['캐시 메모리', C.orangeL, C.orange], ['주기억장치 (RAM)', C.blueL, C.blue], ['보조기억장치 (SSD·HDD)', C.greenL, C.green]];
      function hw(y) { return 30 + (y - 30) * 0.8; }
      lv.forEach(function (v, i) {
        var y0 = 30 + i * 52, y1 = y0 + 46;
        s += F.poly([[240 - hw(y0), y0], [240 + hw(y0), y0], [240 + hw(y1), y1], [240 - hw(y1), y1]], { close: 1, fill: v[1], c: v[2], w: 1.6 });
        s += t(240, (y0 + y1) / 2, v[0], { a: 'm', size: i ? 15 : 14, b: 1, halo: false });
      });
      s += callout(240 + hw(105), 105, 352, 105, 'CPU↔주기억\n속도 차를 메움', { size: 13, ans: true });
      s += arrow(24, 236, 24, 34, { c: C.red, w: 2 }) + t(34, 44, '빠름 · 비쌈', { size: 13, b: 1, c: C.red });
      s += arrow(462, 34, 462, 236, { c: C.green, w: 2 }) + t(452, 244, '용량 큼 · 쌈', { a: 'e', size: 13, b: 1, c: C.green });
      return F.svg(480, 256, s);
    } },

  cache: { cards: ['캐시 메모리(Cache)', 'SRAM'],
    cap: '캐시 — 자주 쓰는 것을 CPU 가까이(SRAM) 두어 느린 주기억장치까지 가는 일을 줄인다',
    draw: function () {
      var s = chip(16, 70, 84, 64, 'CPU', 'purple', { size: 17 });
      s += chip(160, 80, 104, 44, '캐시 (SRAM)', 'orange', { size: 14 });
      s += chip(330, 58, 134, 88, '주기억장치\n(DRAM)', 'blue', { size: 15 });
      s += arrow(102, 94, 158, 94, { c: C.green, w: 2.6, both: true, head: 10 }) + t(130, 64, '아주 빠름', { a: 'm', size: 13, b: 1, c: C.green });
      s += arrow(266, 102, 328, 102, { c: C.sub, w: 1.8, both: true }) + t(297, 64, '느림', { a: 'm', size: 13, b: 1, c: C.sub });
      s += box(16, 166, 214, 60, { fill: C.greenL, c: C.green }) + t(123, 184, '캐시에 있으면', { a: 'm', size: 14, b: 1, halo: false }) +
        t(123, 206, '바로 가져간다', { a: 'm', size: 14, halo: false });
      s += box(250, 166, 214, 60, { fill: C.grayL, c: C.sub }) + t(357, 184, '없으면', { a: 'm', size: 14, b: 1, halo: false }) +
        t(357, 206, '주기억에서 가져와 캐시에 둠', { a: 'm', size: 13, halo: false });
      s += t(240, 22, '속도 차이를 줄이는 고속 메모리', { a: 'm', size: 15, b: 1 });
      return F.svg(480, 242, s);
    } },

  virtual: { cards: ['가상 메모리(Virtual)', '가상 메모리'],
    cap: '가상 메모리 — 보조기억장치 일부를 주기억장치처럼 써서 기억 공간이 커 보이게 한다 (대신 느리다)',
    draw: function () {
      var s = t(16, 22, '프로그램이 보는 기억 공간', { size: 15, b: 1 });
      var nm = ['A', 'B', 'C', 'D', 'E', 'F'];
      nm.forEach(function (v, i) { s += box(16 + i * 40, 36, 40, 34, { fill: i < 3 ? C.blueL : C.orangeL, c: i < 3 ? C.blue : C.orange, r: 0, w: 1.2, label: v, size: 15 }); });
      s += brace(16, 136, 82, 'RAM 에 있음', { size: 13 }) + brace(136, 256, 82, '디스크에 있음', { size: 13 });
      s += box(28, 132, 150, 96, { fill: C.blueL, c: C.blue }) + t(103, 148, 'RAM (주기억)', { a: 'm', size: 14, b: 1, halo: false });
      ['A', 'B', 'C'].forEach(function (v, i) { s += box(44 + i * 40, 166, 36, 36, { fill: '#fff', c: C.blue, r: 3, w: 1.2, label: v, size: 15 }); });
      s += box(290, 132, 174, 96, { fill: C.orangeL, c: C.orange }) + t(377, 148, '하드디스크 · SSD', { a: 'm', size: 14, b: 1, halo: false });
      ['D', 'E', 'F'].forEach(function (v, i) { s += box(314 + i * 42, 166, 36, 36, { fill: '#fff', c: C.orange, r: 3, w: 1.2, label: v, size: 15 }); });
      s += box(300, 160, 154, 50, { fill: 'none', c: C.orange, w: 1.4, dash: '5 4' });
      s += t(377, 220, '가상 메모리로 쓰는 부분', { a: 'm', size: 13, c: C.orange });
      s += arrow(182, 176, 286, 176, { c: C.sub, w: 1.6, both: true }) + t(234, 164, '필요할 때', { a: 'm', size: 13, c: C.sub }) + t(234, 194, '바꿔 넣음', { a: 'm', size: 13, c: C.sub });
      s += t(376, 36, 'RAM 이 부족하면', { size: 13, c: C.sub }) + t(376, 56, '크기를 늘린다', { size: 13, c: C.sub });
      return F.svg(480, 244, s);
    } },

  assoc: { cards: ['연상(연관) 메모리'],
    cap: '보통 메모리는 주소(번지)로 찾고, 연상 메모리는 내용으로 찾는다',
    draw: function () {
      var s = t(118, 22, '보통 메모리 — 주소로', { a: 'm', b: 1 }) + t(362, 22, '연상 메모리 — 내용으로', { a: 'm', b: 1, c: C.purple }) + divider(240, 12, 226);
      var v = ['이영희', '박민수', '김철수', '최지우'];
      v.forEach(function (x, i) {
        s += t(40, 92 + i * 34, i + '번지', { a: 'e', size: 13, c: C.sub }) + box(48, 76 + i * 34, 120, 32, { fill: i === 2 ? C.blueL : '#fff', c: i === 2 ? C.blue : C.grayM, r: 0, w: 1.4, label: x, size: 14, b: i === 2 });
        s += box(300, 76 + i * 34, 120, 32, { fill: i === 2 ? C.purpleL : '#fff', c: i === 2 ? C.purple : C.grayM, r: 0, w: 1.4, label: x, size: 14, b: i === 2 });
        s += line(262, 60, 296, 92 + i * 34, { c: C.purple, w: 1, dash: '4 3' });
      });
      s += box(20, 38, 190, 28, { fill: C.grayL, c: C.sub, label: '“2번지 주세요”', size: 14 });
      s += F.route([[176, 52], [196, 52], [196, 144], [172, 144]], { c: C.blue, w: 2 });
      s += box(270, 38, 180, 28, { fill: C.grayL, c: C.sub, label: '“김철수 어디?”', size: 14 });
      s += t(362, 226, '모든 칸을 한꺼번에 비교', { a: 'm', size: 13, c: C.purple });
      s += t(118, 226, '번지를 알아야 찾는다', { a: 'm', size: 13, c: C.blue });
      return F.svg(480, 242, s);
    } },

  disk: { cards: ['접근시간(Access Time)'],
    cap: '디스크 접근 시간 = ① 탐색(헤드 이동) + ② 회전 지연(섹터가 올 때까지) + ③ 전송',
    draw: function () {
      var s = '', cx = 140, cy = 132;
      [104, 80, 56].forEach(function (r) { s += F.circle(cx, cy, r, { fill: r === 104 ? C.grayL : 'none', c: C.sub, w: 1.2 }); });
      s += F.circle(cx, cy, 14, { fill: C.grayM, c: C.ink, w: 1.4 });
      var a0 = -0.5, a1 = -0.2, r0 = 56, r1 = 80;
      s += F.path('M' + (cx + r0 * Math.cos(a0)) + ',' + (cy + r0 * Math.sin(a0)) + ' L' + (cx + r1 * Math.cos(a0)) + ',' + (cy + r1 * Math.sin(a0)) +
        ' A' + r1 + ',' + r1 + ' 0 0 1 ' + (cx + r1 * Math.cos(a1)) + ',' + (cy + r1 * Math.sin(a1)) + ' L' + (cx + r0 * Math.cos(a1)) + ',' + (cy + r0 * Math.sin(a1)) +
        ' A' + r0 + ',' + r0 + ' 0 0 0 ' + (cx + r0 * Math.cos(a0)) + ',' + (cy + r0 * Math.sin(a0)) + ' Z', { fill: C.orange, c: C.orange, w: 1 });
      /* 헤드 팔 */
      s += F.circle(300, 44, 9, { fill: C.grayM, c: C.ink, w: 1.6 }) + line(300, 44, 196, 150, { c: C.ink, w: 5 }) + box(186, 144, 16, 12, { fill: C.blue, c: C.blue, r: 2, w: 1 });
      s += F.route(arcPts(300, 44, 120, 120, 2.0, 2.4, 6), { c: C.blue, w: 2, head: 9 });
      s += F.num(262, 168, 1, { c: C.blue });
      s += F.route(arcPts(cx, cy, 118, 118, 1.2, 2.3, 10), { c: C.orange, w: 2, head: 9 }) + F.num(58, 226, 2, { c: C.orange });
      s += t(290, 110, '① 탐색 시간', { size: 15, b: 1, c: C.blue }) + t(290, 130, '헤드가 트랙으로 이동', { size: 13 });
      s += t(290, 162, '② 회전 지연 시간', { size: 15, b: 1, c: C.orange }) + t(290, 182, '섹터가 헤드 밑에 올 때까지', { size: 13 });
      s += t(290, 214, '③ 전송 시간', { size: 15, b: 1, c: C.green }) + t(290, 234, '읽은 데이터를 보냄', { size: 13 });
      return F.svg(480, 256, s);
    } },

  /* ─── 입출력 · 소프트웨어 ─── */
  interrupt: { cards: ['인터럽트(Interrupt)'],
    cap: '인터럽트 — 급한 일이 생기면 하던 일을 멈추고(상태 저장) 먼저 처리한 뒤 되돌아온다',
    draw: function () {
      var s = t(16, 22, '주 프로그램', { size: 15, b: 1, c: C.blue });
      s += line(20, 56, 190, 56, { c: C.blue, w: 6 }) + line(330, 56, 462, 56, { c: C.blue, w: 6 });
      s += F.poly([[196, 26], [186, 50], [200, 48], [190, 72]], { c: C.red, w: 3 }) + t(206, 30, '인터럽트 발생!', { size: 15, b: 1, c: C.red });
      s += arrow(192, 66, 192, 110, { c: C.ink }) + F.num(176, 88, 1, { c: C.orange }) + t(160, 90, '상태 저장', { a: 'e', size: 14 });
      s += box(170, 112, 170, 46, { fill: C.orangeL, c: C.orange, label: '인터럽트 처리', size: 15 }) + F.num(156, 135, 2, { c: C.orange });
      s += arrow(328, 110, 328, 66, { c: C.ink }) + F.num(346, 88, 3, { c: C.orange }) + t(368, 90, '되돌아와 계속', { size: 14 });
      s += hdiv(16, 464, 182);
      s += t(16, 206, '종류', { size: 14, b: 1 }) + t(62, 206, '외부 (정전·입출력)  ·  내부 (0으로 나누기)  ·  소프트웨어 (SVC)', { size: 13 });
      return F.svg(480, 226, s);
    } },

  channel: { cards: ['채널(Channel)'],
    cap: '채널 — 입출력을 도맡아 CPU 의 부담을 줄인다. CPU 는 명령만 내리고 계산을 계속한다',
    draw: function () {
      var s = chip(16, 70, 104, 70, 'CPU', 'purple', { size: 17 }) + t(68, 156, '계산 계속', { a: 'm', size: 13, c: C.sub });
      s += chip(180, 78, 104, 54, '채널', 'orange', { size: 17 });
      s += arrow(122, 105, 178, 105, { c: C.ink }) + t(150, 92, '명령', { a: 'm', size: 13, c: C.sub });
      var dv = ['디스크', '프린터', '스캐너'];
      dv.forEach(function (v, i) {
        var y = 30 + i * 60;
        s += box(360, y, 104, 44, { fill: C.grayL, c: C.sub, label: v, size: 14 });
        s += arrow(286, 105, 358, y + 22, { c: C.orange, w: 1.8, both: true, head: 9 });
      });
      s += hdiv(16, 464, 202);
      s += t(16, 224, '셀렉터 채널 — 빠른 장치 하나씩 · 멀티플렉서 채널 — 느린 장치 여럿 번갈아', { size: 13 });
      return F.svg(480, 240, s);
    } },

  dpi: { cards: ['DPI'],
    cap: 'DPI — 1인치 안에 찍는 점의 수. 점이 많을수록 선이 매끈하다',
    draw: function () {
      var s = '';
      function stair(x0, y0, n, sz, col) {
        var o = '';
        for (var i = 0; i < n; i++) o += box(x0 + i * sz, y0 - (i + 1) * sz, sz, sz, { fill: col, c: col, r: 0, w: 0.5 });
        return o;
      }
      s += box(30, 40, 150, 150, { fill: '#fff', c: C.grayM, r: 0 }) + stair(30, 190, 6, 25, C.blue);
      s += box(290, 40, 150, 150, { fill: '#fff', c: C.grayM, r: 0 }) + stair(290, 190, 25, 6, C.blue);
      s += F.dim(30, 190, 180, 190, '1 인치', { off: -18, size: 14 }) + F.dim(290, 190, 440, 190, '1 인치', { off: -18, size: 14 });
      s += t(105, 24, '점 6개 — 낮은 DPI', { a: 'm', size: 15, b: 1 }) + t(365, 24, '점 25개 — 높은 DPI', { a: 'm', size: 15, b: 1, c: C.blue });
      s += t(105, 236, '계단이 보인다', { a: 'm', size: 14, c: C.red }) + t(365, 236, '매끈하다', { a: 'm', size: 14, c: C.green });
      return F.svg(480, 252, s);
    } },

  ocr3: { cards: ['OCR/OMR/MICR'],
    cap: 'OCR 은 글자를, OMR 은 표시한 마크(답안지)를, MICR 은 자기 잉크 문자(수표)를 읽는다',
    draw: function () {
      var s = '';
      [['OCR', '글자 읽기'], ['OMR', '마크 읽기'], ['MICR', '자기 잉크 문자']].forEach(function (v, i) {
        var x = 16 + i * 156;
        s += t(x + 70, 22, v[0], { a: 'm', size: 17, b: 1, c: C.blue }) + t(x + 70, 196, v[1], { a: 'm', size: 14 });
      });
      s += page(30, 40, 112, 130, {}) + t(86, 76, '가나다라', { a: 'm', size: 18, b: 1 }) + t(86, 106, 'ABCD', { a: 'm', size: 18, b: 1 }) + t(86, 136, '1234', { a: 'm', size: 18, b: 1 });
      s += page(186, 40, 112, 130, {});
      for (var r = 0; r < 4; r++) {
        s += t(200, 64 + r * 28, (r + 1) + '', { size: 13, c: C.sub });
        for (var k = 0; k < 4; k++) s += F.circle(222 + k * 20, 64 + r * 28, 6.5, { fill: (k === (r * 3 + 1) % 4) ? C.ink : '#fff', c: C.ink, w: 1.2 });
      }
      s += box(330, 64, 136, 84, { fill: C.greenL, c: C.green, r: 4 }) + t(398, 84, '수표', { a: 'm', size: 14, b: 1, halo: false });
      s += t(398, 128, '⑆ 1234 ⑈ 567', { a: 'm', size: 15, b: 1, halo: false });
      return F.svg(480, 212, s);
    } },

  swlayer: { cards: ['시스템 소프트웨어', '응용 소프트웨어', '펌웨어(Firmware)'],
    cap: '소프트웨어 층 — 하드웨어 위에 펌웨어, 그 위에 시스템 SW(운영체제 등), 맨 위에 응용 SW',
    draw: function () {
      var s = person(240, 30, { c: C.ink }) + t(268, 28, '사용자', { size: 14 });
      var L = [['응용 소프트웨어', '워드 · 스프레드시트 — 특정 업무', 'green'],
               ['시스템 소프트웨어', '운영체제 · 언어 번역기 · 유틸리티', 'blue'],
               ['펌웨어', 'ROM 안의 마이크로프로그램 — HW와 SW 중간', 'purple'],
               ['하드웨어', 'CPU · 메모리 · 디스크', 'sub']];
      L.forEach(function (v, i) {
        var y = 54 + i * 50;
        s += box(20, y, 440, 44, { fill: LIGHT[v[2]], c: C[v[2]], r: 6 }) + t(34, y + 22, v[0], { size: 16, b: 1, halo: false }) +
          t(446, y + 22, v[1], { a: 'e', size: 13, halo: false });
      });
      return F.svg(480, 262, s);
    } },

  compint: { cards: ['컴파일러(Compiler)', '인터프리터(Interpreter)'],
    cap: '컴파일러는 전체를 한꺼번에 번역해 목적 프로그램을 만들고, 인터프리터는 한 줄씩 번역하며 바로 실행한다',
    draw: function () {
      var s = t(16, 20, '컴파일러', { size: 16, b: 1, c: C.blue });
      s += page(16, 34, 60, 70, {}) + [0, 1, 2, 3].map(function (i) { return line(24, 50 + i * 14, 62, 50 + i * 14, { c: C.sub, w: 2 }); }).join('');
      s += arrow(80, 69, 110, 69) + chip(112, 44, 112, 50, '전체 번역', 'blue', { size: 14 });
      s += arrow(226, 69, 256, 69) + page(258, 34, 60, 70, { fill: C.blueL, c: C.blue }) + t(288, 116, '목적 프로그램', { a: 'm', size: 13, b: 1, c: C.blue });
      s += arrow(322, 69, 350, 69) + t(356, 60, '실행 빠름', { size: 14, b: 1, c: C.green }) + t(356, 82, '번역 느림', { size: 14, c: C.red });
      s += t(356, 104, 'C · JAVA', { size: 13, c: C.sub });
      s += hdiv(16, 464, 134);
      s += t(16, 154, '인터프리터', { size: 16, b: 1, c: C.orange });
      s += page(16, 168, 60, 70, {}) + [0, 1, 2, 3].map(function (i) { return line(24, 184 + i * 14, 62, 184 + i * 14, { c: i === 1 ? C.orange : C.sub, w: i === 1 ? 3 : 2 }); }).join('');
      s += arrow(80, 198, 110, 198) + chip(112, 172, 150, 52, '한 줄 번역 → 실행', 'orange', { size: 14 });
      s += F.route([[186, 226], [186, 246], [96, 246], [96, 212], [80, 212]], { c: C.orange, w: 1.6, head: 8 });
      s += t(282, 188, '목적 프로그램 없음', { size: 14, b: 1 }) + t(282, 210, '번역 빠름 · 실행 느림', { size: 13 }) + t(282, 232, 'BASIC', { size: 13, c: C.sub });
      return F.svg(480, 262, s);
    } },

  translate: { cards: ['언어 번역 과정', '컴파일러(Compiler)'],
    cap: '프로그램이 실행되기까지 — 원시 → (컴파일러) → 목적 → (링커) → 로드 모듈 → (로더) → 실행',
    draw: function () {
      var s = '', nm = [['원시\n프로그램', 'sub'], ['목적\n프로그램', 'blue'], ['로드\n모듈', 'green'], ['실행', 'orange']], tool = ['컴파일러', '링커', '로더'];
      nm.forEach(function (v, i) {
        var x = 12 + i * 120;
        s += box(x, 70, 96, 58, { fill: LIGHT[v[1]], c: C[v[1]], label: v[0], size: 15, ans: i === 1 });
        if (i < 3) {
          s += arrow(x + 98, 99, x + 118, 99, { c: C.ink, w: 2 });
          s += box(x + 66, 26, 84, 28, { fill: '#fff', c: C.ink, r: 14, label: tool[i], size: 14, w: 1.4 });
          s += line(x + 108, 54, x + 108, 90, { c: C.sub, w: 1, dash: '3 3' });
        }
      });
      s += t(60, 150, '사람이 쓴 코드', { a: 'm', size: 13, c: C.sub }) + t(180, 150, '기계어로 번역', { a: 'm', size: 13, c: C.sub }) +
        t(300, 150, '묶어 연결', { a: 'm', size: 13, c: C.sub }) + t(420, 150, '메모리에 올림', { a: 'm', size: 13, c: C.sub });
      s += t(240, 184, '인터프리터는 목적 프로그램을 만들지 않는다', { a: 'm', size: 14, c: C.orange, b: 1, ans: true });
      return F.svg(480, 200, s);
    } },

  /* ─── 정보통신 · 인터넷 ─── */
  tcpip: { cards: ['TCP/IP', '게이트웨이/라우터'],
    cap: 'TCP 는 자료를 조각(패킷)으로 나누고 다시 조립하며 오류를 확인하고, IP 는 주소를 보고 길을 찾는다',
    draw: function () {
      var s = page(16, 70, 58, 72, { fill: C.blueL, c: C.blue }) + t(45, 158, '사진 파일', { a: 'm', size: 13 });
      [0, 1, 2].forEach(function (i) {
        s += box(96, 56 + i * 36, 44, 28, { fill: C.orangeL, c: C.orange, r: 4, label: String(i + 1), size: 14 });
      });
      s += arrow(76, 106, 94, 106, { c: C.sub, w: 1.6, head: 8 });
      var R = [[210, 60], [210, 150], [290, 104], [360, 60], [360, 150]];
      [[0, 2], [1, 2], [2, 3], [2, 4], [0, 3], [1, 4]].forEach(function (e) { s += line(R[e[0]][0], R[e[0]][1], R[e[1]][0], R[e[1]][1], { c: C.grayM, w: 2 }); });
      R.forEach(function (p) { s += F.circle(p[0], p[1], 15, { fill: C.greenL, c: C.green, w: 1.6, label: 'R', size: 13 }); });
      s += arrow(142, 70, 194, 60, { c: C.orange, w: 1.8, head: 8 }) + arrow(142, 106, 194, 146, { c: C.orange, w: 1.8, head: 8 }) + arrow(142, 142, 194, 152, { c: C.orange, w: 1.8, head: 8 });
      s += arrow(376, 64, 410, 96, { c: C.orange, w: 1.8, head: 8 }) + arrow(376, 146, 410, 116, { c: C.orange, w: 1.8, head: 8 });
      s += page(414, 70, 54, 72, { fill: C.blueL, c: C.blue }) + t(441, 158, '다시 조립', { a: 'm', size: 13 });
      s += t(290, 30, 'R = 라우터 (길 찾아 중계)', { a: 'm', size: 13, c: C.green });
      s += box(16, 182, 220, 58, { fill: C.orangeL, c: C.orange }) + t(126, 200, 'TCP', { a: 'm', size: 16, b: 1, halo: false }) + t(126, 222, '나누기 · 조립 · 오류 제어', { a: 'm', size: 13, halo: false });
      s += box(248, 182, 216, 58, { fill: C.greenL, c: C.green }) + t(356, 200, 'IP', { a: 'm', size: 16, b: 1, halo: false }) + t(356, 222, '주소 지정 · 경로 설정', { a: 'm', size: 13, halo: false });
      return F.svg(480, 254, s);
    } },

  ipaddr: { cards: ['IPv4', 'IPv6'],
    cap: 'IPv4 는 32비트(8비트씩 4마디, 점), IPv6 는 128비트(16비트씩 8마디, 콜론) — 주소는 예시',
    draw: function () {
      var s = t(16, 22, 'IPv4 — 32비트 · 10진수', { size: 16, b: 1, c: C.blue });
      ['192', '168', '0', '1'].forEach(function (v, i) {
        var x = 30 + i * 108;
        s += box(x, 38, 86, 38, { fill: C.blueL, c: C.blue, label: v, size: 17 }) + brace(x, x + 86, 84, '8비트', { size: 13 });
        if (i < 3) s += t(x + 97, 66, '.', { a: 'm', size: 26, b: 1 });
      });
      s += t(16, 128, '약 43억 개 → 주소가 모자람', { size: 13, c: C.red });
      s += hdiv(16, 464, 144);
      s += t(16, 166, 'IPv6 — 128비트 · 16진수', { size: 16, b: 1, c: C.green });
      ['2001', '0db8', '85a3', '0000', '0000', '8a2e', '0370', '7334'].forEach(function (v, i) {
        var x = 16 + i * 56;
        s += box(x, 182, 46, 34, { fill: C.greenL, c: C.green, label: v, size: 13, b: 0 });
        if (i < 7) s += t(x + 51, 199, ':', { a: 'm', size: 18, b: 1 });
      });
      s += brace(16, 62, 224, '16비트', { size: 13 }) + t(250, 244, '8마디 × 16비트 = 128비트', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 262, s);
    } },

  dns: { cards: ['도메인 네임'],
    cap: 'DNS — 사람이 치는 도메인 이름을 컴퓨터가 쓰는 IP 주소로 바꿔 준다 (주소는 예시)',
    draw: function () {
      var s = pc(66, 118, {}) + box(12, 146, 108, 30, { fill: '#fff', c: C.sub, label: 'www.school.kr', size: 13, b: 0 });
      s += server(240, 58, { fill: C.orangeL, c: C.orange }) + t(240, 104, 'DNS 서버', { a: 'm', size: 15, b: 1, c: C.orange, ans: true });
      s += server(414, 150, {}) + t(414, 196, '웹 서버', { a: 'm', size: 14, b: 1 }) + t(414, 216, '203.0.113.5', { a: 'm', size: 13, c: C.sub });
      s += arrow(92, 96, 218, 50, { c: C.blue }) + F.num(140, 60, 1, { c: C.blue }) + t(34, 40, '이 이름의 IP는?', { size: 13 });
      s += arrow(222, 80, 96, 116, { c: C.green }) + F.num(160, 110, 2, { c: C.green }) + t(176, 128, '203.0.113.5', { size: 13, b: 1, c: C.green });
      s += arrow(96, 132, 390, 150, { c: C.ink }) + F.num(290, 152, 3, { c: C.ink }) + t(300, 176, 'IP 로 접속', { size: 13 });
      s += t(240, 240, '도메인 이름은 사람이 기억하기 쉬운 주소', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 256, s);
    } },

  url: { cards: ['URL'],
    cap: 'URL — 프로토콜 :// 호스트(도메인) / 경로 (주소는 예시)',
    draw: function () {
      var s = '', part = [['https', 68, 'orange', '프로토콜'], ['://', 34, 'sub', ''], ['www.school.kr', 146, 'blue', '호스트(도메인)'], ['/notice/list.html', 170, 'green', '경로']], x = 30;
      part.forEach(function (p) {
        s += box(x, 40, p[1], 42, { fill: LIGHT[p[2]], c: C[p[2]], r: 0, label: p[0], size: 16 });
        if (p[3]) s += brace(x + 2, x + p[1] - 2, 92, p[3], { size: 14, b: 1, tc: C[p[2]], c: C[p[2]] });
        x += p[1];
      });
      s += t(240, 150, '어떤 약속으로 · 어느 컴퓨터의 · 어느 파일을', { a: 'm', size: 14 });
      return F.svg(480, 170, s);
    } },

  mail: { cards: ['HTTP/FTP/SMTP'],
    cap: '메일은 SMTP 로 보내고 POP3 로 받는다. 웹 문서는 HTTP, 파일은 FTP',
    draw: function () {
      var s = pc(50, 60, {}) + t(50, 92, '보내는 사람', { a: 'm', size: 13 });
      s += server(240, 58, { fill: C.orangeL, c: C.orange }) + t(240, 100, '메일 서버', { a: 'm', size: 13, b: 1 });
      s += pc(430, 60, {}) + t(430, 92, '받는 사람', { a: 'm', size: 13 });
      s += arrow(78, 50, 218, 50, { c: C.blue, w: 2.4 }) + t(148, 34, 'SMTP 보내기', { a: 'm', size: 15, b: 1, c: C.blue });
      s += arrow(262, 50, 402, 50, { c: C.green, w: 2.4 }) + t(332, 34, 'POP3 받기', { a: 'm', size: 15, b: 1, c: C.green });
      s += hdiv(16, 464, 122);
      s += pc(50, 170, {}) + arrow(78, 162, 180, 162, { c: C.purple, w: 2.2, both: true }) + t(129, 146, 'HTTP', { a: 'm', size: 15, b: 1, c: C.purple });
      s += box(184, 140, 50, 44, { fill: C.purpleL, c: C.purple, label: '웹', size: 14 }) + t(129, 196, '웹 문서 전송', { a: 'm', size: 13 });
      s += pc(290, 170, {}) + arrow(318, 162, 400, 162, { c: C.orange, w: 2.2, both: true }) + t(359, 146, 'FTP', { a: 'm', size: 15, b: 1, c: C.orange });
      s += page(404, 138, 40, 48, { fill: C.orangeL, c: C.orange }) + t(359, 196, '파일 전송', { a: 'm', size: 13 });
      return F.svg(480, 214, s);
    } },

  lanwan: { cards: ['LAN/WAN'],
    cap: '통신망의 범위 — LAN(건물·학교) < MAN(도시) < WAN(나라·세계)',
    draw: function () {
      var s = F.circle(240, 132, 116, { fill: C.greenL, c: C.green, w: 1.8 }) + F.circle(240, 150, 80, { fill: C.blueL, c: C.blue, w: 1.8 }) +
        F.circle(240, 170, 42, { fill: C.orangeL, c: C.orange, w: 1.8 });
      s += t(240, 36, 'WAN', { a: 'm', size: 17, b: 1, c: C.green, ans: true }) + t(240, 56, '광역 — 나라·세계', { a: 'm', size: 13 });
      s += t(240, 86, 'MAN', { a: 'm', size: 17, b: 1, c: C.blue }) + t(240, 106, '도시 규모', { a: 'm', size: 13 });
      s += t(240, 162, 'LAN', { a: 'm', size: 17, b: 1, c: C.orange }) + t(240, 182, '건물·학교', { a: 'm', size: 13 });
      return F.svg(480, 262, s);
    } },

  gateway: { cards: ['게이트웨이/라우터'],
    cap: '라우터는 망과 망 사이에서 길을 골라 중계하고, 게이트웨이는 방식이 서로 다른 망을 이어 준다',
    draw: function () {
      function net(cx, cy, lab, col) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="70" ry="34" fill="' + LIGHT[col] + '" stroke="' + C[col] + '" stroke-width="1.6"/>' + t(cx, cy, lab, { a: 'm', size: 14, b: 1, halo: false }); }
      var s = t(16, 22, '라우터 — 경로 설정 · 중계', { size: 15, b: 1, c: C.green });
      s += net(90, 68, '망 A', 'blue') + net(390, 68, '망 B', 'blue');
      s += F.circle(240, 68, 22, { fill: C.greenL, c: C.green, w: 2, label: 'R', size: 16 });
      s += arrow(162, 68, 216, 68, { c: C.green, w: 2 }) + arrow(264, 68, 318, 68, { c: C.green, w: 2 });
      s += hdiv(16, 464, 118);
      s += t(16, 142, '게이트웨이 — 서로 다른 네트워크 연결', { size: 15, b: 1, c: C.orange });
      s += net(90, 190, '방식 X 망', 'blue') + net(390, 190, '방식 Y 망', 'purple');
      s += box(206, 166, 68, 48, { fill: C.orangeL, c: C.orange, label: 'GW', size: 16 });
      s += arrow(162, 190, 204, 190, { c: C.orange, w: 2 }) + arrow(276, 190, 318, 190, { c: C.orange, w: 2 });
      s += t(240, 236, '출입구 — 약속(프로토콜)을 바꿔 전달', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 252, s);
    } },

  osi: { cards: ['OSI 7계층'],
    cap: 'OSI 7계층 — 보낼 때는 7 → 1 로 내려가고, 받을 때는 1 → 7 로 올라간다',
    draw: function () {
      var s = '', nm = ['응용', '표현', '세션', '전송', '네트워크', '데이터링크', '물리'];
      nm.forEach(function (v, i) {
        var y = 32 + i * 30, fill = i < 3 ? C.blueL : (i < 5 ? C.greenL : C.orangeL), c = i < 3 ? C.blue : (i < 5 ? C.green : C.orange);
        s += box(40, y, 150, 26, { fill: fill, c: c, r: 3, w: 1.2 }) + t(58, y + 13, String(7 - i), { a: 'm', size: 14, b: 1, halo: false }) + t(122, y + 13, v, { a: 'm', size: 15, b: 1, halo: false });
        s += box(290, y, 150, 26, { fill: fill, c: c, r: 3, w: 1.2 }) + t(308, y + 13, String(7 - i), { a: 'm', size: 14, b: 1, halo: false }) + t(372, y + 13, v, { a: 'm', size: 15, b: 1, halo: false });
      });
      s += t(115, 18, '보내는 쪽', { a: 'm', size: 14, b: 1 }) + t(365, 18, '받는 쪽', { a: 'm', size: 14, b: 1 });
      s += arrow(24, 40, 24, 232, { c: C.red, w: 2 }) + arrow(456, 232, 456, 40, { c: C.red, w: 2 });
      s += arrow(192, 226, 288, 226, { c: C.ink, w: 2.4 }) + t(240, 250, '전선·전파로 전달', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 262, s);
    } },

  /* ─── 운영체제 · Windows ─── */
  oslayer: { cards: ['운영체제(OS)'],
    cap: '운영체제는 사용자·응용 프로그램과 하드웨어 사이에서 자원을 관리한다 — 제어 프로그램 + 처리 프로그램',
    draw: function () {
      var s = person(56, 44, {}) + t(84, 40, '사용자', { size: 14 });
      s += box(20, 70, 440, 42, { fill: C.greenL, c: C.green }) + t(240, 91, '응용 소프트웨어 — 워드 · 엑셀 · 브라우저', { a: 'm', size: 15, b: 1, halo: false, ans: true });
      s += box(20, 122, 440, 86, { fill: C.blueL, c: C.blue, w: 2.2 }) + t(34, 140, '운영체제 (OS)', { size: 16, b: 1, c: C.blue, halo: false });
      s += t(446, 140, '자원 관리 · 사용 편의', { a: 'e', size: 13, b: 1, halo: false, ans: true });
      s += box(34, 156, 200, 42, { fill: '#fff', c: C.blue, label: '제어 프로그램', size: 15 }) + box(246, 156, 200, 42, { fill: '#fff', c: C.blue, label: '처리 프로그램', size: 15 });
      s += box(20, 218, 440, 42, { fill: C.grayL, c: C.sub }) + t(240, 239, '하드웨어 — CPU · 메모리 · 디스크 · 프린터', { a: 'm', size: 15, b: 1, halo: false });
      s += arrow(470, 86, 470, 244, { c: C.sub, w: 1.4, both: true, head: 8 });
      return F.svg(480, 272, s);
    } },

  preempt: { cards: ['선점형 멀티태스킹', '비선점형 멀티태스킹'],
    cap: '선점형은 운영체제가 CPU 를 회수해 나눠 주고, 비선점형은 프로그램이 스스로 돌려줄 때까지 기다린다',
    draw: function () {
      var s = t(16, 22, '선점형 — 운영체제가 강제로 회수', { size: 15, b: 1, c: C.blue });
      var seq1 = ['A', 'B', 'C', 'A', 'B', 'C', 'A', 'C'], cl = { A: 'blue', B: 'red', C: 'green' };
      seq1.forEach(function (v, i) { s += box(20 + i * 55, 36, 55, 36, { fill: LIGHT[cl[v]], c: C[cl[v]], r: 0, w: 1.2, label: v === 'B' && i > 3 ? 'B 멈춤' : v, size: v === 'B' && i > 3 ? 13 : 15 }); });
      s += t(20, 90, 'B 가 멈춰도 A · C 는 계속 돈다 (한글 Windows 방식)', { size: 13, c: C.green, b: 1 });
      s += hdiv(16, 464, 110);
      s += t(16, 134, '비선점형 — 프로그램이 스스로 반환', { size: 15, b: 1, c: C.orange });
      s += box(20, 148, 110, 36, { fill: C.blueL, c: C.blue, r: 0, w: 1.2, label: 'A', size: 15 }) +
        box(130, 148, 330, 36, { fill: C.redL, c: C.red, r: 0, w: 1.2, label: 'B 가 멈춤 → 돌려주지 않음', size: 14 });
      s += t(20, 206, 'C 는 차례가 오지 않는다 → 전체가 멈춘다', { size: 13, c: C.red, b: 1 });
      s += arrow(20, 226, 460, 226, { c: C.sub, w: 1.4, head: 8 }) + t(460, 244, '시간', { a: 'e', size: 13, c: C.sub });
      return F.svg(480, 256, s);
    } },

  ole: { cards: ['OLE'],
    cap: 'OLE(개체 연결 및 삽입) — 엑셀 표를 워드 문서에 넣는다. 연결로 넣으면 원본을 고칠 때 문서도 바뀐다',
    draw: function () {
      var s = t(80, 22, '엑셀 (원본)', { a: 'm', size: 15, b: 1, c: C.green });
      s += grid(16, 38, [['품목', '수량'], ['볼트', '120'], ['너트', '85']], { cw: [66, 60], rh: 28, head: 1, size: 14 });
      s += box(16, 38, 126, 84, { fill: 'none', c: C.green, w: 2, r: 0 });
      s += t(380, 22, '워드 문서', { a: 'm', size: 15, b: 1, c: C.blue });
      s += page(300, 34, 160, 190, { c: C.blue });
      s += line(316, 58, 440, 58, { c: C.sub, w: 2 }) + line(316, 72, 420, 72, { c: C.sub, w: 2 });
      s += grid(318, 88, [['품목', '수량'], ['볼트', '120'], ['너트', '85']], { cw: [66, 58], rh: 26, head: 1, size: 13 });
      s += line(316, 186, 440, 186, { c: C.sub, w: 2 }) + line(316, 200, 400, 200, { c: C.sub, w: 2 });
      s += arrow(146, 66, 296, 100, { c: C.orange, w: 2.2 }) + t(222, 64, '연결', { a: 'm', size: 15, b: 1, c: C.orange });
      s += arrow(146, 104, 296, 136, { c: C.purple, w: 2.2 }) + t(212, 138, '삽입', { a: 'm', size: 15, b: 1, c: C.purple });
      s += t(16, 164, '연결 — 원본을 고치면', { size: 13, c: C.orange, b: 1 }) + t(16, 184, '문서 속 표도 바뀐다', { size: 13, c: C.orange });
      s += t(16, 212, '삽입 — 문서 안에 넣어 둠', { size: 13, c: C.purple, b: 1 });
      return F.svg(480, 240, s);
    } },

  shortcut: { cards: ['바로가기 아이콘'],
    cap: '바로가기(.lnk, 화살표 표시)는 원본을 가리키는 연결일 뿐 — 지워도 원본은 그대로다',
    draw: function () {
      function icon(x, y, lab, sc) {
        var o = page(x, y, 46, 56, { fill: C.greenL, c: C.green }) + t(x + 23, y + 32, 'X', { a: 'm', size: 18, b: 1, c: C.green, halo: false });
        if (sc) o += box(x - 4, y + 38, 22, 22, { fill: '#fff', c: C.ink, r: 3, w: 1.4 }) + F.route([[x + 2, y + 54], [x + 2, y + 45], [x + 12, y + 45]], { c: C.blue, w: 2, head: 7 });
        return o + t(x + 23, y + 76, lab, { a: 'm', size: 13 });
      }
      var s = t(16, 22, '바탕화면', { size: 14, b: 1, c: C.sub }) + t(300, 22, 'D:\\자료 폴더', { size: 14, b: 1, c: C.sub });
      s += icon(40, 40, '보고서.lnk', true) + icon(320, 40, '보고서.xlsx', false);
      s += arrow(96, 68, 310, 68, { c: C.blue, w: 1.8, dash: '6 4' }) + t(200, 56, '원본을 가리킴', { a: 'm', size: 13, c: C.blue });
      s += hdiv(16, 464, 140);
      s += cross(63, 170) + t(90, 170, '바로가기를 지우면', { size: 14 });
      s += check(343, 170) + t(360, 170, '원본은 그대로', { size: 14, b: 1, c: C.green });
      s += t(240, 208, '원본을 지우면 바로가기는 갈 곳이 없어진다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 226, s);
    } },

  recycle: { cards: ['휴지통'],
    cap: '휴지통 — 지운 파일을 잠시 보관해 되살릴 수 있다. USB·네트워크 드라이브·Shift+Delete 는 바로 사라진다',
    draw: function () {
      function bin(x, y) {
        return F.poly([[x, y], [x + 50, y], [x + 44, y + 58], [x + 6, y + 58]], { close: 1, fill: C.blueL, c: C.blue, w: 1.8 }) +
          line(x - 6, y, x + 56, y, { c: C.blue, w: 3 }) + line(x + 18, y + 12, x + 18, y + 48, { c: C.blue, w: 1.4 }) + line(x + 32, y + 12, x + 32, y + 48, { c: C.blue, w: 1.4 });
      }
      var s = page(30, 40, 46, 58, {}) + t(53, 114, 'C: 의 파일', { a: 'm', size: 13 });
      s += arrow(84, 66, 178, 66, { c: C.ink }) + t(131, 52, 'Delete', { a: 'm', size: 14, b: 1 });
      s += bin(190, 42) + t(215, 118, '휴지통', { a: 'm', size: 14, b: 1, c: C.blue });
      s += F.route([[216, 36], [216, 22], [53, 22], [53, 36]], { c: C.green, w: 2, head: 8 }) + t(135, 12, '복원', { a: 'm', size: 14, b: 1, c: C.green });
      s += arrow(252, 66, 340, 66, { c: C.sub, w: 1.6 }) + t(296, 52, '비우기', { a: 'm', size: 13, c: C.sub }) + t(396, 66, '완전 삭제', { a: 'm', size: 14, b: 1, c: C.red });
      s += hdiv(16, 464, 140);
      s += t(16, 164, '휴지통에 안 남는 경우', { size: 15, b: 1, c: C.red });
      [['USB 메모리', 16, 96], ['네트워크 드라이브', 118, 136], ['Shift + Delete', 260, 116], ['DOS 명령', 382, 82]].forEach(function (v) {
        s += box(v[1], 180, v[2], 34, { fill: C.redL, c: C.red, label: v[0], size: 13 });
      });
      s += t(240, 234, '→ 곧바로 완전 삭제', { a: 'm', size: 13, c: C.red });
      return F.svg(480, 262, F.g(s, { y: 12 }));
    } },

  registry: { cards: ['레지스트리(Registry)'],
    cap: '레지스트리 — Windows 설정을 나무 모양(계층형)으로 저장한 데이터베이스, regedit 로 연다',
    draw: function () {
      var s = t(16, 24, '📁 컴퓨터', { size: 15, b: 1 });
      var K = ['HKEY_CLASSES_ROOT', 'HKEY_CURRENT_USER', 'HKEY_LOCAL_MACHINE', 'HKEY_USERS', 'HKEY_CURRENT_CONFIG'];
      K.forEach(function (k, i) {
        var y = 52 + i * 30;
        s += line(26, y - 16, 26, y, { c: C.grayM, w: 1.4 }) + line(26, y, 42, y, { c: C.grayM, w: 1.4 }) + t(48, y, '📁 ' + k, { size: 13, b: i === 1, c: i === 1 ? C.blue : C.ink });
      });
      s += line(62, 60, 62, 206, { c: C.blue, w: 1.4 });
      s += line(62, 206, 80, 206, { c: C.blue, w: 1.4 }) + t(86, 206, '📁 Control Panel', { size: 13, c: C.blue });
      s += line(98, 216, 98, 234, { c: C.blue, w: 1.4 }) + line(98, 234, 114, 234, { c: C.blue, w: 1.4 }) + t(120, 234, '📁 Desktop', { size: 13, c: C.blue });
      s += box(270, 196, 196, 54, { fill: C.blueL, c: C.blue, r: 4 }) + t(282, 212, '이름 = 값', { size: 13, b: 1, halo: false }) + t(282, 234, 'Wallpaper = 사진.jpg', { size: 13, halo: false });
      s += arrow(210, 234, 266, 228, { c: C.blue, w: 1.4, head: 8 });
      s += box(300, 30, 164, 70, { fill: C.grayL, c: C.sub }) + t(382, 52, '계층형 DB', { a: 'm', size: 15, b: 1, halo: false }) + t(382, 78, 'regedit 로 편집', { a: 'm', size: 13, halo: false });
      return F.svg(480, 264, s);
    } },

  /* ─── 멀티미디어 ─── */
  bitvec: { cards: ['비트맵(Bitmap)', '벡터(Vector)'],
    cap: '같은 원을 크게 키우면 — 비트맵(점의 모임)은 계단이 보이고, 벡터(수식)는 매끈하다',
    draw: function () {
      var s = t(118, 22, '비트맵 — 픽셀(점)', { a: 'm', size: 15, b: 1, c: C.orange }) + t(362, 22, '벡터 — 점·선 수식', { a: 'm', size: 15, b: 1, c: C.blue }) + divider(240, 12, 236);
      var cx = 118, cy = 118, r = 72, g = 16;
      for (var y = cy - r; y < cy + r; y += g) for (var x = cx - r; x < cx + r; x += g) {
        var dx = x + g / 2 - cx, dy = y + g / 2 - cy;
        if (Math.sqrt(dx * dx + dy * dy) < r) s += box(x, y, g, g, { fill: C.orange, c: '#fff', r: 0, w: 0.8 });
      }
      s += F.circle(362, 118, 72, { fill: C.blueL, c: C.blue, w: 3 });
      [[362, 46], [434, 118], [362, 190], [290, 118]].forEach(function (p) { s += box(p[0] - 5, p[1] - 5, 10, 10, { fill: '#fff', c: C.blue, r: 0, w: 1.6 }); });
      s += t(118, 214, '확대하면 계단 · 사진에 알맞음', { a: 'm', size: 13 }) + t(118, 234, 'BMP · JPG · GIF · PNG', { a: 'm', size: 13, c: C.sub });
      s += t(362, 214, '확대해도 선명 · 로고·글꼴', { a: 'm', size: 13 }) + t(362, 234, 'WMF · AI · SVG', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 250, s);
    } },

  gfxtech: { cards: ['그래픽 기법'],
    cap: '안티앨리어싱은 계단 가장자리에 중간색을 넣어 부드럽게, 모핑은 한 모양을 다른 모양으로 서서히 바꾼다',
    draw: function () {
      var s = t(118, 22, '안티앨리어싱', { a: 'm', size: 15, b: 1, c: C.blue }) + t(362, 22, '모핑', { a: 'm', size: 15, b: 1, c: C.purple }) + divider(240, 12, 210);
      function edge(x0, y0, soft) {
        var o = '', g = 16;
        for (var i = 0; i < 6; i++) for (var j = 0; j < 6; j++) {
          var inside = j >= 5 - i, near = j === 4 - i;
          var fill = inside ? C.ink : (soft && near ? '#9ca3af' : '#fff');
          o += box(x0 + i * g, y0 + j * g, g, g, { fill: fill, c: C.edge, r: 0, w: 0.6 });
        }
        return o;
      }
      s += edge(20, 44, false) + edge(128, 44, true) + t(68, 160, '계단', { a: 'm', size: 13, c: C.red }) + t(176, 160, '중간색 넣음', { a: 'm', size: 13, c: C.green });
      s += arrow(118, 92, 128, 92, { c: C.sub, w: 1.2, head: 6 });
      s += F.circle(290, 92, 30, { fill: C.purpleL, c: C.purple, w: 2 });
      s += box(338, 64, 56, 56, { fill: C.purpleL, c: C.purple, w: 2, r: 18 });
      s += box(412, 64, 56, 56, { fill: C.purpleL, c: C.purple, w: 2, r: 2 });
      s += arrow(322, 150, 440, 150, { c: C.purple, w: 1.8 }) + t(380, 172, '형상이 서서히 변한다', { a: 'm', size: 13 });
      s += t(118, 196, '디더링 · 렌더링 · 모델링도 그래픽 기법', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 214, s);
    } },

  sound: { cards: ['사운드 파일 형식'],
    cap: 'WAV 는 소리를 그대로(무압축), MIDI 는 연주 정보(악보)만, MP3 는 손실 압축',
    draw: function () {
      var s = '';
      function wave(x0, y0, w, amp) { var p = []; for (var i = 0; i <= 60; i++) p.push([x0 + i * w / 60, y0 + amp * Math.sin(i * 0.9) * Math.sin(i * 0.13 + 0.4)]); return F.poly(p, { c: C.blue, w: 2 }); }
      s += t(16, 42, 'WAV', { size: 17, b: 1, c: C.blue }) + box(96, 18, 200, 48, { fill: C.blueL, c: C.blue, r: 4 }) + wave(104, 42, 184, 18);
      s += t(308, 34, '소리를 그대로 · 무압축', { size: 13 }) + t(308, 54, '파일이 크다', { size: 13, c: C.sub });
      s += t(16, 110, 'MIDI', { size: 17, b: 1, c: C.green }) + box(96, 86, 200, 48, { fill: C.greenL, c: C.green, r: 4 });
      for (var k = 0; k < 5; k++) s += line(104, 94 + k * 8, 288, 94 + k * 8, { c: C.green, w: 0.8 });
      [[130, 118], [170, 110], [210, 102], [250, 114]].forEach(function (p) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="6" ry="4.5" fill="' + C.ink + '"/>' + line(p[0] + 6, p[1], p[0] + 6, p[1] - 22, { c: C.ink, w: 1.6 }); });
      s += t(308, 100, '연주 정보(악보) · 아주 작다', { size: 13 }) + t(308, 122, '사람 목소리 ✗', { size: 14, b: 1, c: C.red });
      s += t(16, 178, 'MP3', { size: 17, b: 1, c: C.orange }) + box(96, 158, 110, 40, { fill: C.orangeL, c: C.orange, r: 4 }) + wave(102, 178, 98, 12);
      s += t(308, 170, '손실 압축 · 작다', { size: 13 }) + t(308, 190, 'MPEG-1 Layer 3', { size: 13, c: C.sub });
      return F.svg(480, 214, s);
    } },

  codec: { cards: ['코덱(Codec)'],
    cap: '코덱 = 압축(Co·mpress) + 복원(Dec·ompress) — 작게 만들어 보내고, 받는 쪽에서 되살려 재생한다',
    draw: function () {
      var s = box(12, 50, 84, 64, { fill: C.blueL, c: C.blue, label: '원본\n영상', size: 15 });
      s += arrow(98, 82, 124, 82) + chip(126, 58, 96, 48, '압축', 'orange', { size: 15 }) + t(174, 124, '인코더', { a: 'm', size: 13, c: C.sub });
      s += arrow(224, 82, 250, 82) + box(252, 64, 44, 36, { fill: C.orangeL, c: C.orange, r: 3, label: '작음', size: 13 });
      s += arrow(298, 82, 324, 82) + chip(326, 58, 70, 48, '복원', 'green', { size: 15 }) + t(361, 124, '디코더', { a: 'm', size: 13, c: C.sub });
      s += arrow(398, 82, 418, 82) + box(420, 56, 48, 52, { fill: C.greenL, c: C.green, r: 4 }) + F.poly([[438, 70], [438, 94], [456, 82]], { close: 1, fill: C.green, c: C.green, w: 1 });
      s += t(274, 30, '전송 · 저장', { a: 'm', size: 13, c: C.sub });
      s += t(240, 160, '압축 방식이 맞는 코덱이 있어야 재생된다', { a: 'm', size: 14 });
      return F.svg(480, 180, s);
    } },

  stream: { cards: ['스트리밍(Streaming)'],
    cap: '다운로드는 다 받아야 재생하고, 스트리밍은 받으면서 바로 재생한다',
    draw: function () {
      var s = t(16, 24, '내려받아 재생', { size: 15, b: 1 });
      s += box(16, 38, 380, 26, { fill: C.blueL, c: C.blue, r: 13 }) + t(410, 51, '100%', { size: 14, b: 1, c: C.blue });
      s += t(16, 86, '끝까지 받은 뒤에야 ▶', { size: 13, c: C.sub });
      s += hdiv(16, 464, 108);
      s += t(16, 132, '스트리밍', { size: 15, b: 1, c: C.green });
      s += box(16, 146, 380, 26, { fill: '#fff', c: C.grayM, r: 13 }) + box(16, 146, 160, 26, { fill: C.greenL, c: C.green, r: 13 });
      s += F.circle(120, 159, 11, { fill: C.green, c: C.green, w: 1 }) + F.poly([[116, 153], [116, 165], [126, 159]], { close: 1, fill: '#fff', c: '#fff', w: 1 });
      s += callout(170, 172, 214, 200, '받은 만큼(버퍼) 먼저 재생', { size: 13 });
      return F.svg(480, 220, s);
    } },

  /* ─── 정보 보안 ─── */
  cia: { cards: ['정보 보안 3요소'],
    cap: '정보 보안 3요소 — 기밀성(허락된 사람만) · 무결성(바뀌지 않음) · 가용성(필요할 때 쓸 수 있음)',
    draw: function () {
      var A = [240, 40], B = [80, 206], D = [400, 206];
      var s = F.poly([A, B, D], { close: 1, fill: C.grayL, c: C.sub, w: 1.6 }) + t(240, 150, '정보 보안', { a: 'm', size: 16, b: 1, c: C.sub });
      s += F.circle(A[0], A[1], 22, { fill: C.blueL, c: C.blue, w: 2 }) + lockI(A[0], A[1] + 2, C.blue);
      s += F.circle(B[0], B[1], 22, { fill: C.greenL, c: C.green, w: 2 }) + check(B[0], B[1], C.green);
      s += F.circle(D[0], D[1], 22, { fill: C.orangeL, c: C.orange, w: 2 }) + F.circle(D[0], D[1], 12, { fill: '#fff', c: C.orange, w: 2 }) + line(D[0], D[1], D[0], D[1] - 8, { c: C.orange, w: 2 }) + line(D[0], D[1], D[0] + 6, D[1], { c: C.orange, w: 2 });
      s += t(272, 34, '기밀성', { size: 16, b: 1, c: C.blue }) + t(272, 56, '허락된 사람만 본다', { size: 13 });
      s += t(80, 244, '무결성', { a: 'm', size: 16, b: 1, c: C.green }) + t(80, 264, '바뀌지 않았다', { a: 'm', size: 13 });
      s += t(400, 244, '가용성', { a: 'm', size: 16, b: 1, c: C.orange }) + t(400, 264, '필요할 때 쓸 수 있다', { a: 'm', size: 13 });
      return F.svg(480, 280, s);
    } },

  malware: { cards: ['컴퓨터 바이러스', '웜(Worm)', '트로이 목마', '스파이웨어'],
    cap: '악성 코드 네 가지 — 무엇을 노리고 어떻게 퍼지는지로 구분한다',
    draw: function () {
      function bug(x, y) {
        return F.circle(x, y, 7, { fill: C.red, c: C.red, w: 1 }) + line(x - 11, y - 5, x + 11, y + 5, { c: C.red, w: 1.6 }) + line(x - 11, y + 5, x + 11, y - 5, { c: C.red, w: 1.6 }) + line(x, y - 11, x, y + 11, { c: C.red, w: 1.6 });
      }
      var s = divider(240, 12, 272) + hdiv(16, 464, 142);
      /* 바이러스 */
      s += t(24, 24, '바이러스', { size: 16, b: 1, c: C.red, ans: true });
      s += page(40, 44, 44, 54, {}) + bug(62, 92) + page(150, 44, 44, 54, {}) + bug(172, 92) + arrow(88, 70, 146, 70, { c: C.red, w: 1.6, head: 8 });
      s += t(118, 124, '다른 파일에 붙어 감염', { a: 'm', size: 13 });
      /* 웜 */
      s += t(258, 24, '웜', { size: 16, b: 1, c: C.red, ans: true });
      s += pc(290, 70, {}) + pc(370, 50, {}) + pc(440, 96, {}) + bug(290, 60) + bug(370, 40) + bug(440, 86);
      s += arrow(314, 60, 346, 48, { c: C.red, w: 1.6, head: 8 }) + arrow(394, 52, 424, 78, { c: C.red, w: 1.6, head: 8 });
      s += t(362, 124, '스스로 복제 · 네트워크로 확산', { a: 'm', size: 13 });
      /* 트로이 목마 */
      s += t(24, 166, '트로이 목마', { size: 16, b: 1, c: C.red, ans: true });
      s += box(56, 186, 90, 52, { fill: C.greenL, c: C.green, r: 6, label: '무료 게임', size: 14 }) + bug(136, 230);
      s += t(118, 258, '정상 프로그램인 척 · 복제 ✗', { a: 'm', size: 13 });
      /* 스파이웨어 */
      s += t(258, 166, '스파이웨어', { size: 16, b: 1, c: C.red, ans: true });
      s += pc(300, 214, {}) + person(430, 214, { c: C.red, fill: C.redL });
      s += arrow(326, 206, 410, 206, { c: C.red, w: 1.8, dash: '5 4', head: 8 }) + box(346, 186, 44, 18, { fill: '#fff', c: C.red, r: 3, label: '정보', size: 12 });
      s += t(362, 258, '몰래 정보를 모아 보냄', { a: 'm', size: 13 });
      return F.svg(480, 278, s);
    } },

  firewall: { cards: ['방화벽(Firewall)'],
    cap: '방화벽 — 밖에서 들어오는 불법 침입은 막지만, 안에서 밖으로 새어 나가는 정보는 막기 어렵다',
    draw: function () {
      var s = t(80, 22, '내부망', { a: 'm', size: 15, b: 1, c: C.blue }) + t(400, 22, '인터넷(외부)', { a: 'm', size: 15, b: 1, c: C.red });
      s += pc(60, 76, {}) + pc(110, 136, {}) + pc(56, 188, {});
      for (var r = 0; r < 9; r++) for (var c = 0; c < 2; c++) {
        var off = r % 2 ? 14 : 0;
        s += box(214 + c * 28 - off + (r % 2 ? 14 : 0), 34 + r * 22, 28, 22, { fill: C.orangeL, c: C.orange, r: 0, w: 1 });
      }
      s += t(242, 244, '방화벽', { a: 'm', size: 15, b: 1, c: C.orange });
      s += person(420, 90, { c: C.red, fill: C.redL });
      s += arrow(396, 84, 276, 84, { c: C.red, w: 2.4 }) + cross(292, 64) + t(340, 60, '침입 차단', { a: 'm', size: 14, b: 1, c: C.red });
      s += arrow(136, 150, 420, 170, { c: C.purple, w: 2, dash: '6 4' }) + t(340, 196, '안 → 밖 유출은', { a: 'm', size: 13, c: C.purple }) + t(340, 216, '막기 어렵다', { a: 'm', size: 13, b: 1, c: C.purple });
      return F.svg(480, 260, s);
    } },

  phish: { cards: ['피싱(Phishing)', '파밍(Pharming)'],
    cap: '피싱은 가짜 메일·문자의 링크로, 파밍은 DNS 를 조작해 바른 주소를 쳐도 가짜 사이트로 끌고 간다',
    draw: function () {
      function fake(x, y) { return box(x, y, 104, 56, { fill: C.redL, c: C.red, w: 2 }) + t(x + 52, y + 18, '가짜 은행', { a: 'm', size: 14, b: 1, c: C.red, halo: false }) + t(x + 52, y + 40, '비밀번호 입력', { a: 'm', size: 12, halo: false }); }
      var s = t(16, 22, '피싱 — 가짜 메일의 링크', { size: 15, b: 1 });
      s += box(20, 40, 150, 56, { fill: '#fff', c: C.ink, r: 4 }) + F.poly([[20, 40], [95, 72], [170, 40]], { c: C.ink, w: 1.4 });
      s += t(95, 86, '[은행] 확인하세요 ▶', { a: 'm', size: 12, b: 1, c: C.blue });
      s += arrow(176, 68, 346, 68, { c: C.red, w: 2 }) + t(260, 56, '링크를 누름', { a: 'm', size: 13 }) + fake(352, 40);
      s += hdiv(16, 464, 118);
      s += t(16, 142, '파밍 — 주소를 제대로 쳐도', { size: 15, b: 1 });
      s += box(20, 160, 140, 34, { fill: '#fff', c: C.sub, label: 'www.bank.com', size: 13, b: 0 });
      s += arrow(162, 177, 206, 177, { c: C.ink }) + server(236, 180, { fill: C.redL, c: C.red, led: C.red }) + t(236, 222, 'DNS 조작됨', { a: 'm', size: 13, b: 1, c: C.red });
      s += arrow(260, 177, 346, 177, { c: C.red, w: 2 }) + fake(352, 150);
      return F.svg(480, 240, s);
    } },

  sniff: { cards: ['스니핑 / 스푸핑'],
    cap: '스니핑은 오가는 자료를 몰래 엿보는 것, 스푸핑은 주소·정보를 속여 남인 척하는 것',
    draw: function () {
      var s = t(16, 22, '스니핑 — 엿보기', { size: 15, b: 1, c: C.orange });
      s += pc(50, 66, {}) + pc(430, 66, {}) + t(50, 96, 'A', { a: 'm', b: 1 }) + t(430, 96, 'B', { a: 'm', b: 1 });
      s += line(78, 58, 402, 58, { c: C.ink, w: 2.4 }) + box(150, 46, 40, 22, { fill: '#fff', c: C.blue, r: 3, label: '자료', size: 12 });
      s += person(260, 106, { c: C.orange, fill: C.orangeL }) + line(260, 86, 260, 62, { c: C.orange, w: 1.6, dash: '4 3' });
      s += F.circle(282, 84, 9, { fill: 'none', c: C.orange, w: 2 }) + line(288, 91, 296, 99, { c: C.orange, w: 3 });
      s += hdiv(16, 464, 132);
      s += t(16, 156, '스푸핑 — 속이기', { size: 15, b: 1, c: C.purple });
      s += pc(50, 200, {}) + t(50, 230, 'A', { a: 'm', b: 1 });
      s += person(260, 206, { c: C.purple, fill: C.purpleL }) + box(236, 172, 48, 20, { fill: '#fff', c: C.purple, r: 3, label: '나는 B', size: 12 });
      s += arrow(78, 192, 238, 196, { c: C.purple, w: 2 }) + t(158, 180, 'B 인 줄 알고 보냄', { a: 'm', size: 12 });
      s += pc(430, 200, {}) + t(430, 230, '진짜 B', { a: 'm', size: 13, b: 1 }) + cross(372, 196, C.sub);
      return F.svg(480, 248, s);
    } },

  ddos: { cards: ['DDoS'],
    cap: 'DDoS(분산 서비스 거부) — 감염된 여러 컴퓨터가 한 서버에 한꺼번에 요청을 쏟아부어 마비시킨다',
    draw: function () {
      var s = person(40, 130, { c: C.red, fill: C.redL }) + t(40, 160, '공격자', { a: 'm', size: 13, b: 1, c: C.red });
      var Z = [[160, 40], [160, 96], [160, 152], [160, 208], [240, 68], [240, 180]];
      Z.forEach(function (p) {
        s += line(56, 126, p[0] - 22, p[1] - 6, { c: C.red, w: 1, dash: '3 3' }) + pc(p[0], p[1], { fill: C.redL, c: C.red });
        s += arrow(p[0] + 24, p[1] - 8, 378, 124, { c: C.orange, w: 1.6, head: 8 });
      });
      s += t(200, 246, '감염된 좀비 PC 들', { a: 'm', size: 13, c: C.red });
      s += server(410, 124, { fill: C.grayL, c: C.ink, led: C.red }) + t(410, 172, '서버 마비', { a: 'm', size: 15, b: 1, c: C.red });
      s += F.poly([[392, 80], [402, 92], [396, 94], [408, 108]], { c: C.red, w: 2.4 }) + F.poly([[428, 80], [420, 92], [426, 94], [414, 108]], { c: C.red, w: 2.4 });
      return F.svg(480, 262, s);
    } },

  crypto: { cards: ['대칭키 / 공개키'],
    cap: '대칭키는 같은 열쇠로 잠그고 연다(빠름·DES). 공개키는 받는 사람의 공개키로 잠그고 그 사람의 개인키로만 연다(RSA)',
    draw: function () {
      var s = t(16, 22, '대칭키(비밀키) — 열쇠 1개를 둘이 나눠 가짐', { size: 15, b: 1, c: C.blue });
      s += person(40, 72, {}) + person(440, 72, {}) + t(40, 98, '보냄', { a: 'm', size: 13 }) + t(440, 98, '받음', { a: 'm', size: 13 });
      s += keyI(74, 60, C.blue) + lockI(200, 66, C.blue) + arrow(222, 66, 262, 66, { c: C.sub, w: 1.6, head: 8 }) + lockI(290, 66, C.blue, true) + keyI(340, 60, C.blue);
      s += t(240, 104, '같은 키 · 빠름 · DES', { a: 'm', size: 13, c: C.blue });
      s += hdiv(16, 464, 124);
      s += t(16, 148, '공개키(비대칭) — 공개키 · 개인키 2개', { size: 15, b: 1, c: C.green });
      s += person(40, 200, {}) + person(440, 200, {}) + t(40, 226, '보냄', { a: 'm', size: 13 }) + t(440, 226, '받음', { a: 'm', size: 13 });
      s += keyI(74, 186, C.green) + t(92, 170, '받는 사람의 공개키', { a: 'm', size: 12, c: C.green });
      s += lockI(200, 194, C.green) + arrow(222, 194, 262, 194, { c: C.sub, w: 1.6, head: 8 }) + lockI(290, 194, C.green, true);
      s += keyI(340, 186, C.red) + t(358, 170, '받는 사람의 개인키', { a: 'm', size: 12, c: C.red });
      s += t(240, 238, '키가 다름 · 느림 · RSA', { a: 'm', size: 13, c: C.green });
      return F.svg(480, 256, s);
    } },

  /* ─── PC 관리 ─── */
  defrag: { cards: ['디스크 조각 모음', '디스크 정리'],
    cap: '디스크 정리는 필요 없는 파일을 지워 공간을, 조각 모음은 흩어진 조각을 모아 속도를 얻는다',
    draw: function () {
      function row(x, y, arr) {
        var o = '', col = { A: C.blue, a: C.blueL, J: C.grayM, B: C.green, _: '#fff' };
        arr.split('').forEach(function (k, i) { o += box(x + i * 24, y, 24, 26, { fill: k === 'A' ? C.blueL : (k === 'B' ? C.greenL : col[k]), c: k === '_' ? C.edge : (k === 'J' ? C.sub : (k === 'A' ? C.blue : C.green)), r: 0, w: 1 }); });
        return o;
      }
      var s = t(118, 22, '디스크 정리', { a: 'm', size: 16, b: 1, c: C.orange }) + t(362, 22, '조각 모음', { a: 'm', size: 16, b: 1, c: C.blue }) + divider(240, 12, 250);
      s += row(22, 44, 'AJBJAJ_BJ') + arrow(118, 80, 118, 108, { c: C.sub, w: 1.6 }) + row(22, 112, 'A_B_A__B_');
      s += box(40, 150, 20, 14, { fill: C.grayM, c: C.sub, r: 0, w: 1 }) + t(66, 157, '= 임시 파일·휴지통', { size: 13, c: C.sub });
      s += t(118, 186, '필요 없는 파일 삭제', { a: 'm', size: 13 }) + t(118, 212, '빈 공간 ↑', { a: 'm', size: 16, b: 1, c: C.orange, ans: true });
      s += row(262, 44, 'A_B_A__B_') + arrow(362, 80, 362, 108, { c: C.sub, w: 1.6 }) + row(262, 112, 'AABB_____');
      s += t(362, 186, '흩어진 조각을 모음', { a: 'm', size: 13 }) + t(362, 212, '읽는 속도 ↑', { a: 'm', size: 16, b: 1, c: C.blue, ans: true });
      s += t(362, 240, '공간은 늘지 않음 · SSD 는 불필요', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 258, s);
    } },

  restore: { cards: ['시스템 복원'],
    cap: '시스템 복원 — 문제가 생기기 전의 복원 지점으로 시스템만 되돌린다. 내 문서 파일은 그대로',
    draw: function () {
      var s = arrow(20, 70, 462, 70, { c: C.sub, w: 1.6, head: 9 }) + t(462, 90, '시간', { a: 'e', size: 13, c: C.sub });
      s += F.circle(90, 70, 10, { fill: C.green, c: C.green, w: 1 }) + t(90, 40, '복원 지점 (정상)', { a: 'm', size: 14, b: 1, c: C.green });
      s += F.circle(250, 70, 10, { fill: C.orange, c: C.orange, w: 1 }) + t(250, 40, '프로그램 설치', { a: 'm', size: 13 });
      s += F.circle(390, 70, 10, { fill: C.red, c: C.red, w: 1 }) + t(390, 40, '문제 발생', { a: 'm', size: 14, b: 1, c: C.red });
      s += F.route([[390, 84], [390, 118], [90, 118], [90, 86]], { c: C.green, w: 2.4 }) + t(240, 134, '되돌리기', { a: 'm', size: 14, b: 1, c: C.green });
      s += box(20, 158, 214, 60, { fill: C.greenL, c: C.green }) + t(127, 176, '시스템 파일 · 설정', { a: 'm', size: 14, b: 1, halo: false }) + t(127, 198, '예전으로 돌아감', { a: 'm', size: 13, halo: false });
      s += box(246, 158, 214, 60, { fill: C.blueL, c: C.blue }) + t(353, 176, '내 문서 · 사진', { a: 'm', size: 14, b: 1, halo: false }) + t(353, 198, '그대로 남음', { a: 'm', size: 13, halo: false });
      return F.svg(480, 234, s);
    } },

  boot: { cards: ['BIOS'],
    cap: '부팅 — 전원을 켜면 BIOS 가 하드웨어를 점검(POST)하고 부팅 순서대로 운영체제를 불러온다. 설정은 CMOS 에',
    draw: function () {
      var s = '', st = [['전원 ON', 'sub'], ['BIOS\nPOST 점검', 'orange'], ['부팅 순서\nSSD → USB', 'blue'], ['운영체제\n불러옴', 'green']];
      st.forEach(function (v, i) {
        var x = 12 + i * 118;
        s += box(x, 40, 100, 62, { fill: LIGHT[v[1]], c: C[v[1]], label: v[0], size: 14 });
        if (i < 3) s += arrow(x + 102, 71, x + 116, 71, { c: C.ink, w: 2, head: 8 });
      });
      s += box(130, 140, 100, 48, { fill: C.purpleL, c: C.purple, label: 'CMOS', size: 15 }) + line(180, 104, 180, 138, { c: C.purple, w: 1.6, dash: '4 3' });
      s += t(244, 156, '날짜·시간 · 부팅 순서 등', { size: 13 }) + t(244, 176, '설정을 저장 (배터리로 유지)', { size: 13 });
      s += t(16, 22, 'BIOS 는 ROM 안에 있다', { size: 13, c: C.sub });
      return F.svg(480, 206, s);
    } },

  /* ═════════════ 스프레드시트 일반 ═════════════ */

  /* ─── 입력 · 편집 ─── */
  align: { cards: ['문자 데이터', '숫자 데이터', '날짜 데이터'],
    cap: '입력하면 저절로 — 문자는 왼쪽, 숫자·날짜는 오른쪽. 숫자 앞에 \' 를 붙이면 문자가 된다',
    draw: function () {
      var R = [[{ v: '기계과', a: 's' }, '문자 → 왼쪽', C.blue], [{ v: '1234', a: 'e' }, '숫자 → 오른쪽', C.green],
        [{ v: '2024-10-31', a: 'e' }, '날짜도 숫자 → 오른쪽', C.green], [{ v: '0012', a: 's' }, "'0012 로 입력 → 문자(왼쪽)", C.blue],
        [{ v: '1/2', a: 'e' }, '0 1/2 로 입력 → 분수', C.orange]];
      var s = t(16, 20, '셀에 보이는 모습', { size: 14, b: 1, c: C.sub });
      s += sheet(16, 34, R.map(function (r) { return [r[0]]; }), { cw: 170, rh: 36, size: 16 });
      R.forEach(function (r, i) { s += t(236, 34 + 26 + i * 36 + 18, r[1], { size: 15, b: 1, c: r[2] }); });
      s += F.poly([[45, 170], [54, 170], [45, 179]], { close: 1, fill: C.green, c: C.green, w: 1 });
      return F.svg(480, 250, s);
    } },

  fill: { cards: ['채우기 핸들'],
    cap: '채우기 핸들(셀 오른쪽 아래 점)을 끌면 — 숫자 하나는 복사, Ctrl 을 누르면 1씩 증가, 문자+숫자·날짜는 증가',
    draw: function () {
      var s = '', col = [['숫자 하나', ['5', '5', '5', '5'], '복사', C.sub], ['숫자 + Ctrl', ['5', '6', '7', '8'], '1씩 증가', C.blue],
        ['문자 + 숫자', ['1반', '2반', '3반', '4반'], '숫자만 증가', C.green], ['날짜', ['10-01', '10-02', '10-03', '10-04'], '하루씩 증가', C.orange]];
      col.forEach(function (c, i) {
        var x = 18 + i * 116;
        s += t(x + 44, 22, c[0], { a: 'm', size: 14, b: 1 });
        c[1].forEach(function (v, k) {
          s += box(x, 38 + k * 34, 88, 34, { fill: k ? '#fff' : C.blueL, c: k ? C.grayM : C.blue, r: 0, w: k ? 1.2 : 2, label: v, size: 15, b: !k });
        });
        s += box(x + 83, 67, 9, 9, { fill: C.ink, c: '#fff', r: 0, w: 1 });
        s += box(x, 72, 88, 102, { fill: 'none', c: C.ink, w: 1.4, r: 0, dash: '5 4' });
        s += t(x + 44, 196, c[2], { a: 'm', size: 15, b: 1, c: c[3] });
      });
      s += callout(107, 71, 104, 226, '채우기 핸들', { a: 'm', size: 13, c: C.ink });
      return F.svg(480, 244, s);
    } },

  enter: { cards: ['한 셀 여러 줄', '여러 셀 같은 값'],
    cap: 'Alt+Enter 는 한 셀 안에서 줄 바꾸기, Ctrl+Enter 는 선택한 여러 셀에 같은 값을 한 번에 넣기',
    draw: function () {
      var s = t(118, 22, 'Alt + Enter', { a: 'm', size: 16, b: 1, c: C.blue }) + t(362, 22, 'Ctrl + Enter', { a: 'm', size: 16, b: 1, c: C.green }) + divider(240, 12, 238);
      s += sheet(30, 40, [[''], [{ v: '경기기계\n공업고등학교', size: 14 }], ['']], { cw: 150, rh: 46 });
      s += box(58, 40 + 46 * 2, 150, 46, { fill: 'none', c: C.blue, w: 2.4, r: 0 });   /* 머리 줄도 46 — 2행 = 40+46×2 */
      s += t(118, 248, '한 셀 안에서 줄이 바뀐다', { a: 'm', size: 13 });
      s += sheet(262, 40, [['완료', '완료'], ['완료', '완료'], ['완료', '완료']], { cw: 80, rh: 46 });
      s += box(290, 40 + 46, 160, 138, { fill: 'none', c: C.green, w: 2.4, r: 0 });
      s += t(362, 248, '범위를 잡고 한 번 입력', { a: 'm', size: 13 });
      return F.svg(480, 262, s);
    } },

  ctrlmove: { cards: ['셀 빠른 이동'],
    cap: 'Ctrl+Home 은 A1 로, Ctrl+End 는 데이터의 마지막 셀로, Ctrl+방향키는 이어진 데이터의 끝으로',
    draw: function () {
      var rows = [];
      for (var r = 0; r < 6; r++) { var row = []; for (var c = 0; c < 5; c++) row.push({ v: '', fill: (r >= 1 && r <= 4 && c >= 1 && c <= 4) ? C.grayL : '#fff' }); rows.push(row); }
      rows[2][1] = { v: '●', fill: C.orangeL, tc: C.orange };
      var s = sheet(16, 16, rows, { cw: 56, rh: 32 });
      var cx = function (c) { return 16 + 28 + c * 56 + 28; }, cy = function (r) { return 16 + 26 + r * 32 + 16; };
      s += F.route([[cx(1) - 10, cy(2) - 8], [cx(0), cy(0) + 8]], { c: C.blue, w: 2.4 });
      s += t(cx(0), cy(0), 'A1', { a: 'm', size: 14, b: 1, c: C.blue });
      s += arrow(cx(1) + 14, cy(2), cx(4) - 14, cy(2), { c: C.green, w: 2.4 });
      s += arrow(cx(1) + 10, cy(2) + 10, cx(4) - 12, cy(4) - 8, { c: C.purple, w: 2.4 });
      s += box(cx(4) - 28, cy(4) - 16, 56, 32, { fill: 'none', c: C.purple, w: 2.4, r: 0 });
      s += t(340, 50, 'Ctrl + Home', { size: 15, b: 1, c: C.blue }) + t(340, 70, '→ A1', { size: 13 });
      s += t(340, 110, 'Ctrl + →', { size: 15, b: 1, c: C.green }) + t(340, 130, '→ 이어진 데이터 끝', { size: 13 });
      s += t(340, 170, 'Ctrl + End', { size: 15, b: 1, c: C.purple }) + t(340, 190, '→ 데이터 마지막 셀', { size: 13 });
      s += t(34, 250, '● 지금 있는 셀 · 회색 = 데이터', { size: 13, c: C.sub });
      return F.svg(480, 266, s);
    } },

  numfmt: { cards: ['사용자 지정 서식 코드'],
    cap: '같은 값이라도 서식 코드에 따라 달리 보인다 — # 은 없는 자리를 지우고, 0 은 0 으로 채운다',
    draw: function () {
      var H = { fill: C.grayL, b: 1 };
      var rows = [[{ v: '입력값', fill: C.grayL, b: 1 }, { v: '서식 코드', fill: C.grayL, b: 1 }, { v: '보이는 값', fill: C.grayL, b: 1 }],
        ['0.5', { v: '#.#', b: 1, tc: C.blue }, { v: '.5', ans: true, b: 1 }],
        ['0.5', { v: '0.0', b: 1, tc: C.blue }, { v: '0.5', ans: true, b: 1 }],
        ['12345', { v: '#,##0', b: 1, tc: C.blue }, { v: '12,345', ans: true, b: 1 }],
        ['12345', { v: '#,##0,', b: 1, tc: C.blue }, { v: '12', ans: true, b: 1 }],
        ['홍길동', { v: '@"님"', b: 1, tc: C.blue }, { v: '홍길동님', ans: true, b: 1 }]];
      var s = grid(24, 16, rows, { cw: [120, 140, 170], rh: 36, size: 16 });
      s += t(240, 248, '셀에 저장된 값은 그대로 — 보이는 모습만 바뀐다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 262, s);
    } },

  memo: { cards: ['메모(노트)'],
    cap: '메모 — 셀 모서리의 빨간 삼각형이 표시. 셀 내용을 지워도 메모는 따로 지워야 한다',
    draw: function () {
      var s = sheet(16, 30, [['품목', '재고'], ['볼트', '120'], ['너트', '85']], { cw: 86, rh: 34 });
      var x = 16 + 28 + 86, y = 30 + 26 + 34;
      s += F.poly([[x + 86 - 12, y], [x + 86, y], [x + 86, y + 12]], { close: 1, fill: C.red, c: C.red, w: 1 });
      s += box(260, 40, 196, 76, { fill: C.yellowL, c: C.orange, r: 4 }) + t(272, 62, '관리자:', { size: 14, b: 1, halo: false }) + t(272, 88, '10월 입고분 포함', { size: 14, halo: false });
      s += line(x + 86, y + 2, 260, 60, { c: C.orange, w: 1.4 });
      s += t(16, 186, 'Shift + F2 — 메모 삽입', { size: 15, b: 1, c: C.blue });
      s += t(16, 214, '셀 내용을 지워도 메모는 남는다', { size: 14, c: C.red });
      return F.svg(480, 232, s);
    } },

  /* ─── 수식 · 참조 ─── */
  ref4: { cards: ['상대 참조', '절대 참조', '혼합 참조'],
    cap: '같은 수식을 오른쪽·아래로 복사하면 — $ 가 붙은 쪽은 움직이지 않는다 (F4 로 바꾼다)',
    draw: function () {
      var P = [['상대 참조', 'A1', 'B1', 'A2', C.blue], ['절대 참조', '$A$1', '$A$1', '$A$1', C.red],
        ['혼합 — 열 고정', '$A1', '$A1', '$A2', C.green], ['혼합 — 행 고정', 'A$1', 'B$1', 'A$1', C.purple]];
      var s = box(24, 10, 16, 16, { fill: C.blueL, c: C.blue, r: 0, w: 1.2 }) + t(46, 18, '처음 쓴 수식', { size: 13 }) +
        box(150, 10, 16, 16, { fill: C.orangeL, c: C.orange, r: 0, w: 1.2 }) + t(172, 18, '복사한 칸 (→ 오른쪽 · ↓ 아래)', { size: 13 });
      P.forEach(function (p, i) {
        var x = 12 + (i % 2) * 234, y = 36 + Math.floor(i / 2) * 112;
        s += t(x + 6, y + 12, p[0], { size: 15, b: 1, c: p[4] });
        s += grid(x + 6, y + 26, [[{ v: '=' + p[1], fill: C.blueL, b: 1 }, { v: '=' + p[2], fill: C.orangeL, ans: true }],
          [{ v: '=' + p[3], fill: C.orangeL, ans: true }, { v: '', fill: '#fafafa' }]], { cw: [104, 104], rh: 32, size: 15 });
      });
      s += box(12, 262, 456, 32, { fill: C.grayL, c: C.sub, r: 6 }) +
        t(240, 278, 'F4 :  A1 → $A$1 → A$1 → $A1 → A1', { a: 'm', size: 15, b: 1, halo: false });
      return F.svg(480, 306, s);
    } },

  names: { cards: ['이름 정의'],
    cap: '이름 정의 — 범위에 이름을 붙여 수식에 쓴다. 첫 글자는 문자나 _, 공백·셀 주소 모양은 안 된다',
    draw: function () {
      var s = box(16, 12, 96, 28, { fill: '#fff', c: C.blue, r: 2, w: 2, label: '점수', size: 15 }) + t(122, 26, '← 이름 상자', { size: 13, c: C.sub });
      s += sheet(16, 50, [['김철수', '90'], ['이영희', '85'], ['박민수', '70']], { cw: 76, rh: 30 });
      s += box(16 + 28 + 76, 50 + 26, 76, 90, { fill: 'none', c: C.blue, w: 2.6, r: 0 });
      s += t(16, 196, '=AVERAGE(점수)', { size: 16, b: 1, c: C.blue }) + t(16, 220, '범위 대신 이름으로', { size: 13, c: C.sub });
      var R = [['점수', 1, ''], ['_합계', 1, ''], ['1반', 0, '숫자로 시작'], ['판매 금액', 0, '공백'], ['A1', 0, '셀 주소 모양']];
      R.forEach(function (r, i) {
        var y = 40 + i * 38;
        s += (r[1] ? check(290, y) : cross(290, y)) + t(306, y, r[0], { size: 15, b: 1 }) + (r[2] ? t(386, y, r[2], { size: 13, c: C.red }) : '');
      });
      return F.svg(480, 236, s);
    } },

  prec: { cards: ['연산자 우선순위'],
    cap: '연산자 우선순위 — 참조 > 산술 > 문자열 결합(&) > 비교. 산술 안에서는 %·^ 다음 곱·나눗셈, 그다음 덧·뺄셈',
    draw: function () {
      var st = [['① 참조', ': (범위)  공백  , (여러 범위)', 'purple'], ['② 산술', '%  ^  × ÷  + −', 'blue'], ['③ 문자열 결합', '&', 'green'], ['④ 비교', '=  >  <  >=  <=  <>', 'orange']];
      var s = '';
      st.forEach(function (v, i) {
        var x = 16 + i * 34, y = 16 + i * 48;
        s += box(x, y, 460 - x - 14, 40, { fill: LIGHT[v[2]], c: C[v[2]] }) + t(x + 12, y + 20, v[0], { size: 16, b: 1, halo: false }) + t(x + 150, y + 20, v[1], { size: 15, halo: false });
      });
      s += t(16, 228, '먼저', { size: 13, b: 1, c: C.red }) + arrow(52, 222, 52, 196, { c: C.red, w: 1.6, head: 8 });
      s += t(462, 228, '예) =2+3*4 → 14 (곱셈 먼저)', { a: 'e', size: 14, b: 1 });
      return F.svg(480, 246, s);
    } },

  errA: { cards: ['#DIV/0!', '#REF!', '#NAME?'],
    cap: '오류 이름만 봐도 무엇이 잘못됐는지 안다 — 0 으로 나눔 · 참조가 사라짐 · 이름을 잘못 씀',
    draw: function () {
      var P = [['#DIV/0!', ['10', '0'], '=A1/B1', '0 으로 나눔(빈 셀 포함)'], ['#REF!', ['5', '3'], '=A1+B1', '참조한 셀(열)을 삭제'], ['#NAME?', ['1', '2'], '=SUMM(A1:B1)', '함수 이름 오타']];
      var s = '';
      P.forEach(function (p, i) {
        var x = 12 + i * 156;
        s += t(x + 70, 22, p[0], { a: 'm', size: 17, b: 1, c: C.red, ans: true });
        s += grid(x, 40, [[{ v: p[1][0] }, { v: p[1][1], fill: i === 1 ? C.redL : '#fff' }]], { cw: [70, 70], rh: 30 });
        if (i === 1) s += cross(x + 105, 55);
        s += grid(x, 78, [[{ v: p[2], a: 's', size: 14, tc: i === 2 ? C.red : C.ink }]], { cw: [140], rh: 30 });
        s += arrow(x + 70, 110, x + 70, 128, { c: C.sub, w: 1.4, head: 7 });
        s += grid(x, 130, [[{ v: p[0], fill: C.redL, tc: C.red, b: 1, ans: true }]], { cw: [140], rh: 32 });
        s += t(x + 70, 186, p[3], { a: 'm', size: 13 });
      });
      s += t(240, 222, '##### 는 오류가 아니라 열 너비가 좁은 것', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 238, s);
    } },

  errB: { cards: ['#VALUE! / #NUM! / #N/A'],
    cap: '#VALUE! 는 자료형이 안 맞음(숫자 자리에 글자), #NUM! 은 계산할 수 없는 숫자, #N/A 는 찾는 값이 없음',
    draw: function () {
      var P = [['#VALUE!', ['5', '사과'], '=A1+B1', '숫자 자리에 글자'], ['#NUM!', ['-4', ''], '=SQRT(A1)', '계산할 수 없는 숫자'], ['#N/A', ['P09', ''], '=VLOOKUP(A1,…)', '찾는 값이 없음']];
      var s = '';
      P.forEach(function (p, i) {
        var x = 12 + i * 156;
        s += t(x + 70, 22, p[0], { a: 'm', size: 17, b: 1, c: C.red, ans: true });
        s += grid(x, 40, [[{ v: p[1][0] }, { v: p[1][1], fill: i === 0 ? C.orangeL : '#fff' }]], { cw: [70, 70], rh: 30 });
        s += grid(x, 78, [[{ v: p[2], a: 's', size: 14 }]], { cw: [140], rh: 30 });
        s += arrow(x + 70, 110, x + 70, 128, { c: C.sub, w: 1.4, head: 7 });
        s += grid(x, 130, [[{ v: p[0], fill: C.redL, tc: C.red, b: 1, ans: true }]], { cw: [140], rh: 32 });
        s += t(x + 70, 186, p[3], { a: 'm', size: 13 });
      });
      s += t(240, 222, '#N/A 는 VLOOKUP 에서 가장 자주 만난다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 238, s);
    } },

  array: { cards: ['배열 수식'],
    cap: '기존 배열 수식은 Ctrl+Shift+Enter, 동적 배열은 Enter로 확정한다 (숫자는 예시)',
    draw: function () {
      var s = box(16, 12, 448, 32, { fill: '#fff', c: C.blue, r: 2, w: 1.8 }) + t(28, 28, 'fx', { size: 14, b: 1, c: C.sub, halo: false }) +
        t(60, 28, '{=SUM(B2:B4*C2:C4)}', { size: 16, b: 1, c: C.blue, halo: false });
      s += sheet(16, 60, [[{ v: '수량', b: 1 }, { v: '단가', b: 1 }], ['2', '100'], ['3', '200'], ['1', '500']], { c0: 'B', cw: 80, rh: 30 });
      var X = 16 + 28 + 160;
      ['200', '600', '500'].forEach(function (v, i) { s += box(X + 30, 60 + 26 + 30 + i * 30, 70, 30, { fill: C.greenL, c: C.green, r: 0, w: 1.2, dash: '4 3', label: v, size: 15 }); });
      s += t(X + 65, 104, '짝끼리 곱', { a: 'm', size: 13, b: 1, c: C.green });
      s += F.path('M' + (X + 106) + ',118 q10,0 10,10 v25 q0,8 8,8 q-8,0 -8,8 v25 q0,10 -10,10', { c: C.sub, w: 1.6 });
      s += box(X + 132, 146, 110, 44, { fill: C.orangeL, c: C.orange, label: '합 1300', size: 17 });
      s += t(16, 230, '기존 방식은 Ctrl + Shift + Enter → 중괄호 { }', { size: 14, b: 1, c: C.purple });
      return F.svg(480, 248, s);
    } },

  /* ─── 함수 ─── */
  count: { cards: ['COUNT / COUNTA / COUNTBLANK'],
    cap: 'COUNT 는 숫자만, COUNTA 는 비어 있지 않은 칸 전부, COUNTBLANK 는 빈 칸을 센다',
    draw: function () {
      var V = ['90', '결석', '85', '', '70'], isN = [1, 0, 1, 0, 1];
      var s = sheet(16, 30, V.map(function (v) { return [v]; }), { cw: 90, rh: 34 });
      var F3 = [['COUNT', function (i) { return isN[i]; }, C.blue, '3'], ['COUNTA', function (i) { return V[i] !== ''; }, C.green, '4'], ['COUNTBLANK', function (i) { return V[i] === ''; }, C.orange, '1']];
      F3.forEach(function (f, k) {
        var x = 190 + k * 96;
        s += t(x + 36, 42, f[0], { a: 'm', size: 13, b: 1, c: f[2], ans: k === 1 });
        V.forEach(function (v, i) { var y = 30 + 26 + i * 34 + 17; s += f[1](i) ? F.circle(x + 36, y, 10, { fill: LIGHT[['blue', 'green', 'orange'][k]], c: f[2], w: 2 }) : line(x + 30, y, x + 42, y, { c: C.grayM, w: 2 }); });
        s += t(x + 36, 246, '= ' + f[3], { a: 'm', size: 18, b: 1, c: f[2], ans: true });
      });
      s += line(180, 226, 470, 226, { c: C.grayM, w: 1.4 });
      return F.svg(480, 262, s);
    } },

  iffig: { cards: ['IF(조건,참,거짓)'],
    cap: 'IF — 조건이 참이면 첫째 값, 거짓이면 둘째 값. IF 안에 IF 를 넣으면 여러 갈래로 나뉜다',
    draw: function () {
      var s = t(240, 24, '=IF( B2>=60 , "합격" , "불합격" )', { a: 'm', size: 17, b: 1 });
      s += brace(90, 196, 36, '조건', { size: 13, c: C.blue, tc: C.blue, b: 1 }) + brace(206, 280, 36, '참일 때', { size: 13, c: C.green, tc: C.green, b: 1 }) + brace(290, 390, 36, '거짓일 때', { size: 13, c: C.red, tc: C.red, b: 1 });
      s += F.poly([[240, 78], [330, 122], [240, 166], [150, 122]], { close: 1, fill: C.blueL, c: C.blue, w: 2 }) + t(240, 122, '점수 >= 60 ?', { a: 'm', size: 15, b: 1, halo: false });
      s += F.route([[150, 122], [80, 122], [80, 176]], { c: C.green, w: 2.2 }) + t(112, 110, '예', { a: 'm', size: 14, b: 1, c: C.green });
      s += F.route([[330, 122], [400, 122], [400, 176]], { c: C.red, w: 2.2 }) + t(366, 110, '아니요', { a: 'm', size: 14, b: 1, c: C.red });
      s += box(24, 178, 112, 42, { fill: C.greenL, c: C.green, label: '"합격"', size: 16 }) + box(344, 178, 112, 42, { fill: C.redL, c: C.red, label: '"불합격"', size: 16 });
      return F.svg(480, 234, s);
    } },

  sumif: { cards: ['COUNTIF / SUMIF / AVERAGEIF'],
    cap: 'SUMIF(조건 범위, 조건, 합계 범위) — 조건에 맞는 행만 골라 더한다. COUNTIF 는 개수, AVERAGEIF 는 평균 (숫자는 예시)',
    draw: function () {
      var D = [['영업', '120'], ['생산', '90'], ['영업', '80'], ['관리', '60']];
      var rows = [[{ v: '부서', b: 1 }, { v: '매출', b: 1 }]].concat(D.map(function (d) { var y = d[0] === '영업'; return [{ v: d[0], fill: y ? C.orangeL : '#fff', b: y }, { v: d[1], fill: y ? C.orangeL : '#fff', b: y }]; }));
      var s = sheet(16, 16, rows, { cw: 78, rh: 30 });
      s += brace(46, 120, 196, '조건 범위', { size: 13, c: C.blue, tc: C.blue, b: 1 }) + brace(124, 198, 196, '합계 범위', { size: 13, c: C.green, tc: C.green, b: 1 });
      s += t(232, 40, '=SUMIF(A2:A5, "영업", B2:B5)', { size: 14, b: 1 }) + t(232, 64, '→ 120 + 80 = 200', { size: 16, b: 1, c: C.orange });
      s += t(232, 110, '=COUNTIF(A2:A5, "영업")', { size: 14, b: 1 }) + t(232, 134, '→ 2 (개수)', { size: 15, c: C.orange });
      s += t(232, 170, '=AVERAGEIF(A2:A5, "영업", B2:B5)', { size: 13, b: 1 }) + t(232, 194, '→ 100 (평균)', { size: 15, c: C.orange });
      s += t(240, 238, '조건은 따옴표 안에 — ">=80", "김*"', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 254, s);
    } },

  vlookup: { cards: ['VLOOKUP'],
    cap: 'VLOOKUP — 표의 첫 번째 열에서 찾고, 같은 행의 N번째 열 값을 가져온다 (마지막 0 = 정확히 일치)',
    draw: function () {
      var s = t(240, 22, '=VLOOKUP( "P02" , A2:C4 , 3 , 0 )', { a: 'm', size: 17, b: 1 });
      s += t(240, 46, '찾을 값 · 표 범위 · 몇 번째 열 · 찾는 방법', { a: 'm', size: 13, c: C.sub });
      var rows = [[{ v: '코드', b: 1 }, { v: '품목', b: 1 }, { v: '단가', b: 1 }], [{ v: 'P01' }, '볼트', '500'],
        [{ v: 'P02', fill: C.blueL, b: 1 }, { v: '너트', fill: C.blueL }, { v: '300', fill: C.orangeL, b: 1 }], ['P03', '와셔', '100']];
      s += sheet(40, 70, rows, { cw: 90, rh: 32 });
      [1, 2, 3].forEach(function (n, i) { s += t(40 + 28 + 45 + i * 90, 64, n + '열', { a: 'm', size: 13, b: 1, c: C.purple }); });
      var cx0 = 40 + 28 + 45, y0 = 70 + 26;
      s += arrow(cx0 - 30, y0 + 40, cx0 - 30, y0 + 90, { c: C.blue, w: 2 }) + t(348, 90, '① 첫 열에서 찾기', { size: 14, c: C.blue, b: 1 });
      s += arrow(cx0 + 24, y0 + 88, cx0 + 150, y0 + 88, { c: C.orange, w: 2.4 }) + t(348, 116, '② 3번째 열 → 300', { size: 14, b: 1, c: C.orange })   /* 오른쪽 끝이 잘려 왼쪽으로 (12-08 검수) */;
      s += box(360, 170, 110, 60, { fill: C.grayL, c: C.sub, r: 6 }) + t(415, 188, '0', { a: 'm', size: 16, b: 1, halo: false }) + t(415, 210, '정확히 일치', { a: 'm', size: 13, halo: false, ans: true });
      s += t(240, 262, '표 범위는 $ 로 고정 · 가로 표는 HLOOKUP', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 278, s);
    } },

  rank: { cards: ['RANK.EQ(값,범위,옵션)'],
    cap: 'RANK.EQ — 옵션 0(생략)은 큰 값이 1등(내림차순), 1 은 작은 값이 1등(오름차순)',
    draw: function () {
      var rows = [[{ v: '이름', b: 1 }, { v: '점수', b: 1 }, { v: '옵션 0', b: 1, tc: C.blue }, { v: '옵션 1', b: 1, tc: C.green }],
        ['김', '90', { v: '1', tc: C.blue, b: 1 }, { v: '4', tc: C.green, b: 1 }], ['이', '75', { v: '3', tc: C.blue, b: 1 }, { v: '2', tc: C.green, b: 1 }],
        ['박', '85', { v: '2', tc: C.blue, b: 1 }, { v: '3', tc: C.green, b: 1 }], ['최', '60', { v: '4', tc: C.blue, b: 1 }, { v: '1', tc: C.green, b: 1 }]];
      var s = grid(24, 16, rows, { cw: [70, 80, 110, 110], rh: 34, size: 16 });
      s += t(24 + 150 + 55, 196, '큰 값이 1등', { a: 'm', size: 14, b: 1, c: C.blue }) + t(24 + 260 + 55, 196, '작은 값이 1등', { a: 'm', size: 14, b: 1, c: C.green });
      s += t(24, 228, '=RANK.EQ(B2, $B$2:$B$5, 0) — 범위는 $ 로 고정', { size: 14 });
      return F.svg(480, 244, s);
    } },

  round: { cards: ['ROUND / INT / MOD / TRUNC'],
    cap: 'ROUND 는 반올림, INT 는 더 작은 정수로 내림, TRUNC 는 소수점 아래를 그냥 버림, MOD 는 나머지',
    draw: function () {
      var X = function (v) { return 240 + v * 44; }, s = line(X(-5), 70, X(5), 70, { c: C.ink, w: 1.6 });
      for (var v = -5; v <= 5; v++) s += line(X(v), 64, X(v), 76, { c: C.ink, w: 1.4 }) + t(X(v), 90, String(v), { a: 'm', size: 13, c: C.sub });
      s += F.circle(X(3.7), 70, 6, { fill: C.blue, c: C.blue }) + t(X(3.7), 46, '3.7', { a: 'm', size: 15, b: 1, c: C.blue });
      s += F.circle(X(-3.7), 70, 6, { fill: C.red, c: C.red }) + t(X(-3.7), 46, '−3.7', { a: 'm', size: 15, b: 1, c: C.red });
      var rows = [[{ v: '', fill: C.grayL }, { v: '3.7', b: 1, tc: C.blue, fill: C.grayL }, { v: '−3.7', b: 1, tc: C.red, fill: C.grayL }],
        [{ v: 'ROUND(x,0)', a: 's' }, '4', '−4'], [{ v: 'INT(x)', a: 's' }, '3', { v: '−4', b: 1, tc: C.red }], [{ v: 'TRUNC(x)', a: 's' }, '3', { v: '−3', b: 1, tc: C.red }]];
      s += grid(24, 110, rows, { cw: [130, 70, 70], rh: 30, size: 15 });
      s += t(318, 156, 'INT 는 왼쪽으로', { size: 13, c: C.red }) + t(318, 176, '(더 작은 정수)', { size: 13, c: C.red });
      s += t(318, 210, 'TRUNC 는 0 쪽으로', { size: 13, c: C.red });
      s += t(24, 250, 'MOD(17, 5) = 2  ← 17 ÷ 5 = 3 … 나머지 2', { size: 14, b: 1 });
      return F.svg(480, 266, s);
    } },

  strfn: { cards: ['LEFT / RIGHT / MID / LEN'],
    cap: 'LEFT 는 왼쪽부터, RIGHT 는 오른쪽부터, MID 는 시작 위치부터 몇 글자, LEN 은 글자 수',
    draw: function () {
      var w = 'COMPUTER', s = '';
      for (var i = 0; i < 8; i++) {
        s += t(60 + i * 46 + 23, 70, String(i + 1), { a: 'm', size: 13, c: C.sub });
        s += box(60 + i * 46, 80, 46, 42, { fill: i < 3 ? C.blueL : (i < 6 ? C.greenL : C.orangeL), c: C.ink, r: 0, w: 1.2, label: w[i], size: 18 });
      }
      s += brace(62, 196, 36, 'LEFT(A1, 3) → COM', { up: 1, size: 14, b: 1, c: C.blue, tc: C.blue });
      s += brace(338, 426, 36, 'RIGHT(A1, 3) → TER', { up: 1, size: 14, b: 1, c: C.orange, tc: C.orange });
      s += brace(200, 334, 132, 'MID(A1, 4, 3) → PUT', { size: 14, b: 1, c: C.green, tc: C.green });
      s += brace(60, 428, 174, 'LEN(A1) → 8', { size: 15, b: 1, c: C.purple, tc: C.purple });
      s += t(240, 220, '엑셀에서는 한글 한 글자도 1글자로 센다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 236, s);
    } },

  andor: { cards: ['AND / OR / NOT'],
    cap: 'AND 는 스위치를 직렬로(모두 켜야 불이 켜짐), OR 는 병렬로(하나만 켜도), NOT 은 반대로',
    draw: function () {
      function sw(x, y, c) { return dot(x, y, 3.5, C.ink) + dot(x + 30, y, 3.5, C.ink) + line(x, y, x + 27, y - 13, { c: c || C.ink, w: 2.4 }); }
      function lamp(x, y, on) { return F.circle(x, y, 13, { fill: on ? C.yellowL : '#fff', c: C.ink, w: 2 }) + line(x - 8, y - 8, x + 8, y + 8, { c: C.ink, w: 1.4 }) + line(x + 8, y - 8, x - 8, y + 8, { c: C.ink, w: 1.4 }); }
      var s = t(16, 24, 'AND — 모두 참이어야', { size: 15, b: 1, c: C.blue });
      s += line(40, 60, 120, 60, { c: C.ink, w: 2 }) + sw(120, 60) + line(150, 60, 200, 60, { c: C.ink, w: 2 }) + sw(200, 60) + line(230, 60, 300, 60, { c: C.ink, w: 2 }) + lamp(313, 60, 0);
      s += t(135, 84, 'A', { a: 'm', size: 14, b: 1 }) + t(215, 84, 'B', { a: 'm', size: 14, b: 1 }) + t(340, 60, '=AND(A, B)', { size: 14, b: 1, c: C.blue });
      s += hdiv(16, 464, 100);
      s += t(16, 122, 'OR — 하나만 참이어도', { size: 15, b: 1, c: C.green });
      s += line(40, 160, 90, 160, { c: C.ink, w: 2 }) + line(90, 140, 90, 184, { c: C.ink, w: 2 }) + line(90, 140, 150, 140, { c: C.ink, w: 2 }) + sw(150, 140) +
        line(180, 140, 240, 140, { c: C.ink, w: 2 }) + line(90, 184, 150, 184, { c: C.ink, w: 2 }) + sw(150, 184) + line(180, 184, 240, 184, { c: C.ink, w: 2 }) +
        line(240, 140, 240, 184, { c: C.ink, w: 2 }) + line(240, 160, 300, 160, { c: C.ink, w: 2 }) + lamp(313, 160, 1);
      s += t(165, 158, 'A', { a: 'm', size: 14, b: 1 }) + t(165, 204, 'B', { a: 'm', size: 14, b: 1 }) + t(340, 160, '=OR(A, B)', { size: 14, b: 1, c: C.green });
      s += hdiv(16, 464, 222);
      s += t(16, 246, 'NOT — 참 ↔ 거짓을 뒤집는다   =NOT(A)', { size: 15, b: 1, c: C.orange });
      return F.svg(480, 262, s);
    } },

  dsum: { cards: ['DSUM / DAVERAGE / DCOUNT'],
    cap: '데이터베이스 함수 — =DSUM(표 전체, 계산할 열, 조건 범위). 조건 범위는 원본과 같은 필드 이름으로 따로 만든다 (숫자는 예시)',
    draw: function () {
      var rows = [[{ v: '이름', b: 1 }, { v: '부서', b: 1 }, { v: '매출', b: 1 }], ['김', { v: '영업', fill: C.orangeL }, { v: '120', fill: C.orangeL }], ['이', '생산', '90'],
        ['박', { v: '영업', fill: C.orangeL }, { v: '80', fill: C.orangeL }], ['최', '관리', '60']];
      var s = sheet(16, 16, rows, { cw: 62, rh: 30 });
      s += box(16 + 28, 16 + 26, 186, 150, { fill: 'none', c: C.blue, w: 2.4, r: 0 }) + t(137, 214, '데이터베이스(필드 이름까지)', { a: 'm', size: 13, b: 1, c: C.blue });
      s += grid(300, 42, [[{ v: '부서', b: 1, fill: C.grayL }], [{ v: '영업', b: 1 }]], { cw: [90], rh: 30 });
      s += box(300, 42, 90, 60, { fill: 'none', c: C.green, w: 2.4, r: 0 }) + t(345, 120, '조건 범위', { a: 'm', size: 14, b: 1, c: C.green });
      s += t(240, 244, '=DSUM(A1:C5, "매출", E1:E2) → 200', { a: 'm', size: 16, b: 1 });
      return F.svg(480, 262, s);
    } },

  /* ─── 데이터 관리 ─── */
  sortorder: { cards: ['정렬 순서(오름차순)', '정렬'],
    cap: '오름차순 — 숫자 < 문자 < 논리값 < 오류값. 빈 셀은 오름·내림 어느 쪽이든 늘 맨 끝',
    draw: function () {
      var up = [['1', 'blue'], ['5', 'blue'], ['A', 'green'], ['가', 'green'], ['FALSE', 'purple'], ['TRUE', 'purple'], ['#N/A', 'red'], ['', 'sub']];
      var dn = [['#N/A', 'red'], ['TRUE', 'purple'], ['FALSE', 'purple'], ['가', 'green'], ['A', 'green'], ['5', 'blue'], ['1', 'blue'], ['', 'sub']];
      function row(y, arr) { return arr.map(function (v, i) { return box(16 + i * 56, y, 56, 36, { fill: v[0] ? LIGHT[v[1]] : '#fff', c: C.grayM, r: 0, w: 1.2, label: v[0] || '(빈 셀)', size: v[0] ? 15 : 12, lc: v[0] ? C.ink : C.sub }); }).join(''); }
      var s = t(16, 20, '오름차순', { size: 15, b: 1 }) + row(34, up);
      s += brace(18, 126, 80, '숫자', { size: 13, b: 1, tc: C.blue, c: C.blue }) + brace(130, 238, 80, '문자', { size: 13, b: 1, tc: C.green, c: C.green }) +
        brace(242, 350, 80, '논리값', { size: 13, b: 1, tc: C.purple, c: C.purple }) + brace(354, 406, 80, '오류', { size: 13, b: 1, tc: C.red, c: C.red });
      s += t(16, 134, '내림차순', { size: 15, b: 1 }) + row(148, dn);
      s += box(408, 30, 60, 158, { fill: 'none', c: C.orange, w: 2.4, r: 4 }) + t(438, 206, '늘 맨 끝', { a: 'm', size: 14, b: 1, c: C.orange });
      s += t(16, 226, '정렬 기준은 최대 64개 · 기본은 위→아래(행 단위)', { size: 13, c: C.sub });
      return F.svg(480, 242, s);
    } },

  autofilter: { cards: ['자동 필터'],
    cap: '자동 필터 — 머리글의 ▼ 로 조건을 건다. 한 열에서 체크한 값들은 「또는」, 다른 필드끼리는 「그리고」',
    draw: function () {
      var D = [['영업', '여', '1'], ['생산', '남', '0'], ['생산', '여', '1'], ['관리', '여', '0'], ['영업', '남', '0']];
      var s = '';
      [['부서 ▼', 0], ['성별 ▼', 1], ['이름', 2]].forEach(function (h, i) { s += cell(16 + i * 100, 16, 100, 32, h[0], { fill: C.grayL, b: 1 }); });
      var nm = ['김', '이', '박', '최', '정'];
      D.forEach(function (d, i) {
        var show = d[2] === '1', y = 48 + i * 30;
        [d[0], d[1], nm[i]].forEach(function (v, k) { s += cell(16 + k * 100, y, 100, 30, v, { fill: show ? C.greenL : '#f9fafb', tc: show ? C.ink : C.grayM }); });
      });
      s += t(340, 36, '부서 : 영업 또는 생산', { size: 14, b: 1, c: C.blue }) + t(340, 58, '성별 : 여', { size: 14, b: 1, c: C.purple });
      s += t(340, 100, '두 필드 → 그리고', { size: 14, b: 1 }) + t(340, 124, '초록 줄만 보인다', { size: 13, c: C.green });
      s += t(340, 158, '나머지는 숨김', { size: 13, c: C.sub }) + t(340, 178, '(지우지 않음)', { size: 13, c: C.sub });
      s += t(16, 222, '같은 필드(부서) 안의 두 값 = 또는 · 다른 필드끼리 = 그리고', { size: 13 });
      return F.svg(480, 238, s);
    } },

  advfilter: { cards: ['고급 필터'],
    cap: '고급 필터 — 조건 범위를 따로 만든다. 같은 행에 쓰면 그리고(AND), 다른 행에 쓰면 또는(OR)',
    draw: function () {
      var s = t(118, 22, '같은 행에 쓰기', { a: 'm', size: 15, b: 1 }) + t(362, 22, '다른 행에 쓰기', { a: 'm', size: 15, b: 1 }) + divider(240, 12, 220);
      s += grid(38, 40, [[{ v: '부서', b: 1, fill: C.grayL }, { v: '매출', b: 1, fill: C.grayL }], ['영업', '>=300']], { cw: [80, 80], rh: 32 });
      s += grid(282, 40, [[{ v: '부서', b: 1, fill: C.grayL }, { v: '매출', b: 1, fill: C.grayL }], ['영업', ''], ['', '>=300']], { cw: [80, 80], rh: 32 });
      s += t(118, 136, '그리고 (AND)', { a: 'm', size: 18, b: 1, c: C.blue, ans: true });
      s += t(118, 162, '영업이면서 300 이상', { a: 'm', size: 13 });
      s += t(362, 168, '또는 (OR)', { a: 'm', size: 18, b: 1, c: C.orange, ans: true });
      s += t(362, 194, '영업이거나 300 이상', { a: 'm', size: 13 });
      s += t(240, 238, '첫 줄은 원본과 똑같은 필드 이름 · 결과를 다른 곳에 복사할 수 있다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 254, s);
    } },

  subtotal: { cards: ['부분합', '그룹 및 윤곽선'],
    cap: '부분합 — 기준 필드로 먼저 정렬해야 그룹마다 요약 줄이 한 번씩 생긴다. 왼쪽 1 2 3 으로 접고 편다',
    draw: function () {
      var R = [['기계', '90', 0], ['기계', '80', 0], ['기계 요약', '170', 1], ['전자', '70', 0], ['전자', '60', 0], ['전자 요약', '130', 1], ['총합계', '300', 2]];
      var s = '';
      ['1', '2', '3'].forEach(function (v, i) { s += box(16 + i * 24, 12, 20, 20, { fill: '#fff', c: C.sub, r: 2, w: 1.2, label: v, size: 12 }); });
      s += grid(110, 12, [[{ v: '학과', b: 1, fill: C.grayL }, { v: '점수', b: 1, fill: C.grayL }]], { cw: [120, 90], rh: 28 });
      R.forEach(function (r, i) {
        var y = 40 + i * 28, f = r[2] ? (r[2] === 2 ? C.orangeL : C.blueL) : '#fff';
        s += grid(110, y, [[{ v: r[0], fill: f, b: !!r[2] }, { v: r[1], fill: f, b: !!r[2] }]], { cw: [120, 90], rh: 28 });
      });
      s += F.path('M64,46 V116 H58', { c: C.sub, w: 1.6 }) + F.path('M64,130 V200 H58', { c: C.sub, w: 1.6 }) + F.path('M40,46 V228 H34', { c: C.sub, w: 1.6 });
      s += box(56, 110, 14, 14, { fill: '#fff', c: C.sub, r: 2, w: 1.2, label: '−', size: 12 }) + box(56, 194, 14, 14, { fill: '#fff', c: C.sub, r: 2, w: 1.2, label: '−', size: 12 });
      s += t(340, 60, '① 학과로 정렬', { size: 15, b: 1, c: C.red }) + t(340, 84, '(같은 학과끼리 모음)', { size: 13 });
      s += t(340, 128, '② 부분합 실행', { size: 15, b: 1, c: C.blue }) + t(340, 152, '그룹마다 요약 줄', { size: 13 });
      s += t(340, 196, '중첩하려면 「새로운', { size: 13 }) + t(340, 216, '값으로 대치」 해제', { size: 13 });
      return F.svg(480, 246, s);
    } },

  textsplit: { cards: ['텍스트 나누기'],
    cap: '텍스트 나누기 — 한 열에 붙어 있는 자료를 구분 기호(쉼표 등)나 너비로 여러 열에 나눈다',
    draw: function () {
      var s = sheet(16, 30, [['홍길동,기계과,2'], ['김영희,전자과,1']], { cw: 150, rh: 34 });
      s += arrow(200, 80, 236, 80, { c: C.blue, w: 2.4 }) + t(218, 110, '쉼표', { a: 'm', size: 13, b: 1, c: C.blue }) + t(218, 128, '기준', { a: 'm', size: 13, b: 1, c: C.blue });
      s += sheet(240, 30, [['홍길동', '기계과', '2'], ['김영희', '전자과', '1']], { cw: [72, 72, 40], rh: 34 });
      s += t(240, 174, '구분 기호(쉼표·탭·공백) 또는 일정한 너비로 나눈다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 192, s);
    } },

  dupremove: { cards: ['중복된 항목 제거'],
    cap: '중복된 항목 제거 — 선택한 열의 값이 같은 행을 하나만 남기고 지운다',
    draw: function () {
      var s = grid(16, 30, [[{ v: '학번', b: 1, fill: C.grayL }, { v: '이름', b: 1, fill: C.grayL }], ['2601', '김철수'], [{ v: '2602', fill: C.redL }, { v: '이영희', fill: C.redL }], ['2603', '박민수'], [{ v: '2602', fill: C.redL }, { v: '이영희', fill: C.redL }]], { cw: [80, 90], rh: 32 });
      s += cross(196, 158) + arrow(214, 110, 280, 110, { c: C.blue, w: 2.4 });
      s += grid(290, 30, [[{ v: '학번', b: 1, fill: C.grayL }, { v: '이름', b: 1, fill: C.grayL }], ['2601', '김철수'], ['2602', '이영희'], ['2603', '박민수']], { cw: [80, 90], rh: 32 });
      s += t(240, 218, '같은 행이 두 번 → 하나만 남는다', { a: 'm', size: 14 });
      return F.svg(480, 234, s);
    } },

  validation: { cards: ['데이터 유효성 검사'],
    cap: '데이터 유효성 검사 — 입력할 값을 목록·범위로 제한한다. 설명 메시지와 오류 메시지를 띄울 수 있다',
    draw: function () {
      var s = t(118, 22, '목록에서 고르기', { a: 'm', size: 15, b: 1 }) + t(362, 22, '범위 밖이면 거부', { a: 'm', size: 15, b: 1 }) + divider(240, 12, 222);
      s += box(40, 40, 130, 32, { fill: '#fff', c: C.blue, r: 0, w: 2, label: '기계과', size: 15, b: 0 }) + box(170, 40, 26, 32, { fill: C.grayL, c: C.blue, r: 0, w: 1.4, label: '▼', size: 12 });
      ['기계과', '전자과', '전기과'].forEach(function (v, i) { s += box(40, 74 + i * 30, 156, 30, { fill: i === 1 ? C.blueL : '#fff', c: C.grayM, r: 0, w: 1.2, label: v, size: 14, b: 0 }); });
      s += box(270, 40, 120, 32, { fill: '#fff', c: C.red, r: 0, w: 2, label: '150', size: 16 }) + t(398, 56, '← 점수', { size: 13, c: C.sub });
      s += box(270, 92, 190, 100, { fill: '#fff', c: C.sub, r: 6 }) + box(270, 92, 190, 26, { fill: C.redL, c: C.sub, r: 6, label: '오류', size: 13 });
      s += cross(292, 144) + t(310, 136, '0~100 사이만', { size: 14, halo: false }) + t(310, 158, '입력하세요', { size: 14, halo: false });
      s += box(390, 168, 58, 18, { fill: C.grayL, c: C.sub, r: 3, w: 1, label: '다시 시도', size: 11 });
      s += t(362, 214, '오류 메시지', { a: 'm', size: 13, b: 1, c: C.red });
      return F.svg(480, 230, s);
    } },

  /* ─── 데이터 분석 ─── */
  pivot: { cards: ['피벗 테이블', '부분합 vs 피벗'],
    cap: '피벗 테이블 — 필드를 필터·행·열·값 네 영역에 끌어 놓으면 요약표가 된다. 자동 갱신이 꺼져 있으면 새로 고침 (숫자는 예시)',
    draw: function () {
      var s = t(16, 20, '필드 목록', { size: 13, b: 1, c: C.sub });
      ['학과', '학년', '성별', '점수'].forEach(function (v, i) { s += box(16 + i * 50, 30, 46, 26, { fill: '#fff', c: C.sub, r: 4, w: 1.2, label: v, size: 13 }); });
      var A = [['필터', '학년', 16, 70], ['열', '성별', 116, 70], ['행', '학과', 16, 146], ['값', '합계:점수', 116, 146]];
      A.forEach(function (a, i) {
        s += box(a[2], a[3], 96, 68, { fill: C.grayL, c: C.sub, r: 6 }) + t(a[2] + 8, a[3] + 14, a[0], { size: 14, b: 1, halo: false, ans: a[0] === '값' });
        s += box(a[2] + 8, a[3] + 30, 80, 28, { fill: C.blueL, c: C.blue, r: 4, w: 1.2, label: a[1], size: 13 });
      });
      s += arrow(218, 140, 250, 140, { c: C.blue, w: 2.4 });
      s += grid(258, 70, [[{ v: '학년: 전체', fill: '#fff', size: 13, a: 's' }, '', '']], { cw: [80, 60, 60], rh: 26 });
      s += grid(258, 104, [[{ v: '합계', fill: C.grayL, b: 1 }, { v: '남', fill: C.grayL, b: 1 }, { v: '여', fill: C.grayL, b: 1 }],
        [{ v: '기계', b: 1 }, '170', '90'], [{ v: '전자', b: 1 }, '80', '150']], { cw: [80, 60, 60], rh: 30 });
      s += t(362, 214, '자동 갱신을 끄면', { a: 'm', size: 13 }) + t(362, 234, '[새로 고침] 해야 반영', { a: 'm', size: 13, b: 1, c: C.red });
      s += t(16, 240, '부분합은 정렬 뒤 그룹 소계 · 피벗은 자유롭게 배치', { size: 12, c: C.sub });
      return F.svg(480, 254, s);
    } },

  pivchart: { cards: ['피벗 차트', '슬라이서'],
    cap: '피벗 차트는 피벗 테이블과 연동된다. 슬라이서는 단추를 눌러 표·차트를 한꺼번에 거른다',
    draw: function () {
      var s = t(16, 22, '슬라이서 — 학과', { size: 14, b: 1, c: C.purple });
      ['기계', '전자', '전기'].forEach(function (v, i) { s += box(16 + i * 76, 32, 70, 30, { fill: i === 0 ? C.purple : '#fff', c: C.purple, r: 6, w: 1.4, label: v, size: 14, lc: i === 0 ? '#fff' : C.ink }); });
      s += grid(16, 90, [[{ v: '학년', fill: C.grayL, b: 1 }, { v: '인원', fill: C.grayL, b: 1 }], ['1', '28'], ['2', '24'], ['3', '30']], { cw: [70, 70], rh: 28 });
      s += t(86, 218, '피벗 테이블', { a: 'm', size: 13, b: 1 });
      s += arrow(166, 140, 226, 140, { c: C.blue, w: 2, both: true }) + t(196, 126, '연동', { a: 'm', size: 13, b: 1, c: C.blue });
      s += line(250, 200, 460, 200, { c: C.ink, w: 1.6 }) + line(250, 90, 250, 200, { c: C.ink, w: 1.6 });
      [28, 24, 30].forEach(function (v, i) { s += box(280 + i * 60, 200 - v * 3.4, 36, v * 3.4, { fill: C.blueL, c: C.blue, r: 0, w: 1.4 }) + t(298 + i * 60, 214, (i + 1) + '학년', { a: 'm', size: 12 }); });
      s += t(355, 236, '피벗 차트', { a: 'm', size: 13, b: 1 });
      s += arrow(96, 64, 80, 88, { c: C.purple, w: 1.6, head: 8 }) + arrow(170, 64, 300, 88, { c: C.purple, w: 1.6, head: 8 });
      return F.svg(480, 250, s);
    } },

  goalseek: { cards: ['목표값 찾기'],
    cap: '목표값 찾기 — 수식의 결과를 먼저 정하고, 그렇게 되려면 바꿀 셀 하나가 얼마여야 하는지 거꾸로 찾는다',
    draw: function () {
      var rows = [[{ v: '국어', a: 's' }, '80'], [{ v: '영어', a: 's' }, '70'], [{ v: '수학', a: 's' }, { v: '? → 90', fill: C.orangeL, b: 1, tc: C.orange }], [{ v: '평균', a: 's', b: 1 }, { v: '80', fill: C.blueL, b: 1, tc: C.blue }]];
      var s = sheet(16, 30, rows, { cw: [70, 100], rh: 34 });
      s += t(126, 22, '=AVERAGE(B1:B3)', { size: 13, c: C.blue });
      s += box(250, 26, 214, 150, { fill: '#fff', c: C.sub, r: 8 }) + t(262, 44, '목표값 찾기', { size: 15, b: 1, halo: false, ans: true });
      s += t(262, 76, '수식 셀', { size: 13, halo: false }) + box(350, 64, 100, 24, { fill: C.blueL, c: C.blue, r: 2, w: 1.2, label: 'B4 (평균)', size: 13 });
      s += t(262, 108, '찾는 값', { size: 13, halo: false }) + box(350, 96, 100, 24, { fill: '#fff', c: C.sub, r: 2, w: 1.2, label: '80', size: 13 });
      s += t(262, 140, '값을 바꿀 셀', { size: 13, halo: false }) + box(350, 128, 100, 24, { fill: C.orangeL, c: C.orange, r: 2, w: 1.2, label: 'B3 (수학)', size: 13 });
      s += F.route([[250, 140], [224, 140], [224, 136], [214, 136]], { c: C.orange, w: 2 });
      s += t(240, 212, '바꿀 셀은 딱 하나 · 그 셀에는 수식이 아니라 값', { a: 'm', size: 14, b: 1, c: C.orange, ans: true });
      return F.svg(480, 230, s);
    } },

  scenario: { cards: ['시나리오'],
    cap: '시나리오 — 여러 변경 셀의 값 묶음(경우)마다 결과를 계산해 요약 보고서로 비교한다 (숫자는 예시)',
    draw: function () {
      var s = t(16, 22, '변경 셀 : 판매량 · 단가   →   결과 셀 : 매출', { size: 14, b: 1 });
      var rows = [[{ v: '', fill: C.grayL }, { v: '판매량', fill: C.grayL, b: 1 }, { v: '단가', fill: C.grayL, b: 1 }, { v: '매출', fill: C.blueL, b: 1 }],
        [{ v: '낙관', b: 1, tc: C.green }, '120', '1,000', { v: '120,000', b: 1 }], [{ v: '보통', b: 1 }, '100', '950', { v: '95,000', b: 1 }], [{ v: '비관', b: 1, tc: C.red }, '80', '900', { v: '72,000', b: 1 }]];
      s += grid(40, 40, rows, { cw: [80, 100, 100, 110], rh: 36, size: 15 });
      s += brace(122, 318, 190, '바뀌는 값 여러 개', { size: 13, b: 1, c: C.orange, tc: C.orange }) + brace(322, 428, 190, '결과 비교', { size: 13, b: 1, c: C.blue, tc: C.blue });
      s += t(240, 236, '시나리오 요약 보고서 · 변경 셀은 최대 32개', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 252, s);
    } },

  datatable: { cards: ['데이터 표'],
    cap: '데이터 표 — 변수(이율)가 여러 값으로 바뀔 때 수식 결과를 표로 한 번에 채운다 (숫자는 예시)',
    draw: function () {
      var s = t(16, 22, '이자 = 원금 × 이율   (원금 1,000,000)', { size: 14, b: 1 });
      var rows = [[{ v: '이율', fill: C.grayL, b: 1 }, { v: '=원금*이율', fill: C.blueL, b: 1, size: 13 }], [{ v: '1%', b: 1, tc: C.orange }, { v: '10,000', fill: C.greenL }], [{ v: '2%', b: 1, tc: C.orange }, { v: '20,000', fill: C.greenL }], [{ v: '3%', b: 1, tc: C.orange }, { v: '30,000', fill: C.greenL }]];
      s += grid(60, 40, rows, { cw: [90, 130], rh: 34, size: 15 });
      s += brace(60, 150, 186, '바꿔 넣을 값', { size: 13, b: 1, c: C.orange, tc: C.orange }) + brace(152, 280, 186, '자동으로 채움', { size: 13, b: 1, c: C.green, tc: C.green });
      s += t(310, 76, '변수 1개 → 한 줄', { size: 14 }) + t(310, 104, '변수 2개 → 가로·세로 표', { size: 14 });
      s += t(240, 234, '[데이터] → 가상 분석 → 데이터 표', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 250, s);
    } },

  consol: { cards: ['통합'],
    cap: '통합 — 여러 시트·범위의 같은 항목을 하나로 모아 합계·평균을 낸다 (숫자는 예시)',
    draw: function () {
      var s = '', M = [['1월', '10', '5'], ['2월', '20', '5'], ['3월', '30', '10']];
      M.forEach(function (m, i) {
        var y = 16 + i * 74;
        s += box(16, y, 44, 22, { fill: C.grayL, c: C.sub, r: 4, w: 1, label: m[0], size: 13 });
        s += grid(64, y, [[{ v: '볼트', fill: '#fff' }, m[1]], [{ v: '너트', fill: '#fff' }, m[2]]], { cw: [64, 50], rh: 28, size: 14 });
        s += arrow(182, y + 28, 280, 104, { c: C.sub, w: 1.4, head: 8 });
      });
      s += box(284, 60, 60, 22, { fill: C.blueL, c: C.blue, r: 4, w: 1, label: '합계', size: 13 });
      s += grid(284, 86, [[{ v: '볼트', b: 1 }, { v: '60', b: 1, tc: C.blue }], [{ v: '너트', b: 1 }, { v: '20', b: 1, tc: C.blue }]], { cw: [74, 70], rh: 34, size: 15 });
      s += t(362, 180, '위치 기준 / 항목(레이블) 기준', { a: 'm', size: 13 }) + t(362, 200, '「원본 데이터에 연결」 가능', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 244, s);
    } },

  /* ─── 차트 · 출력 · 매크로 ─── */
  charttypes: { cards: ['차트 종류', '원형 차트'],
    cap: '차트는 목적으로 고른다 — 막대(항목 비교) · 꺾은선(시간에 따른 변화) · 원형(비율, 계열 하나만) · 분산형(두 값의 관계)',
    draw: function () {
      var s = '', P = [['세로 막대', '비교'], ['꺾은선', '변화(추세)'], ['원형', '비율'], ['분산형', '두 값의 관계']];
      P.forEach(function (p, i) {
        var x = 12 + i * 117, bx = x + 10, by = 150;
        s += t(x + 54, 22, p[0], { a: 'm', size: 15, b: 1 });
        if (i !== 2) s += line(bx, by, bx + 90, by, { c: C.ink, w: 1.4 }) + line(bx, 40, bx, by, { c: C.ink, w: 1.4 });
        if (i === 0) [50, 80, 36, 96].forEach(function (h, k) { s += box(bx + 8 + k * 20, by - h, 14, h, { fill: C.blue, c: C.blue, r: 0, w: 1 }); });
        if (i === 1) s += F.poly([[bx + 8, 120], [bx + 30, 96], [bx + 52, 104], [bx + 74, 64], [bx + 88, 52]], { c: C.green, w: 3 });
        if (i === 2) {
          var cx = x + 54, cy = 96, r = 48;
          s += F.circle(cx, cy, r, { fill: C.blueL, c: C.blue, w: 1.6 }) +
            F.path('M' + cx + ',' + cy + ' L' + cx + ',' + (cy - r) + ' A' + r + ',' + r + ' 0 0 1 ' + (cx + r * Math.sin(2.2)) + ',' + (cy - r * Math.cos(2.2)) + ' Z', { fill: C.orange, c: C.orange, w: 1 });
        }
        if (i === 3) [[18, 120], [30, 110], [40, 96], [52, 100], [62, 80], [74, 72], [84, 56]].forEach(function (q) { s += dot(bx + q[0], q[1], 4.5, C.purple); });
        s += t(x + 54, 176, p[1], { a: 'm', size: 15, b: 1, c: [C.blue, C.green, C.orange, C.purple][i], ans: true });
      });
      s += t(240, 212, '원형은 데이터 계열을 하나만 넣을 수 있다', { a: 'm', size: 14, c: C.red, b: 1 });
      return F.svg(480, 230, s);
    } },

  chartparts: { cards: ['차트 구성 요소'],
    cap: '차트 구성 요소 — 차트 영역(전체) 안에 그림 영역, 축, 범례, 데이터 레이블, 차트 제목',
    draw: function () {
      var s = box(12, 12, 330, 236, { fill: '#fff', c: C.orange, w: 2, r: 4, dash: '6 4' });
      s += t(177, 34, '월별 생산량', { a: 'm', size: 16, b: 1 });
      s += box(56, 52, 220, 150, { fill: C.grayL, c: C.grayM, r: 0, w: 1 });
      s += line(56, 202, 276, 202, { c: C.ink, w: 1.6 }) + line(56, 52, 56, 202, { c: C.ink, w: 1.6 });
      [['0', 202], ['50', 152], ['100', 102], ['150', 52]].forEach(function (v) { s += t(50, v[1], v[0], { a: 'e', size: 12, c: C.sub }); });
      [[120, 90], [90, 60], [140, 110]].forEach(function (v, i) {
        var x = 80 + i * 66;
        s += box(x, 202 - v[0], 20, v[0], { fill: C.blue, c: C.blue, r: 0, w: 1 }) + box(x + 20, 202 - v[1], 20, v[1], { fill: C.green, c: C.green, r: 0, w: 1 });
        s += t(x + 20, 218, (i + 1) + '월', { a: 'm', size: 12 });
      });
      s += t(90, 202 - 120 - 10, '120', { a: 'm', size: 12, b: 1 });
      s += box(292, 96, 12, 12, { fill: C.blue, c: C.blue, r: 0, w: 1 }) + t(308, 102, 'A', { size: 12 }) + box(292, 116, 12, 12, { fill: C.green, c: C.green, r: 0, w: 1 }) + t(308, 122, 'B', { size: 12 });
      s += callout(240, 36, 360, 28, '차트 제목', { size: 14 });
      s += callout(90, 74, 360, 62, '데이터 레이블', { size: 14 });
      s += callout(304, 112, 360, 110, '범례', { size: 14 });
      s += callout(250, 150, 360, 150, '그림 영역', { size: 14 });
      s += callout(56, 180, 20, 262, '', {}) + t(16, 272, '세로(값) 축', { size: 13 });
      s += callout(200, 222, 360, 196, '가로(항목) 축', { size: 14 });
      s += callout(342, 240, 360, 236, '차트 영역(전체)', { size: 14, tc: C.orange });
      return F.svg(480, 284, s);
    } },

  trend: { cards: ['추세선'],
    cap: '추세선 — 데이터가 어느 쪽으로 가는지 보여 주는 선. 원형·도넛·방사형에는 넣을 수 없다',
    draw: function () {
      var s = line(20, 180, 280, 180, { c: C.ink, w: 1.6 }) + line(20, 30, 20, 180, { c: C.ink, w: 1.6 });
      [50, 70, 60, 95, 90, 120].forEach(function (h, i) { s += box(34 + i * 40, 180 - h, 24, h, { fill: C.blueL, c: C.blue, r: 0, w: 1.2 }); });
      s += line(40, 134, 270, 56, { c: C.red, w: 2.6, dash: '8 5' }) + t(208, 56, '추세선', { a: 'm', size: 15, b: 1, c: C.red });
      s += F.circle(390, 100, 56, { fill: C.greenL, c: C.green, w: 1.6 }) + F.path('M390,100 L390,44 A56,56 0 0 1 446,100 Z', { fill: C.green, c: C.green, w: 1 });
      s += cross(390, 190) + t(390, 222, '원형·도넛·방사형 ✗', { a: 'm', size: 13, b: 1, c: C.red });
      return F.svg(480, 238, s);
    } },

  chartkey: { cards: ['차트 생성 단축키'],
    cap: 'F11 은 새 차트 시트에, Alt+F1 은 지금 보고 있는 시트 위에 기본 차트를 만든다',
    draw: function () {
      function mini(x, y, w, h) { var o = box(x, y, w, h, { fill: '#fff', c: C.blue, r: 2, w: 1.6 }); [0.4, 0.7, 0.5].forEach(function (k, i) { o += box(x + 12 + i * (w - 24) / 3, y + h - 8 - (h - 20) * k, (w - 24) / 3 - 8, (h - 20) * k, { fill: C.blue, c: C.blue, r: 0, w: 1 }); }); return o; }
      var s = t(118, 22, 'F11', { a: 'm', size: 18, b: 1, c: C.blue }) + t(362, 22, 'Alt + F1', { a: 'm', size: 18, b: 1, c: C.green }) + divider(240, 12, 212);
      s += mini(30, 40, 176, 120);
      s += box(30, 166, 58, 22, { fill: C.grayL, c: C.sub, r: 2, w: 1, label: 'Sheet1', size: 12 }) + box(88, 166, 58, 22, { fill: C.blueL, c: C.blue, r: 2, w: 1.6, label: 'Chart1', size: 12 });
      s += t(118, 208, '새 차트 시트(탭)', { a: 'm', size: 14, b: 1 });
      s += sheet(262, 40, [['', '', ''], ['', '', ''], ['', '', '']], { cw: 54, rh: 28, rn: 22 });   /* 4행이 Sheet1 탭에 가려 3행으로 (12-08 검수) */
      s += mini(318, 76, 130, 84);
      s += box(262, 166, 58, 22, { fill: C.greenL, c: C.green, r: 2, w: 1.6, label: 'Sheet1', size: 12 });
      s += t(362, 208, '지금 시트 위에', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 224, s);
    } },

  printpage: { cards: ['페이지 설정', '인쇄 제목', '머리글/바닥글'],
    cap: '인쇄 제목(반복할 행)을 정하면 모든 쪽에 제목 행이 나온다. 머리글·바닥글은 쪽마다 위·아래에',
    draw: function () {
      function pg(x, n, rows) {
        var o = box(x, 30, 150, 206, { fill: '#fff', c: C.ink, r: 2, w: 1.4 });
        o += box(x + 10, 36, 130, 18, { fill: 'none', c: C.purple, r: 2, w: 1, dash: '4 3' }) + t(x + 75, 45, '2026 생산 일보', { a: 'm', size: 11, c: C.purple, halo: false });
        o += box(x + 14, 62, 122, 22, { fill: C.blueL, c: C.blue, r: 0, w: 1.4 }) + t(x + 75, 73, '날짜 · 품목 · 수량', { a: 'm', size: 11, b: 1, halo: false });
        for (var i = 0; i < rows; i++) o += box(x + 14, 84 + i * 16, 122, 16, { fill: '#fff', c: C.grayM, r: 0, w: 0.8 });
        o += box(x + 10, 210, 130, 18, { fill: 'none', c: C.purple, r: 2, w: 1, dash: '4 3' }) + t(x + 75, 219, '- ' + n + ' -', { a: 'm', size: 11, c: C.purple, halo: false });
        o += t(x + 75, 250, n + '쪽', { a: 'm', size: 13, b: 1 });
        return o;
      }
      var s = pg(20, 1, 7) + pg(190, 2, 4);
      s += callout(176, 45, 350, 40, '머리글', { size: 14, tc: C.purple, c: C.purple, ans: true });
      s += callout(326, 73, 350, 86, '인쇄 제목', { size: 14, b: 1, tc: C.blue, c: C.blue, ans: true }) + t(356, 106, '(반복할 행)', { size: 13, c: C.blue, ans: true });
      s += callout(326, 219, 350, 212, '바닥글', { size: 14, tc: C.purple, c: C.purple, ans: true });
      s += t(356, 146, '용지 방향 · 배율', { size: 13 }) + t(356, 166, '여백 · 인쇄 영역', { size: 13 }) + t(356, 186, '→ 페이지 설정', { size: 13, b: 1 });
      return F.svg(480, 264, s);
    } },

  macro: { cards: ['매크로', 'VBA / VBE'],
    cap: '매크로 — 기록 시작 → 작업 → 기록 중지 → 실행. 기록된 매크로는 VBE(Alt+F11)에서 VBA 코드로 보인다',
    draw: function () {
      var s = '', st = [['● 기록 시작', 'red'], ['작업 수행', 'sub'], ['■ 기록 중지', 'blue'], ['▶ 실행', 'green']];
      st.forEach(function (v, i) {
        var x = 12 + i * 118;
        s += box(x, 20, 102, 44, { fill: LIGHT[v[1]], c: C[v[1]], label: v[0], size: 14 });
        if (i < 3) s += arrow(x + 104, 42, x + 116, 42, { c: C.ink, w: 2, head: 8 });
      });
      s += t(422, 80, 'Ctrl + 영문자', { a: 'm', size: 13, c: C.green });
      s += box(20, 104, 300, 116, { fill: '#1f2937', c: C.ink, r: 6 }) + t(32, 120, 'VBE (Alt + F11)', { size: 13, c: '#9ca3af', halo: false });
      s += t(32, 148, 'Sub 표정리()', { size: 14, c: '#93c5fd', halo: false }) + t(48, 172, 'Range("A1").Font.Bold = True', { size: 13, c: '#f3f4f6', halo: false }) + t(32, 198, 'End Sub', { size: 14, c: '#93c5fd', halo: false });
      s += t(334, 132, '이름: 첫 글자는 문자', { size: 13 }) + t(334, 154, '공백 ✗ (대신 _)', { size: 13 });
      s += t(334, 186, '저장은 .xlsm', { size: 13, b: 1, c: C.red }) + t(334, 208, '(.xlsx 면 사라짐)', { size: 13, c: C.red });
      return F.svg(480, 236, s);
    } },

  /* ═════════════ 데이터베이스 일반 ═════════════ */

  /* ─── DB 개념 · 시스템 ─── */
  dbshare: { cards: ['데이터베이스 정의', 'DBMS', 'DB 장점'],
    cap: '부서마다 따로 두던 파일(같은 자료가 중복) → DBMS 를 거쳐 통합된 데이터베이스 하나를 함께 쓴다',
    draw: function () {
      var s = t(118, 22, '따로따로 파일', { a: 'm', size: 15, b: 1, c: C.red }) + t(362, 22, '데이터베이스', { a: 'm', size: 15, b: 1, c: C.blue }) + divider(240, 12, 240);
      ['교무부', '취업부', '행정실'].forEach(function (v, i) {
        var y = 42 + i * 62;
        s += box(20, y, 76, 44, { fill: C.grayL, c: C.sub, label: v, size: 14 }) + arrow(98, y + 22, 128, y + 22, { c: C.sub, w: 1.4, head: 7 }) +
          page(132, y - 2, 40, 48, { fill: C.redL, c: C.red }) + t(152, y + 28, '학생', { a: 'm', size: 11, halo: false });
      });
      s += t(100, 234, '같은 자료가 세 번 → 중복', { a: 'm', size: 13, b: 1, c: C.red });
      ['교무부', '취업부', '행정실'].forEach(function (v, i) {
        var y = 42 + i * 62;
        s += box(252, y, 70, 44, { fill: C.grayL, c: C.sub, label: v, size: 14 }) + arrow(324, y + 22, 352, 122, { c: C.sub, w: 1.4, head: 7 });
      });
      s += box(354, 96, 50, 52, { fill: C.orangeL, c: C.orange, label: 'DBMS', size: 12 });
      s += arrow(406, 122, 420, 122, { c: C.ink, w: 1.6, head: 7 });
      s += F.path('M422,100 v44 a22,8 0 0 0 44,0 v-44', { fill: C.blueL, c: C.blue, w: 1.6 }) + '<ellipse cx="444" cy="100" rx="22" ry="8" fill="' + C.blueL + '" stroke="' + C.blue + '" stroke-width="1.6"/>';
      s += t(444, 172, '통합 DB', { a: 'm', size: 13, b: 1, c: C.blue });
      s += t(362, 226, '중복 ↓ · 공유 · 일관성', { a: 'm', size: 13, b: 1, c: C.green });
      return F.svg(480, 250, s);
    } },

  schema3: { cards: ['스키마(Schema)', '데이터 독립성'],
    cap: '스키마 3단계 — 외부(사용자마다의 뷰) · 개념(전체 논리 구조) · 내부(물리 저장). 단계 사이가 독립성',
    draw: function () {
      var s = '';
      ['사용자 뷰 1', '사용자 뷰 2', '사용자 뷰 3'].forEach(function (v, i) { s += person(60 + i * 110, 34, { c: C.sub }) + box(20 + i * 110, 52, 90, 32, { fill: C.greenL, c: C.green, label: v, size: 13 }); });
      s += t(350, 68, '외부 스키마', { size: 15, b: 1, c: C.green });
      [65, 175, 285].forEach(function (x) { s += line(x, 86, 160, 118, { c: C.sub, w: 1.4 }); });
      s += box(40, 118, 250, 40, { fill: C.blueL, c: C.blue, label: '전체 논리 구조', size: 14 }) + t(350, 138, '개념 스키마', { size: 15, b: 1, c: C.blue });
      s += line(165, 158, 165, 190, { c: C.sub, w: 1.4 });
      s += box(40, 190, 250, 40, { fill: C.orangeL, c: C.orange, label: '실제 저장 방법', size: 14 }) + t(350, 210, '내부 스키마', { size: 15, b: 1, c: C.orange });
      s += t(302, 102, '↕ 논리적 독립성', { size: 13, c: C.purple, b: 1 }) + t(302, 176, '↕ 물리적 독립성', { size: 13, c: C.purple, b: 1 });
      s += t(165, 252, '한 단계를 바꿔도 다른 단계는 그대로', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 266, s);
    } },

  dbmodels: { cards: ['DBMS 종류'],
    cap: 'DBMS 종류 — 계층형(나무) · 네트워크형(그물) · 관계형(표). 지금 가장 많이 쓰는 것은 관계형',
    draw: function () {
      var s = t(80, 22, '계층형', { a: 'm', size: 15, b: 1 }) + t(240, 22, '네트워크형', { a: 'm', size: 15, b: 1 }) + t(400, 22, '관계형', { a: 'm', size: 15, b: 1, c: C.blue }) + divider(160, 12, 190) + divider(320, 12, 190);
      function nd(x, y) { return box(x - 16, y - 12, 32, 24, { fill: C.grayL, c: C.ink, r: 4, w: 1.4 }); }
      [[80, 54, 40, 110], [80, 54, 120, 110], [40, 110, 20, 164], [40, 110, 60, 164], [120, 110, 120, 164]].forEach(function (e) { s += line(e[0], e[1] + 12, e[2], e[3] - 12, { c: C.ink, w: 1.4 }); });
      [[80, 54], [40, 110], [120, 110], [20, 164], [60, 164], [120, 164]].forEach(function (p) { s += nd(p[0], p[1]); });
      var N = [[200, 54], [280, 54], [200, 120], [280, 120], [240, 170]];
      [[0, 2], [0, 3], [1, 2], [1, 3], [2, 4], [3, 4]].forEach(function (e) { s += line(N[e[0]][0], N[e[0]][1], N[e[1]][0], N[e[1]][1], { c: C.ink, w: 1.4 }); });
      N.forEach(function (p) { s += nd(p[0], p[1]); });
      s += grid(344, 50, [[{ v: '학번', fill: C.blueL, b: 1 }, { v: '이름', fill: C.blueL, b: 1 }], ['2601', '김'], ['2602', '이'], ['2603', '박']], { cw: [58, 54], rh: 28, size: 14 });
      s += t(80, 206, '부모 하나', { a: 'm', size: 13 }) + t(240, 206, '부모 여럿 가능', { a: 'm', size: 13 }) + t(400, 206, '행과 열의 표', { a: 'm', size: 13 });
      return F.svg(480, 222, s);
    } },

  sqlkind: { cards: ['DDL(정의어)', 'DML(조작어)', 'DCL(제어어)'],
    cap: 'SQL 세 갈래 — DDL 은 표의 틀(구조)을, DML 은 안의 자료를, DCL 은 권한·보안을 다룬다',
    draw: function () {
      var s = '', P = [['DDL', '정의어 — 구조', 'CREATE · ALTER · DROP', 'blue'], ['DML', '조작어 — 데이터', 'SELECT · INSERT\nUPDATE · DELETE', 'green'], ['DCL', '제어어 — 권한', 'GRANT · REVOKE\nCOMMIT · ROLLBACK', 'orange']];
      P.forEach(function (p, i) {
        var x = 12 + i * 156;
        s += t(x + 70, 22, p[0], { a: 'm', size: 18, b: 1, c: C[p[3]] }) + t(x + 70, 44, p[1], { a: 'm', size: 13 });
        s += t(x + 70, 196, p[2], { a: 'm', size: 12, b: 1, c: C[p[3]] });
      });
      s += grid(30, 64, [[{ v: '', fill: C.blueL }, { v: '', fill: C.blueL }, { v: '', fill: C.blueL }], ['', '', ''], ['', '', '']], { cw: [34, 34, 34], rh: 24 });
      s += box(30, 64, 102, 72, { fill: 'none', c: C.blue, w: 2.6, r: 0, dash: '6 4' }) + t(82, 154, '표의 틀', { a: 'm', size: 13, b: 1, c: C.blue });
      s += grid(186, 64, [[{ v: '학번', fill: C.grayL, size: 12 }, { v: '이름', fill: C.grayL, size: 12 }], ['2601', '김'], [{ v: '2602', fill: C.greenL }, { v: '이', fill: C.greenL }]], { cw: [52, 50], rh: 24, size: 13 });
      s += t(238, 154, '행을 넣고 고침', { a: 'm', size: 13, b: 1, c: C.green });
      s += person(362, 104, {}) + lockI(412, 104, C.orange) + t(394, 154, '누가 쓸 수 있나', { a: 'm', size: 13, b: 1, c: C.orange });
      return F.svg(480, 226, s);
    } },

  /* ─── 테이블 · 필드 ─── */
  tableparts: { cards: ['테이블', '기본 키(Primary Key)'],
    cap: '테이블 — 열이 필드, 행이 레코드. 기본 키는 레코드를 하나로 구별하는 필드(중복·빈 값 불가)',
    draw: function () {
      var rows = [[{ v: '학번', fill: C.orangeL, b: 1 }, { v: '이름', fill: C.grayL, b: 1 }, { v: '학과', fill: C.grayL, b: 1 }, { v: '연락처', fill: C.grayL, b: 1 }],
        ['2601', '김철수', '기계', '010-…'], [{ v: '2602', fill: C.blueL }, { v: '이영희', fill: C.blueL }, { v: '전자', fill: C.blueL }, { v: '010-…', fill: C.blueL }], ['2603', '박민수', '기계', '010-…']];
      var s = grid(20, 60, rows, { cw: [76, 84, 70, 90], rh: 34, size: 15 });
      s += keyI(30, 46, C.orange) + t(70, 46, '기본 키', { size: 14, b: 1, c: C.orange });
      s += box(194, 60, 70, 136, { fill: 'none', c: C.green, w: 2.4, r: 0 }) + t(229, 46, '필드(열)', { a: 'm', size: 14, b: 1, c: C.green });
      s += callout(340, 145, 360, 145, '레코드(행)', { size: 14, b: 1, tc: C.blue, c: C.blue });
      s += box(20, 212, 440, 36, { fill: C.orangeL, c: C.orange, r: 6 }) + t(240, 230, '기본 키 — 중복 ✗ · 빈 값(Null) ✗', { a: 'm', size: 15, b: 1, halo: false, ans: true });
      return F.svg(480, 262, s);
    } },

  autonum: { cards: ['일련 번호(AutoNumber)'],
    cap: '일련 번호 — 레코드를 추가하면 저절로 1씩 커진다. 지운 번호는 다시 쓰지 않고, 사람이 고칠 수 없다',
    draw: function () {
      var s = grid(20, 30, [[{ v: '번호', b: 1, fill: C.grayL }, { v: '품목', b: 1, fill: C.grayL }], ['1', '볼트'], ['2', '너트'], [{ v: '3', fill: C.redL, tc: C.red }, { v: '와셔', fill: C.redL, tc: C.red }]], { cw: [70, 90], rh: 32 });
      s += line(24, 142, 176, 142, { c: C.red, w: 2 }) + t(190, 142, '삭제', { size: 14, b: 1, c: C.red });
      s += arrow(236, 100, 270, 100, { c: C.ink, w: 2 });
      s += grid(284, 30, [[{ v: '번호', b: 1, fill: C.grayL }, { v: '품목', b: 1, fill: C.grayL }], ['1', '볼트'], ['2', '너트'], [{ v: '4', fill: C.greenL, b: 1 }, { v: '핀', fill: C.greenL }]], { cw: [70, 90], rh: 32 });
      s += t(364, 180, '새 레코드는 4번', { a: 'm', size: 15, b: 1, c: C.green }) + t(364, 204, '3 은 다시 쓰지 않는다', { a: 'm', size: 13 });
      return F.svg(480, 222, s);
    } },

  nullfig: { cards: ['Null 값'],
    cap: 'Null 은 「값이 아직 없음」 — 숫자 0 이나 공백 문자와는 다르다',
    draw: function () {
      var s = '', P = [['', 'Null', '값이 아직 없음', 'purple'], ['0', '숫자 0', '0 이라는 값', 'blue'], ['" "', '공백 문자', '빈칸 글자 하나', 'green']];
      P.forEach(function (p, i) {
        var x = 26 + i * 152;
        s += box(x, 30, 124, 50, { fill: '#fff', c: C[p[3]], r: 0, w: 2.2, label: p[0], size: 18 });
        s += t(x + 62, 104, p[1], { a: 'm', size: 16, b: 1, c: C[p[3]] }) + t(x + 62, 128, p[2], { a: 'm', size: 13 });
        if (i < 2) s += t(x + 138, 55, '≠', { a: 'm', size: 22, b: 1, c: C.red });
      });
      s += t(240, 168, '기본 키에는 Null 을 넣을 수 없다', { a: 'm', size: 14, c: C.sub });
      return F.svg(480, 186, s);
    } },

  index: { cards: ['인덱스(Index)'],
    cap: '인덱스 — 책 뒤의 찾아보기처럼 정렬된 목록으로 레코드 위치를 바로 찾아 검색·정렬이 빨라진다',
    draw: function () {
      var s = t(80, 22, '인덱스(이름순)', { a: 'm', size: 14, b: 1, c: C.blue }) + t(340, 22, '테이블(입력한 순서)', { a: 'm', size: 14, b: 1 });
      var idx = [['강민호', 4], ['김철수', 2], ['박민수', 3], ['이영희', 1]], tb = ['이영희', '김철수', '박민수', '강민호'];
      idx.forEach(function (v, i) { s += grid(20, 36 + i * 32, [[{ v: v[0], fill: C.blueL }, { v: v[1] + '번', size: 13, tc: C.sub }]], { cw: [80, 44], rh: 32 }); });
      tb.forEach(function (v, i) { s += grid(270, 36 + i * 32, [[{ v: (i + 1) + '', fill: C.grayL, size: 13 }, v, '…']], { cw: [34, 90, 50], rh: 32 }); });
      s += arrow(146, 52 + 32, 268, 52 + 32, { c: C.blue, w: 1.6, head: 8 }) + arrow(146, 52, 268, 52 + 96, { c: C.blue, w: 1.6, head: 8, dash: '5 4' });
      s += t(240, 188, '검색·정렬이 빨라진다 · 중복 허용/불가 지정', { a: 'm', size: 13 });
      s += t(240, 210, 'OLE 개체 · 첨부 파일 필드에는 만들 수 없다', { a: 'm', size: 13, c: C.red });
      return F.svg(480, 226, s);
    } },

  inputctrl: { cards: ['입력 마스크', '유효성 검사 규칙'],
    cap: '입력 마스크는 정해진 틀대로만 입력하게, 유효성 검사 규칙은 조건에 맞는 값만 들어오게 한다',
    draw: function () {
      var s = t(118, 22, '입력 마스크', { a: 'm', size: 15, b: 1, c: C.blue }) + t(362, 22, '유효성 검사 규칙', { a: 'm', size: 15, b: 1, c: C.orange }) + divider(240, 12, 206);
      s += t(30, 60, '전화번호', { size: 13, c: C.sub }) + box(30, 70, 176, 36, { fill: '#fff', c: C.blue, r: 2, w: 2, label: '010-____-____', size: 16 });
      s += t(118, 132, '틀 안에 숫자만 채운다', { a: 'm', size: 13 });
      s += t(270, 60, '재고 수량', { size: 13, c: C.sub }) + box(270, 70, 90, 36, { fill: '#fff', c: C.red, r: 2, w: 2, label: '-5', size: 16 });
      s += box(372, 70, 92, 36, { fill: C.grayL, c: C.sub, r: 4, label: '규칙 >=0', size: 13 });
      s += cross(290, 136) + t(306, 136, '「0 이상만 입력」', { size: 13, c: C.red });
      s += t(362, 170, '유효성 검사 텍스트가 뜬다', { a: 'm', size: 13 });
      return F.svg(480, 214, s);
    } },

  lookupw: { cards: ['조회 마법사'],
    cap: '조회 마법사 — 다른 테이블이나 값 목록에서 골라 넣도록 콤보 상자(▼)를 만든다',
    draw: function () {
      var s = t(16, 22, '학생 테이블', { size: 14, b: 1 });
      s += grid(16, 32, [[{ v: '이름', b: 1, fill: C.grayL }, { v: '학과', b: 1, fill: C.grayL }], ['김철수', { v: '기계과 ▼', fill: '#fff', tc: C.blue, b: 1 }]], { cw: [90, 110], rh: 32 });
      ['기계과', '전자과', '전기과'].forEach(function (v, i) { s += box(106, 96 + i * 28, 110, 28, { fill: i === 0 ? C.blueL : '#fff', c: C.blue, r: 0, w: 1.2, label: v, size: 14, b: 0 }); });
      s += t(310, 22, '학과 테이블', { size: 14, b: 1 });
      s += grid(310, 32, [[{ v: '학과', b: 1, fill: C.grayL }], ['기계과'], ['전자과'], ['전기과']], { cw: [110], rh: 30 });
      s += arrow(306, 110, 222, 110, { c: C.blue, w: 2 }) + t(264, 96, '목록을 가져옴', { a: 'm', size: 12, c: C.blue });
      s += t(240, 206, '잘못 입력하는 일이 줄어든다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 222, s);
    } },

  /* ─── 관계 · 정규화 ─── */
  erd: { cards: ['개체·속성·관계'],
    cap: 'E-R 그림 — 개체(사각형)는 대상, 속성(타원)은 특성, 관계(마름모)는 개체끼리의 연관',
    draw: function () {
      function ell(cx, cy, lab) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="44" ry="18" fill="' + C.greenL + '" stroke="' + C.green + '" stroke-width="1.6"/>' + t(cx, cy, lab, { a: 'm', size: 13, halo: false }); }
      var s = box(30, 110, 100, 46, { fill: C.blueL, c: C.blue, label: '학생', size: 16 }) + box(350, 110, 100, 46, { fill: C.blueL, c: C.blue, label: '과목', size: 16 });
      s += F.poly([[240, 100], [300, 133], [240, 166], [180, 133]], { close: 1, fill: C.orangeL, c: C.orange, w: 1.8 }) + t(240, 133, '수강', { a: 'm', size: 15, b: 1, halo: false });
      s += line(132, 133, 180, 133, { c: C.ink, w: 1.6 }) + line(300, 133, 348, 133, { c: C.ink, w: 1.6 });
      s += t(156, 120, 'M', { a: 'm', size: 13, b: 1 }) + t(324, 120, 'N', { a: 'm', size: 13, b: 1 });
      s += ell(50, 46, '학번') + ell(140, 40, '이름') + line(60, 64, 70, 110, { c: C.green, w: 1.2 }) + line(130, 58, 100, 110, { c: C.green, w: 1.2 });
      s += ell(350, 40, '과목코드') + ell(440, 46, '과목명') + line(360, 58, 380, 110, { c: C.green, w: 1.2 }) + line(430, 64, 420, 110, { c: C.green, w: 1.2 });
      s += box(34, 196, 16, 12, { fill: C.blueL, c: C.blue, r: 0, w: 1.2 }) + t(56, 202, '개체', { size: 13 }) +
        '<ellipse cx="130" cy="202" rx="12" ry="7" fill="' + C.greenL + '" stroke="' + C.green + '"/>' + t(148, 202, '속성', { size: 13 }) +
        F.poly([[226, 194], [236, 202], [226, 210], [216, 202]], { close: 1, fill: C.orangeL, c: C.orange, w: 1.2 }) + t(244, 202, '관계', { size: 13 });
      return F.svg(480, 222, s);
    } },

  relterms: { cards: ['튜플·애트리뷰트·도메인', '차수·카디널리티'],
    cap: '튜플 = 행(레코드), 애트리뷰트 = 열(필드). 차수는 열의 개수, 카디널리티는 행의 개수, 도메인은 한 속성이 가질 수 있는 값의 모임',
    draw: function () {
      var rows = [[{ v: '학번', fill: C.grayL, b: 1 }, { v: '이름', fill: C.grayL, b: 1 }, { v: '학년', fill: C.grayL, b: 1 }], ['2601', '김', '1'], [{ v: '2602', fill: C.blueL }, { v: '이', fill: C.blueL }, { v: '2', fill: C.blueL }], ['2603', '박', '3'], ['2604', '최', '2']];
      var s = grid(40, 48, rows, { cw: [80, 70, 70], rh: 30, size: 15 });
      s += brace(40, 260, 38, '애트리뷰트(열) 3개 → 차수 3', { up: 1, size: 14, b: 1, c: C.green, tc: C.green });
      s += F.path('M266,78 h8 v120 h-8', { c: C.purple, w: 1.4 }) + t(282, 138, '튜플(행) 4개', { size: 14, b: 1, c: C.purple }) + t(282, 160, '→ 카디널리티 4', { size: 14, b: 1, c: C.purple });
      s += callout(40 + 150 + 35, 138, 360, 214, '학년의 도메인 = {1, 2, 3}', { size: 14, b: 1, tc: C.orange, c: C.orange, a: 'e' });
      return F.svg(480, 232, s);
    } },

  keys: { cards: ['키의 종류'],
    cap: '슈퍼 키 중 꼭 필요한 것만 남긴 것이 후보 키, 그중 고른 하나가 기본 키, 나머지가 대체 키 (학생 표 예)',
    draw: function () {
      var s = '<ellipse cx="200" cy="120" rx="186" ry="100" fill="' + C.grayL + '" stroke="' + C.sub + '" stroke-width="1.6"/>';
      s += t(28, 120, '슈퍼 키', { size: 15, b: 1, c: C.sub }) + t(28, 142, '{학번,이름}', { size: 12, c: C.sub });
      s += '<ellipse cx="250" cy="132" rx="120" ry="64" fill="' + C.blueL + '" stroke="' + C.blue + '" stroke-width="1.8"/>';
      s += t(250, 84, '후보 키 — 유일 + 최소', { a: 'm', size: 14, b: 1, c: C.blue });
      s += box(128, 110, 96, 44, { fill: C.orangeL, c: C.orange, label: '학번', size: 15 }) + t(176, 168, '기본 키', { a: 'm', size: 14, b: 1, c: C.orange });
      s += box(248, 110, 96, 44, { fill: '#fff', c: C.blue, label: '주민번호', size: 15 }) + t(296, 168, '대체 키', { a: 'm', size: 14, b: 1, c: C.blue });
      s += box(396, 40, 76, 60, { fill: C.greenL, c: C.green }) + t(434, 60, '외래 키', { a: 'm', size: 13, b: 1, halo: false }) + t(434, 82, '다른 표의\n기본 키', { a: 'm', size: 11, halo: false });
      return F.svg(480, 236, s);
    } },

  fk: { cards: ['외래 키(Foreign Key)', '개체 무결성', '참조 무결성'],
    cap: '외래 키는 다른 표의 기본 키를 가리켜 두 표를 잇는다. 참조 무결성 — 기본 표에 없는 값은 넣을 수 없다',
    draw: function () {
      var s = t(20, 22, '학생', { size: 15, b: 1 }) + t(280, 22, '수강', { size: 15, b: 1 });
      s += grid(20, 32, [[{ v: '학번 🔑', fill: C.orangeL, b: 1 }, { v: '이름', fill: C.grayL, b: 1 }], ['2601', '김철수'], ['2602', '이영희']], { cw: [90, 90], rh: 32 });
      s += grid(280, 32, [[{ v: '학번', fill: C.greenL, b: 1 }, { v: '과목', fill: C.grayL, b: 1 }], ['2601', 'CAD'], ['2601', 'PLC'], ['2602', 'CAD'], [{ v: '2699', fill: C.redL, tc: C.red, b: 1 }, { v: 'CAD', fill: C.redL, tc: C.red }]], { cw: [80, 80], rh: 32 });
      s += arrow(278, 80, 202, 80, { c: C.blue, w: 2.2 });
      s += t(214, 68, '1', { a: 'm', size: 14, b: 1, c: C.blue }) + t(266, 68, '∞', { a: 'm', size: 15, b: 1, c: C.blue });
      s += t(65, 146, '기본 키', { a: 'm', size: 14, b: 1, c: C.orange, ans: true }) + t(320, 214, '외래 키', { a: 'm', size: 14, b: 1, c: C.green, ans: true });
      s += cross(452, 176) + t(20, 188, '학생 표에 없는 학번 → 거부', { size: 14, b: 1, c: C.red, ans: true }) + t(20, 210, '(참조 무결성)', { size: 13, c: C.red });
      s += t(20, 240, '개체 무결성 — 기본 키는 Null·중복 불가', { size: 13, c: C.sub, ans: true });
      return F.svg(480, 256, s);
    } },

  rel3: { cards: ['관계 종류'],
    cap: '관계 — 1:1, 1:N(가장 흔함), M:N. M:N 은 가운데 연결 테이블을 두어 1:N 두 개로 나눈다',
    draw: function () {
      var s = '';
      function tb(x, y, lab, col) { return box(x, y, 84, 36, { fill: LIGHT[col || 'blue'], c: C[col || 'blue'], label: lab, size: 15 }); }
      function ln(x1, x2, y, a, b) { return line(x1, y, x2, y, { c: C.ink, w: 1.8 }) + t(x1 + 12, y - 12, a, { a: 'm', size: 14, b: 1, c: C.red }) + t(x2 - 12, y - 12, b, { a: 'm', size: 14, b: 1, c: C.red }); }
      s += t(16, 34, '1 : 1', { size: 16, b: 1 }) + tb(90, 16, '학생') + ln(174, 290, 34, '1', '1') + tb(290, 16, '학생증');
      s += t(16, 94, '1 : N', { size: 16, b: 1 }) + tb(90, 76, '학과') + ln(174, 290, 94, '1', 'N') + tb(290, 76, '학생');
      s += t(390, 94, '가장 흔함', { size: 13, c: C.sub });
      s += t(16, 154, 'M : N', { size: 16, b: 1 }) + tb(90, 136, '학생') + ln(174, 290, 154, 'M', 'N') + tb(290, 136, '과목');
      s += arrow(240, 178, 240, 196, { c: C.sub, w: 1.6, head: 8 });
      s += tb(16, 202, '학생') + ln(100, 188, 220, '1', 'N') + tb(188, 202, '수강', 'orange') + ln(272, 360, 220, 'N', '1') + tb(360, 202, '과목');
      s += t(230, 254, '연결 테이블', { a: 'm', size: 13, b: 1, c: C.orange });
      return F.svg(480, 268, s);
    } },

  normalize: { cards: ['정규화(Normalization)', '이상 현상(Anomaly)'],
    cap: '같은 자료가 되풀이된 표는 한 곳만 고치면 어긋난다(이상 현상) → 표를 나누는 것이 정규화',
    draw: function () {
      var rows = [[{ v: '학번', fill: C.grayL, b: 1 }, { v: '학과', fill: C.grayL, b: 1 }, { v: '학과 전화', fill: C.grayL, b: 1 }],
        ['2601', '기계', { v: '031-111', fill: C.redL }], ['2602', '기계', { v: '031-999', fill: C.redL, tc: C.red, b: 1 }], ['2603', '전자', '031-222']];
      var s = grid(16, 30, rows, { cw: [66, 60, 90], rh: 30, size: 14 });
      s += t(16, 16, '학과 전화가 줄마다 되풀이', { size: 13, c: C.red, b: 1 });
      s += t(16, 166, '한 줄만 고치면 어긋난다', { size: 13, c: C.red }) + t(16, 188, '→ 갱신 이상', { size: 13, b: 1, c: C.red });
      s += t(16, 212, '삽입·삭제 이상도 같은 까닭', { size: 13, c: C.sub });
      s += arrow(240, 90, 270, 90, { c: C.blue, w: 2.4 }) + t(255, 72, '나눔', { a: 'm', size: 13, b: 1, c: C.blue });
      s += grid(282, 20, [[{ v: '학번', fill: C.blueL, b: 1 }, { v: '학과', fill: C.blueL, b: 1 }], ['2601', '기계'], ['2602', '기계'], ['2603', '전자']], { cw: [60, 60], rh: 26, size: 13 });
      s += grid(282, 136, [[{ v: '학과', fill: C.greenL, b: 1 }, { v: '전화', fill: C.greenL, b: 1 }], ['기계', '031-111'], ['전자', '031-222']], { cw: [60, 90], rh: 26, size: 13 });
      s += t(400, 60, '학생', { size: 14, b: 1, c: C.blue }) + t(440, 176, '학과', { size: 14, b: 1, c: C.green });
      return F.svg(480, 222, s);
    } },

  /* ─── 쿼리 · SQL ─── */
  qtypes: { cards: ['선택 쿼리', '매개 변수 쿼리', '실행(액션) 쿼리'],
    cap: '선택 쿼리는 골라 보여 주기만, 매개 변수 쿼리는 실행할 때 조건을 묻고, 실행 쿼리는 테이블을 실제로 바꾼다',
    draw: function () {
      var s = divider(160, 12, 230) + divider(320, 12, 230);
      s += t(80, 22, '선택 쿼리', { a: 'm', size: 15, b: 1, c: C.blue, ans: true });
      s += grid(20, 40, [[{ v: '', fill: C.grayL }, { v: '', fill: C.grayL }], [{ v: '', fill: C.blueL }, { v: '', fill: C.blueL }], ['', ''], [{ v: '', fill: C.blueL }, { v: '', fill: C.blueL }]], { cw: [60, 60], rh: 22 });
      s += F.circle(118, 92, 16, { fill: 'none', c: C.blue, w: 2.4 }) + line(130, 104, 142, 116, { c: C.blue, w: 3 });
      s += t(80, 150, '골라서 보여 줌', { a: 'm', size: 13 }) + t(80, 172, '원본은 그대로', { a: 'm', size: 13, b: 1, c: C.green });
      s += t(240, 22, '매개 변수 쿼리', { a: 'm', size: 15, b: 1, c: C.purple, ans: true });
      s += box(174, 42, 132, 94, { fill: '#fff', c: C.sub, r: 6 }) + t(240, 62, '[학과를 입력하세요]', { a: 'm', size: 11, halo: false });
      s += box(186, 78, 108, 24, { fill: '#fff', c: C.purple, r: 2, w: 1.6, label: '기계과', size: 13, b: 0 }) + box(212, 108, 56, 20, { fill: C.grayL, c: C.sub, r: 3, w: 1, label: '확인', size: 11 });
      s += t(240, 150, '실행할 때마다', { a: 'm', size: 13 }) + t(240, 172, '조건을 물어봄', { a: 'm', size: 13, b: 1, c: C.purple });
      s += t(400, 22, '실행 쿼리', { a: 'm', size: 15, b: 1, c: C.red, ans: true });
      ['테이블 만들기', '추가', '업데이트', '삭제'].forEach(function (v, i) { s += box(340, 40 + i * 26, 120, 22, { fill: C.redL, c: C.red, r: 4, w: 1.2, label: v, size: 12 }); });
      s += t(400, 164, '테이블을 바꿈', { a: 'm', size: 13 }) + t(400, 186, '되돌릴 수 없다', { a: 'm', size: 13, b: 1, c: C.red });
      return F.svg(480, 206, s);
    } },

  crosstab: { cards: ['크로스탭 쿼리'],
    cap: '크로스탭 쿼리 — 긴 목록을 행(반)과 열(과목)로 교차시켜 요약한다. 엑셀의 피벗 테이블과 비슷 (숫자는 예시)',
    draw: function () {
      var s = grid(16, 20, [[{ v: '반', fill: C.grayL, b: 1 }, { v: '과목', fill: C.grayL, b: 1 }, { v: '평균', fill: C.grayL, b: 1 }], ['1반', 'CAD', '82'], ['1반', 'PLC', '75'], ['2반', 'CAD', '88'], ['2반', 'PLC', '79']], { cw: [50, 56, 50], rh: 30, size: 14 });
      s += arrow(176, 95, 222, 95, { c: C.blue, w: 2.4 });
      s += grid(232, 50, [[{ v: '', fill: C.grayL }, { v: 'CAD', fill: C.greenL, b: 1 }, { v: 'PLC', fill: C.greenL, b: 1 }], [{ v: '1반', fill: C.blueL, b: 1 }, '82', '75'], [{ v: '2반', fill: C.blueL, b: 1 }, '88', '79']], { cw: [66, 70, 70], rh: 34, size: 15 });
      s += t(302, 40, '열 머리글 = 과목', { size: 13, c: C.green, b: 1, a: 'm' }) + t(265, 170, '행 머리글 = 반', { size: 13, c: C.blue, b: 1, a: 'm' });
      return F.svg(480, 190, s);
    } },

  sqlorder: { cards: ['SELECT ~ FROM ~ WHERE', 'GROUP BY / HAVING', 'ORDER BY', '집계 함수'],
    cap: 'SELECT 문을 적는 순서와 각 절이 하는 일 — WHERE 는 묶기 전의 행을, HAVING 은 묶은 뒤의 그룹을 거른다',
    draw: function () {
      var R = [['SELECT', '어떤 열을 (집계: SUM·AVG·COUNT·MAX·MIN)', 'blue', 0], ['FROM', '어느 표에서', 'green', 1], ['WHERE', '묶기 전 — 행을 거른다', 'orange', 1],
        ['GROUP BY', '같은 값끼리 묶는다', 'purple', 0], ['HAVING', '묶은 뒤 — 그룹을 거른다', 'red', 1], ['ORDER BY', '정렬 (ASC 기본 · DESC 내림)', 'sub', 0]];
      var s = '';
      R.forEach(function (r, i) {
        var y = 14 + i * 42;
        s += box(16, y, 124, 34, { fill: LIGHT[r[2]], c: C[r[2]], r: 6 }) + t(78, y + 17, r[0], { a: 'm', size: 15, b: 1, halo: false, ans: !!r[3] });
        s += t(152, y + 17, r[1], { size: 14, ans: i === 5 });
        if (i < 5) s += arrow(78, y + 35, 78, y + 41, { c: C.sub, w: 1.2, head: 6 });
      });
      s += t(16, 276, '예) SELECT 학과, AVG(점수) FROM 성적 GROUP BY 학과 HAVING AVG(점수) >= 80', { size: 12, c: C.sub });
      return F.svg(480, 290, s);
    } },

  join: { cards: ['조인(JOIN)'],
    cap: '조인 — 두 표를 같은 필드로 잇는다. 내부 조인은 짝이 있는 것만, 왼쪽 외부 조인은 왼쪽 표를 모두 남긴다',
    draw: function () {
      var s = t(16, 16, '학생', { size: 13, b: 1 }) + grid(16, 24, [[{ v: '학번', fill: C.grayL, b: 1 }, { v: '이름', fill: C.grayL, b: 1 }], ['1', '김'], [{ v: '2', tc: C.orange, b: 1 }, { v: '이', tc: C.orange, b: 1 }], ['3', '박']], { cw: [50, 50], rh: 26, size: 13 });
      s += t(150, 16, '수강', { size: 13, b: 1 }) + grid(150, 24, [[{ v: '학번', fill: C.grayL, b: 1 }, { v: '과목', fill: C.grayL, b: 1 }], ['1', 'CAD'], ['1', 'PLC'], ['3', 'CAD']], { cw: [50, 60], rh: 26, size: 13 });
      s += t(290, 30, '학번이 같은 행끼리 연결', { size: 13, b: 1, c: C.blue }) + t(290, 54, '「이」 는 수강 기록이 없다', { size: 13, c: C.orange });
      s += hdiv(16, 464, 136);
      s += t(118, 158, '내부 조인', { a: 'm', size: 15, b: 1, c: C.blue });
      s += grid(58, 168, [['김', 'CAD'], ['김', 'PLC'], ['박', 'CAD']], { cw: [60, 60], rh: 24, size: 13 });
      s += t(362, 158, '왼쪽 외부 조인', { a: 'm', size: 15, b: 1, c: C.green });
      s += grid(302, 168, [['김', 'CAD'], ['김', 'PLC'], [{ v: '이', fill: C.orangeL, b: 1 }, { v: '(빈칸)', fill: C.orangeL, size: 12, tc: C.sub }], ['박', 'CAD']], { cw: [60, 60], rh: 24, size: 13 });
      s += t(118, 256, '짝이 있는 것만', { a: 'm', size: 13 }) + t(362, 280, '왼쪽(학생)은 모두', { a: 'm', size: 13 });
      return F.svg(480, 294, s);
    } },

  distinct: { cards: ['DISTINCT / LIKE'],
    cap: 'DISTINCT 는 중복을 없애고, LIKE 는 패턴으로 찾는다 — 액세스에서 * 는 여러 글자, ? 는 한 글자',
    draw: function () {
      var s = t(118, 22, 'SELECT DISTINCT 학과', { a: 'm', size: 14, b: 1, c: C.blue }) + t(362, 22, 'WHERE 이름 LIKE "김*"', { a: 'm', size: 14, b: 1, c: C.green }) + divider(240, 12, 220);
      ['기계', '전자', '기계', '전기', '전자'].forEach(function (v, i) { s += box(26, 38 + i * 28, 70, 28, { fill: i === 2 || i === 4 ? C.redL : '#fff', c: C.grayM, r: 0, w: 1.2, label: v, size: 14, b: 0, lc: i === 2 || i === 4 ? C.red : C.ink }); });
      s += arrow(102, 108, 136, 108, { c: C.blue, w: 2 });
      ['기계', '전자', '전기'].forEach(function (v, i) { s += box(142, 66 + i * 28, 70, 28, { fill: C.blueL, c: C.blue, r: 0, w: 1.2, label: v, size: 14 }); });
      [['김철수', 1], ['이김수', 0], ['김', 1], ['박민수', 0]].forEach(function (v, i) {
        var y = 52 + i * 34;
        s += box(290, y - 14, 90, 28, { fill: v[1] ? C.greenL : '#fff', c: C.grayM, r: 0, w: 1.2, label: v[0], size: 14, b: 0 }) + (v[1] ? check(404, y) : cross(404, y));
      });
      s += t(362, 206, '* 여러 글자 · ? 한 글자', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 222, s);
    } },

  /* ─── 폼 ─── */
  formsec: { cards: ['폼(Form)', '폼 구역'],
    cap: '폼 구역 — 머리글·바닥글은 한 번, 본문은 레코드마다 되풀이된다 (페이지 머리글·바닥글은 인쇄할 때)',
    draw: function () {
      var s = box(16, 12, 250, 250, { fill: '#fff', c: C.ink, r: 4, w: 1.6 });
      s += box(24, 20, 234, 34, { fill: C.purpleL, c: C.purple, r: 2, w: 1.2 }) + t(141, 37, '학생 정보 입력', { a: 'm', size: 15, b: 1, halo: false });
      s += box(24, 58, 234, 20, { fill: '#fff', c: C.blue, r: 2, w: 1.2, dash: '4 3' });
      for (var i = 0; i < 3; i++) {
        var y = 84 + i * 42;
        s += box(24, y, 234, 38, { fill: C.greenL, c: C.green, r: 2, w: 1.2 }) + t(34, y + 19, '학번', { size: 12, halo: false }) + box(70, y + 8, 60, 22, { fill: '#fff', c: C.sub, r: 2, w: 1 }) +
          t(142, y + 19, '이름', { size: 12, halo: false }) + box(176, y + 8, 72, 22, { fill: '#fff', c: C.sub, r: 2, w: 1 });
      }
      s += box(24, 214, 234, 18, { fill: '#fff', c: C.blue, r: 2, w: 1.2, dash: '4 3' });
      s += box(24, 236, 234, 20, { fill: C.purpleL, c: C.purple, r: 2, w: 1.2 }) + t(141, 246, '인원 합계', { a: 'm', size: 12, halo: false });
      s += callout(258, 37, 284, 30, '폼 머리글 — 맨 위 한 번', { size: 13, tc: C.purple, c: C.purple });
      s += callout(258, 68, 284, 64, '페이지 머리글 (인쇄할 때)', { size: 13, tc: C.blue, c: C.blue });
      s += callout(258, 145, 284, 130, '본문', { size: 15, b: 1, tc: C.green, c: C.green, ans: true }) + t(290, 154, '레코드마다 반복', { size: 13, b: 1, c: C.green, ans: true });
      s += callout(258, 223, 284, 208, '페이지 바닥글 (인쇄할 때)', { size: 13, tc: C.blue, c: C.blue });
      s += callout(258, 246, 284, 244, '폼 바닥글 — 맨 아래 한 번', { size: 13, tc: C.purple, c: C.purple });
      return F.svg(480, 274, s);
    } },

  controls: { cards: ['바운드 컨트롤', '언바운드 컨트롤', '계산 컨트롤', '컨트롤 원본'],
    cap: '바운드는 필드와 연결된 컨트롤, 언바운드는 연결 안 된 것(레이블·선), 계산 컨트롤은 = 로 시작하는 식',
    draw: function () {
      var s = box(16, 16, 250, 170, { fill: '#fff', c: C.ink, r: 4, w: 1.6 }) + t(28, 34, '주문 입력', { size: 15, b: 1 });
      [['단가', '500', 58], ['수량', '3', 98]].forEach(function (r) {
        s += t(40, r[2] + 14, r[0], { size: 14, c: C.purple }) + box(96, r[2], 120, 28, { fill: C.blueL, c: C.blue, r: 2, w: 1.6, label: r[1], size: 14 });
      });
      s += t(40, 152, '금액', { size: 14, c: C.purple }) + box(96, 138, 150, 28, { fill: C.orangeL, c: C.orange, r: 2, w: 1.6, label: '1,500', size: 14 });
      s += t(28, 208, '보라 글자(레이블) = 언바운드', { size: 13, b: 1, c: C.purple });
      s += callout(216, 72, 290, 60, '바운드 — 필드와 연결', { size: 13, b: 1, tc: C.blue, c: C.blue });
      s += t(296, 84, '컨트롤 원본 : 단가', { size: 13 });
      s += callout(246, 152, 290, 140, '계산 컨트롤', { size: 13, b: 1, tc: C.orange, c: C.orange });
      s += t(296, 164, '컨트롤 원본 :', { size: 13 }) + t(296, 186, '=[단가]*[수량]', { size: 14, b: 1, c: C.orange });
      s += t(296, 212, '결과는 테이블에 저장 ✗', { size: 13, c: C.red });
      return F.svg(480, 232, s);
    } },

  subform: { cards: ['하위 폼(Subform)'],
    cap: '하위 폼 — 폼 안에 넣은 폼. 1:N 관계에서 기본 폼은 「1」 쪽, 하위 폼은 「N」 쪽을 보여 준다',
    draw: function () {
      var s = box(16, 12, 300, 222, { fill: C.blueL, c: C.blue, r: 6, w: 1.8 }) + t(30, 32, '기본 폼 — 학과', { size: 15, b: 1, c: C.blue, halo: false });
      s += t(34, 64, '학과', { size: 14, halo: false }) + box(80, 52, 120, 26, { fill: '#fff', c: C.sub, r: 2, w: 1, label: '기계과', size: 14, b: 0 });
      s += box(30, 94, 272, 128, { fill: C.orangeL, c: C.orange, r: 4, w: 1.8 }) + t(42, 112, '하위 폼 — 학생', { size: 14, b: 1, c: C.orange, halo: false });
      s += grid(42, 124, [[{ v: '학번', fill: C.grayL, b: 1 }, { v: '이름', fill: C.grayL, b: 1 }], ['2601', '김철수'], ['2603', '박민수']], { cw: [110, 138], rh: 28, size: 13 });
      s += t(344, 64, '1 (일)', { size: 18, b: 1, c: C.blue }) + t(344, 88, '학과 하나', { size: 13 });
      s += t(344, 160, 'N (다)', { size: 18, b: 1, c: C.orange }) + t(344, 184, '그 학과 학생 여럿', { size: 13 });
      return F.svg(480, 246, s);
    } },

  formviews: { cards: ['폼 종류'],
    cap: '폼 모양 — 단일 폼(레코드 하나씩), 연속 폼(여러 레코드를 이어서), 데이터시트(표 모양)',
    draw: function () {
      var s = '', P = ['단일 폼', '연속 폼', '데이터시트'];
      P.forEach(function (p, i) { s += t(80 + i * 160, 22, p, { a: 'm', size: 15, b: 1 }); });
      s += divider(160, 12, 200) + divider(320, 12, 200);
      s += box(20, 40, 120, 150, { fill: C.blueL, c: C.blue, r: 4 });
      ['학번', '이름', '학과'].forEach(function (v, i) { s += t(30, 66 + i * 40, v, { size: 12, halo: false }) + box(66, 54 + i * 40, 64, 24, { fill: '#fff', c: C.sub, r: 2, w: 1 }); });
      for (var k = 0; k < 3; k++) {
        s += box(180, 40 + k * 52, 120, 46, { fill: C.greenL, c: C.green, r: 4 });
        s += t(190, 56 + k * 52, '학번', { size: 11, halo: false }) + box(222, 48 + k * 52, 70, 16, { fill: '#fff', c: C.sub, r: 2, w: 1 }) +
          t(190, 76 + k * 52, '이름', { size: 11, halo: false }) + box(222, 68 + k * 52, 70, 14, { fill: '#fff', c: C.sub, r: 2, w: 1 });
      }
      s += grid(336, 40, [[{ v: '학번', fill: C.grayL, b: 1 }, { v: '이름', fill: C.grayL, b: 1 }], ['2601', '김'], ['2602', '이'], ['2603', '박'], ['2604', '최']], { cw: [64, 64], rh: 30, size: 13 });
      return F.svg(480, 206, s);
    } },

  taborder: { cards: ['탭 순서'],
    cap: '탭 순서 — Tab 키를 누를 때 커서가 컨트롤 사이를 옮겨 가는 순서',
    draw: function () {
      var s = box(16, 12, 448, 176, { fill: '#fff', c: C.ink, r: 4, w: 1.6 });
      var C4 = [['학번', 40, 40], ['이름', 250, 40], ['학과', 40, 110], ['연락처', 250, 110]];
      C4.forEach(function (c, i) {
        s += t(c[1] + 56, c[2] - 10, c[0], { size: 13 }) + box(c[1] + 56, c[2], 120, 28, { fill: C.blueL, c: C.blue, r: 2, w: 1.4 }) + F.num(c[1] + 162, c[2] + 14, String(i + 1), { c: C.orange });
      });
      s += arrow(222, 54, 300, 54, { c: C.orange, w: 1.8, dash: '5 4', head: 8 });
      s += F.route([[362, 70], [362, 90], [180, 90], [180, 108]], { c: C.orange, w: 1.8, dash: '5 4', head: 8 });
      s += arrow(222, 124, 300, 124, { c: C.orange, w: 1.8, dash: '5 4', head: 8 });
      s += t(240, 168, 'Tab 을 누르면 ① → ② → ③ → ④', { a: 'm', size: 14, b: 1, c: C.orange });
      return F.svg(480, 200, s);
    } },

  modal: { cards: ['모달 폼'],
    cap: '모달 폼 — 이 창을 닫기 전에는 다른 창을 누를 수 없다',
    draw: function () {
      var s = box(16, 12, 300, 176, { fill: C.grayL, c: C.sub, r: 4 }) + t(28, 32, '주문 목록', { size: 14, b: 1, c: C.sub });
      for (var i = 0; i < 4; i++) s += box(28, 46 + i * 30, 276, 24, { fill: '#e5e7eb', c: C.grayM, r: 0, w: 1 });
      s += box(140, 60, 220, 110, { fill: '#fff', c: C.blue, r: 8, w: 2.4 }) + box(140, 60, 220, 28, { fill: C.blueL, c: C.blue, r: 8, w: 2.4, label: '저장 확인', size: 14 });
      s += t(250, 112, '저장하시겠습니까?', { a: 'm', size: 14 }) + box(214, 134, 72, 26, { fill: C.blue, c: C.blue, r: 4, w: 1, label: '확인', size: 13, lc: '#fff' });
      s += F.poly([[72, 150], [72, 172], [78, 166], [84, 176], [88, 174], [82, 164], [90, 164]], { close: 1, fill: '#fff', c: C.ink, w: 1.4 }) + cross(104, 150);
      s += t(386, 80, '모달 폼', { size: 16, b: 1, c: C.blue }) + t(386, 110, '닫아야', { size: 13 }) + t(386, 130, '다른 일을', { size: 13 }) + t(386, 150, '할 수 있다', { size: 13 });
      return F.svg(480, 200, s);
    } },

  /* ─── 보고서 ─── */
  rptsec: { cards: ['보고서(Report)', '보고서 구역', '보고서 머리글', '페이지 머리글/바닥글', '그룹 머리글/바닥글', '그룹화 및 정렬', '집계 함수 컨트롤'],
    cap: '보고서 구역이 인쇄되는 자리 — 보고서 머리글·바닥글은 한 번, 페이지 머리글·바닥글은 쪽마다, 그룹 바닥글에는 소계',
    draw: function () {
      var K = { rh: ['purple', '보고서 머리글'], ph: ['blue', '페이지 머리글'], gh: ['green', '그룹 머리글'], d: ['sub', '본문'], gf: ['orange', '그룹 바닥글'], pf: ['blue', '페이지 바닥글'], rf: ['purple', '보고서 바닥글'] };
      function strip(x, y, h, k, txt) { var c = K[k][0]; return box(x + 6, y, 108, h, { fill: k === 'd' ? '#fff' : LIGHT[c], c: k === 'd' ? C.grayM : C[c], r: 1, w: 1, label: txt || '', size: 10, b: 0 }); }
      function pg(x, list, n) {
        var o = box(x, 22, 120, 250, { fill: '#fff', c: C.ink, r: 2, w: 1.4 }) + t(x + 60, 12, n + '쪽', { a: 'm', size: 13, b: 1 }), y = 30;
        list.forEach(function (it) { o += strip(x, y, it[1], it[0], it[2]); y += it[1] + 3; });
        return o;
      }
      var s = pg(12, [['rh', 28, '생산 실적 보고서'], ['ph', 14, '날짜 · 품목 · 수량'], ['gh', 14, '1라인'], ['d', 12], ['d', 12], ['d', 12], ['gf', 14, '소계 =Sum'], ['gh', 14, '2라인'], ['d', 12], ['d', 12]], 1);
      s += box(18, 248, 108, 14, { fill: C.blueL, c: C.blue, r: 1, w: 1, label: '1 / 2', size: 10 });
      s += pg(142, [['ph', 14, '날짜 · 품목 · 수량'], ['d', 12], ['d', 12], ['gf', 14, '소계 =Sum'], ['rf', 22, '총합계 =Sum']], 2);
      s += box(148, 248, 108, 14, { fill: C.blueL, c: C.blue, r: 1, w: 1, label: '2 / 2', size: 10 });
      var L = [['rh', '맨 앞 한 번 (표지)'], ['ph', '쪽마다 위'], ['gh', '그룹이 시작될 때'], ['d', '레코드마다'], ['gf', '그룹 끝 — 소계'], ['pf', '쪽마다 아래'], ['rf', '맨 끝 한 번 — 총합계']];
      L.forEach(function (l, i) {
        var y = 30 + i * 34, c = K[l[0]][0];
        s += box(276, y, 14, 14, { fill: l[0] === 'd' ? '#fff' : LIGHT[c], c: C[c] || C.grayM, r: 2, w: 1.4 }) + t(296, y + 7, K[l[0]][1], { size: 13, b: 1, c: l[0] === 'd' ? C.ink : C[c], ans: l[0] === 'ph' || l[0] === 'gf' });
        s += t(296, y + 24, l[1], { size: 12, ans: l[0] === 'ph' || l[0] === 'gf' });
      });
      return F.svg(480, 282, s);
    } },

  runsum: { cards: ['누적 합계(Running Sum)'],
    cap: '누적 합계 속성 — 그룹마다 새로 세기 / 모두 이어서 세기를 고를 수 있다 (숫자는 예시)',
    draw: function () {
      var rows = [[{ v: '그룹', fill: C.grayL, b: 1 }, { v: '금액', fill: C.grayL, b: 1 }, { v: '그룹마다', fill: C.greenL, b: 1 }, { v: '모두', fill: C.blueL, b: 1 }],
        ['1라인', '10', { v: '10', tc: C.green, b: 1 }, { v: '10', tc: C.blue, b: 1 }], ['1라인', '20', { v: '30', tc: C.green, b: 1 }, { v: '30', tc: C.blue, b: 1 }],
        ['2라인', '30', { v: '30', tc: C.green, b: 1, fill: C.greenL }, { v: '60', tc: C.blue, b: 1 }], ['2라인', '40', { v: '70', tc: C.green, b: 1 }, { v: '100', tc: C.blue, b: 1 }]];
      var s = grid(40, 16, rows, { cw: [90, 80, 110, 110], rh: 34, size: 15 });
      s += callout(290, 135, 330, 200, '새 그룹에서 다시 시작', { size: 13, tc: C.green, c: C.green, a: 'm' });
      return F.svg(480, 216, s);
    } },

  pagenum: { cards: ['페이지 번호'],
    cap: '페이지 번호 — [Page] 는 지금 쪽, [Pages] 는 전체 쪽 수. 보통 페이지 바닥글에 넣는다',
    draw: function () {
      var s = '';
      [1, 2, 3].forEach(function (n, i) {
        var x = 20 + i * 90;
        s += page(x, 20, 76, 100, {}) + box(x + 8, 98, 60, 16, { fill: C.blueL, c: C.blue, r: 1, w: 1, label: n + ' / 3', size: 11 });
      });
      s += t(300, 50, '[Page]  지금 쪽', { size: 14 }) + t(300, 80, '[Pages] 전체 쪽 수', { size: 14 });
      s += t(240, 146, '=[Page] & "/" & [Pages]', { a: 'm', size: 16, b: 1, c: C.blue });
      return F.svg(480, 166, s);
    } },

  };
})();
