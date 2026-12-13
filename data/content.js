/* 내용만 담는 파일. 요일별 할 일·문항·단어·강의 주소를 고칠 때 이 파일만 손댄다. */
window.CONTENT = (function () {
  "use strict";
  var EBS = "https://primary.ebs.co.kr/course/view?courseId=10029514";
  var CHANT = "http://www.ebse.co.kr/apps/online/view.do?course_id=ECLIP000001222";
  /* EBS 「Touch! 초등 영어 – 파닉스」 강의 52편. 강좌 페이지 강의목록 순서 그대로다(2026-12-13 확인).
     앱은 이 순서로 "다음 강의"를 알려 주고, 본 강의는 haeun-eng 의 ebs 에 적는다. EBS 쪽 기록은 읽지 못한다. */
  var EBS_LIST = ["A, B", "C, D", "E, F", "G, H", "I, J", "K, L", "M, N", "O, P", "Q, R", "S, T", "U, V", "W, X", "Y, Z",
    "알파벳 모음 복습하기", "헷갈리는 자음 (1) F,P", "헷갈리는 자음 (2) L,R", "헷갈리는 자음 (3) D,T", "헷갈리는 자음 (4) B,V",
    "at,ap", "an,ag", "ad,ig", "it,ip", "id,in", "og,op", "ot,ob", "od,ub", "ug,ut", "un,up", "en,et", "ed,el", "eg,ck",
    "st,sl", "sm,sn", "sp,sw", "sk,sc", "bl,cl", "fl,gl", "pl,br", "cr,dr", "gr,tr", "fr,pr", "ch,sh", "wh,th", "kn,es",
    "ng,ft", "lk,lt", "mp,nd", "nk,nt", "ly,ed[d]", "ed[id],ed[t]", "까다로운 발음 (1)", "까다로운 발음 (2)"];
  /* [EBS 열기] 가 쓰는 방법들. 어느 것이 태블릿에서 EBS 초등 앱을 여는지는 확인되지 않았다(앱이 받는 바로 가기 주소가 공개돼 있지 않다).
     부모님 보기의 "EBS 열기 시험"에서 직접 눌러 보고 고른다. 첫 번째(web)가 기본이고, 안드로이드가 아닌 기기에서는 언제나 web 을 쓴다.
     EBS_PKG: 구글 플레이의 EBS 초등 앱 패키지 이름(2026-12-13 확인).
     intent 주소 문법: intent://주소#Intent;scheme=https;package=앱;S.browser_fallback_url=못 열 때 갈 주소;end */
  var EBS_PKG = "kr.ebs.primary.player";
  var EBS_OPEN = [
    { id: "web", name: "웹 주소", desc: "지금까지 쓰던 방법입니다. 강좌 페이지 주소를 그대로 엽니다.", url: EBS },
    { id: "intent", name: "강좌 주소를 EBS 앱에 넘기기", desc: "강좌 주소를 EBS 초등 앱으로 보냅니다. 앱이 못 받으면 사이트가 열립니다.",
      url: "intent://primary.ebs.co.kr/course/view?courseId=10029514#Intent;scheme=https;package=" + EBS_PKG + ";S.browser_fallback_url=" + encodeURIComponent(EBS) + ";end" },
    { id: "home", name: "EBS 앱 첫 화면 열기", desc: "강좌 주소 없이 앱만 엽니다. 못 열면 사이트가 열립니다.",
      url: "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=" + EBS_PKG + ";S.browser_fallback_url=" + encodeURIComponent(EBS) + ";end" },
    { id: "store", name: "플레이 스토어의 EBS 초등 화면", desc: "스토어에 있는 [열기] 단추로 앱을 엽니다. 한 번 더 눌러야 합니다.", url: "market://details?id=" + EBS_PKG }
  ];
  var PIC = { a: ["apple", "🍎"], b: ["ball", "⚽"], c: ["cat", "🐱"], d: ["dog", "🐶"], e: ["egg", "🥚"], f: ["fish", "🐟"], g: ["goat", "🐐"], h: ["hat", "🎩"],
    i: ["insect", "🐞"], j: ["juice", "🧃"], k: ["kite", "🪁"], l: ["lion", "🦁"], m: ["milk", "🥛"], n: ["nut", "🥜"], o: ["octopus", "🐙"], p: ["pig", "🐷"], q: ["queen", "👸"], r: ["rabbit", "🐰"],
    s: ["sun", "☀️"], t: ["tiger", "🐯"], u: ["umbrella", "☂️"], v: ["van", "🚐"], w: ["web", "🕸️"], y: ["yo-yo", "🪀"], z: ["zebra", "🦓"] };
  /* 진도: 2026-11-13 글자 탐험 결과에 맞춤.
     소리를 아는 글자 a b c d g j p s t u v x z → 그 강의(2·10·11강)는 건너뛴다.
     소리를 모르는 글자 e f h i k l m n o q r w y → 하루 한 강의씩, 2주에 끝낸다.
     L 은 그날 카드놀이에 나오는 글자. 새 글자 + 아직 덜 익은 글자 위주. (x 는 첫소리 단어가 없어 넣지 않는다) */
  var DAYS = [
    { k: "11-13", d: "금", n: "11/13", L: "ab", steps: [
      { t: "글자 탐험", m: "15~20분 · 부모님과 같이", act: "check" },
      { t: "쉬기", m: "5분 · 물 마시고 간식" },
      { t: "EBS 1강 「A, B」", m: "15분 · 강의목록 맨 위", link: EBS },
      { t: "카드놀이", m: "5~10분", act: "play" },
      { t: "오늘 제일 재밌었던 것 말하기", m: "1분" }] },
    { k: "11-16", d: "월", n: "11/16", L: "abef", steps: [
      { t: "EBS 3강 「E, F」", m: "15분 · 강의목록 세 번째 (2강 C, D는 소리를 알아서 건너뛰어요)", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 E e F f 쓰기" },
      { t: "카드놀이", m: "5~10분 · 첫소리 찾기부터", act: "play" }] },
    { k: "11-17", d: "화", n: "11/17", L: "efgh", steps: [
      { t: "EBS 4강 「G, H」", m: "15분 · 강의목록 네 번째", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 G g H h 쓰기" },
      { t: "카드놀이", m: "5~10분 · 하고 싶은 놀이 고르기", act: "play" }] },
    { k: "11-18", d: "수", n: "11/18", L: "efhij", steps: [
      { t: "EBS 5강 「I, J」", m: "15분 · 강의목록 다섯 번째", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 I i J j 쓰기 (큰 J 한 번 더)" },
      { t: "카드놀이", m: "5~10분 · 하고 싶은 놀이 고르기", act: "play" }] },
    { k: "11-19", d: "목", n: "11/19", L: "efhikl", steps: [
      { t: "EBS 6강 「K, L」", m: "15분 · 강의목록 여섯 번째", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 K k L l 쓰기" },
      { t: "카드놀이", m: "5~10분 · 하고 싶은 놀이 고르기", act: "play" }] },
    { k: "11-20", d: "금", n: "11/20", L: "efhiklmn", steps: [
      { t: "챈트로 몸풀기", m: "5분", link: CHANT },
      { t: "EBS 7강 「M, N」", m: "15분 · 강의목록 일곱 번째", link: EBS },
      { t: "쉬기", m: "5분" },
      { t: "게임", m: "15분 · 하고 싶은 놀이 고르기", act: "play" },
      { t: "읽기 자랑", m: "5분 · 하은이가 선생님" }] },
    { k: "11-23", d: "월", n: "11/23", L: "iklmnop", steps: [
      { t: "EBS 8강 「O, P」", m: "15분 · 강의목록 여덟 번째", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 O o P p 쓰기" },
      { t: "카드놀이", m: "5~10분 · 첫소리 찾기부터", act: "play" }] },
    { k: "11-24", d: "화", n: "11/24", L: "lmnoqr", steps: [
      { t: "EBS 9강 「Q, R」", m: "15분 · 강의목록 아홉 번째", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 Q q R r 쓰기 (큰 Q 한 번 더)" },
      { t: "카드놀이", m: "5~10분 · 하고 싶은 놀이 고르기", act: "play" }] },
    { k: "11-25", d: "수", n: "11/25", L: "noqrw", steps: [
      { t: "EBS 12강 「W, X」", m: "15분 · 강의목록 열두 번째 (10강 S, T · 11강 U, V는 소리를 알아서 건너뛰어요)", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 W w S s 쓰기" },
      { t: "카드놀이", m: "5~10분 · 복습 글자부터", act: "play" }] },
    { k: "11-26", d: "목", n: "11/26", L: "oqrwyz", steps: [
      { t: "EBS 13강 「Y, Z」", m: "15분 · 강의목록 열세 번째", link: EBS },
      { t: "카드 만들기", m: "2분 · 종이에 Y y Z z 쓰기" },
      { t: "카드놀이", m: "5~10분 · 하고 싶은 놀이 고르기", act: "play" }] },
    { k: "11-27", d: "금", n: "11/27", L: "efhiklmnoqrwy", steps: [
      { t: "챈트로 몸풀기", m: "5분", link: CHANT },
      { t: "글자 탐험 다시", m: "10분 · “작은 글자 소리”만 하고 나머지는 건너뛰기", act: "check" },
      { t: "쉬기", m: "5분" },
      { t: "게임", m: "15분 · 하고 싶은 놀이 고르기", act: "play" },
      { t: "읽기 자랑", m: "5분 · 하은이가 선생님" }] }
  ];
  var UP = "CFWGOYLQZIJXENMKVDTPASUHBR".split("");
  var LOW = "habrvxomipdstlgznqkecuywjf".split("");
  var ML = "BDGQRNHEAF".split(""), MR = "qhbfrgaedn".split("");
  var DICT = [["G", "큰 지"], ["Q", "큰 큐"], ["R", "큰 알"], ["J", "큰 제이"], ["Y", "큰 와이"], ["b", "작은 비"], ["d", "작은 디"], ["p", "작은 피"], ["q", "작은 큐"], ["g", "작은 지"]];
  var FIRST = [["sun", "smt"], ["ball", "dbp"], ["milk", "nwm"], ["dog", "bdg"], ["fish", "vhf"], ["pig", "pbq"], ["ten", "dtn"], ["hat", "nha"]];
  var REVIEW = [["W", "더블유"], ["N", "엔"], ["S", "에스"], ["H", "에이치"], ["s", "에스"], ["q", "큐"], ["k", "케이"], ["y", "와이"], ["w", "더블유"], ["f", "에프"]];
  var CVC = ["cat", "pig", "sun", "bed", "hot", "map", "ten", "sit", "dog", "cup"];
  var SIGHT = ["my", "a", "the", "is", "see"];
  var STEPS = [
    { id: "up", t: "큰 글자 이름", type: "judge", items: UP, say: "글자를 보고 “이 글자 이름이 뭐야?” 하고 물어 주세요." },
    { id: "lown", t: "작은 글자 이름", type: "judge", items: LOW, say: "같은 방법으로 이름을 물어 주세요." },
    { id: "lows", t: "작은 글자 소리", type: "judge", items: LOW, say: "“이 글자는 무슨 소리가 나?” 하고 물어 주세요. 예: b는 ‘브’. 이름을 다시 말하면 ✕입니다." },
    { id: "match", t: "짝 찾기", type: "match", say: "하은이가 직접 누릅니다. 큰 글자를 누르고, 같은 작은 글자를 누르면 짝이 됩니다." },
    { id: "write", t: "듣고 쓰기", type: "write", items: DICT, say: "점선 버튼을 누르고 있으면 불러 줄 글자가 보입니다. 하은이가 안 볼 때 확인하고 불러 주세요." },
    { id: "first", t: "첫소리 고르기", type: "first", items: FIRST, say: "단어를 두 번 들려주고, 처음에 나는 소리 글자를 하은이가 누릅니다. 소리가 안 나오면 점선 버튼으로 단어를 확인해 읽어 주세요." },
    { id: "cvc", t: "짧은 단어 읽기", type: "judge", items: CVC, word: true, say: "“읽을 수 있는 것만 읽어 봐.” 대부분 못 읽는 것이 정상입니다. 아직 안 배운 내용입니다." },
    { id: "sight", t: "자주 쓰는 단어", type: "judge", items: SIGHT, word: true, say: "같은 방법으로 진행합니다. 마지막 활동입니다." }
  ];
  /* 수 놀이(빼기). 숫자와 문구는 여기만 고치면 된다.
     문구 안의 {n} {a} {b} 는 수로 바뀐다. {n은} 은 "7은/2는", {a와} 는 "3과/4와" 처럼 조사까지 붙는다. */
  var NUM = {
    levels: [5, 7, 9],        /* 단계별 가장 큰 수 (1단계 5 이하, 2단계 7 이하, 3단계 9 이하) */
    dotsHelpFrom: 3,          /* 이 단계부터는 점을 가리고 "도와줘"를 눌러야 보인다 */
    round: 8,                 /* 숨기기 놀이 한 판 문제 수 */
    roundDice: 10,            /* 주사위 빼기 한 판에 푸는 문제 수 (말판 끝에 먼저 닿으면 거기서 끝) */
    retryMax: 2,              /* 한 판에서 틀린 문제를 다시 내는 횟수 (한 판이 8~10문제에서 끝나게) */
    board: 20,                /* 주사위 빼기 말판 칸 수 */
    rocket: [5, 10],          /* 거꾸로 세기 시작 수 */
    suggest: { window: 10, need: 8 },  /* 최근 10문제 중 첫 시도 8개 이상 맞으면 다음 단계를 권한다 */
    keep: 200,                /* 기록은 최근 200문제까지 */
    countMs: 700,             /* 세어 보여줄 때 점 하나에 걸리는 시간(밀리초) */
    /* 점 대신 나오는 물건. 판마다 하나가 골라진다. [그림, 이름] */
    things: [["🍓", "딸기"], ["⭐", "별"], ["🌰", "도토리"], ["🍪", "과자"], ["🎈", "풍선"], ["🍎", "사과"]],
    /* 한 판 끝낼 때마다 하나씩 받는 스티커. "pal:이름" 은 친구들 그림(img 폴더). 아직 없는 종류부터 준다. */
    stickers: ["pal:dog", "pal:bear", "pal:cat", "pal:hamster", "⛺", "🔥", "🌲", "🍄", "⭐", "🌙", "🍓", "🍪", "🎈", "🦋", "🌈", "🍎", "🐞", "🌻", "🎒", "🧭", "🍡", "🍩", "🧁", "🪁"],
    keepStickers: 300,        /* 스티커는 최근 300개까지 */
    t: {
      title: "수 놀이", menuHint: "하고 싶은 놀이를 하은이가 골라요.", pick: "놀이 고르기",
      games: {
        hide: ["숨기기 놀이", "곰이 몰래 숨겨요. 몇 개 숨겼을까?"],
        rocket: ["거꾸로 세기", "큰 수부터 눌러서 로켓을 쏴요."],
        dice: ["주사위 빼기", "주사위를 굴리고 빼기를 해요."],
        ten: ["10 만들기 짝꿍", "더해서 10이 되는 짝을 찾아요."]
      },
      hideShow: "{t가} {n}개 있어요.", hideGo: "곰아, 숨겨 줘!", hideAsk: "곰이 몇 개 숨겼게?", hideSee: "보이는 {t}", hideAll: "모두 {n}개",
      board: "스티커 판", stkGot: "스티커를 받았어요!", stkCount: "{n}개 모았어요", stkHave: "스티커를 {n}개 모았어요!", stkNone: "아직 스티커가 없어요.", stkHow: "놀이를 한 판 끝내면 스티커를 하나 받아요.", stkKinds: "종류 {a} / {b}",
      split: "{n은} {a와} {b}",
      countTogether: "같이 세어 볼까?", help: "도와줘", next: "다음",
      rocketPick: "어디서부터 셀까?", rocketFrom: "{n}부터", rocketHint: "큰 수부터 차례로 눌러요.", rocketGo: "발사!",
      diceRoll: "주사위를 눌러 굴려요.", diceZero: "0칸! 다시 굴리자.", diceMove: "{n}칸 앞으로!", diceGoal: "캠핑장에 도착!", diceStop: "여기까지 왔어요!",
      tenHint: "더해서 10이 되는 두 장을 눌러요.", tenPair: "{a와} {b은} 10",
      timeTook: "{n}초 걸렸어요!", timeBest: "가장 빠른 기록 {n}초", timeNew: "새 기록!",
      done: "참 잘했어요!", again: "한 판 더", stop: "오늘은 여기까지", lvup: "더 큰 수로 해 볼까?",
      parent: "부모님 보기", level: "부모님: 단계 바꾸기", levelName: "{n}단계", levelMax: "{n}까지",
      report: "하은 수 놀이 기록", none: "아직 없음", copyHint: "아래 내용을 복사해 Claude에게 보내면 다음 놀이를 맞춰 드립니다."
    }
  };
  /* 한 달 계획·문제풀이 화면 문구와 단어 그림. 문제 범위와 날짜는 data/plan-연-월.js 에 있다. */
  var QZ = {
    title: "하은이의 공부방", month: "{t} 계획대로 오늘도 한 걸음!", doors: "문 고르기", playground: "놀이터", quit: "그만하기",
    doorTodo: "오늘 {n}문제", doorDone: "오늘 {a} / {n} 풀었어요",
    setName: "오늘 문제", testName: "점검", setHint: "하은이가 직접 눌러서 풀어요.", start: "문제 풀기", again: "다시 풀기", lastScore: "처음 점수 {a} / {n}",
    caseAsk: "같은 글자를 찾아요.", nextAsk: "네모에 들어갈 글자는?", firstAsk: "처음에 나는 소리 글자는?", pickAsk: "그림에 맞는 단어는?", readAsk: "읽고, 맞는 그림을 골라요.",
    peek: "부모님: 소리가 안 나오면 누르고 읽어 주세요",
    splitAsk: "몇일까요?", splitEq: "{n은} {a와}", subAsk: "빼면 몇일까요?", addAsk: "더하면 몇일까요?", tenAsk: "10이 되려면?",
    right: "맞았어요!", look: "이렇게 돼요.", seeResult: "결과 보기",
    score: "{n}문제 중에 {a}개 맞혔어요!", great: "참 잘했어요!", finished: "끝까지 했어요!", retry: "남은 {n}문제 다시", end: "끝",
    copyHint: "월말에 이 내용을 복사해 Claude에게 보내면 다음 달 계획을 맞춰 드립니다.",
    /* 생각 문제. {n을} 은 "40을/25를", {n가} 는 "30이/25가" 처럼 조사까지 붙는다. */
    thinkHalf: "{n을} 둘이 똑같이 나누면?", thinkDouble: "{n가} 두 개면?", thinkTensN: "{n은} 10이 몇 개?", thinkTensM: "10이 {n}개면?",
    thinkPlaceJ: "{a와} {b은}?", thinkPlaceS: "{n은} {a와} ?", thinkBlank: "□에 들어갈 수는?",
    /* 답을 고른 뒤 보여 주는 한 줄 풀이 */
    why: {
      halfEven: "{n은} {a와} {a}", halfOdd: "{n} → {a와} {b} → {c와} {d} → {e}",
      doubleOnes: "{n} + {n} → {a와} {a은} {b}, {c와} {c은} {d} → {e}", doubleTens: "{n} + {n} → 10이 {a}개 → {e}",
      tens: "{t} → 10이 {a}개", placeJ: "{a} + {b} = {n}", placeS: "{n} = {a} + {b}", blank: "{n은} {a와} {b} → □는 {x}",
      big: "{a}에 {b을} 더하면 {n}", ones: "일의 자리", tens10: "십의 자리"
    },
    bigHint: "{a}에 몇을 더하면 {n}?", helpPic: "그림으로 볼래",
    /* 세로식 */
    vertAsk: "세로로 써서 풀어요.", vertGo: "세로로 바꾸기", vertOnes: "일의 자리부터 넣어요.", vertTens: "이제 십의 자리를 넣어요.", vertClear: "다시 쓰기",
    /* 영어: 단어 만들기, 글자 바꾸기, 소리 내어 읽기 */
    buildAsk: "빈칸에 들어갈 글자는?", swapFirst: "첫 글자를 바꿔요: {a} → {b}. 무슨 단어가 될까요?", swapLast: "끝 글자를 바꿔요: {a} → {b}. 무슨 단어가 될까요?",
    aloudName: "소리 내어 읽기", aloudStep: "부모님과 같이 · 그림 없이 단어를 읽어요.", aloudRule: "부모님께: 힌트 없이, 틀려도 고쳐 주지 않고 표시만 해요.",
    aloudDone: "{n}개 중에 {a}개 읽었어요!", aloudScore: "읽은 단어 {a} / {n}", aloudMiss: "다음에 다시 볼 단어:",
    bonusName: "보너스 생각 문제", bonusStep: "점검이 끝난 뒤에 · 점수에 넣지 않아요.", bonusDone: "보너스 {n}문제 중에 {a}개!", bonusScore: "보너스 {a} / {n}",
    /* 방학 보너스: 그날 문제를 다 푼 뒤에 하고 싶으면 10문제 더. 계획 파일에 bonus: true 가 있을 때만 나온다.
       하은이가 종류를 고른다. 처음 점수에는 넣지 않고 따로 적는다. 영어 words 를 비우면 그림 단어 전체에서 낸다. */
    extraName: "보너스 10문제", extraStep: "하고 싶을 때만 · 처음 점수에 넣지 않아요.", extraPick: "어떤 보너스를 풀어 볼까?", extraHint: "하나를 골라요. 스티커를 하나 더 받아요.", extraNo: "오늘은 그만",
    extra: {
      math: [
        { id: "think", name: "생각 문제", set: [{ type: "think", kinds: ["half", "double", "tens", "place", "blank"], odd: true, n: 10 }] },
        { id: "vert", name: "세로식", set: [{ type: "vadd", n: 5 }, { type: "vsub", n: 5 }] },
        { id: "mix", name: "섞어서", set: [{ type: "think", kinds: ["half", "double", "tens", "place", "blank"], odd: true, n: 4 }, { type: "vadd", n: 3 }, { type: "vsub", n: 3 }] }
      ],
      eng: [
        { id: "build", name: "단어 만들기", set: [{ type: "build", kinds: ["first", "vowel", "last"], n: 10 }] },
        { id: "swap", name: "글자 바꾸기", set: [{ type: "swap", n: 10 }] },
        { id: "mix", name: "섞어서", set: [{ type: "build", kinds: ["first", "vowel", "last"], n: 5 }, { type: "swap", n: 5 }] }
      ]
    },
    /* EBS 진도 체크 */
    ebs: {
      next: "다음 강의: {n}강 「{t}」", nextSub: "15분 · EBS 강의목록 {n}번째", open: "EBS 열기", seen: "봤어요", undo: "되돌리기",
      seenToday: "오늘 {n}강을 봤어요 · 다음은 강의목록 {m}번째", line: "EBS 다음 강의: {n}강 {t}",
      hard: "남은 4강(49~52)은 조금 어려워요. 나중에 봐도 돼요.", all: "EBS 강의 52편을 모두 봤어요!", allSub: "다시 보고 싶은 강의는 강의목록에서 골라요.",
      askTitle: "EBS 강의", ask: "부모님께: EBS 「Touch! 초등 영어 – 파닉스」를 지금까지 몇 강까지 봤나요? 마지막으로 본 강의를 눌러 주세요.", askHint: "한 번만 묻습니다. 나중에 부모님 보기의 EBS 강의 표에서 고칠 수 있어요.", askNone: "아직 안 봤어요", askSkip: "건너뛰기",
      table: "EBS 강의 표", tableHint: "부모님용 · 태블릿마다 따로 적힙니다. 다른 태블릿에서 본 강의는 여기서 맞춰 주세요.", before: "예전에 봄", cancel: "봤어요 취소", upto: "여기까지 봤어요",
      test: "EBS 열기 시험", inapp: "카카오톡 같은 앱 안에서 열린 화면에서는 EBS 앱이 안 열릴 수 있어요. 크롬이나 삼성 인터넷에서 열어 주세요.",
      card: "EBS 강의", upTo: "{n}강까지 봄", none: "기록 없음"
    },
    /* 칭찬. 한 일을 짚는 말만 쓴다("똑똑해", "천재", "1등" 같은 말은 넣지 않는다). 한 판 안에서 같은 말은 한 번만 나온다.
       praiseGap: 칭찬과 칭찬 사이에 적어도 이만큼 문제를 둔다(다시 맞힘·절반은 2문제). */
    praiseGap: 4,
    praise: {
      streak3: ["세 개 연속으로 맞혔어!", "세 문제를 내리 맞혔네!"], streak5: ["다섯 개째야, 대단해!", "다섯 문제를 쉬지 않고 맞혔어!"],
      streak: ["집중하고 있네!", "손이 척척이야.", "계속 맞히고 있어!", "눈으로 잘 보고 골랐어.", "흔들리지 않고 풀고 있네!", "하나하나 꼼꼼히 봤구나."],
      again: ["다시 해서 맞혔네!", "아까 그 문제, 이제 알았구나.", "포기 안 했네!", "틀려도 멈추지 않았어.", "한 번 더 생각해서 풀었구나.", "아까보다 한 걸음 나갔어."],
      half: ["벌써 절반 왔어!", "절반을 넘었어. 끝까지 가 보자.", "여기까지 쉬지 않고 왔네.", "반이나 풀었어!"],
      think: ["방법을 찾았네!", "어려운 걸 풀었어.", "생각하는 힘이 세졌어.", "스스로 길을 찾았구나.", "새로운 문제도 해냈어.", "천천히 따져 봤구나."],
      keep: ["차근차근 잘 가고 있어.", "한 문제씩 해내고 있어.", "끝까지 보고 골랐구나.", "서두르지 않고 풀었어.", "오늘도 꾸준히 하고 있네."],
      wrong: ["괜찮아, 다음에 또 나와.", "여기서 배우는 거야.", "틀려도 돼. 한 번 봐 두자.", "이건 다시 만나면 풀 수 있어."],
      end: ["끝까지 했어요!", "오늘도 한 걸음!", "마지막 문제까지 풀었어요!", "오늘 할 일을 해냈어요!", "참 잘했어요!"],
      bonus: ["더 하고 싶었구나!", "스스로 골랐네!", "한 걸음 더 갔어요!", "하고 싶어서 한 공부예요!"],
      ebs: ["강의 한 편을 끝까지 봤구나!", "오늘 강의도 챙겼네!", "한 편 더 나아갔어!", "잘 보고 왔구나!"]
    },
    words: { cat: "🐱", hat: "🎩", bat: "🦇", map: "🗺️", bag: "👜", van: "🚐", can: "🥫", rat: "🐀", pan: "🍳", cap: "🧢",
      bed: "🛏️", pen: "🖊️", hen: "🐔", ten: "🔟", red: "🔴", web: "🕸️", leg: "🦵", net: "🥅",
      pig: "🐷", pin: "📌", six: "6️⃣", lip: "👄", kid: "🧒",
      dog: "🐶", fox: "🦊", box: "📦", hot: "🔥", pot: "🍲", mop: "🧹", sun: "☀️", bus: "🚌", cup: "☕", bug: "🐛", nut: "🥜", tub: "🛁" }
  };
  return { EBS: EBS, EBS_LIST: EBS_LIST, EBS_OPEN: EBS_OPEN, EBS_PKG: EBS_PKG, CHANT: CHANT, PIC: PIC, DAYS: DAYS, UP: UP, LOW: LOW, ML: ML, MR: MR, DICT: DICT, FIRST: FIRST, REVIEW: REVIEW, CVC: CVC, SIGHT: SIGHT, STEPS: STEPS, NUM: NUM, QZ: QZ };
})();
