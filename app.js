(function () {
  "use strict";
  var C = window.CONTENT, EBS = C.EBS, CHANT = C.CHANT, PIC = C.PIC, DAYS = C.DAYS, UP = C.UP, LOW = C.LOW, ML = C.ML, MR = C.MR, DICT = C.DICT, FIRST = C.FIRST, REVIEW = C.REVIEW, CVC = C.CVC, SIGHT = C.SIGHT, STEPS = C.STEPS;
  var URL0 = "https://ehd0900-coder.github.io/abc-play/";
  /* 버전. 고쳐서 올릴 때마다 이 값과 version.txt, index.html 의 ?v= 를 같이 바꾼다.
     열 때마다 서버의 version.txt 와 비교해서, 다르면(예전 파일이 기억돼 있으면) 한 번 새로 불러온다. */
  var VER = "2026-12-13-2";
  try { fetch("version.txt?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (v) { v = v.trim(); if (v && v !== VER && sessionStorage.getItem("abc-ver-tried") !== v) { sessionStorage.setItem("abc-ver-tried", v); location.replace(location.pathname + "?v=" + encodeURIComponent(v) + location.hash); } }).catch(function () {}); } catch (e) {}

  var mem = { done: {}, diag: null, stars: 0 };
  try { var raw = localStorage.getItem("haeun-eng"); if (raw) mem = Object.assign(mem, JSON.parse(raw)); } catch (e) {}
  function save() { try { localStorage.setItem("haeun-eng", JSON.stringify(mem)); } catch (e) {} }

  var app = document.getElementById("app");
  var ui = { view: "home", day: pickDay(), sub: null };
  function pickDay() {
    var n = new Date(), k = ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2);
    for (var i = 0; i < DAYS.length; i++) if (DAYS[i].k === k) return i;
    for (var j = 0; j < DAYS.length; j++) if (!allDone(j)) return j;
    return 0;
  }
  function allDone(i) { var d = mem.done[DAYS[i].k] || []; return DAYS[i].steps.every(function (_, s) { return d[s]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function speak(w) { try { var u = new SpeechSynthesisUtterance(w); u.lang = "en-US"; u.rate = 0.75; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  function sndInfo() {
    var ua = navigator.userAgent || "", inapp = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(ua);
    var has = ("speechSynthesis" in window) && typeof SpeechSynthesisUtterance !== "undefined", vs = [];
    try { vs = has ? speechSynthesis.getVoices() : []; } catch (e) {}
    return { inapp: inapp, has: has, n: vs.length, en: vs.filter(function (v) { return /^en/i.test(v.lang); }).length };
  }
  function sndText() {
    var i = sndInfo(), t;
    if (!i.has) t = "이 화면에는 소리 내기 기능이 없습니다." + (i.inapp ? " 카카오톡 같은 앱 안에서 열린 화면이라 그렇습니다. 크롬이나 삼성 인터넷에서 열어 주세요." : " 크롬이나 삼성 인터넷에서 열어 주세요.");
    else if (i.n === 0) t = "소리 기능은 있는데 음성이 0개로 잡힙니다. 한 번 더 눌러 보세요. 계속 0개면 태블릿의 음성 읽기 기능이 꺼져 있거나 음성이 설치되지 않은 것입니다." + (i.inapp ? " 앱 안에서 열린 화면이면 크롬에서 먼저 열어 보세요." : "");
    else if (i.en === 0) t = "음성 " + i.n + "개 중 영어 음성이 없습니다. 태블릿에 영어 음성을 설치해야 합니다.";
    else t = "정상입니다. 영어 음성 " + i.en + "개. 지금 “apple” 소리가 나야 합니다. 안 들리면 태블릿 미디어 음량을 확인하세요.";
    return t + " (기능 " + (i.has ? "있음" : "없음") + " · 음성 " + i.n + "개 · 영어 " + i.en + "개 · 앱 안 화면 " + (i.inapp ? "예" : "아니오") + ")";
  }
  function go(v) { ui.view = v; ui.sub = null; if (v === "eng" || v === "math") plEnter(v); try { location.hash = v === "home" ? "" : v; } catch (e) {} render(); }
  function top(title, right) { return '<div class="top"><h1>' + title + "</h1>" + (right || "") + "</div>"; }
  /* 친구들 그림. 꾸밈용이라 alt 는 비운다. */
  var PALS = { dog: [312, 440], bear: [284, 440], cat: [289, 440], hamster: [357, 440], friends: [900, 381], rocket: [255, 420], run: [287, 300], card: [346, 440], yay: [900, 342] };
  function pal(n, cls) { return '<img class="pal ' + cls + '" src="img/' + n + '.png" width="' + PALS[n][0] + '" height="' + PALS[n][1] + '" alt="" draggable="false">'; }
  var HOMEBTN = '<button class="pill" data-a="eng">영어로</button>', MATHBTN = '<button class="pill" data-a="math">수학으로</button>';

  /* ---------- 진단 ---------- */
  function newDiag() { mem.diag = { s: 0, i: -1, res: {}, done: false }; save(); }
  function diag() {
    var g = mem.diag;
    if (!g) return top("글자 탐험", HOMEBTN) + '<div class="stage"><div class="center">' + pal("bear", "pal-lg") + '<p style="font-family:var(--f-display);font-size:30px;margin:0">글자를 얼마나 아는지 같이 볼까요?</p><p class="hint">15~20분 · 부모님이 옆에서 버튼을 눌러 줍니다.<br>힌트 없이, 틀려도 고쳐주지 않고, 3초 기다려 답이 없으면 넘어갑니다.<br>지치면 “오늘은 여기까지”를 누르세요. 다음에 이어서 할 수 있습니다.</p></div><div class="bar"><button class="big sun" data-a="dstart">시작하기</button></div></div>';
    if (g.done) return result();
    var S = STEPS[g.s], dots = '<div class="dots">' + STEPS.map(function (_, i) { return '<i class="' + (i < g.s ? "ok" : i === g.s ? "on" : "") + '"></i>'; }).join("") + "</div>";
    var head = top(S.t, dots + '<button class="pill" data-a="dpause">오늘은 여기까지</button>');
    if (g.i < 0) return head + '<div class="stage"><div class="center">' + pal("bear", "pal-md") + '<p class="parent">부모님께</p><p style="font-size:22px;max-width:30em;margin:0">' + S.say + '</p></div><div class="bar">' + (g.s > 0 ? "" : "") + '<button class="big sun" data-a="dgo">' + S.t + " 시작</button></div></div>";
    var r = g.res[S.id] || (g.res[S.id] = []);
    if (S.type === "judge") {
      var miss = 0; for (var k = g.i - 1; k >= 0 && r[k] === false; k--) miss++;
      return head + '<div class="stage"><div class="center"><div class="abc ' + (S.word ? "wordbig" : "giant") + '">' + S.items[g.i] + '</div><div class="hint">' + (g.i + 1) + " / " + S.items.length + "</div></div>" +
        '<div class="bar"><span class="parent">부모님 버튼</span><button class="big no" data-a="j" data-v="0">✕ 모름</button><button class="big yes" data-a="j" data-v="1">○ 맞음</button>' +
        (g.i > 0 ? '<button class="small" data-a="jback">하나 뒤로</button>' : "") + '<button class="small' + (miss >= 5 ? " warn" : "") + '" data-a="dskip">' + (miss >= 5 ? "연속 5개 모름 · 다음 활동으로" : "이 활동 건너뛰기") + "</button></div></div>";
    }
    if (S.type === "match") {
      var m = ui.sub || (ui.sub = { pairs: {}, sel: null });
      var usedR = {}; Object.keys(m.pairs).forEach(function (l, n) { usedR[m.pairs[l]] = n + 1; });
      var col = function (arr, side) { return '<div class="mcol">' + arr.map(function (c) {
        var n = side === "L" ? (m.pairs[c] ? Object.keys(m.pairs).indexOf(c) + 1 : 0) : (usedR[c] || 0);
        return '<button class="mbtn' + (n ? " used" : "") + (side === "L" && m.sel === c ? " sel" : "") + '" data-a="m' + side + '" data-c="' + c + '"' + (n ? " disabled" : "") + ">" + c + (n ? "<em>" + n + "</em>" : "") + "</button>"; }).join("") + "</div>"; };
      var full = Object.keys(m.pairs).length === ML.length;
      return head + '<div class="stage"><div class="match">' + col(ML, "L") + col(MR, "R") + '</div><div class="bar"><span class="hint">큰 글자를 먼저 누르고, 같은 작은 글자를 눌러요.</span><button class="small" data-a="mreset">처음부터 다시</button><button class="big ' + (full ? "sun" : "") + '" data-a="mdone">' + (full ? "다 했어요" : "여기까지만 하고 다음") + "</button></div></div>";
    }
    if (S.type === "write") {
      var it = S.items[g.i];
      return head + '<div class="stage"><div class="center"><button class="peek" data-peek="‘' + it[1] + "’ (" + it[0] + ')">부모님: 누르고 있으면 불러 줄 글자가 보여요</button><canvas id="cv" width="1040" height="720" aria-label="글자 쓰는 칸"></canvas><div class="hint">' + (g.i + 1) + " / " + S.items.length + ' · 손가락이나 펜으로 써요</div></div><div class="bar"><span class="parent">부모님 버튼</span><button class="small" data-a="clr">지우기</button><button class="big no" data-a="j" data-v="0">✕ 못 씀</button><button class="big yes" data-a="j" data-v="1">○ 맞게 씀</button><button class="small" data-a="dskip">이 활동 건너뛰기</button></div></div>';
    }
    if (S.type === "first") {
      var f = S.items[g.i];
      return head + '<div class="stage"><div class="center"><div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="big sun" style="flex:none;padding:0 28px" data-a="say" data-w="' + f[0] + '">소리 듣기</button><button class="peek" data-peek="' + f[0] + '">부모님: 소리가 안 나오면 누르고 확인</button></div><div class="choices">' + f[1].split("").map(function (c) { return '<button class="choice" data-a="fc" data-c="' + c + '">' + c + "</button>"; }).join("") + '</div><div class="hint">' + (g.i + 1) + " / " + S.items.length + ' · 처음에 나는 소리 글자를 눌러요</div></div><div class="bar"><button class="small" data-a="fskip">모르겠어요</button><button class="small" data-a="dskip">이 활동 건너뛰기</button></div></div>';
    }
    return "";
  }
  function nextItem() { var g = mem.diag, S = STEPS[g.s]; g.i++; if (g.i >= S.items.length) nextStep(); else { save(); render(); } }
  function nextStep() { var g = mem.diag; g.s++; g.i = -1; ui.sub = null; if (g.s >= STEPS.length) { g.done = true; g.when = new Date().toISOString().slice(0, 10); } save(); render(); }
  function score(id) { return (mem.diag.res[id] || []).filter(function (v) { return v === true; }).length; }
  function missed(id, items) { var r = mem.diag.res[id] || []; return items.filter(function (_, i) { return r[i] !== true; }); }
  function result() {
    var g = mem.diag, S = {}; STEPS.forEach(function (s) { S[s.id] = score(s.id); });
    var tried = function (id) { return (g.res[id] || []).length > 0; };
    var card = function (id, label, total, items) {
      if (!tried(id)) return '<div class="rc"><small>' + label + "</small><b>안 함</b></div>";
      var ms = items ? missed(id, items).map(function (x) { return Array.isArray(x) ? x[0] : x; }) : [];
      return '<div class="rc"><small>' + label + "</small><b>" + S[id] + " / " + total + "</b>" + (ms.length ? '<div class="miss">' + ms.join(" ") + "</div>" : "") + "</div>"; };
    var adv = [];
    if (tried("up") && tried("lown")) adv.push(S.up >= 24 && S.lown >= 24 ? "글자 이름은 끝났습니다. 소리 단계로 갑니다." : "이름을 틀린 글자만 카드로 매일 복습하면서 소리 단계를 함께 갑니다.");
    if (tried("lows")) adv.push(S.lows >= 20 ? "소리를 20개 이상 압니다. 알파벳 강의(1~14강)는 빠르게 지나가도 됩니다." : S.lows >= 10 ? "소리를 절반쯤 압니다. 모르는 소리 위주로 1~14강을 봅니다 (약 2~3주)." : "소리는 처음부터 시작합니다. 가장 흔한 경우이고, 계획한 속도 그대로 가면 됩니다.");
    if (tried("match") && S.match <= 8 || tried("write") && S.write <= 8) adv.push("짝 찾기나 쓰기에서 틀린 글자는 카드 만들기 때 한 번 더 씁니다. b·d·p·q 혼동은 이 나이에 흔합니다.");
    if (tried("first") && S.first <= 5) adv.push("첫소리 듣기가 아직 어렵습니다. 카드놀이에서 “첫소리 찾기”를 자주 합니다.");
    if (tried("cvc")) adv.push(S.cvc >= 7 ? "짧은 단어를 이미 읽습니다. 단어 읽기 구간(19~31강)을 빠르게 지나갑니다." : "단어 읽기는 아직 안 되는 것이 정상입니다. 19강부터 배웁니다.");
    var txt = "하은 영어 진단 결과 (" + (g.when || "") + ")\n" + [["up", "대문자 이름", 26, UP], ["lown", "소문자 이름", 26, LOW], ["lows", "소문자 소리", 26, LOW], ["match", "짝 찾기", 10, ML], ["write", "듣고 쓰기", 10, DICT], ["first", "첫소리", 8, FIRST], ["cvc", "짧은 단어", 10, CVC], ["sight", "자주 쓰는 단어", 5, SIGHT]].map(function (x) {
      if (!tried(x[0])) return x[1] + ": 안 함";
      var ms = missed(x[0], x[3]).map(function (y) { return Array.isArray(y) ? y[0] : y; });
      return x[1] + ": " + S[x[0]] + "/" + x[2] + (ms.length ? " (틀림: " + ms.join(" ") + ")" : ""); }).join("\n");
    return top("글자 탐험 결과", HOMEBTN) + '<div class="stage"><div class="pad"><p class="parent">부모님용 · 빨간 글자는 틀렸거나 모른 것</p><div class="result">' +
      card("up", "큰 글자 이름", 26, UP) + card("lown", "작은 글자 이름", 26, LOW) + card("lows", "작은 글자 소리", 26, LOW) + card("match", "짝 찾기", 10, ML) + card("write", "듣고 쓰기", 10, DICT) + card("first", "첫소리 고르기", 8, FIRST) + card("cvc", "짧은 단어 읽기", 10, CVC) + card("sight", "자주 쓰는 단어", 5, SIGHT) +
      '</div><div class="advice"><b style="font-family:var(--f-display);font-weight:400;font-size:22px">어디서 시작할까요</b><ul>' + adv.map(function (a) { return "<li>" + a + "</li>"; }).join("") + '</ul></div><label for="rtxt" class="parent">아래 내용을 복사해 Claude에게 보내면 진도표를 맞춰 드립니다.</label><textarea id="rtxt" readonly>' + esc(txt) + '</textarea></div><div class="bar"><button class="big sun" data-a="copy">결과 복사</button><button class="small" data-a="dredo">처음부터 다시 하기</button></div></div>';
  }

  /* ---------- 놀이 ---------- */
  function play() {
    var L = curL().split(""), p = ui.sub;
    if (!p) return top("카드놀이", '<span class="stars">★ ' + mem.stars + "</span>" + HOMEBTN) + '<div class="stage"><div class="pad"><p class="hint" style="margin-top:0">오늘 글자: <span class="letters">' + L.join(" ").toUpperCase() + '</span> · 하고 싶은 놀이를 하은이가 골라요.</p><div class="games ng">' +
      '<button class="game" data-a="g" data-g="mem"><span class="gt"><b>짝 찾기</b><span>카드를 뒤집어 큰 글자와 작은 글자 짝을 찾아요.</span></span>' + pal("dog", "") + '</button>' +
      '<button class="game" data-a="g" data-g="first"><span class="gt"><b>첫소리 찾기</b><span>단어를 듣고 처음에 나는 소리 글자를 눌러요.</span></span>' + pal("hamster", "") + '</button>' +
      '<button class="game" data-a="g" data-g="teach"><span class="gt"><b>선생님 놀이</b><span>하은이가 글자 소리를 내고, 엄마 아빠가 따라 해요.</span></span>' + pal("bear", "") + '</button>' +
      '<button class="game" data-a="g" data-g="rev"><span class="gt"><b>복습 글자</b><span>이름이 헷갈렸던 글자 10개를 다시 만나요.</span></span>' + pal("cat", "") + '</button></div></div></div>';
    var back = '<span class="stars">★ ' + mem.stars + '</span><button class="pill" data-a="play">놀이 고르기</button>';
    if (p.g === "mem") {
      var cols = p.cards.length <= 4 ? 2 : p.cards.length <= 8 ? 4 : p.cards.length <= 12 ? 4 : 4;
      var all = p.cards.every(function (c) { return c.ok; }), first = fx(p);
      return top("짝 찾기", back) + '<div class="stage"><div class="mem" style="grid-template-columns:repeat(' + cols + ',auto)">' + p.cards.map(function (c, i) { return '<button class="mc' + (c.ok ? " ok" : c.up ? " up" : "") + (once(c, "flip") ? " flip" : "") + '" data-a="mc" data-i="' + i + '" aria-label="카드 ' + (i + 1) + '">' + c.ch + "</button>"; }).join("") + "</div>" + (first ? cheerFx() + (all ? rain() : "") : "") + (all ? '<div class="bar">' + pal("dog", "pal-sm hop") + '<span class="stamp stampin" style="margin:0">다 찾았어요!</span><button class="big sun" data-a="g" data-g="mem">한 번 더</button></div>' : "") + "</div>";
    }
    if (p.g === "first") {
      var q = p.q;
      return top("첫소리 찾기", back) + '<div class="stage"><div class="center">' + (fx(p) ? cheerFx() : "") + '<div class="pic" aria-hidden="true">' + PIC[q.ans][1] + '</div><button class="big sun" style="flex:none;padding:0 28px" data-a="say" data-w="' + PIC[q.ans][0] + '">소리 듣기</button><div class="choices">' + q.opts.map(function (c) { return '<button class="choice' + (q.hit === c ? " pop" : q.bad === c ? " shake" : "") + '" data-a="pf" data-c="' + c + '">' + c + "</button>"; }).join("") + '</div><div class="hint">소리가 안 나오면 엄마 아빠가 읽어 주세요: <span class="abc">' + PIC[q.ans][0] + "</span></div></div></div>";
    }
    if (p.g === "teach") return top("선생님 놀이", back) + '<div class="stage"><div class="center"><div class="abc giant">' + p.ch + '</div><div class="hint">하은 선생님이 소리를 내면, 엄마 아빠가 따라 해요. 가끔 일부러 틀려 보세요.</div></div><div class="bar"><button class="big sun" data-a="tn">다음 글자</button></div></div>';
    if (p.g === "rev") {
      if (!p.q.length) return top("복습 글자", back) + '<div class="stage"><div class="center">' + (fx(p) ? rain() + cheerFx() : "") + yayClip() + '<span class="stamp stampin">다 알아요!</span></div><div class="bar"><button class="big sun" data-a="g" data-g="rev">한 번 더</button></div></div>';
      var c = p.q[0];
      return top("복습 글자", back) + '<div class="stage"><div class="center">' + (fx(p) ? cheerFx() : "") + '<div class="abc giant">' + c[0] + '</div><div style="font-family:var(--f-display);font-size:34px;min-height:1.5em">' + (p.show ? c[1] : "") + '</div><div class="hint">남은 글자 ' + p.q.length + "개 · 하은이가 이름을 말한 다음 정답을 확인해요.</div></div>" +
        '<div class="bar">' + (p.show ? '<button class="big no" data-a="ra">다음에 또</button><button class="big yes" data-a="rk">알았어요</button>' : '<button class="big sun" data-a="rv">정답 보기</button>') + "</div></div>";
    }
    return "";
  }
  function startGame(g) {
    var L = curL().split("");
    if (g === "mem") { var set = shuffle(L).slice(0, 6); ui.sub = { g: g, open: [], lock: false, cards: shuffle(set.map(function (c) { return { ch: c.toUpperCase(), k: c }; }).concat(set.map(function (c) { return { ch: c, k: c }; }))) }; }
    if (g === "first") { ui.sub = { g: g, last: null }; newQ(); }
    if (g === "teach") { ui.sub = { g: g, ch: "" }; nextT(); }
    if (g === "rev") ui.sub = { g: g, q: shuffle(REVIEW), show: false };
  }
  function newQ() { var L = curL().split(""), p = ui.sub, a; do { a = L[Math.floor(Math.random() * L.length)]; } while (L.length > 1 && a === p.last); p.last = a;
    var others = shuffle(L.filter(function (c) { return c !== a; })).slice(0, 3); p.q = { ans: a, opts: shuffle([a].concat(others)), hit: null, bad: null }; }
  function nextT() { var L = curL().split(""), p = ui.sub, c; do { c = L[Math.floor(Math.random() * L.length)]; c = Math.random() < 0.5 ? c.toUpperCase() : c; } while (c === p.ch); p.ch = c; }

  /* ---------- 수 놀이 ----------
     원칙: 타이머·순위 없음. 틀렸다는 표시 없음(틀리면 물건을 하나씩 세어 보여 준다). 항상 물건(점) 그림이 같이 나온다.
     기록은 haeun-eng 안의 num 에만 쓴다: { lv, log: [{g,n,a,ok,lv,d}], plays: {놀이: {날짜: 판 수}}, stk: [모은 스티커] } */
  var NUM = C.NUM, NT = NUM.t, BATCHIM = { 0: 1, 1: 1, 3: 1, 6: 1, 7: 1, 8: 1, 10: 1 };
  var PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8], [0, 2, 3, 4, 5, 6, 8], [0, 1, 2, 3, 5, 6, 7, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]];
  var NPAL = { hide: "bear", rocket: "dog", dice: "hamster", ten: "cat" }, NGAMES = ["hide", "rocket", "dice", "ten"];
  var CONFETTI = ["#ffd25b", "#d9503f", "#5d8f3f", "#66a5c1", "#f8aba4"];
  /* 움직임을 줄이도록 설정한 기기에서는 기다리는 연출을 건너뛴다 */
  var CALM = false; try { CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function later(p, ms, fn) { setTimeout(function () { if (ui.sub === p) fn(); }, CALM ? 0 : ms); }
  function once(p, k) { var f = p[k]; p[k] = null; return f; }   /* 한 번만 쓰는 연출 표시 */
  function numMem() {
    var n = mem.num; if (!n || typeof n !== "object" || Array.isArray(n)) n = mem.num = {};
    if (!(n.lv >= 1 && n.lv <= NUM.levels.length)) n.lv = 1;
    if (!Array.isArray(n.log)) n.log = [];
    if (!n.plays || typeof n.plays !== "object") n.plays = {};
    if (!Array.isArray(n.stk)) n.stk = [];
    if (!n.best || typeof n.best !== "object") n.best = {};
    return n;
  }
  function today() { var n = new Date(); return n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  /* 받침이 있으면 은/과/이, 없으면 는/와/가 */
  function hasBatchim(x) { if (typeof x === "number") return x >= 10 ? (x % 10 === 0 ? true : !!BATCHIM[x % 10]) : !!BATCHIM[x]; var s = String(x), c = s.charCodeAt(s.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; }
  function fmt(s, v) { return s.replace(/\{(\w)(은|와|가|을)?\}/g, function (_, k, j) { var x = v[k], b = hasBatchim(x); return x + (j === "은" ? (b ? "은" : "는") : j === "와" ? (b ? "과" : "와") : j === "가" ? (b ? "이" : "가") : j === "을" ? (b ? "을" : "를") : ""); }); }
  function numLog(g, n, a, ok) { var N = numMem(); N.log.push({ g: g, n: n, a: a, ok: ok ? 1 : 0, lv: N.lv, d: today() }); if (N.log.length > NUM.keep) N.log = N.log.slice(-NUM.keep); save(); }
  /* 한 판을 끝내면 스티커를 하나 준다. 아직 없는 종류를 먼저 준다. */
  function giveSticker() {
    var N = numMem(), have = {}; N.stk.forEach(function (s) { have[s] = 1; });
    var fresh = NUM.stickers.filter(function (s) { return !have[s]; }), s = shuffle(fresh.length ? fresh : NUM.stickers)[0];
    N.stk.push(s); if (N.stk.length > NUM.keepStickers) N.stk = N.stk.slice(-NUM.keepStickers);
    return s;
  }
  function numPlayed(g) { var N = numMem(), P = N.plays[g] || (N.plays[g] = {}), d = today(); P[d] = (P[d] || 0) + 1; var s = giveSticker(); save(); return s; }
  function canLvUp() {
    var N = numMem(); if (N.lv >= NUM.levels.length) return false;
    var r = N.log.filter(function (e) { return e.lv === N.lv; }).slice(-NUM.suggest.window);
    return r.length >= NUM.suggest.window && r.filter(function (e) { return e.ok; }).length >= NUM.suggest.need;
  }
  /* 점 묶음. th 를 주면 까만 점 대신 그 물건 그림(딸기, 별…)으로 그린다. */
  function dots(n, f, mini, th, stagger) {
    var h = '<span class="dotbox' + (mini ? " mini" : "") + '">';
    for (var i = 0; i < n; i++) {
      var d = f ? f(i) : null, c = d && d.c ? " " + d.c : "", t = d && d.t ? d.t : "";
      h += '<i class="dot' + (th ? " th" : "") + c + (stagger ? ' in" style="animation-delay:' + (i * 80) + "ms" : "") + '">' + (th ? (c.indexOf("ghost") >= 0 ? "" : th) + (t ? "<em>" + t + "</em>" : "") : t) + "</i>";
    }
    return h + "</span>";
  }
  function nums(max) { var h = '<div class="nums">'; for (var i = 0; i <= max; i++) h += '<button class="nbtn c' + (i % 6) + ' in" style="animation-delay:' + (i * 45) + 'ms" data-a="n-ans" data-v="' + i + '">' + i + "</button>"; return h + "</div>"; }
  function confetti() {
    var h = '<span class="confetti" aria-hidden="true">';
    for (var i = 0; i < 26; i++) { var ang = Math.PI * 2 * i / 26 + Math.random() * 0.4, r = rnd(80, 230); h += '<i style="--x:' + Math.round(Math.cos(ang) * r) + "px;--y:" + Math.round(Math.sin(ang) * r - 50) + "px;--r:" + rnd(-400, 400) + "deg;animation-delay:" + rnd(0, 120) + "ms;background:" + CONFETTI[i % CONFETTI.length] + '"></i>'; }
    return h + "</span>";
  }
  /* 한 판을 끝냈을 때 위에서 내리는 색종이 */
  function rain() {
    var h = '<span class="rain" aria-hidden="true">';
    for (var e = 0; e < 14; e++) h += '<b style="left:' + rnd(2, 96) + "%;animation-delay:" + rnd(0, 2600) + "ms;animation-duration:" + rnd(2400, 4200) + "ms;--r:" + rnd(-300, 300) + 'deg">' + ["🎉", "⭐", "🎈", "💛", "✨", "🌟", "🎊"][e % 7] + "</b>";
    for (var i = 0; i < 34; i++) h += '<i style="left:' + rnd(2, 98) + "%;animation-delay:" + rnd(0, 1800) + "ms;animation-duration:" + rnd(1800, 3200) + "ms;--r:" + rnd(-500, 500) + "deg;background:" + CONFETTI[i % CONFETTI.length] + '"></i>';
    return h + "</span>";
  }
  /* 불꽃놀이: 여기저기서 계속 터진다 */
  function fireworks(n) {
    var h = '<span class="fwbox" aria-hidden="true">';
    for (var k = 0; k < n; k++) { h += '<span class="fw" style="left:' + rnd(6, 94) + "%;top:" + rnd(6, 58) + "%;--d:" + (k * 330 + rnd(0, 250)) + "ms;--s:" + (rnd(8, 15) / 10) + '">'; for (var i = 0; i < 12; i++) h += '<i style="--a:' + (i * 30) + "deg;background:" + CONFETTI[(i + k) % CONFETTI.length] + '"></i>'; h += "</span>"; }
    return h + "</span>";
  }
  /* 맞혔을 때 튀어나오는 별·폭죽 */
  function starburst() {
    var h = '<span class="confetti stars" aria-hidden="true">', E = ["⭐", "✨", "🎉", "💛", "⭐", "✨", "🌟", "🎉", "⭐", "✨"];
    for (var i = 0; i < E.length; i++) { var ang = Math.PI * 2 * i / E.length + Math.random() * 0.5, r = rnd(150, 300); h += '<b style="--x:' + Math.round(Math.cos(ang) * r) + "px;--y:" + Math.round(Math.sin(ang) * r - 60) + "px;--r:" + rnd(-200, 200) + "deg;animation-delay:" + rnd(0, 150) + 'ms">' + E[i] + "</b>"; }
    return h + "</span>";
  }
  /* 화면 구석에서 반짝이는 별 */
  function sparks() { var h = ""; for (var i = 1; i <= 6; i++) h += '<span class="spark s' + i + '" aria-hidden="true">✦</span>'; return h; }
  /* 맞혔을 때 색종이는 한 번만 터진다(다시 그릴 때는 안 나옴) */
  function fx(p) { var f = p.fx; p.fx = false; return !!f; }
  function say(t, pop) { return '<p class="say' + (pop ? " cheer" : "") + '">' + t + (pop ? confetti() + starburst() + '<span class="flash"></span>' : "") + "</p>"; }
  function stk(id, cls) { var isPal = String(id).slice(0, 4) === "pal:" && PALS[id.slice(4)]; return '<span class="stk' + (cls ? " " + cls : "") + '">' + (isPal ? pal(id.slice(4), "") : esc(id)) + "</span>"; }
  /* 맞고 틀림이 없는 놀이(10 만들기, 거꾸로 세기)는 끝난 뒤에 걸린 시간을 알려 준다. 놀이 중에는 시계를 보이지 않는다. */
  function clock(p, key) { var N = numMem(), s = Math.max(1, Math.round((Date.now() - p.t0) / 1000)), old = N.best[key]; p.sec = s; p.best = old; p.newBest = !old || s < old; if (p.newBest) N.best[key] = s; }
  function timeRow(p) { return p.sec ? '<p class="timerow">' + fmt(NT.timeTook, { n: p.sec }) + (p.newBest ? ' <b class="newbest">' + NT.timeNew + "</b>" : " <span>" + fmt(NT.timeBest, { n: p.best }) + "</span>") + "</p>" : ""; }
  function bestLine(N) { var names = [["ten", NT.games.ten[0]]].concat(NUM.rocket.map(function (n) { return ["rocket" + n, NT.games.rocket[0] + " " + fmt(NT.rocketFrom, { n: n })]; })), a = names.filter(function (x) { return N.best[x[0]]; }).map(function (x) { return x[1] + " " + N.best[x[0]] + "초"; }); return a.length ? "\n가장 빠른 기록: " + a.join(", ") : ""; }
  function nback() { return '<button class="pill" data-a="num">' + NT.pick + "</button>"; }
  function helpBtn(p) { return '<button class="big no" data-a="n-help"' + (p.help ? " disabled" : "") + ">" + NT.help + "</button>"; }
  function nextBtn() { return '<button class="big sun" data-a="n-next">' + NT.next + "</button>"; }
  function endBtns(g) { return (canLvUp() && (g === "hide" || g === "dice") ? '<button class="big ink" data-a="n-lvup">' + NT.lvup + "</button>" : "") + '<button class="big no" data-a="num">' + NT.stop + '</button><button class="big sun" data-a="n-g" data-g="' + g + '">' + NT.again + "</button>"; }
  function gotRow(p) { return p.got ? '<div class="got">' + stk(p.got, "arrive") + "<span>" + NT.stkGot + "</span></div>" : ""; }
  /* 한 판 끝: 친구들이 폴짝폴짝 뛰는 짧은 영상(소리 없음). 영상이 안 뜨면 같은 그림이 대신 보인다. */
  function yayClip() { return '<div class="hero"><span class="rays" aria-hidden="true"></span>' + (CALM ? '<img class="clip" src="img/party.jpg" width="640" height="360" alt="">' : '<video class="clip" src="img/party.mp4" poster="img/party.jpg" width="640" height="360" autoplay loop muted playsinline disablepictureinpicture aria-hidden="true"></video>') + "</div>"; }
  function ndone(g, msg, p) { var first = fx(p); return '<div class="stage fun">' + (first ? rain() : "") + sparks() + '<div class="center">' + yayClip() + '<span class="stamp stampin">' + msg + (first ? confetti() : "") + "</span>" + gotRow(p) + '</div><div class="bar">' + endBtns(g) + "</div></div>"; }
  /* 틀렸을 때: 물건을 하나씩 밝히며 센다. 다 세면 then 단계로 넘어간다. */
  function countUp(p, total, then) {
    p.step = 0;
    (function tick() { setTimeout(function () { if (ui.sub !== p || p.ph !== "count") return; p.step++; if (p.step >= total) p.ph = then; render(); if (p.ph === "count") tick(); }, NUM.countMs); })();
  }
  function numStart(g, keepPos) {
    var N = numMem(), max = NUM.levels[N.lv - 1], prev = N.lv > 1 ? NUM.levels[N.lv - 2] : 1, th = shuffle(NUM.things)[0];
    if (g === "hide") {
      /* 문제는 (전체 n, 보이는 b). 새 단계의 큰 수를 많이, 앞 단계 수를 조금 섞는다. */
      var hi = [], lo = [], n, b; for (n = 2; n <= max; n++) for (b = 1; b < n; b++) (n > prev ? hi : lo).push({ n: n, b: b });
      var q = shuffle(hi).slice(0, N.lv > 1 ? Math.ceil(NUM.round * 0.75) : NUM.round); q = shuffle(q.concat(shuffle(lo).slice(0, NUM.round - q.length)));
      ui.sub = { g: g, q: q, cur: q.shift(), ph: "show", retry: 0, help: false, step: 0, counted: false, doneN: 0, lv: N.lv, th: th, intro: true };
    }
    if (g === "dice") ui.sub = { g: g, pos: keepPos || 0, asked: 0, ph: "roll", d: [0, 0], big: 0, small: 0, re: false, help: false, step: 0, counted: false, retry: 0, pend: [], lv: N.lv, f1: max, f2: Math.min(6, max), th: th };
    if (g === "rocket") ui.sub = { g: g, ph: "pick" };
    if (g === "ten") ui.sub = { g: g, ph: "play", cards: shuffle([1, 2, 3, 4, 5, 5, 6, 7, 8, 9]).map(function (v) { return { v: v, gone: false }; }), sel: null, bad: null, last: null, t0: Date.now() };
  }
  function numMenu() {
    var N = numMem(), n = N.stk.length;
    return top(NT.title, MATHBTN) + '<div class="stage fun">' + sparks() + '<div class="pad"><p class="hint" style="margin-top:0">' + NT.menuHint + '</p><div class="games ng">' +
      NGAMES.map(function (g, i) { return '<button class="game rise" style="animation-delay:' + (i * 90) + 'ms" data-a="n-g" data-g="' + g + '"><span class="gt"><b>' + NT.games[g][0] + "</b><span>" + NT.games[g][1] + "</span></span>" + pal(NPAL[g], "") + "</button>"; }).join("") +
      '</div><button class="stkbar" data-a="n-board"><b>' + NT.board + "</b><span>" + (n ? fmt(NT.stkCount, { n: n }) : NT.stkHow) + '</span><span class="stkrow">' + N.stk.slice(-6).map(function (s) { return stk(s, "sm"); }).join("") + "</span></button>" +
      '<div class="numfoot"><button class="small" data-a="n-parent">' + NT.parent + '</button><span class="parent">' + NT.level + "</span>" +
      NUM.levels.map(function (m, i) { return '<button class="small' + (N.lv === i + 1 ? " on" : "") + '" data-a="n-lv" data-v="' + (i + 1) + '">' + fmt(NT.levelName, { n: i + 1 }) + " · " + fmt(NT.levelMax, { n: m }) + "</button>"; }).join("") + "</div></div></div>";
  }
  function boardView() {
    var N = numMem(), n = N.stk.length, kinds = {}, slots = Math.max(20, Math.ceil((n + 1) / 10) * 10), h = "", i;
    N.stk.forEach(function (s) { kinds[s] = 1; });
    for (i = 0; i < slots; i++) h += i < n ? '<span class="stkslot' + (i === n - 1 ? " newest" : "") + '" style="animation-delay:' + Math.min(i * 60, 1200) + 'ms">' + stk(N.stk[i], "t" + (i % 3)) + "</span>" : '<span class="stk empty"></span>';
    return top(NT.board, nback()) + '<div class="stage fun">' + sparks() + '<div class="pad" style="text-align:center">' + say(n ? fmt(NT.stkHave, { n: n }) : NT.stkNone) +
      '<p class="hint">' + fmt(NT.stkKinds, { a: Object.keys(kinds).length, b: NUM.stickers.length }) + " · " + NT.stkHow + '</p><div class="stkgrid">' + h + "</div></div></div>";
  }
  function hideView(p) {
    var c = p.cur, a = c.n - c.b, deep = p.lv >= NUM.dotsHelpFrom, noDots = deep && !p.help, T = p.th[0], tn = p.th[1];
    var head = top(NT.games.hide[0], '<span class="hint">' + (p.doneN + (p.ph === "done" ? 0 : 1)) + " / " + (p.doneN + (p.ph === "done" ? 0 : 1) + p.q.length) + "</span>" + nback());
    if (p.ph === "done") return head + ndone("hide", NT.done, p);
    if (p.ph === "show") return head + '<div class="stage"><div class="center">' + say(fmt(NT.hideShow, { n: c.n, t: tn })) + (noDots ? '<div class="eq">' + c.n + "</div>" : dots(c.n, null, false, T, once(p, "intro"))) + '</div><div class="bar">' + (deep ? helpBtn(p) : "") + '<button class="big sun" data-a="n-hgo">' + NT.hideGo + "</button></div></div>";
    var cup = '<div class="hside hcup">' + pal("bear", "pal-md") + '<span class="cup' + (once(p, "wob") ? " wob" : "") + '">?</span></div>';
    /* 숨기는 장면: 물건이 컵 속으로 쏙 들어간다 */
    if (p.ph === "hiding") return head + '<div class="stage"><div class="center">' + say(fmt(NT.hideShow, { n: c.n, t: tn })) + '<div class="hrow"><div class="hside">' + dots(c.n, function (i) { return i >= c.b ? { c: "tocup" } : null; }, false, T) + "</div>" + cup + "</div></div></div>";
    if (p.ph === "ask") return head + '<div class="stage"><div class="center">' + say(NT.hideAsk) + '<div class="hrow"><div class="hside"><span class="hint">' + fmt(NT.hideSee, { t: tn }) + "</span>" + (noDots ? '<div class="eq">' + c.b + "</div>" : dots(c.b, null, false, T)) + "</div>" + cup + '</div><span class="hint">' + fmt(NT.hideAll, { n: c.n }) + "</span>" + nums(c.n) + "</div>" + (deep ? '<div class="bar">' + helpBtn(p) + "</div>" : "") + "</div>";
    /* 열어 보여 주기: 맞았으면 바로(곰이 폴짝), 틀렸으면 하나씩 세면서 */
    var counting = p.ph === "count", first = fx(p);
    var hid = dots(a, function (i) { return p.counted ? (i < p.step ? { c: "was" + (counting && i === p.step - 1 ? " new" : ""), t: i + 1 } : { c: "ghost" }) : { c: "was" }; }, false, T, first && !p.counted);
    return head + '<div class="stage"><div class="center">' + say(counting ? NT.countTogether : fmt(NT.split, { n: c.n, a: c.b, b: a }), first) + '<div class="hrow"><div class="hside">' + dots(c.b, null, false, T) + '</div><div class="hside">' + hid + "</div>" + (p.counted ? "" : '<div class="hside">' + pal("bear", "pal-md hop") + "</div>") + "</div>" +
      '<span class="hint">' + fmt(NT.hideAll, { n: c.n }) + "</span></div>" + (counting ? "" : '<div class="bar">' + nextBtn() + "</div>") + "</div>";
  }
  function diceView(p) {
    var ans = p.big - p.small, noDots = p.lv >= NUM.dotsHelpFrom && !p.help, i;
    var head = top(NT.games.dice[0], '<span class="hint">' + Math.min(p.asked + (p.ph === "ask" ? 1 : 0), NUM.roundDice) + " / " + NUM.roundDice + "</span>" + nback());
    if (p.ph === "done") return head + ndone("dice", p.pos >= NUM.board ? NT.diceGoal : NT.diceStop, p);
    /* 말판: 캠핑장(텐트)까지 가는 길 */
    var board = '<div class="board">'; for (i = 0; i <= NUM.board; i++) board += '<span class="cell' + (i < p.pos ? " past" : i === p.pos ? " here" : "") + (i === NUM.board ? " goal" : "") + '">' + (i === p.pos ? pal("run", "runner" + (p.moving ? " step" : "")) : i === NUM.board ? "⛺" : i < p.pos ? "★" : i && i % 5 === 0 ? i : "") + "</span>"; board += "</div>";
    var bigAt = p.d[0] >= p.d[1] ? 0 : 1;
    function die(v, isBig) {
      if (!v) return '<span class="die q">?</span>';
      if (noDots && p.ph === "ask") return '<span class="die q">' + v + "</span>";
      var act = PIPS[v], cut = isBig && p.help && p.ph === "ask" ? p.small : 0, k = 0, h = '<span class="die">';
      for (var j = 0; j < 9; j++) { var on = act.indexOf(j) >= 0; if (on) k++; h += '<i class="' + (on ? (k > v - cut ? "x" : "") : "o") + '"></i>'; }
      return h + "</span>";
    }
    var canRoll = p.ph === "roll" || p.ph === "zero", dice = die(p.d[0], bigAt === 0) + die(p.d[1], bigAt === 1);
    dice = canRoll ? '<button class="dice" data-a="n-roll" aria-label="' + NT.diceRoll + '">' + dice + "</button>" : '<div class="dice' + (p.ph === "rolling" ? " spin" : "") + '">' + dice + "</div>";
    var eq = function (r) { return '<div class="eq">' + p.big + ' <i class="mn" aria-label="빼기"></i> ' + p.small + " = " + r + "</div>"; }, mid = "", bar = "";
    if (p.ph === "roll") mid = say(NT.diceRoll) + dice;
    if (p.ph === "zero") mid = say(NT.diceZero) + dice;
    if (p.ph === "ask") { mid = dice + eq("?") + nums(p.big); bar = helpBtn(p); }
    if (p.ph === "rolling") mid = say(NT.diceRoll) + dice;
    if (p.ph === "right") { mid = say(fmt(NT.diceMove, { n: ans }), !p.moving && fx(p)) + dice + eq(ans); bar = p.moving ? "" : nextBtn(); }
    if (p.ph === "count" || p.ph === "open") {
      /* 큰 수만큼 물건을 놓고, 작은 수만큼 하나씩 줄을 긋고, 남은 것을 하나씩 센다 */
      var crossed = Math.min(p.step, p.small), counted = Math.max(0, p.step - p.small);
      mid = say(p.ph === "count" ? NT.countTogether : fmt(NT.split, { n: p.big, a: p.small, b: ans })) + dots(p.big, function (j) { return j >= p.big - crossed ? { c: "x" } : j < counted ? { c: "was" + (p.ph === "count" && j === counted - 1 ? " new" : ""), t: j + 1 } : null; }, false, p.th[0]) + eq(p.ph === "open" ? ans : "?");
      if (p.ph === "open") bar = nextBtn();
    }
    return head + '<div class="stage"><div class="center">' + board + mid + "</div>" + (bar ? '<div class="bar">' + bar + "</div>" : "") + "</div>";
  }
  function rocketView(p) {
    var head = top(NT.games.rocket[0], nback());
    if (p.ph === "pick") return head + '<div class="stage"><div class="center">' + pal("dog", "pal-md") + say(NT.rocketPick) + '<div class="nums">' + NUM.rocket.map(function (n) { return '<button class="nbtn wide" data-a="n-rpick" data-v="' + n + '">' + fmt(NT.rocketFrom, { n: n }) + "</button>"; }).join("") + "</div></div></div>";
    var done = p.ph === "done", gauge = "", i; for (i = p.n; i >= 1; i--) gauge += '<i class="' + (i > p.next ? "on" : "") + '"></i>';
    var pop = once(p, "pop"), filled = p.n - p.next;
    var bubs = p.order.map(function (v, k) { var gone = v > p.next; return '<button class="bub b' + (v % 5) + (gone ? " gone" : "") + (pop === v ? " popped" : "") + (p.bad === v ? " shake" : "") + '" style="margin-top:' + p.off[k] + 'px" data-a="n-rb" data-v="' + v + '"' + (gone ? " disabled" : "") + "><b>" + v + "</b>" + dots(v, null, true) + "</button>"; }).join("");
    return head + '<div class="stage"><div class="center">' + say(done ? NT.rocketGo : NT.rocketHint, done && fx(p)) + (done ? timeRow(p) : "") + '<div class="rk"><div class="bubbles">' + bubs + '</div><div class="pad-r' + (filled && !done ? " rumble" : "") + '"><span class="ship' + (done ? " fly" : "") + '" style="--f:' + (filled / p.n).toFixed(2) + '">' + pal("rocket", "") + '<i class="flame"></i></span>' + (done ? '<span class="puffs" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : "") + '<span class="gauge">' + gauge + "</span></div></div></div>" +
      (done ? '<div class="bar"><span class="stamp" style="margin:0">' + NT.rocketGo + "</span>" + gotRow(p) + endBtns("rocket") + "</div>" : "") + "</div>";
  }
  function tenView(p) {
    var done = p.ph === "done", zap = once(p, "zap") || [], first = fx(p);
    var cards = p.cards.map(function (c, i) { return '<button class="tc k' + (i % 5) + (c.gone ? (zap.indexOf(i) >= 0 ? " zap" : " gone") : "") + (p.sel === i ? " sel" : "") + (p.bad && p.bad.indexOf(i) >= 0 ? " shake" : "") + '" data-a="n-tc" data-i="' + i + '"' + (c.gone ? " disabled" : "") + "><b>" + c.v + "</b>" + dots(10, function (k) { return k < c.v ? null : { c: "ghost" }; }, true) + "</button>"; }).join("");
    return top(NT.games.ten[0], nback()) + '<div class="stage"><div class="center">' + say(p.last ? fmt(NT.tenPair, { a: p.last[0], b: p.last[1] }) : NT.tenHint, first) + (done ? timeRow(p) : "") + (first && p.last ? '<span class="tenpop" aria-hidden="true">10</span>' : "") + (done ? pal("card", "pal-lg hop") : '<div class="rk">' + pal("card", "pal-md tencat") + '<div class="tens">' + cards + "</div></div>") + "</div>" +
      (done ? '<div class="bar"><span class="stamp" style="margin:0">' + NT.done + "</span>" + gotRow(p) + endBtns("ten") + "</div>" : "") + "</div>";
  }
  function numReport() {
    var N = numMem(), miss = {}, rows = NGAMES.map(function (g) {
      var P = N.plays[g] || {}, days = Object.keys(P), rounds = days.reduce(function (s, d) { return s + P[d]; }, 0), L = N.log.filter(function (e) { return e.g === g; });
      return { g: g, name: NT.games[g][0], days: days.length, rounds: rounds, tot: L.length, ok: L.filter(function (e) { return e.ok; }).length };
    });
    N.log.forEach(function (e) { if (!e.ok) { var k = e.n + "-" + e.a; miss[k] = (miss[k] || 0) + 1; } });
    var top5 = Object.keys(miss).sort(function (x, y) { return miss[y] - miss[x]; }).slice(0, 5).map(function (k) { return [k, miss[k]]; });
    var lvTxt = fmt(NT.levelName, { n: N.lv }) + " (" + fmt(NT.levelMax, { n: NUM.levels[N.lv - 1] }) + ")";
    var txt = NT.report + " (" + today() + ")\n지금 단계: " + lvTxt + "\n" + rows.map(function (r) { return r.name + ": " + r.days + "일 " + r.rounds + "판" + (r.tot ? ", 첫 시도 " + r.ok + "/" + r.tot : ""); }).join("\n") +
      "\n스티커: " + N.stk.length + "개" + bestLine(N) + "\n자주 틀린 빼기: " + (top5.length ? top5.map(function (m) { return m[0] + "(" + m[1] + "번)"; }).join(" ") : NT.none);
    return { rows: rows, top5: top5, lvTxt: lvTxt, txt: txt };
  }
  function parentView() {
    var R = numReport();
    return top(NT.parent, nback()) + '<div class="stage"><div class="pad"><p class="parent">부모님용 · 첫 시도에 맞힌 것만 정답으로 셉니다</p><div class="result">' +
      '<div class="rc"><small>지금 단계</small><b>' + R.lvTxt + "</b></div>" +
      R.rows.map(function (r) { return '<div class="rc"><small>' + r.name + "</small><b>" + r.days + "일 · " + r.rounds + "판</b>" + (r.tot ? "<small>첫 시도 " + r.ok + " / " + r.tot + " (" + Math.round(r.ok * 100 / r.tot) + "%)</small>" : "") + "</div>"; }).join("") +
      '</div><div class="advice"><b style="font-family:var(--f-display);font-weight:400;font-size:22px">자주 틀린 빼기</b><ul>' + (R.top5.length ? R.top5.map(function (m) { return '<li><span class="abc">' + m[0].replace("-", " − ") + "</span> · " + m[1] + "번</li>"; }).join("") : "<li>" + NT.none + "</li>") +
      '</ul></div><label for="rtxt" class="parent">' + NT.copyHint + '</label><textarea id="rtxt" readonly>' + esc(R.txt) + '</textarea></div><div class="bar"><button class="big sun" data-a="copy">결과 복사</button></div></div>';
  }
  /* 화면마다 배경 장면(sc-이름)과 떠다니는 꾸밈을 입힌다 */
  /* 영어 화면(홈, 글자 탐험, 카드놀이)에도 배경 장면을 입힌다. 진단 결과 화면은 읽기 좋게 흰 바탕 그대로 둔다. */
  function glam(h) {
    var v = ui.view, p = ui.sub, sc = v === "check" ? (mem.diag && mem.diag.done ? "" : "check") : v === "play" ? (p ? "play" : "playmenu") : v === "eng" || v === "math" ? (!p ? (v === "eng" ? "check" : "menu") : p.g === "quiz" ? (p.ph === "done" ? "party" : v === "eng" ? "play" : "hide") : p.g === "aloud" ? "check" : "") : "home";
    return sc ? h.replace('<div class="stage">', '<div class="stage fun sc-' + sc + '">' + decor(sc)) : h;
  }
  /* 맞혔을 때 화면 가운데서 터지는 효과 묶음 */
  function cheerFx() { return '<span class="fxhost" aria-hidden="true">' + confetti() + starburst() + '<span class="flash"></span></span>'; }
  function decor(sc) {
    var h = sparks(), i;
    if (sc === "menu" || sc === "board" || sc === "home" || sc === "playmenu") for (i = 1; i <= 5; i++) h += '<span class="floaty f' + i + '" aria-hidden="true">' + ["🎈", "⭐", "🎈", "💛", "🎈"][i - 1] + "</span>";
    if (sc === "rocket") for (i = 1; i <= 4; i++) h += '<i class="shoot h' + i + '" aria-hidden="true"></i>';
    if (sc === "party") h += fireworks(7);
    return '<span class="decor" aria-hidden="true">' + h + "</span>";
  }
  function numView() {
    var p = ui.sub, h = !p ? numMenu() : p.g === "hide" ? hideView(p) : p.g === "dice" ? diceView(p) : p.g === "rocket" ? rocketView(p) : p.g === "ten" ? tenView(p) : p.g === "board" ? boardView() : parentView();
    var sc = !p ? "menu" : p.ph === "done" ? "party" : p.g;
    return sc === "parent" ? h : h.replace(/<div class="stage(?: fun)?">/, '<div class="stage fun sc-' + sc + '">' + decor(sc));
  }
  function numClick(a, b) {
    var p = ui.sub, N = numMem(), v = +b.dataset.v, c, ok, i;
    if (a === "g") { numStart(b.dataset.g, p && p.g === "dice" && b.dataset.g === "dice" && p.pos < NUM.board ? p.pos : 0); return render(); }
    if (a === "parent" || a === "board") { ui.sub = { g: a }; return render(); }
    if (a === "lv") { if (v >= 1 && v <= NUM.levels.length) { N.lv = v; save(); } return render(); }
    if (!p) return;
    if (a === "lvup") { if (N.lv < NUM.levels.length) { N.lv++; save(); } numStart(p.g, 0); return render(); }
    if (a === "help") { p.help = true; return render(); }
    if (p.g === "hide") {
      c = p.cur;
      if (a === "hgo" && p.ph === "show") {
        /* 물건이 컵 속으로 들어가는 장면을 잠깐 보여 준 뒤 묻는다 */
        if (CALM || (p.lv >= NUM.dotsHelpFrom && !p.help)) { p.ph = "ask"; p.wob = true; }
        else { p.ph = "hiding"; later(p, 900, function () { if (p.ph === "hiding") { p.ph = "ask"; p.wob = true; render(); } }); }
      }
      else if (a === "ans" && p.ph === "ask") {
        ok = v === c.n - c.b; if (!c.re) numLog("hide", c.n, c.b, ok);
        if (ok) { p.counted = false; p.ph = "open"; p.fx = true; }
        else {
          /* 틀린 문제는 2~3문제 뒤에 한 번 더 낸다 */
          if (!c.re && p.retry < NUM.retryMax) { p.retry++; p.q.splice(Math.min(p.q.length, rnd(1, 2)), 0, { n: c.n, b: c.b, re: true }); }
          p.counted = true; p.ph = "count"; countUp(p, c.n - c.b, "open");
        }
      }
      else if (a === "next" && p.ph === "open") {
        p.doneN++;
        if (!p.q.length) { p.ph = "done"; p.got = numPlayed("hide"); p.fx = true; }
        else { p.cur = p.q.shift(); p.ph = "show"; p.help = false; p.counted = false; p.step = 0; p.intro = true; }
      }
      return render();
    }
    if (p.g === "dice") {
      if (a === "roll" && (p.ph === "roll" || p.ph === "zero")) {
        var fin;
        if (p.pend.length && p.pend[0].wait <= 0) { c = p.pend.shift(); fin = Math.random() < 0.5 ? [c.big, c.small] : [c.small, c.big]; p.re = true; }
        else { fin = [rnd(1, p.f1), rnd(1, p.f2)]; p.re = false; p.pend.forEach(function (x) { x.wait--; }); }
        p.help = false; p.step = 0; p.ph = "rolling";
        /* 주사위가 데굴데굴 구르다가 멈춘다 */
        (function spin(k) {
          if (k <= 0 || CALM) { p.d = fin; p.big = Math.max(fin[0], fin[1]); p.small = Math.min(fin[0], fin[1]); p.ph = p.big === p.small ? "zero" : "ask"; return render(); }
          p.d = [rnd(1, p.f1), rnd(1, p.f2)]; render(); later(p, 90, function () { if (p.ph === "rolling") spin(k - 1); });
        })(7);
        return;
      }
      else if (a === "ans" && p.ph === "ask") {
        ok = v === p.big - p.small; if (!p.re) numLog("dice", p.big, p.small, ok); p.asked++;
        if (ok) {
          /* 햄스터가 답만큼 한 칸씩 폴짝폴짝 뛰어간다 */
          var to = Math.min(NUM.board, p.pos + v); p.ph = "right"; p.moving = true;
          (function hop() {
            if (p.pos >= to || CALM) { p.pos = to; p.moving = false; p.fx = true; return render(); }
            later(p, 300, function () { if (p.ph !== "right" || !p.moving) return; p.pos++; render(); hop(); });
          })();
        }
        else {
          if (!p.re && p.retry < NUM.retryMax) { p.retry++; p.pend.push({ big: p.big, small: p.small, wait: rnd(1, 2) }); }
          p.ph = "count"; countUp(p, p.big, "open");
        }
      }
      else if (a === "next" && !p.moving && (p.ph === "right" || p.ph === "open")) {
        if (p.pos >= NUM.board || p.asked >= NUM.roundDice) { p.ph = "done"; p.got = numPlayed("dice"); p.fx = true; }
        else { p.ph = "roll"; p.d = [0, 0]; p.help = false; }
      }
      return render();
    }
    if (p.g === "rocket") {
      if (a === "rpick" && NUM.rocket.indexOf(v) >= 0) { var arr = []; for (i = 1; i <= v; i++) arr.push(i); p.n = v; p.next = v; p.order = shuffle(arr); p.off = arr.map(function () { return rnd(0, 22); }); p.bad = null; p.ph = "play"; p.t0 = Date.now(); }
      else if (a === "rb" && p.ph === "play") {
        if (v === p.next) { p.pop = v; p.next--; p.bad = null; if (p.next === 0) { p.ph = "done"; clock(p, "rocket" + p.n); p.got = numPlayed("rocket"); p.fx = true; } }
        else p.bad = v;   /* 순서가 아니면 그 방울만 살짝 흔들린다 */
      }
      return render();
    }
    if (p.g === "ten") {
      i = +b.dataset.i;
      if (a === "tc" && p.ph === "play" && p.cards[i] && !p.cards[i].gone) {
        if (p.sel === null) { p.sel = i; p.bad = null; }
        else if (p.sel === i) p.sel = null;
        else if (p.cards[p.sel].v + p.cards[i].v === 10) {
          p.cards[p.sel].gone = p.cards[i].gone = true; p.zap = [p.sel, i]; p.last = [p.cards[p.sel].v, p.cards[i].v]; p.sel = null; p.bad = null; p.fx = true;
          if (p.cards.every(function (x) { return x.gone; })) { p.ph = "done"; clock(p, "ten"); p.got = numPlayed("ten"); }
        }
        else { p.bad = [p.sel, i]; p.sel = null; }   /* 짝이 아니면 두 장이 살짝 흔들리고 제자리 */
      }
      return render();
    }
  }

  /* ---------- 한 달 계획과 문제풀이 ----------
     영어와 수학은 문이 따로다. 과목마다 한 달 계획(data/plan-*.js)을 따라 하루 한 묶음씩 문제를 푼다.
     기록은 haeun-eng 안의 plan 에만 쓴다(항목 추가만 한다):
       plan[계획 id][과목][날짜] = { n, ok, miss: [문제 열쇠], at, re, best, cat: { 종류: [맞힌 수, 문제 수] } }
       plan[계획 id][과목]._todo / _aloud(소리 내어 읽기) / _bonus(점검 뒤 보너스) / _extra(방학 보너스 10문제) = { 날짜: … }
     EBS 진도는 haeun-eng 안의 ebs 에 쓴다:
       ebs = { done: { 강 번호: "본 날짜" 또는 ""(예전에 봄) }, start: 처음에 고른 강, asked: 물어봤는지, open: 여는 방법, test: { 방법: 시험 결과 } } */
  var PLAN = window.PLAN, QZ = C.QZ, SUBJ = { eng: { name: "영어", pal: "dog" }, math: { name: "수학", pal: "hamster" } };
  var ABC = "abcdefghijklmnopqrstuvwxyz", CONF = ["bdpq", "mnhu", "ijlt", "ceoa", "vwyx", "gqy", "fkrs"], VOW = "aeiou", PRAISEPALS = ["dog", "bear", "cat", "hamster"];
  /* 새 유형 묶음: 결과 복사의 "생각 문제 / 세로식 / 많이 빼기 / 단어 만들기 / 글자 바꾸기" 줄에 쓴다 */
  var WORDS3 = Object.keys(QZ.words).filter(function (w) { return w.length === 3; });
  var CATS = { math: [["think", "생각 문제"], ["vert", "세로식"], ["big", "많이 빼기(5 이상)"]], eng: [["build", "단어 만들기"], ["swap", "글자 바꾸기"]] };
  function plMem(s) { var P = mem.plan; if (!P || typeof P !== "object" || Array.isArray(P)) P = mem.plan = {}; var M = P[PLAN.id]; if (!M || typeof M !== "object") M = P[PLAN.id] = {}; if (!M[s] || typeof M[s] !== "object") M[s] = {}; return M[s]; }
  function plDays(s) { var a = []; PLAN[s].weeks.forEach(function (w, wi) { w.days.forEach(function (d) { d = typeof d === "string" ? { d: d } : d; a.push({ d: d.d, w: wi, name: d.name || "", set: d.set || w.set, todo: d.todo || [], L: d.L || w.L || "", test: !!d.test, aloud: d.aloud || null, bonus: Array.isArray(d.bonus) ? d.bonus : null, extra: d.bonus === true || PLAN.bonus === true || PLAN[s].bonus === true }); }); }); return a; }
  function plDay(s, date) { return plDays(s).filter(function (x) { return x.d === date; })[0]; }
  /* 오늘 할 날: 오늘이 계획에 있으면 오늘, 없으면(주말 등) 다음 날, 다 지났으면 마지막 날 */
  function plToday(s) { var t = today(), ds = plDays(s); for (var i = 0; i < ds.length; i++) if (ds[i].d >= t) return ds[i]; return ds[ds.length - 1]; }
  function plCount(day) { return day.set.reduce(function (n, x) { return n + x.n; }, 0); }
  function plEnter(s) { var d = plToday(s); ui.subj = s; ui.pd = d.d; ui.pw = d.w; }
  function curL() { var d = plToday("eng"); return (d && d.L) || DAYS[ui.day].L; }
  function plOpts(ans, pool, n) { var seen = {}, o = shuffle(pool).filter(function (x) { if (x === ans || seen[x]) return false; seen[x] = 1; return true; }).slice(0, n - 1); return shuffle([ans].concat(o)); }
  /* 숫자 보기 4개: 정답 + 그럴듯한 오답 3개 */
  function numOpts(ans, cands) {
    var seen = {}, o = []; seen[ans] = 1;
    shuffle(cands).forEach(function (c) { if (o.length < 3 && c >= 0 && c === Math.round(c) && !seen[c]) { seen[c] = 1; o.push(c); } });
    for (var d = 1; o.length < 3; d++) [ans + d, ans - d].forEach(function (c) { if (o.length < 3 && c >= 0 && !seen[c]) { seen[c] = 1; o.push(c); } });
    return shuffle([ans].concat(o));
  }
  /* 십 막대와 낱개 그림(코드로 그린다) */
  function rods(n, cls) { var h = '<span class="rods' + (cls ? " " + cls : "") + '">', i; for (i = 0; i < Math.floor(n / 10); i++) h += '<i class="rod"></i>'; for (i = 0; i < n % 10; i++) h += '<i class="unit"></i>'; return h + "</span>"; }
  /* 한 글자만 다른 단어 짝(첫 글자 또는 끝 글자): cat→hat, pig→pin */
  function swapPairs(words) { var a = []; words.forEach(function (x) { words.forEach(function (y) { if (x !== y && x.length === 3 && y.length === 3 && x[1] === y[1] && ((x[0] !== y[0] && x[2] === y[2]) || (x[0] === y[0] && x[2] !== y[2]))) a.push(x + ">" + y); }); }); return a; }
  /* 생각 문제 하나: 물음, 보기, 한 줄 풀이, 그림 */
  function thinkItem(it, v) {
    var m = v.split(":"), kind = m[0], x = m[1], n = +x, t, o, a, b, W = QZ.why, list = [], i;
    it.kind = kind; it.cat = "think";
    if (kind === "half") {
      it.ans = n / 2; it.ask = fmt(QZ.thinkHalf, { n: n }); it.opts = numOpts(it.ans, [n / 10, it.ans + 5, it.ans - 5, it.ans + 10, it.ans - 10, n - 10]);
      it.why = (n / 10) % 2 === 0 ? fmt(W.halfEven, { n: n, a: n / 2 }) : fmt(W.halfOdd, { n: n, a: n - 10, b: 10, c: (n - 10) / 2, d: 5, e: n / 2 });
      it.pic = rods(n); it.picFb = rods(n / 2) + '<i class="vbar"></i>' + rods(n / 2);
    }
    if (kind === "double") {
      it.ans = n * 2; it.ask = fmt(QZ.thinkDouble, { n: n }); it.opts = numOpts(it.ans, [it.ans + 10, it.ans - 10, n + 10, n + 2, n + 5]); o = n % 10; t = n - o;
      it.why = o ? fmt(W.doubleOnes, { n: n, a: t, b: t * 2, c: o, d: o * 2, e: n * 2 }) : fmt(W.doubleTens, { n: n, a: n / 5, e: n * 2 });
      it.pic = rods(n) + '<span class="plus">+</span>' + rods(n); it.picFb = it.pic;
    }
    if (kind === "tensn") { it.ans = n / 10; it.ask = fmt(QZ.thinkTensN, { n: n }); it.opts = numOpts(it.ans, [it.ans + 1, it.ans - 1, n, 10]); for (i = 10; i <= n; i += 10) list.push(i); it.why = fmt(W.tens, { t: list.join(", "), a: n / 10 }); it.pic = rods(n); it.picFb = it.pic; }
    if (kind === "tensm") { it.ans = n * 10; it.ask = fmt(QZ.thinkTensM, { n: n }); it.opts = numOpts(it.ans, [n, n + 10, it.ans + 10, it.ans - 10]); for (i = 1; i <= n; i++) list.push(i * 10); it.why = fmt(W.tens, { t: list.join(", "), a: n }); it.pic = rods(n * 10); it.picFb = it.pic; }
    if (kind === "placej" || kind === "places") {
      o = n % 10; t = n - o;
      if (kind === "placej") { it.ans = n; it.ask = fmt(QZ.thinkPlaceJ, { a: t, b: o }); it.opts = numOpts(n, [o * 10 + t / 10, t / 10 + o, n + 10, n - 10]); it.why = fmt(W.placeJ, { a: t, b: o, n: n }); }
      else { it.ans = o; it.ask = fmt(QZ.thinkPlaceS, { n: n, a: t }); it.opts = numOpts(o, [t / 10, o + 1, o - 1, t / 10 + o]); it.why = fmt(W.placeS, { a: t, b: o, n: n }); }
      it.pic = rods(t) + '<span class="plus">+</span>' + rods(o); it.picFb = it.pic;
    }
    if (kind === "blankl" || kind === "blankr") {
      m = x.split("+"); a = +m[0]; b = +m[1]; n = a + b;
      if (kind === "blankl") { it.ans = a; it.eq = "□ + " + b + " = " + n; it.eqFb = '<b class="ansb">' + a + "</b> + " + b + " = " + n; it.opts = numOpts(a, [n, b, n + b, a + 1, a - 1]); }
      else { it.ans = b; it.eq = a + " + □ = " + n; it.eqFb = a + ' + <b class="ansb">' + b + "</b> = " + n; it.opts = numOpts(b, [n, a, n + a, b + 1, b - 1]); }
      it.ask = QZ.thinkBlank; it.why = fmt(W.blank, { n: n, a: a, b: b, x: it.ans }); it.pic = ""; it.picFb = rods(a) + '<span class="plus">+</span>' + rods(b, "sun");
    }
    return it;
  }
  /* 문제 열쇠("sub:8-3", "first:h", "think:half:50", "build:vowel:cat" …)에서 문제를 만든다. 틀린 문제를 다시 낼 때도 이 열쇠를 쓴다. */
  function plItem(k, hide) {
    var i = k.indexOf(":"), t = k.slice(0, i), v = k.slice(i + 1), m, it = { k: k, t: t, v: v, hide: !!hide }, low, pool, x, w, pos;
    if (t === "case") {
      low = v.toLowerCase(); pool = ((CONF.filter(function (g) { return g.indexOf(low) >= 0; })[0] || "") + shuffle(ABC.split("")).join("")).split("");
      x = plOpts(low, pool, 4); it.show = v; it.up = v !== low;
      it.ans = it.up ? low : low.toUpperCase(); it.opts = x.map(function (c) { return it.up ? c : c.toUpperCase(); });
    }
    if (t === "first") { it.ans = v; it.opts = plOpts(v, Object.keys(PIC), 4); }
    if (t === "next") { x = ABC.indexOf(v); it.ans = v; it.show = ABC[x - 1] + " □ " + ABC[x + 1]; it.opts = plOpts(v, ABC.slice(Math.max(0, x - 4), x + 5).split(""), 4); }
    if (t === "read" || t === "pick") { it.ans = v; it.opts = plOpts(v, Object.keys(QZ.words), 3); }
    if (t === "split" || t === "sub") { m = v.split("-"); it.n = +m[0]; it.b = +m[1]; it.ans = it.n - it.b; it.max = it.n; if (t === "sub" && it.b >= 5) { it.big = true; it.cat = "big"; } }
    if (t === "add") { m = v.split("+"); it.a = +m[0]; it.b = +m[1]; it.ans = it.a + it.b; it.max = Math.min(10, Math.max(it.ans + 2, 6)); }
    if (t === "ten") { it.n = +v; it.ans = 10 - it.n; it.max = 10; }
    if (t === "think") thinkItem(it, v);
    if (t === "vadd" || t === "vsub") { m = v.split(/[-+]/); it.a = +m[0]; it.b = +m[1]; it.ans = t === "vadd" ? it.a + it.b : it.a - it.b; it.cat = "vert"; }
    if (t === "build") {
      /* 빈칸 하나: _at / ca_ / c_t. 보기 글자는 다른 그림 단어가 되지 않는 것만 고른다. */
      m = v.split(":"); w = m[1]; pos = m[0] === "first" ? 0 : m[0] === "last" ? 2 : 1; it.w = w; it.pos = pos; it.ans = w[pos]; it.cat = "build";
      pool = pos === 1 ? VOW.split("") : "bcdfghjklmnprstvw".split("").filter(function (c) { return !QZ.words[w.slice(0, pos) + c + w.slice(pos + 1)]; });
      it.opts = plOpts(it.ans, pool, 4);
    }
    if (t === "swap") { m = v.split(">"); it.from = m[0]; it.ans = m[1]; it.pos = m[0][0] !== m[1][0] ? 0 : 2; it.cat = "swap"; it.opts = shuffle([it.ans, it.from].concat(plOpts(it.ans, Object.keys(QZ.words).filter(function (c) { return c !== it.from; }), 3).filter(function (c) { return c !== it.ans; }).slice(0, 2))); }
    return it;
  }
  function plGen(spec) {
    var t = spec.type, L = (spec.letters || "").split(""), n, b, c, k, a, o, lo;
    if (t === "case") { c = L[rnd(0, L.length - 1)]; return "case:" + (Math.random() < 0.5 ? c.toUpperCase() : c); }
    if (t === "first") { L = L.filter(function (x) { return PIC[x]; }); return "first:" + L[rnd(0, L.length - 1)]; }
    if (t === "next") { L = L.filter(function (x) { var i = ABC.indexOf(x); return i > 0 && i < 25; }); return "next:" + L[rnd(0, L.length - 1)]; }
    if (t === "read" || t === "pick") return t + ":" + spec.words[rnd(0, spec.words.length - 1)];
    if (t === "split") { n = rnd(Math.max(2, spec.lo), spec.hi); b = rnd(1, n - 1); return t + ":" + n + "-" + b; }
    if (t === "sub") { lo = spec.bMin || 1; n = rnd(Math.max(lo + 1, spec.lo), spec.hi); b = rnd(lo, n - 1); return "sub:" + n + "-" + b; }   /* bMin: 빼는 수의 최솟값 */
    if (t === "add") { n = rnd(Math.max(2, spec.lo), spec.hi); b = rnd(1, n - 1); return "add:" + (n - b) + "+" + b; }
    if (t === "think") {
      /* 종류를 돌아가며 낸다 */
      spec._k = (spec._k || 0) + 1; k = spec.kinds[spec._k % spec.kinds.length];
      if (k === "half") return "think:half:" + (spec.odd ? rnd(2, 9) : rnd(1, 4) * 2) * 10;
      if (k === "double") return "think:double:" + rnd(2, 10) * 5;
      if (k === "tens") return Math.random() < 0.5 ? "think:tensn:" + rnd(2, 9) * 10 : "think:tensm:" + rnd(2, 9);
      if (k === "place") return "think:" + (Math.random() < 0.5 ? "placej:" : "places:") + (rnd(1, 9) * 10 + rnd(1, 9));
      n = rnd(5, 9); a = rnd(1, n - 1); return "think:" + (Math.random() < 0.5 ? "blankl:" : "blankr:") + a + "+" + (n - a);
    }
    if (t === "vadd" || t === "vsub") {
      /* 받아올림·받아내림 없는 것만. 답은 언제나 두 자리. */
      if (t === "vadd") { a = rnd(1, 8) * 10 + rnd(0, 8); o = rnd(1, 9 - a % 10); b = Math.random() < 0.5 ? o : rnd(1, 9 - Math.floor(a / 10)) * 10 + (a % 10 < 9 ? rnd(0, 9 - a % 10) : 0); return "vadd:" + a + "+" + b; }
      a = rnd(2, 9) * 10 + rnd(1, 9); o = rnd(1, a % 10); b = Math.random() < 0.5 ? o : rnd(1, Math.floor(a / 10) - 1) * 10 + rnd(0, a % 10); return "vsub:" + a + "-" + b;
    }
    if (t === "build") { L = spec.words || WORDS3; spec._k = (spec._k || 0) + 1; return "build:" + spec.kinds[spec._k % spec.kinds.length] + ":" + L[rnd(0, L.length - 1)]; }
    if (t === "swap") { L = swapPairs(spec.words || WORDS3); return "swap:" + L[rnd(0, L.length - 1)]; }
    return "ten:" + rnd(1, 9);
  }
  /* 그날의 문제 묶음을 만든다. review 는 그 주(또는 그 달)에 틀린 문제를 먼저 넣고, 모자라면 그 주 기본 묶음으로 채운다. */
  function plBuild(s, day, set) {
    var items = [], used = {}, R = plMem(s), W = PLAN[s].weeks[day.w];
    function add(k, hide, rev) { if (used[k]) return false; used[k] = 1; var it = plItem(k, hide); if (rev) it.rev = true; items.push(it); return true; }
    function fill(spec, n) { for (var g = 0, made = 0; made < n && g < n * 40; g++) if (add(plGen(spec), spec.hide)) made++; }
    (set || day.set).forEach(function (spec) {
      if (spec.type !== "review") return fill(spec, spec.n);
      var keys = [], before = items.length;
      plDays(s).forEach(function (d) { var r = R[d.d]; if (r && r.miss && d.d < day.d && (spec.month || d.w === day.w)) keys = keys.concat(r.miss); });
      shuffle(keys).forEach(function (k) { if (items.length - before < spec.n) add(k, false, true); });
      for (var g = 0; items.length - before < spec.n && g < 40; g++) { var base = W.set.filter(function (x) { return x.type !== "review"; }); if (!base.length) base = [{ type: s === "eng" ? "first" : "sub", letters: "abcdefgh", lo: 3, hi: 7, n: 1 }]; fill(base[g % base.length], 1); }
    });
    return shuffle(items);
  }
  /* keys: 틀린 문제만 다시(점수에 안 넣음) / bonus: 점검 뒤 보너스 묶음(점수에 안 넣음) */
  function plStart(s, day, keys, bonus, extra) {
    var items = keys ? shuffle(keys).map(function (k) { var it = plItem(k); it.rev = true; return it; }) : plBuild(s, day, bonus);
    ui.sub = { g: "quiz", s: s, d: day.d, items: items, i: 0, ph: "ask", res: [], pick: null, help: 0, retry: !!keys, bonus: !!bonus && !extra, extra: extra || "", th: shuffle(NUM.things)[0], streak: 0, lastPraise: -2, usedPraise: {}, praiseN: 0, palI: rnd(0, 3) };
  }
  /* 소리 내어 읽기에 낼 단어를 고른다: { words, n } 또는 { groups: [묶음…], per } */
  function aloudWords(cfg) { var a = []; if (cfg.groups) cfg.groups.forEach(function (g) { a = a.concat(shuffle(g).slice(0, cfg.per)); }); else a = shuffle(cfg.words).slice(0, cfg.n); return shuffle(a); }

  /* ---------- EBS 진도 ----------
     EBS 에서 어디까지 봤는지는 읽어 올 수 없다. 강의를 본 뒤 "봤어요"를 누르면 여기에 적고, 그다음 강의를 알려 준다(날짜가 아니라 진도 기준). */
  var EBSL = C.EBS_LIST, EOPEN = C.EBS_OPEN, ET = QZ.ebs;
  var ERES = [["course", "앱이 강좌까지 열렸어요"], ["app", "앱만 열렸어요"], ["site", "사이트가 열렸어요"], ["none", "아무 일도 없었어요"]];
  function ebsMem() { var E = mem.ebs; if (!E || typeof E !== "object" || Array.isArray(E)) E = mem.ebs = {}; if (!E.done || typeof E.done !== "object" || Array.isArray(E.done)) E.done = {}; return E; }
  function ebsNext() { var D = ebsMem().done; for (var n = 1; n <= EBSL.length; n++) if (!(n in D)) return n; return 0; }   /* 0: 다 봄 */
  function ebsLast() { var m = 0; Object.keys(ebsMem().done).forEach(function (k) { if (+k > m) m = +k; }); return m; }
  function ebsUpTo(n) { var D = ebsMem().done; for (var i = 1; i <= n; i++) if (!(i in D)) D[i] = ""; }
  function md(d) { return +d.slice(5, 7) + "/" + +d.slice(8); }
  function ebsStat() { var D = ebsMem().done, mon = today().slice(0, 7), cnt = 0, ld = ""; Object.keys(D).forEach(function (k) { var d = D[k]; if (d && d.slice(0, 7) === mon) cnt++; if (d && d > ld) ld = d; }); return { last: ebsLast(), month: cnt, date: ld }; }
  function ebsLine() { var S = ebsStat(); return "EBS: " + (S.last ? fmt(ET.upTo, { n: S.last }) : ET.none) + " (이번 달 " + S.month + "편" + (S.date ? ", 마지막 " + md(S.date) : "") + ")"; }
  /* 안드로이드인지: 태블릿 크롬은 "데스크톱 사이트"로 열려 Android 글자가 빠질 수 있어 손가락 화면인 리눅스도 안드로이드로 본다 */
  function isAndroid() { var ua = navigator.userAgent || ""; return /Android/i.test(ua) || (/Linux/i.test(ua) && !/Windows|Macintosh|CrOS/i.test(ua) && (navigator.maxTouchPoints || 0) > 1); }
  function browserName() { var ua = navigator.userAgent || "", m; return (m = ua.match(/SamsungBrowser\/(\d+)/)) ? "삼성 인터넷 " + m[1] : (m = ua.match(/Whale\/(\d+)/)) ? "웨일 " + m[1] : (m = ua.match(/Edg\w*\/(\d+)/)) ? "엣지 " + m[1] : (m = ua.match(/Chrome\/(\d+)/)) ? "크롬 " + m[1] : "다른 브라우저"; }
  function ebsHow() { var id = ebsMem().open, m = isAndroid() && id ? EOPEN.filter(function (x) { return x.id === id; })[0] : null; return m || EOPEN[0]; }
  /* 여는 링크. 웹 주소는 새 창으로, 앱으로 넘기는 주소(intent 등)는 그 자리에서 연다. */
  function ebsLink(m, cls, label) { m = m || ebsHow(); return '<a class="' + cls + '" href="' + esc(m.url) + '"' + (/^https?:/.test(m.url) ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>"; }
  function ebsUndoBtn(cls) { return ui.ebsUndo ? '<button class="' + cls + ' undo" data-a="p-ebsundo">' + ET.undo + "</button>" : ""; }
  /* 과목 화면의 EBS 할 일: 다음 강의 + [EBS 열기] [봤어요]. i 는 그날 할 일 번호. */
  function ebsStep(i, done) {
    var n = ebsNext(), D = ebsMem().done, t = today(), seenN = 0, title, sub;
    Object.keys(D).forEach(function (k) { if (D[k] === t && +k > seenN) seenN = +k; });
    if (!n) { title = ET.all; sub = ET.allSub; }
    else { title = fmt(ET.next, { n: n, t: esc(EBSL[n - 1]) }); sub = done && seenN ? fmt(ET.seenToday, { n: seenN, m: n }) : fmt(ET.nextSub, { n: n }); }
    return '<div class="step ebsstep' + (done ? " done" : "") + '"><button class="chk" data-a="p-chk" data-i="' + i + '" aria-label="EBS 강의 완료 표시">' + (done ? "✓" : i + 1) + '</button><div class="txt"><b>' + title + "</b><span>" + sub + "</span>" +
      (n >= 49 ? '<span class="note">' + ET.hard + "</span>" : "") + (sndInfo().inapp ? '<span class="note">' + ET.inapp + "</span>" : "") + '</div><div class="ebsbtns">' + ebsUndoBtn("do") + ebsLink(null, "do", ET.open) + (n ? '<button class="do seen" data-a="p-ebsseen" data-i="' + i + '">' + ET.seen + "</button>" : "") + "</div></div>";
  }
  /* EBS 할 일이 없는 날에도 아래에 작은 줄로 다음 강의를 보여 준다 */
  function ebsFoot() {
    var n = ebsNext();
    return '<div class="ebsline"><span>' + (n ? fmt(ET.line, { n: n, t: esc(EBSL[n - 1]) }) : ET.all) + (n >= 49 ? " · " + ET.hard : "") + "</span>" + ebsUndoBtn("small") + ebsLink(null, "small", ET.open) + (n ? '<button class="small" data-a="p-ebsseen" data-i="-1">' + ET.seen + "</button>" : "") + "</div>";
  }
  /* 처음 한 번: 지금까지 몇 강까지 봤는지 */
  function ebsAskView() {
    return top(ET.askTitle, '<button class="pill" data-a="home">' + QZ.doors + "</button>") + '<div class="stage"><div class="pad"><p class="ebsask">' + ET.ask + '</p><p class="hint">' + ET.askHint + '</p><div class="ebsgrid">' +
      EBSL.map(function (t, i) { return '<button class="ebspick" data-a="p-ebsstart" data-n="' + (i + 1) + '"><b>' + (i + 1) + "강</b><span>" + esc(t) + "</span></button>"; }).join("") +
      '</div></div><div class="bar"><button class="big no" data-a="p-ebsstart" data-n="0">' + ET.askNone + '</button><button class="small" data-a="p-ebsskip">' + ET.askSkip + "</button></div></div>";
  }
  /* 부모님 보기: 강의 표 */
  function ebsTableView() {
    var D = ebsMem().done, nx = ebsNext();
    return top("영어 · " + ET.table, '<button class="pill" data-a="p-parent">' + NT.parent + "로</button>") + '<div class="stage"><div class="pad"><p class="ebssum sm">' + ET.tableHint + '</p><p class="ebssum">' + esc(ebsLine()) + '</p><div class="etable">' +
      EBSL.map(function (t, i) {
        var n = i + 1, has = n in D, d = D[n];
        return '<div class="erow' + (has ? " done" : "") + (n === nx ? " next" : "") + '"><b>' + n + '강</b><span class="et">' + esc(t) + '</span><span class="ed">' + (has ? (d ? md(d) : ET.before) : n === nx ? "다음 강의" : "–") + "</span>" +
          (has ? '<button class="small" data-a="p-ebscancel" data-n="' + n + '">' + ET.cancel + "</button>" : '<button class="small" data-a="p-ebsupto" data-n="' + n + '">' + ET.upto + "</button>") + "</div>";
      }).join("") + "</div></div></div>";
  }
  /* 부모님 보기: EBS 열기 시험. 방법마다 눌러 보고 결과를 적는다. "이 방법으로 쓰기"를 고르면 [EBS 열기] 가 그 방법을 쓴다(기기마다 저장). */
  function ebsTestText() {
    var E = ebsMem(), T = E.test || {}, cur = E.open || EOPEN[0].id;
    return "EBS 열기 시험 (" + today() + ", 안드로이드 " + (isAndroid() ? "예" : "아니오") + ", " + browserName() + ", 앱 안 화면 " + (sndInfo().inapp ? "예" : "아니오") + "): " +
      EOPEN.map(function (m, i) { var r = ERES.filter(function (x) { return x[0] === T[m.id]; })[0]; return "방법" + (i + 1) + " " + m.name + "=" + (r ? r[1] : "안 눌러 봄"); }).join(" / ") +
      " / 쓰는 방법=방법" + (EOPEN.map(function (m) { return m.id; }).indexOf(cur) + 1);
  }
  function ebsTestView() {
    var E = ebsMem(), T = E.test || {}, cur = E.open || EOPEN[0].id, n = ebsNext() || EBSL.length;
    return top("영어 · " + ET.test, '<button class="pill" data-a="p-parent">' + NT.parent + "로</button>") + '<div class="stage"><div class="pad"><p class="ebssum sm">부모님용 · 태블릿에서 방법마다 [열어 보기]를 누르고, 돌아와서 어떻게 됐는지 눌러 주세요. 다 해 보고 맨 아래 한 줄을 복사해 Claude에게 보내면 됩니다.</p>' +
      '<p class="ebssum">찾을 강의: ' + n + "강 「" + esc(EBSL[n - 1]) + "」 · 강의목록 " + n + "번째 (어느 방법이든 강의는 목록에서 직접 고릅니다)</p>" +
      (isAndroid() ? "" : '<p class="note">이 기기는 안드로이드로 보이지 않습니다. 여기서는 [EBS 열기] 가 언제나 방법 1(웹 주소)을 씁니다. 나머지 방법은 태블릿에서 눌러 보세요.</p>') +
      (sndInfo().inapp ? '<p class="note">' + ET.inapp + "</p>" : "") + '<div class="optests">' +
      EOPEN.map(function (m, i) {
        return '<div class="optest' + (cur === m.id ? " on" : "") + '"><b>방법 ' + (i + 1) + " · " + m.name + '</b><span class="hint">' + m.desc + "</span>" + ebsLink(m, "opgo", "열어 보기") + '<div class="opres">' +
          ERES.map(function (r) { return '<button class="small' + (T[m.id] === r[0] ? " on" : "") + '" data-a="p-ebsres" data-m="' + m.id + '" data-v="' + r[0] + '">' + r[1] + "</button>"; }).join("") + "</div>" +
          (cur === m.id ? '<span class="using">지금 [EBS 열기] 가 쓰는 방법</span>' : '<button class="small use" data-a="p-ebsuse" data-m="' + m.id + '">이 방법으로 쓰기</button>') + "</div>";
      }).join("") + '</div><label for="rtxt" class="parent">시험 결과 한 줄</label><textarea id="rtxt" class="oneline" readonly>' + esc(ebsTestText()) + '</textarea></div><div class="bar"><button class="big sun" data-a="copy">결과 복사</button></div></div>';
  }
  /* 방학 보너스: 종류 고르기 */
  function extraKinds(s) { return PLAN[s].bonusSets || QZ.extra[s]; }
  function extraView(p) {
    return top(SUBJ[p.s].name + " · " + QZ.extraName, '<button class="pill" data-a="' + p.s + '">' + SUBJ[p.s].name + '로</button>') + '<div class="stage"><div class="center">' + pal(SUBJ[p.s].pal, "pal-md") + say(QZ.extraPick) + '<p class="hint">' + QZ.extraHint + '</p><div class="xpick">' +
      extraKinds(p.s).map(function (k, i) { return '<button class="big xk x' + i + '" data-a="p-xgo" data-k="' + k.id + '">' + k.name + "</button>"; }).join("") + '</div></div><div class="bar"><button class="small" data-a="' + p.s + '">' + QZ.extraNo + "</button></div></div>";
  }

  /* ---------- 칭찬 ----------
     연속 정답(3, 5, 그 뒤 5개마다), 틀린 다음에 맞힘·복습에서 예전에 틀린 문제를 맞힘(가장 크게), 절반, 새 유형·생각 문제.
     한 문제에 한 번, 두 문제 연속으로는 내지 않고, 한 판 안에서 같은 말을 되풀이하지 않는다. */
  function praiseLine(p, kind) {
    var all = QZ.praise, list = shuffle(all[kind] || []).filter(function (x) { return !p.usedPraise[x]; }), x = list[0];
    if (!x && kind.slice(0, 6) === "streak") x = shuffle(all.streak).filter(function (y) { return !p.usedPraise[y]; })[0];
    if (!x && kind !== "wrong") x = shuffle(all.keep).filter(function (y) { return !p.usedPraise[y]; })[0];
    if (x) p.usedPraise[x] = 1;
    return x || "";
  }
  function plPraise(p, it, ok) {
    var i = p.i, n = p.items.length, gap = i - p.lastPraise, prevWrong = i > 0 && p.res[i - 1] === false, kind = "", G = QZ.praiseGap, x, half = n >= 10 ? Math.floor(n / 2) : -1;
    p.streak = ok ? p.streak + 1 : 0;
    /* 틀렸을 때는 말풍선 대신 아래 줄에 가끔 한마디를 붙인다(칭찬 횟수에는 넣지 않는다) */
    if (!ok && i + 1 !== half) { if (Math.random() < 0.5) p.soft = praiseLine(p, "wrong"); return; }
    /* 절반 바로 앞 문제에서는 쉬어서, 절반 칭찬이 밀리지 않게 한다 */
    if (i + 2 === half && !(ok && prevWrong)) return;
    if (ok && ((prevWrong && gap >= 2) || (it.rev && gap >= G))) kind = "again";
    else if (i + 1 === half && gap >= 2) kind = "half";
    else if (ok && gap >= 2 && (p.streak === 3 || p.streak === 5 || (p.streak >= 10 && p.streak % 5 === 0))) kind = "streak";
    else if (ok && gap >= G && it.cat && it.cat !== "big") kind = "think";
    else if (ok && gap >= G + 2) kind = "keep";
    if (!kind) return;
    /* 3개째·5개째에는 개수를 짚는 말을 먼저 쓴다 */
    x = praiseLine(p, kind === "streak" && p.streak === 3 ? "streak3" : kind === "streak" && p.streak === 5 ? "streak5" : kind); if (!x) return;
    p.lastPraise = i; p.praiseN++; p.palI++;
    p.praise = { text: x, pal: PRAISEPALS[p.palI % PRAISEPALS.length], big: kind === "again" };
  }
  function praiseBubble(p) { var x = once(p, "praise"); return x ? '<div class="praise' + (x.big ? " strong" : "") + '" aria-live="polite">' + pal(x.pal, "") + "<p>" + esc(x.text) + "</p></div>" : ""; }

  /* 첫 화면: 문 두 개 */
  function home() {
    var doors = ["eng", "math"].map(function (s) {
      var d = plToday(s), r = plMem(s)[d.d];
      return '<button class="door ' + s + '" data-a="' + s + '">' + pal(SUBJ[s].pal, "") + "<b>" + SUBJ[s].name + "</b><span>" + (r ? fmt(QZ.doorDone, { a: r.ok, n: r.n }) : fmt(QZ.doorTodo, { n: plCount(d) })) + "</span></button>";
    }).join("");
    return top(QZ.title, pal("friends", "pals")) + '<div class="stage"><div class="center">' + say(fmt(QZ.month, { t: PLAN.title })) + '<div class="doors">' + doors + "</div></div></div>";
  }
  /* 과목 화면: 이번 달 계획(주 → 날) + 그날 할 일 */
  function plView(s) {
    var P = PLAN[s], days = plDays(s), R = plMem(s), sel = plDay(s, ui.pd) || plToday(s), wi = ui.pw, t = today(), W = P.weeks[sel.w], r = R[sel.d], td = (R._todo || {})[sel.d] || [], al = (R._aloud || {})[sel.d], bo = (R._bonus || {})[sel.d], ex = (R._extra || {})[sel.d], no = sel.todo.length + 1, hasEbs = false, xk;
    var weeks = P.weeks.map(function (w, i) { var ds = days.filter(function (d) { return d.w === i; }), dn = ds.filter(function (d) { return R[d.d]; }).length; return '<button class="wk' + (i === wi ? " on" : "") + (dn === ds.length ? " full" : "") + '" data-a="p-week" data-i="' + i + '"><b>' + w.name + "</b><span>" + dn + " / " + ds.length + "</span></button>"; }).join("");
    var dayBtns = days.filter(function (d) { return d.w === wi; }).map(function (d) {
      var x = R[d.d], dt = new Date(+d.d.slice(0, 4), +d.d.slice(5, 7) - 1, +d.d.slice(8));
      return '<button class="day' + (d.d === sel.d ? " on" : "") + (x ? " done" : "") + (d.d === t ? " today" : "") + '" data-a="p-day" data-d="' + d.d + '"><b>' + "일월화수목금토"[dt.getDay()] + "</b><span>" + (dt.getMonth() + 1) + "/" + dt.getDate() + (x ? " · " + x.ok + "/" + x.n : d.d === t ? " · 오늘" : "") + "</span></button>";
    }).join("");
    var todo = sel.todo.map(function (x, i) {
      /* next: true 인 EBS 할 일은 날짜에 강의 번호를 박지 않고, 진도(다음 강의)를 보여 준다 */
      if (s === "eng" && x.link === "EBS" && x.next) { hasEbs = true; return ebsStep(i, !!td[i]); }
      var btn = x.link === "EBS" ? ebsLink(null, "do", "열기") : x.link ? '<a class="do" href="' + (x.link === "CHANT" ? CHANT : x.link) + '" target="_blank" rel="noopener">열기</a>' : x.act ? '<button class="do" data-a="' + x.act + '">시작</button>' : "";
      return '<div class="step' + (td[i] ? " done" : "") + '"><button class="chk" data-a="p-chk" data-i="' + i + '" aria-label="' + esc(x.t) + ' 완료 표시">' + (td[i] ? "✓" : i + 1) + '</button><div class="txt"><b>' + x.t + "</b><span>" + x.m + "</span></div>" + btn + "</div>";
    }).join("");
    var quiz = '<div class="step quizstep' + (r ? " done" : "") + '"><span class="chk">' + (r ? "✓" : no) + '</span><div class="txt"><b>' + (sel.name || (sel.test ? QZ.testName : QZ.setName)) + " · " + plCount(sel) + "문제</b><span>" + (r ? fmt(QZ.lastScore, { a: r.ok, n: r.n }) + (r.re ? " · 다시 푼 횟수 " + r.re : "") : QZ.setHint) + '</span></div><button class="do go" data-a="p-go">' + (r ? QZ.again : QZ.start) + "</button></div>";
    var extra = (sel.aloud ? '<div class="step' + (al ? " done" : "") + '"><span class="chk">' + (al ? "✓" : ++no) + '</span><div class="txt"><b>' + QZ.aloudName + "</b><span>" + (al ? fmt(QZ.aloudScore, { a: al.ok, n: al.n }) : QZ.aloudStep) + '</span></div><button class="do" data-a="p-aloud">시작</button></div>' : "") +
      (sel.bonus ? '<div class="step' + (bo ? " done" : "") + '"><span class="chk">' + (bo ? "✓" : ++no) + '</span><div class="txt"><b>' + QZ.bonusName + "</b><span>" + (bo ? fmt(QZ.bonusScore, { a: bo.ok, n: bo.n }) : QZ.bonusStep) + '</span></div><button class="do" data-a="p-bonus">시작</button></div>' : "");
    /* 방학 보너스: 그날 문제를 다 푼 뒤에만 보인다. 하루에 과목당 한 번. */
    if (sel.extra && r) {
      xk = ex && extraKinds(s).filter(function (k) { return k.id === ex.kind; })[0];
      extra += '<div class="step' + (ex ? " done" : "") + '"><span class="chk">' + (ex ? "✓" : "★") + '</span><div class="txt"><b>' + QZ.extraName + "</b><span>" + (ex ? fmt(QZ.bonusScore, { a: ex.ok, n: ex.n }) + (xk ? " · " + xk.name : "") : QZ.extraStep) + "</span></div>" + (ex ? "" : '<button class="do" data-a="p-extra">시작</button>') + "</div>";
    }
    var pr = s === "eng" ? once(ui, "ebsPraise") : null;
    return top(SUBJ[s].name, '<button class="pill" data-a="home">' + QZ.doors + "</button>") +
      '<div class="weeks">' + weeks + '</div><div class="week">' + dayBtns + '</div><div class="stage">' + (pr ? '<div class="praise" aria-live="polite">' + pal(pr.pal, "") + "<p>" + esc(pr.text) + "</p></div>" : "") + '<div class="pad"><p class="goal"><b>' + PLAN.title + " 목표</b>" + P.goal + '</p><p class="goal wkgoal"><b>' + W.name + "</b>" + W.goal + '</p><div class="steps">' + todo + quiz + extra + "</div>" + (s === "eng" && !hasEbs ? ebsFoot() : "") + '<div class="numfoot">' +
      '<button class="small" data-a="' + (s === "eng" ? "play" : "num") + '">' + QZ.playground + '</button><button class="small" data-a="p-parent">' + NT.parent + "</button>" +
      (s === "eng" ? '<button class="small" data-a="check">글자 탐험</button><button class="small" data-a="snd">소리 점검</button>' + (ui.snd ? '<span class="hint">' + esc(ui.snd) + "</span>" : "") : "") + "</div></div></div>";
  }
  /* 세로식. v: { mode: "h"(가로식) | "v"(세로식), ones, tens }. 일의 자리 칸부터 넣는다. */
  function vertView(p, it, fb) {
    var v = p.v || { mode: "h" }, op = it.t === "vadd" ? "+" : '<i class="mn" aria-label="빼기"></i>', bt = Math.floor(it.b / 10), cur = v.ones == null ? "o" : "t", h, i;
    if (v.mode === "h" && !fb) return say(QZ.vertAsk) + '<div class="eq">' + it.a + " " + op + " " + it.b + ' = ?</div><button class="big sun vgo" data-a="q-vert">' + QZ.vertGo + "</button>";
    function box(which, val, right) { return '<span class="vbox' + (fb ? " pop" : which === cur ? " cur" : "") + '">' + (fb ? right : val == null ? "" : val) + "</span>"; }
    h = '<div class="vert"><div class="vrow"><span></span><span>' + Math.floor(it.a / 10) + "</span><span>" + it.a % 10 + '</span></div><div class="vrow"><span class="vop">' + op + "</span><span>" + (bt || "") + "</span><span>" + it.b % 10 + '</span></div><div class="vline"></div><div class="vrow"><span></span>' + box("t", v.tens, Math.floor(it.ans / 10)) + box("o", v.ones, it.ans % 10) + "</div></div>";
    if (fb) return say(QZ.vertAsk) + h + '<p class="why">' + vertWhy(it) + "</p>";
    h += '<p class="hint">' + (cur === "o" ? QZ.vertOnes : QZ.vertTens) + '</p><div class="nums">';
    for (i = 0; i <= 9; i++) h += '<button class="nbtn c' + (i % 6) + '" data-a="q-dig" data-v="' + i + '">' + i + "</button>";
    return say(QZ.vertAsk) + h + "</div>";
  }
  function vertWhy(it) {
    var ao = it.a % 10, bo = it.b % 10, at = Math.floor(it.a / 10), bt = Math.floor(it.b / 10), s = it.t === "vadd" ? " + " : " − ";
    return QZ.why.ones + " " + ao + s + bo + " = " + it.ans % 10 + ", " + QZ.why.tens10 + " " + (bt ? at + s + bt + " = " + Math.floor(it.ans / 10) : at) + " → " + it.ans;
  }
  /* 문제 하나. 고르면 바로 정답을 초록으로 보여 주고(틀렸다는 표시는 없다), "다음"으로 넘어간다. */
  function quizView(p) {
    var it = p.items[p.i] || p.items[p.items.length - 1], S = SUBJ[p.s], fb = p.ph === "fb", ok = fb && p.res[p.i], body = "", bar = "", T = p.th[0], h = p.help || 0;
    var head = top(S.name + " 문제", '<span class="hint">' + Math.min(p.i + 1, p.items.length) + " / " + p.items.length + '</span><button class="pill" data-a="' + p.s + '">' + QZ.quit + "</button>");
    if (p.ph === "done") return head + quizDone(p);
    function mark(v) { return fb ? (String(v) === String(it.ans) ? " pop" : String(v) === String(p.pick) ? " dim" : " off") : ""; }
    function choices(cls, label) { return '<div class="choices">' + it.opts.map(function (o) { return '<button class="choice' + (cls ? " " + cls : "") + mark(o) + '" data-a="q-ans" data-v="' + esc(o) + '"' + (fb ? " disabled" : "") + ">" + (label ? label(o) : esc(o)) + "</button>"; }).join("") + "</div>"; }
    function qnums(max) { var h2 = '<div class="nums">'; for (var i = 0; i <= max; i++) h2 += '<button class="nbtn c' + (i % 6) + mark(i) + '" data-a="q-ans" data-v="' + i + '"' + (fb ? " disabled" : "") + ">" + i + "</button>"; return h2 + "</div>"; }
    function emo(o) { return QZ.words[o]; }
    var cheer = fb && fx(p) ? cheerFx() : "", vis = !it.hide || fb || h >= (it.big ? 2 : 1), A = fb ? '<b class="ansb">' + it.ans + "</b>" : "?", bw, x;
    if (it.t === "case") body = say(QZ.caseAsk) + '<div class="abc qbig">' + it.show + "</div>" + choices();
    if (it.t === "next") body = say(QZ.nextAsk) + '<div class="abc qmid">' + (fb ? it.show.replace("□", it.ans) : it.show) + "</div>" + choices();
    if (it.t === "first") body = say(QZ.firstAsk) + '<div class="pic" aria-hidden="true">' + PIC[it.v][1] + '</div><div class="qrow"><button class="big sun" style="flex:none;padding:0 28px" data-a="say" data-w="' + PIC[it.v][0] + '">소리 듣기</button><button class="peek" data-peek="' + PIC[it.v][0] + '">' + QZ.peek + "</button></div>" + choices();
    if (it.t === "pick") body = say(QZ.pickAsk) + '<div class="pic" aria-hidden="true">' + QZ.words[it.v] + "</div>" + choices("word");
    if (it.t === "read") body = say(QZ.readAsk) + '<div class="abc qword">' + it.v + "</div>" + choices("emo", emo);
    if (it.t === "build") {
      /* 그림 + 빈칸 하나 */
      bw = it.w.split("").map(function (c, i) { return i === it.pos ? (fb ? '<b class="ansb swapin">' + c + "</b>" : '<i class="bl">_</i>') : c; }).join("");
      body = say(QZ.buildAsk) + '<div class="qrow"><div class="pic" aria-hidden="true">' + QZ.words[it.w] + '</div><div class="abc qword bw">' + bw + "</div></div>" + choices();
    }
    if (it.t === "swap") {
      /* cat 의 첫 글자를 h 로: 고르면 글자가 바뀌는 모습을 보여 준다 */
      x = it.from.split("").map(function (c, i) { return i === it.pos ? '<b class="swapout">' + c + "</b>" : c; }).join("");
      bw = it.ans.split("").map(function (c, i) { return i === it.pos ? '<b class="ansb swapin">' + c + "</b>" : c; }).join("");
      body = say(fmt(it.pos === 0 ? QZ.swapFirst : QZ.swapLast, { a: it.from[it.pos], b: it.ans[it.pos] })) + '<div class="abc qword bw">' + (fb ? x + '<span class="arrow">→</span>' + bw : it.from) + "</div>" + choices("emo", emo);
    }
    if (it.t === "think") body = say(it.ask) + (it.eq ? '<div class="eq">' + (fb ? it.eqFb : it.eq) + "</div>" : "") + ((fb ? it.picFb : it.pic) ? '<div class="qpic">' + (fb ? it.picFb : it.pic) + "</div>" : "") + choices("numc") + (fb ? '<p class="why">' + it.why + "</p>" : "");
    if (it.t === "vadd" || it.t === "vsub") body = vertView(p, it, fb);
    if (it.t === "split") body = say(QZ.splitAsk) + '<div class="eq">' + fmt(QZ.splitEq, { n: it.n, a: it.b }) + " " + A + "</div>" + (vis ? '<div class="qpic">' + dots(it.n, function (i) { return i < it.b ? null : { c: fb ? "was" : "ghost" }; }, false, T) + "</div>" : "") + qnums(it.max);
    if (it.t === "sub") body = say(QZ.subAsk) + '<div class="eq">' + it.n + ' <i class="mn" aria-label="빼기"></i> ' + it.b + " = " + A + "</div>" + (it.big && (h >= 1 || fb) ? '<p class="why">' + (fb ? fmt(QZ.why.big, { n: it.n, a: it.b, b: it.ans }) : fmt(QZ.bigHint, { a: it.b, n: it.n })) + "</p>" : "") + (vis ? '<div class="qpic">' + dots(it.n, function (i) { return i >= it.n - it.b ? { c: "x" } : fb ? { c: "was", t: i + 1 } : null; }, false, T) + "</div>" : "") + qnums(it.max);
    if (it.t === "add") body = say(QZ.addAsk) + '<div class="eq">' + it.a + " + " + it.b + " = " + A + "</div>" + (vis ? '<div class="qpic">' + dots(it.a, null, false, T) + '<span class="plus">+</span>' + dots(it.b, fb ? function () { return { c: "was" }; } : null, false, T) + "</div>" : "") + qnums(it.max);
    if (it.t === "ten") body = say(QZ.tenAsk) + '<div class="eq">' + it.n + " + " + A + " = 10</div>" + (vis ? '<div class="qpic">' + dots(10, function (i) { return i < it.n ? null : { c: fb ? "was" : "ghost" }; }, false, T) + "</div>" : "") + qnums(it.max);
    if (fb) bar = '<span class="fbmsg">' + (ok ? QZ.right : QZ.look + (p.soft ? " " + esc(p.soft) : "")) + '</span><button class="big sun" data-a="q-next">' + (p.i + 1 >= p.items.length ? QZ.seeResult : NT.next) + "</button>";
    else if ((it.t === "vadd" || it.t === "vsub") && p.v && p.v.mode === "v" && p.v.ones != null) bar = '<button class="big no" data-a="q-clr">' + QZ.vertClear + "</button>";
    else if (it.hide && p.s === "math" && it.t !== "vadd" && it.t !== "vsub") bar = '<button class="big no" data-a="q-help"' + (h >= (it.big ? 2 : 1) ? " disabled" : "") + ">" + (it.big && h === 1 ? QZ.helpPic : NT.help) + "</button>";
    return head + '<div class="stage"><div class="center">' + cheer + (fb ? praiseBubble(p) : "") + body + "</div>" + (bar ? '<div class="bar">' + bar + "</div>" : "") + "</div>";
  }
  function quizDone(p) {
    var n = p.items.length, ok = p.res.filter(Boolean).length, miss = n - ok, first = fx(p), stars = "", day = plDay(p.s, p.d), R = plMem(p.s), more = "";
    for (var i = 0; i < n; i++) stars += '<i class="' + (p.res[i] ? "on" : "") + '">★</i>';
    if (!p.endLine) p.endLine = praiseLine(p, p.extra ? "bonus" : "end") || QZ.great;
    if (day && !p.retry && !p.bonus && !p.extra) {
      if (day.aloud && !(R._aloud || {})[p.d]) more += '<button class="big ink" data-a="p-aloud">' + QZ.aloudName + "</button>";
      if (day.bonus && !(R._bonus || {})[p.d]) more += '<button class="big ink" data-a="p-bonus">' + QZ.bonusName + "</button>";
      if (day.extra && R[p.d] && !(R._extra || {})[p.d]) more += '<button class="big ink" data-a="p-extra">' + QZ.extraName + "</button>";
    }
    return '<div class="stage"><div class="center">' + (first ? rain() + cheerFx() : "") + yayClip() + '<span class="stamp stampin">' + esc(p.endLine) + "</span>" + say(fmt(p.bonus || p.extra ? QZ.bonusDone : QZ.score, { n: n, a: ok })) + '<div class="qstars">' + stars + "</div>" + (p.got ? gotRow(p) : "") + '</div><div class="bar">' +
      (miss ? '<button class="big no" data-a="q-retry">' + fmt(QZ.retry, { n: miss }) + "</button>" : "") + more + '<button class="big sun" data-a="' + p.s + '">' + QZ.end + "</button></div></div>";
  }
  /* 소리 내어 읽기: 그림 없이 단어만 크게. 하은이가 읽고 부모님이 ○ / ✕ 만 누른다. */
  function aloudView(p) {
    var head = top(QZ.aloudName, '<span class="hint">' + Math.min(p.i + 1, p.words.length) + " / " + p.words.length + '</span><button class="pill" data-a="' + p.s + '">' + QZ.quit + "</button>"), ok, miss;
    if (p.i >= p.words.length) {
      ok = p.res.filter(function (x) { return x === 1; }).length; miss = p.words.filter(function (w, i) { return p.res[i] === 0; });
      return head + '<div class="stage"><div class="center">' + pal("bear", "pal-md") + say(fmt(QZ.aloudDone, { n: p.words.length, a: ok })) + (miss.length ? '<p class="why">' + QZ.aloudMiss + ' <span class="abc">' + miss.join(", ") + "</span></p>" : "") + '</div><div class="bar"><button class="big sun" data-a="' + p.s + '">' + QZ.end + "</button></div></div>";
    }
    return head + '<div class="stage"><div class="center"><p class="parent">' + QZ.aloudRule + '</p><div class="abc qword aloudw">' + p.words[p.i] + '</div></div><div class="bar"><span class="parent">부모님 버튼</span><button class="big no" data-a="q-al" data-v="0">✕ 못 읽음</button><button class="big yes" data-a="q-al" data-v="1">○ 읽음</button><button class="small" data-a="q-al" data-v="s">건너뛰기</button></div></div>';
  }
  function plKeyText(k) {
    var i = k.indexOf(":"), t = k.slice(0, i), v = k.slice(i + 1), m = v.split(/[-+]/), q, w;
    if (t === "think") {
      q = v.split(":"); w = q[1];
      return q[0] === "half" ? w + " 반 나누기" : q[0] === "double" ? w + " 두 배" : q[0] === "tensn" ? w + "은 10이 몇 개" : q[0] === "tensm" ? "10이 " + w + "개" : q[0] === "placej" ? (w - w % 10) + "과 " + w % 10 : q[0] === "places" ? w + "는 " + (w - w % 10) + "과 ?" : q[0] === "blankl" ? "□ + " + w.split("+")[1] + " = " + (+w.split("+")[0] + +w.split("+")[1]) : w.split("+")[0] + " + □ = " + (+w.split("+")[0] + +w.split("+")[1]);
    }
    if (t === "vadd" || t === "vsub") return m[0] + (t === "vadd" ? " + " : " − ") + m[1] + " 세로식";
    if (t === "build") { q = v.split(":"); w = q[1]; i = q[0] === "first" ? 0 : q[0] === "last" ? 2 : 1; return w.slice(0, i) + "_" + w.slice(i + 1); }
    if (t === "swap") return v.replace(">", "→");
    return t === "split" ? fmt(QZ.splitEq, { n: +m[0], a: +m[1] }) + " ?" : t === "sub" ? m[0] + " − " + m[1] : t === "add" ? m[0] + " + " + m[1] : t === "ten" ? v + " + ? = 10" : t === "case" ? v + " 짝" : t === "first" ? v + " 첫소리" : t === "next" ? v + " 순서" : v + (t === "read" ? " 읽기" : " 고르기");
  }
  function plReport(s) {
    var R = plMem(s), days = plDays(s), miss = {}, tn = 0, tok = 0, dn = 0, cat = {}, dates = [], AL = R._aloud || {}, an = 0, aok = 0, amiss = [], XR = R._extra || {}, xc = 0, xn = 0, xok = 0, xon = days.some(function (d) { return d.extra; });
    var weeks = PLAN[s].weeks.map(function (w, i) {
      var ds = days.filter(function (d) { return d.w === i; }), did = ds.filter(function (d) { return R[d.d]; }), n = 0, ok = 0;
      did.forEach(function (d) {
        var r = R[d.d]; n += r.n; ok += r.ok; (r.miss || []).forEach(function (k) { miss[k] = (miss[k] || 0) + 1; });
        dates.push(+d.d.slice(5, 7) + "/" + +d.d.slice(8));
        Object.keys(r.cat || {}).forEach(function (c) { var x = cat[c] || (cat[c] = [0, 0]); x[0] += r.cat[c][0]; x[1] += r.cat[c][1]; });
      });
      tn += n; tok += ok; dn += did.length;
      return { name: w.name, goal: w.goal, days: ds.length, did: did.length, n: n, ok: ok };
    });
    days.forEach(function (d) { var a = AL[d.d], x = XR[d.d]; if (a) { an += a.n; aok += a.ok; amiss = amiss.concat(a.miss || []); } if (x && x.n) { xc++; xn += x.n; xok += x.ok; } });
    var top = Object.keys(miss).sort(function (x, y) { return miss[y] - miss[x]; }).slice(0, 8).map(function (k) { return [plKeyText(k), miss[k]]; });
    var test = days.filter(function (d) { return d.test && R[d.d]; }).map(function (d) { return d.name + " " + R[d.d].ok + "/" + R[d.d].n; });
    var cats = CATS[s].map(function (c) { var x = cat[c[0]] || [0, 0]; return { name: c[1], ok: x[0], n: x[1] }; });
    /* 앞의 줄들은 형식을 바꾸지 않는다(이 형식으로 읽는 곳이 있다). 새 줄은 뒤에만 붙인다. */
    var txt = "하은 " + SUBJ[s].name + " " + PLAN.title + " 기록 (" + today() + ")\n한 날: " + dn + " / " + days.length + "일, 첫 시도 " + tok + "/" + tn + "\n" +
      weeks.map(function (w) { return w.name + ": " + w.did + "/" + w.days + "일" + (w.n ? ", " + w.ok + "/" + w.n : ""); }).join("\n") + (test.length ? "\n" + test.join(", ") : "") +
      "\n자주 틀린 문제: " + (top.length ? top.map(function (m) { return m[0] + "(" + m[1] + "번)"; }).join(", ") : NT.none) +
      "\n한 날짜: " + (dates.length ? dates.join(", ") : NT.none) + "\n" + cats.map(function (c) { return c.name + ": " + c.ok + "/" + c.n; }).join("\n") +
      (s === "eng" ? "\n소리 내어 읽기: " + aok + "/" + an + (amiss.length ? " (틀림: " + amiss.join(", ") + ")" : "") : "") +
      (s === "eng" ? "\n" + ebsLine() : "") + (xon || xc ? "\n보너스: " + xc + "번, " + xok + "/" + xn : "");
    return { weeks: weeks, top: top, txt: txt, dn: dn, all: days.length, tn: tn, tok: tok, cats: cats, aloud: { n: an, ok: aok, miss: amiss }, extra: { on: xon || xc > 0, c: xc, n: xn, ok: xok } };
  }
  function plParent(s) {
    var R = plReport(s), ES = s === "eng" ? ebsStat() : null;
    return top(SUBJ[s].name + " · " + NT.parent, '<button class="pill" data-a="' + s + '">' + SUBJ[s].name + '로</button>') + '<div class="stage"><div class="pad"><p class="parent">부모님용 · 처음 푼 점수만 셉니다. 다시 푼 것은 점수에 넣지 않습니다.</p><div class="result">' +
      '<div class="rc"><small>' + PLAN.title + " 전체</small><b>" + R.dn + " / " + R.all + "일</b>" + (R.tn ? "<small>첫 시도 " + R.tok + " / " + R.tn + " (" + Math.round(R.tok * 100 / R.tn) + "%)</small>" : "") + "</div>" +
      R.weeks.map(function (w) { return '<div class="rc"><small>' + w.name + " · " + w.goal + "</small><b>" + w.did + " / " + w.days + "일</b>" + (w.n ? "<small>" + w.ok + " / " + w.n + " (" + Math.round(w.ok * 100 / w.n) + "%)</small>" : "") + "</div>"; }).join("") +
      R.cats.map(function (c) { return '<div class="rc newcat"><small>' + c.name + "</small><b>" + c.ok + " / " + c.n + "</b></div>"; }).join("") +
      (s === "eng" ? '<div class="rc newcat"><small>' + QZ.aloudName + "</small><b>" + R.aloud.ok + " / " + R.aloud.n + "</b>" + (R.aloud.miss.length ? '<div class="miss">' + esc(R.aloud.miss.join(" ")) + "</div>" : "") + "</div>" : "") +
      (R.extra.on ? '<div class="rc newcat"><small>' + QZ.extraName + "</small><b>" + R.extra.c + "번 · " + R.extra.ok + " / " + R.extra.n + "</b></div>" : "") +
      (ES ? '<div class="rc newcat ebscard"><small>' + ET.card + "</small><b>" + (ES.last ? fmt(ET.upTo, { n: ES.last }) : ET.none) + "</b><small>이번 달 " + ES.month + "편" + (ES.date ? " · 마지막 " + md(ES.date) : "") + '</small><div class="ebsbtns"><button class="small" data-a="p-ebstable">' + ET.table + '</button><button class="small" data-a="p-ebstest">' + ET.test + "</button></div></div>" : "") +
      '</div><div class="advice"><b style="font-family:var(--f-display);font-weight:400;font-size:22px">자주 틀린 문제</b><ul>' + (R.top.length ? R.top.map(function (m) { return '<li><span class="abc">' + esc(m[0]) + "</span> · " + m[1] + "번</li>"; }).join("") : "<li>" + NT.none + "</li>") +
      '</ul></div><label for="rtxt" class="parent">' + QZ.copyHint + '</label><textarea id="rtxt" readonly>' + esc(R.txt) + '</textarea></div><div class="bar"><button class="big sun" data-a="copy">결과 복사</button></div></div>';
  }
  function subjView(s) {
    var p = ui.sub;
    if (!p) return s === "eng" && !ebsMem().asked ? ebsAskView() : plView(s);
    return p.g === "quiz" ? quizView(p) : p.g === "aloud" ? aloudView(p) : p.g === "extra" ? extraView(p) : p.g === "ebstable" ? ebsTableView() : p.g === "ebstest" ? ebsTestView() : plParent(s);
  }
  /* 답을 받았을 때: 맞고 틀림을 적고, 칭찬을 정하고, 정답 화면으로 */
  function plAnswer(p, it, ok, pick) {
    p.res[p.i] = ok; p.pick = pick; p.ph = "fb"; if (ok) p.fx = true;
    plPraise(p, it, ok);
    if (it.t === "read" || it.t === "pick") speak(it.v); else if (it.t === "first") speak(PIC[it.v][0]); else if (it.t === "build") speak(it.w); else if (it.t === "swap") speak(it.ans);
  }
  function ebsClick(a, b, R) {
    var E = ebsMem(), n, i, T, d, u;
    if (a === "p-ebsstart") { n = +b.dataset.n; ebsUpTo(n); E.start = n; E.asked = true; save(); return render(); }
    if (a === "p-ebsskip") { E.asked = true; save(); return render(); }
    if (a === "p-ebsseen") {
      n = ebsNext(); if (!n) return;
      i = +b.dataset.i; E.done[n] = today(); E.asked = true; u = { n: n, i: i, d: ui.pd, prev: false };
      if (i >= 0) { T = R._todo || (R._todo = {}); d = T[ui.pd] || (T[ui.pd] = []); u.prev = !!d[i]; d[i] = true; }
      ui.ebsUndo = u; ui.ebsPraise = { text: shuffle(QZ.praise.ebs)[0], pal: PRAISEPALS[rnd(0, PRAISEPALS.length - 1)] };
      /* 5초 동안만 되돌릴 수 있다 */
      clearTimeout(ui.ebsT); ui.ebsT = setTimeout(function () { ui.ebsUndo = null; var el = app.querySelector('[data-a="p-ebsundo"]'); if (el) el.parentNode.removeChild(el); }, 5000);
      save(); return render();
    }
    if (a === "p-ebsundo") {
      u = ui.ebsUndo; if (!u) return render();
      delete E.done[u.n]; if (u.i >= 0 && R._todo && R._todo[u.d]) R._todo[u.d][u.i] = u.prev;
      ui.ebsUndo = null; clearTimeout(ui.ebsT); save(); return render();
    }
    if (a === "p-ebstable") { ui.sub = { g: "ebstable" }; return render(); }
    if (a === "p-ebstest") { ui.sub = { g: "ebstest" }; return render(); }
    if (a === "p-ebscancel") { delete E.done[+b.dataset.n]; save(); return render(); }
    if (a === "p-ebsupto") { ebsUpTo(+b.dataset.n); E.asked = true; save(); return render(); }
    if (a === "p-ebsres") { T = E.test || (E.test = {}); T[b.dataset.m] = T[b.dataset.m] === b.dataset.v ? "" : b.dataset.v; save(); return render(); }
    if (a === "p-ebsuse") { E.open = b.dataset.m; save(); return render(); }
  }
  function plClick(a, b) {
    var s = ui.subj, R = plMem(s), p = ui.sub, it, ok, r, miss, day, cat, v;
    if (a === "p-week") { ui.pw = +b.dataset.i; day = plDays(s).filter(function (d) { return d.w === ui.pw; }); ui.pd = (day.filter(function (d) { return d.d === today(); })[0] || day.filter(function (d) { return !R[d.d]; })[0] || day[0]).d; return render(); }
    if (a === "p-day") { ui.pd = b.dataset.d; return render(); }
    if (a === "p-chk") { var T = R._todo || (R._todo = {}), d = T[ui.pd] || (T[ui.pd] = []); d[+b.dataset.i] = !d[+b.dataset.i]; save(); return render(); }
    if (a === "p-go") { plStart(s, plDay(s, ui.pd) || plToday(s)); return render(); }
    if (a === "p-parent") { ui.sub = { g: "pparent" }; return render(); }
    if (a.slice(0, 5) === "p-ebs") return ebsClick(a, b, R);
    if (a === "p-extra") {
      day = plDay(s, p && p.d ? p.d : ui.pd) || plToday(s);
      if (day.extra && R[day.d] && !(R._extra || {})[day.d]) ui.sub = { g: "extra", s: s, d: day.d };
      return render();
    }
    if (a === "p-xgo" && p && p.g === "extra") {
      day = plDay(s, p.d); v = extraKinds(s).filter(function (k) { return k.id === b.dataset.k; })[0];
      if (day && v) plStart(s, day, null, v.set, v.id);
      return render();
    }
    if (a === "p-aloud" || a === "p-bonus") {
      day = plDay(s, p && p.d ? p.d : ui.pd) || plToday(s);
      if (a === "p-aloud" && day.aloud) ui.sub = { g: "aloud", s: s, d: day.d, words: aloudWords(day.aloud), i: 0, res: [] };
      if (a === "p-bonus" && day.bonus) plStart(s, day, null, day.bonus);
      return render();
    }
    if (p && p.g === "aloud") {
      if (a === "q-al" && p.i < p.words.length) {
        v = b.dataset.v; p.res[p.i] = v === "1" ? 1 : v === "0" ? 0 : null; p.i++;
        if (p.i >= p.words.length) {
          /* 건너뛴 단어는 세지 않는다. 처음 한 기록을 남기고, 다시 하면 last 에만 적는다. */
          r = { n: p.res.filter(function (x) { return x !== null; }).length, ok: p.res.filter(function (x) { return x === 1; }).length, miss: p.words.filter(function (w, i) { return p.res[i] === 0; }), at: today() };
          var AL = R._aloud || (R._aloud = {}); if (!AL[p.d] || !AL[p.d].n) AL[p.d] = r; else AL[p.d].last = r; save();
        }
      }
      return render();
    }
    if (!p || p.g !== "quiz") return;
    it = p.items[p.i];
    if (a === "q-help" && p.ph === "ask") { p.help = (p.help || 0) + 1; return render(); }
    if (a === "q-vert" && p.ph === "ask") { p.v = { mode: "v", ones: null, tens: null }; return render(); }
    if (a === "q-clr" && p.ph === "ask" && p.v) { p.v.ones = null; p.v.tens = null; return render(); }
    if (a === "q-dig" && p.ph === "ask" && p.v && p.v.mode === "v") {
      /* 일의 자리 칸부터, 그다음 십의 자리. 두 칸이 차면 답으로 본다. */
      if (p.v.ones == null) { p.v.ones = +b.dataset.v; return render(); }
      p.v.tens = +b.dataset.v; v = p.v.tens * 10 + p.v.ones; plAnswer(p, it, v === it.ans, v); return render();
    }
    if (a === "q-ans" && p.ph === "ask") { plAnswer(p, it, String(b.dataset.v) === String(it.ans), b.dataset.v); return render(); }
    if (a === "q-next" && p.ph === "fb") {
      p.i++; p.pick = null; p.help = 0; p.v = null; p.soft = null; p.ph = "ask";
      if (p.i >= p.items.length) {
        ok = p.res.filter(Boolean).length; miss = p.items.filter(function (x, i) { return !p.res[i]; }).map(function (x) { return x.k; });
        if (p.extra) { var X = R._extra || (R._extra = {}); if (!X[p.d]) { X[p.d] = { n: p.items.length, ok: ok, kind: p.extra, at: today() }; p.got = giveSticker(); } }   /* 처음 점수(R[날짜])는 건드리지 않는다 */
        else if (p.bonus) { var B = R._bonus || (R._bonus = {}); if (!B[p.d]) B[p.d] = { n: p.items.length, ok: ok, at: today() }; }
        else if (!p.retry) {
          r = R[p.d];
          if (!r) {
            cat = {}; p.items.forEach(function (x, i) { if (x.cat) { var c = cat[x.cat] || (cat[x.cat] = [0, 0]); c[1]++; if (p.res[i]) c[0]++; } });
            R[p.d] = { n: p.items.length, ok: ok, miss: miss, at: today(), cat: cat }; p.got = giveSticker();
          } else { r.re = (r.re || 0) + 1; r.last = ok; if (ok > (r.best || r.ok)) r.best = ok; }
        }
        p.missKeys = miss; p.ph = "done"; p.fx = true; save();
      }
      return render();
    }
    if (a === "q-retry" && p.ph === "done" && p.missKeys && p.missKeys.length) { plStart(p.s, plDay(p.s, p.d) || plToday(p.s), p.missKeys); return render(); }
  }

  /* ---------- 그리기 ---------- */
  function render() {
    app.innerHTML = ui.view === "num" ? numView() : glam(ui.view === "check" ? diag() : ui.view === "play" ? play() : ui.view === "eng" || ui.view === "math" ? subjView(ui.view) : home());
    var cv = document.getElementById("cv"); if (cv) draw(cv);
    document.body.className = "numview";
    var vd = app.querySelector("video"); if (vd) { try { vd.muted = true; var pr = vd.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
  }
  function draw(cv) {
    var x = cv.getContext("2d"), on = false; x.lineWidth = 12; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#2b2118";
    function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    cv.addEventListener("pointerdown", function (e) { on = true; var p = pt(e); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + 0.1, p[1]); x.stroke(); e.preventDefault(); });
    cv.addEventListener("pointermove", function (e) { if (!on) return; var p = pt(e); x.lineTo(p[0], p[1]); x.stroke(); e.preventDefault(); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function () { on = false; }); });
  }
  function peek(e, show) { var b = e.target.closest && e.target.closest("[data-peek]"); if (!b) return; if (show) { if (!b.dataset.orig) b.dataset.orig = b.innerHTML; b.innerHTML = '<span class="abc">' + esc(b.dataset.peek) + "</span>"; e.preventDefault(); } else if (b.dataset.orig) b.innerHTML = b.dataset.orig; }
  app.addEventListener("pointerdown", function (e) { peek(e, true); });
  ["pointerup", "pointerleave", "pointercancel", "pointerout"].forEach(function (n) { app.addEventListener(n, function (e) { peek(e, false); }); });
  app.addEventListener("contextmenu", function (e) { if (e.target.closest("[data-peek]")) e.preventDefault(); });

  app.addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var a = b.dataset.a, g = mem.diag, S = g && STEPS[g.s], p = ui.sub;
    if (a === "home") return go("home");
    if (a === "check" || a === "play" || a === "num" || a === "eng" || a === "math") return go(a);
    if (a.slice(0, 2) === "p-" || a.slice(0, 2) === "q-") return plClick(a, b);
    if (a.slice(0, 2) === "n-") return numClick(a.slice(2), b);
    if (a === "day") { ui.day = +b.dataset.i; return render(); }
    if (a === "chk") { var k = DAYS[ui.day].k, d = mem.done[k] || (mem.done[k] = []); d[+b.dataset.i] = !d[+b.dataset.i]; save(); if (d[+b.dataset.i] && allDone(ui.day)) ui.fx = true; return render(); }
    if (a === "dstart") { newDiag(); return render(); }
    if (a === "dredo") { mem.diag = null; save(); return render(); }
    if (a === "dpause") { save(); return go("eng"); }
    if (a === "dgo") { g.i = 0; save(); return render(); }
    if (a === "dskip") return nextStep();
    if (a === "j") { g.res[S.id][g.i] = b.dataset.v === "1"; return nextItem(); }
    if (a === "jback") { g.i--; save(); return render(); }
    if (a === "clr") { var cv = document.getElementById("cv"); if (cv) cv.getContext("2d").clearRect(0, 0, cv.width, cv.height); return; }
    if (a === "say") return speak(b.dataset.w);
    if (a === "fc") { g.res[S.id][g.i] = b.dataset.c === S.items[g.i][0][0]; return nextItem(); }
    if (a === "fskip") { g.res[S.id][g.i] = false; return nextItem(); }
    if (a === "mL") { p.sel = b.dataset.c; return render(); }
    if (a === "mR") { if (!p.sel) return; p.pairs[p.sel] = b.dataset.c; p.sel = null; return render(); }
    if (a === "mreset") { ui.sub = null; return render(); }
    if (a === "mdone") { g.res.match = ML.map(function (l) { return p.pairs[l] ? p.pairs[l] === l.toLowerCase() : false; }); return nextStep(); }
    if (a === "copy") { var t = document.getElementById("rtxt"); try { navigator.clipboard.writeText(t.value).then(function () { b.textContent = "복사했어요"; }, function () { t.select(); b.textContent = "아래 글을 길게 눌러 복사"; }); } catch (err) { t.select(); b.textContent = "아래 글을 길게 눌러 복사"; } return; }
    if (a === "g") { startGame(b.dataset.g); return render(); }
    if (a === "mc") { var c = p.cards[+b.dataset.i]; if (p.lock || c.ok || c.up) return; c.up = true; c.flip = true; p.open.push(c);
      if (p.open.length === 2) { if (p.open[0].k === p.open[1].k) { p.open[0].ok = p.open[1].ok = true; p.open = []; mem.stars++; p.fx = true; save(); } else { p.lock = true; setTimeout(function () { p.open.forEach(function (o) { o.up = false; }); p.open = []; p.lock = false; if (ui.sub === p) render(); }, 900); } }
      return render(); }
    if (a === "pf") { var q = p.q; if (q.hit) return; if (b.dataset.c === q.ans) { q.hit = q.ans; q.bad = null; mem.stars++; p.fx = true; save(); render(); setTimeout(function () { if (ui.sub === p) { newQ(); render(); } }, 800); } else { q.bad = b.dataset.c; render(); } return; }
    if (a === "tn") { nextT(); return render(); }
    if (a === "rv") { p.show = true; speak(p.q[0][0].toLowerCase()); return render(); }
    if (a === "rk") { p.q.shift(); p.show = false; mem.stars++; p.fx = true; save(); return render(); }
    if (a === "ra") { p.q.push(p.q.shift()); p.show = false; return render(); }
    if (a === "snd") { ui.snd = sndText(); if (sndInfo().en) speak("apple"); return render(); }
    if (a === "cplink") { try { navigator.clipboard.writeText(URL0).then(function () { b.textContent = "복사했어요"; }, function () { b.textContent = "옆 주소를 길게 눌러 복사"; }); } catch (err) { b.textContent = "옆 주소를 길게 눌러 복사"; } return; }
  });
  window.addEventListener("hashchange", function () { var h = location.hash.replace("#", ""); var v = h === "check" || h === "play" || h === "num" || h === "eng" || h === "math" ? h : "home"; if (v !== ui.view) { ui.view = v; ui.sub = null; if (v === "eng" || v === "math") plEnter(v); render(); } });
  try { speechSynthesis.onvoiceschanged = function () { if (ui.view === "eng" && ui.snd) { ui.snd = sndText(); render(); } }; } catch (e) {}
  var h0 = location.hash.replace("#", ""); if (h0 === "check" || h0 === "play" || h0 === "num" || h0 === "eng" || h0 === "math") { ui.view = h0; if (h0 === "eng" || h0 === "math") plEnter(h0); }
  render();
})();
