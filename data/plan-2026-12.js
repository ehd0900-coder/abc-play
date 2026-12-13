/* 한 달 계획 (2026년 12월). 매달 이 파일을 새로 만들어 index.html 의 주소만 바꾼다.
   - weeks: 주마다 이름·목표·기본 문제 묶음(set). days 에 날짜를 적는다.
     날짜만 적으면 그 주의 기본 묶음을 쓰고, { d, name, set, todo, L, test } 로 그날만 바꿀 수 있다.
   - set: [{ type, n, ... }] 문제 종류와 개수. 문제는 열 때마다 범위 안에서 새로 뽑는다.
       영어  case  큰 글자·작은 글자 짝        (letters)
             first 그림 보고 첫소리 글자       (letters)  ※ 글자마다 그림이 하나라, n 은 글자 수를 넘지 못한다
             next  빈칸에 들어갈 글자(순서)    (letters)
             pick  그림 보고 단어 고르기       (words)
             read  단어 읽고 그림 고르기       (words)
       수학  split 가르기 "7은 3과 ?"          (lo, hi = 전체 수의 범위)
             sub   빼기 "8 − 3 = ?"            (lo, hi = 큰 수의 범위)
             add   더하기 "4 + 3 = ?"          (lo, hi = 합의 범위)
             ten   10 만들기 "6 + ? = 10"      ※ 9가지뿐이라 n 은 9 이하
             build 단어 만들기 "_at / ca_ / c_t" (words, kinds: ["first", "last", "vowel"])
             swap  글자 바꾸기 "cat → hat"     (words: 한 글자만 다른 짝이 있는 단어들)
       수학  think 생각 문제                   (kinds: ["half", "double", "tens", "place", "blank"], odd: true 면 30·50·70·90 도 반 나누기)
             vadd / vsub 세로식 두 자리 계산   (받아올림·받아내림 없는 것만 나온다)
             sub 에 bMin: 5 를 붙이면 빼는 수가 5 이상인 것만(9−6, 8−5)
       공통  review 그 주에 틀린 문제를 다시. 모자라면 그 주 기본 묶음으로 채운다. month: true 면 그 달 전체에서.
     hide: true 를 붙이면 그림을 가리고 "도와줘"를 눌러야 보인다.
   - todo: 문제 말고 그날 할 일. link 는 "EBS"·"CHANT" 또는 주소, act 는 "check"(글자 탐험)·"play"·"num".
   - aloud: 문제를 다 푼 뒤 부모님과 하는 "소리 내어 읽기". { words, n } 또는 { groups: [묶음…], per }.
   - bonus: 점검 뒤에 따로 내는 보너스 묶음(점수에 넣지 않는다).
            bonus: true 는 다른 뜻이다 → 그날 문제를 다 푼 뒤 "보너스 10문제"(선택)를 켠다. 맨 위(id 옆)에 적으면 한 달 전체, 과목이나 날에 적으면 거기만.
            12월에는 켜지 않는다.
   - L: 그날 영어 놀이터(카드놀이)에 나오는 글자.
   3판(12/13 배포): 12/14 부터의 날에만 새 유형을 넣었다. 그 앞의 날, 복습일, 12/30 점검 묶음은 그대로다.
   근거: 11/13 글자 탐험(소리 13/26, 모르는 소리 e f h i k l m n o q r w y, 짧은 단어 2/10),
         11/21(한 자리 빼기가 바로 안 됨), 11/25 부모님 답(EBS 는 K, L 까지 봄 · 하루 20문제 · 두 과목 모두 더 어렵게). */
window.PLAN = (function () {
  "use strict";
  function ebs(no, letters, nth) { return { t: "EBS " + no + "강 「" + letters + "」", m: "15분 · 강의목록 " + nth + " 번째", link: "EBS" }; }
  /* next: true → 앱이 "다음 강의: N강"을 보여 주고 [봤어요] 로 진도를 적는다(날짜에 강의 번호를 박지 않는다) */
  var EBS1 = { t: "EBS 강의 한 편", m: "15분 · 지난번 다음 강의를 이어서 봐요", link: "EBS", next: true };
  var A = ["cat", "hat", "bat", "map", "bag", "van", "can", "rat", "pan", "cap"];
  var E = ["bed", "pen", "hen", "ten", "red", "web", "leg", "net"];
  var I = ["pig", "pin", "six", "lip", "kid"];
  var O = ["dog", "fox", "box", "hot", "pot", "mop"];
  var U = ["sun", "bus", "cup", "bug", "nut", "tub"];
  var ALL = A.concat(E, I, O, U), NEW = "efhiklmnoqrwy";
  /* 3판: 영어는 날마다 n·l·k·m 첫소리 3문제와 b·d 짝 2문제, 수학은 날마다 생각 문제 4개와 많이 빼기 3개 */
  var NLKM = { type: "first", letters: "nlkm", n: 3 }, BD = { type: "case", letters: "bd", n: 2 };
  var BIG = { type: "sub", lo: 7, hi: 10, bMin: 5, n: 3, hide: true };
  var TH3 = { type: "think", kinds: ["half", "tens", "place"], n: 4 }, TH4 = { type: "think", kinds: ["half", "double", "blank"], odd: true, n: 4 };
  function build(words, n, vowel) { return { type: "build", kinds: vowel ? ["first", "vowel", "last"] : ["first", "last"], words: words, n: n }; }
  var SWAP = { type: "swap", words: ALL, n: 2 };
  return {
    id: "2026-12", title: "12월",
    eng: {
      goal: "알파벳 강의를 끝내고, 모르던 소리 13개를 익힌 다음, 짧은 단어(cat, bed, pig, dog, sun)를 읽어요.",
      weeks: [
        { name: "맛보기", goal: "문제 푸는 방법을 익혀요. 강의에서 이미 본 글자(E~L)부터.", L: "efhikl",
          set: [{ type: "first", letters: "efhikl", n: 6 }, { type: "first", letters: "abcdgj", n: 4 }, { type: "case", letters: "efhikl", n: 6 }, { type: "case", letters: "abdg", n: 4 }],
          days: [
            { d: "2026-11-26", todo: [ebs(7, "M, N", "일곱")] },
            { d: "2026-11-27", L: "hiklmn", todo: [ebs(8, "O, P", "여덟"), { t: "챈트로 몸풀기", m: "5분", link: "CHANT" }],
              set: [{ type: "first", letters: "efhiklmn", n: 8 }, { type: "case", letters: "efhiklmn", n: 8 }, { type: "next", letters: "bcdefghijklm", n: 4 }] }] },
        { name: "1주", goal: "남은 글자 강의(Q~Z)를 끝내고, 모르던 소리 13개와 큰·작은 글자 짝을 익혀요.", L: NEW,
          set: [{ type: "first", letters: NEW, n: 10 }, { type: "case", letters: "bdpqgynhmu", n: 6 }, { type: "next", letters: "bcdefghijklmnopqrstuvwxy", n: 4 }],
          days: [
            { d: "2026-11-30", L: "klmnop", todo: [ebs(9, "Q, R", "아홉")], set: [{ type: "first", letters: "mnop", n: 4 }, { type: "first", letters: "efhikl", n: 6 }, { type: "case", letters: "mnopbdq", n: 6 }, { type: "next", letters: "bcdefghijklm", n: 4 }] },
            { d: "2026-12-01", L: "mnopqr", todo: [ebs(10, "S, T", "열")], set: [{ type: "first", letters: "oqr", n: 3 }, { type: "first", letters: "efhiklmn", n: 7 }, { type: "case", letters: "bdpqr", n: 6 }, { type: "next", letters: "ijklmnopq", n: 4 }] },
            { d: "2026-12-02", L: "noqrstu", todo: [ebs(11, "U, V", "열한")], set: [{ type: "first", letters: "efhiklmnoqr", n: 10 }, { type: "case", letters: "gqynhmu", n: 6 }, { type: "next", letters: "nopqrstu", n: 4 }] },
            { d: "2026-12-03", L: "oqrstuvw", todo: [ebs(12, "W, X", "열두")], set: [{ type: "first", letters: "w", n: 1 }, { type: "first", letters: "efhiklmnoqr", n: 9 }, { type: "case", letters: "uvwxy", n: 6 }, { type: "next", letters: "rstuvwxy", n: 4 }] },
            { d: "2026-12-04", name: "주간 복습", todo: [ebs(13, "Y, Z", "열세")], set: [{ type: "review", n: 20 }] }] },
        { name: "2주", goal: "짧은 a 단어(cat, hat, map)를 그림과 맞춰 읽어요.", L: "abchmptn",
          set: [{ type: "read", words: A, n: 8 }, { type: "pick", words: A, n: 6 }, { type: "first", letters: NEW, n: 6 }],
          days: [
            { d: "2026-12-07", todo: [EBS1], set: [{ type: "pick", words: A.slice(0, 5), n: 5 }, { type: "first", letters: NEW, n: 10 }, { type: "case", letters: "bdpq", n: 5 }] },
            { d: "2026-12-08", set: [{ type: "pick", words: A, n: 10 }, { type: "first", letters: NEW, n: 6 }, { type: "next", letters: "bcdefghijklmnopqrstuvwxy", n: 4 }] },
            { d: "2026-12-09", todo: [EBS1], set: [{ type: "read", words: A.slice(0, 6), n: 6 }, { type: "pick", words: A, n: 8 }, { type: "first", letters: NEW, n: 6 }] },
            { d: "2026-12-10", set: [{ type: "read", words: A, n: 10 }, { type: "pick", words: A, n: 6 }, { type: "case", letters: "bdpq", n: 4 }] },
            { d: "2026-12-11", name: "주간 복습", todo: [EBS1], set: [{ type: "review", n: 20 }] }] },
        { name: "3주", goal: "짧은 e, i 단어(bed, pen, pig)를 읽어요.", L: "ebhprstw",
          set: [{ type: "read", words: E.concat(I), n: 10 }, { type: "pick", words: E.concat(I), n: 6 }, { type: "read", words: A, n: 4 }],
          days: [
            { d: "2026-12-14", todo: [EBS1], set: [NLKM, BD, build(E, 4), { type: "pick", words: E, n: 3 }, { type: "read", words: A, n: 5 }, { type: "first", letters: "efhioqrwy", n: 3 }] },
            { d: "2026-12-15", set: [NLKM, BD, build(E, 4), { type: "read", words: E, n: 7 }, { type: "pick", words: E, n: 2 }, { type: "case", letters: "pq", n: 2 }] },
            { d: "2026-12-16", todo: [EBS1], set: [NLKM, BD, build(I.concat(E), 4), { type: "pick", words: I, n: 3 }, { type: "read", words: E, n: 4 }, { type: "read", words: A, n: 4 }] },
            { d: "2026-12-17", set: [NLKM, BD, build(I.concat(E), 4), { type: "read", words: I, n: 4 }, { type: "pick", words: I, n: 2 }, { type: "read", words: E, n: 3 }, { type: "pick", words: A, n: 2 }] },
            { d: "2026-12-18", name: "주간 복습", todo: [EBS1], set: [{ type: "review", n: 20 }], aloud: { words: E.concat(I), n: 5 } }] },
        { name: "4주", goal: "짧은 o, u 단어(dog, box, sun)를 읽어요.", L: "dfbhpsn",
          set: [{ type: "read", words: O.concat(U), n: 10 }, { type: "pick", words: O.concat(U), n: 6 }, { type: "read", words: E.concat(I), n: 4 }],
          days: [
            { d: "2026-12-21", todo: [EBS1], set: [NLKM, BD, build(O.concat(A), 4, true), SWAP, { type: "pick", words: O, n: 3 }, { type: "read", words: A, n: 3 }, { type: "read", words: E, n: 3 }] },
            { d: "2026-12-22", set: [NLKM, BD, build(U.concat(O), 4, true), SWAP, { type: "read", words: O, n: 4 }, { type: "pick", words: U, n: 3 }, { type: "read", words: I, n: 2 }] },
            { d: "2026-12-23", todo: [EBS1], set: [NLKM, BD, build(U.concat(O, E), 6, true), SWAP, { type: "read", words: U, n: 4 }, { type: "pick", words: O, n: 2 }, { type: "read", words: E.concat(I), n: 1 }] },
            { d: "2026-12-24", name: "주간 복습", set: [{ type: "review", n: 20 }], aloud: { words: O.concat(U), n: 5 } }] },
        { name: "마무리", goal: "한 달 동안 배운 것을 모아서 확인해요.", L: NEW,
          set: [{ type: "read", words: ALL, n: 12 }, { type: "pick", words: ALL, n: 8 }],
          days: [
            { d: "2026-12-28", todo: [EBS1], set: [NLKM, BD, build(ALL, 4, true), SWAP, { type: "read", words: ALL, n: 7 }, { type: "pick", words: ALL, n: 2 }] },
            { d: "2026-12-29", name: "한 달 복습", set: [{ type: "review", n: 20, month: true }] },
            { d: "2026-12-30", name: "12월 점검", test: true,
              todo: [{ t: "글자 탐험 다시", m: "10분 · “작은 글자 소리”만 하고 나머지는 건너뛰기", act: "check" }],
              set: [{ type: "first", letters: NEW, n: 8 }, { type: "case", letters: "bdpqgy", n: 6 }, { type: "read", words: ALL, n: 10 }, { type: "pick", words: ALL, n: 6 }],
              aloud: { groups: [A, E, I, O, U], per: 2 } }] }
      ]
    },
    math: {
      goal: "10 이하의 수를 가르고, 한 자리 빼기와 더하기를 그림 없이 해요.",
      weeks: [
        { name: "맛보기", goal: "문제 푸는 방법을 익혀요. 7 이하 가르기와 빼기.",
          set: [{ type: "split", lo: 5, hi: 7, n: 8 }, { type: "sub", lo: 4, hi: 7, n: 12 }],
          days: [
            "2026-11-26",
            { d: "2026-11-27", set: [{ type: "split", lo: 6, hi: 7, n: 8 }, { type: "sub", lo: 5, hi: 7, n: 8 }, { type: "add", lo: 5, hi: 7, n: 4 }] }] },
        { name: "1주", goal: "7 이하 빼기를 그림 없이 하고, 8과 9를 갈라요.",
          set: [{ type: "sub", lo: 5, hi: 7, n: 10, hide: true }, { type: "split", lo: 8, hi: 9, n: 10 }],
          days: [
            { d: "2026-11-30", set: [{ type: "sub", lo: 5, hi: 7, n: 10, hide: true }, { type: "split", lo: 8, hi: 8, n: 6 }, { type: "add", lo: 6, hi: 8, n: 4 }] },
            { d: "2026-12-01", set: [{ type: "split", lo: 8, hi: 9, n: 10 }, { type: "sub", lo: 6, hi: 7, n: 10, hide: true }] },
            { d: "2026-12-02", set: [{ type: "split", lo: 9, hi: 9, n: 7 }, { type: "sub", lo: 8, hi: 8, n: 6 }, { type: "sub", lo: 5, hi: 7, n: 7, hide: true }] },
            { d: "2026-12-03", set: [{ type: "sub", lo: 8, hi: 9, n: 12 }, { type: "split", lo: 8, hi: 9, n: 8 }] },
            { d: "2026-12-04", name: "주간 복습", set: [{ type: "review", n: 20 }] }] },
        { name: "2주", goal: "8과 9에서 빼기를 그림 없이 해요.",
          set: [{ type: "sub", lo: 6, hi: 9, n: 14, hide: true }, { type: "add", lo: 7, hi: 9, n: 6 }],
          days: [
            { d: "2026-12-07", set: [{ type: "sub", lo: 8, hi: 9, n: 12 }, { type: "add", lo: 7, hi: 9, n: 8 }] },
            { d: "2026-12-08", set: [{ type: "sub", lo: 8, hi: 9, n: 10, hide: true }, { type: "split", lo: 8, hi: 9, n: 10 }] },
            { d: "2026-12-09", set: [{ type: "sub", lo: 6, hi: 9, n: 14, hide: true }, { type: "add", lo: 7, hi: 9, n: 6 }] },
            { d: "2026-12-10", set: [{ type: "sub", lo: 4, hi: 9, n: 20, hide: true }] },
            { d: "2026-12-11", name: "주간 복습", set: [{ type: "review", n: 20 }] }] },
        { name: "3주", goal: "10 만들기 짝을 익히고, 10을 가르고, 10에서 빼요.",
          set: [{ type: "ten", n: 6 }, { type: "split", lo: 10, hi: 10, n: 7 }, { type: "sub", lo: 10, hi: 10, n: 7 }],
          days: [
            { d: "2026-12-14", set: [TH3, BIG, { type: "ten", n: 6 }, { type: "split", lo: 10, hi: 10, n: 5 }, { type: "sub", lo: 8, hi: 9, n: 2, hide: true }] },
            { d: "2026-12-15", set: [TH3, BIG, { type: "ten", n: 5 }, { type: "split", lo: 10, hi: 10, n: 6 }, { type: "add", lo: 8, hi: 10, n: 2 }] },
            { d: "2026-12-16", set: [TH3, BIG, { type: "split", lo: 10, hi: 10, n: 5 }, { type: "sub", lo: 10, hi: 10, n: 6 }, { type: "ten", n: 2 }] },
            { d: "2026-12-17", set: [TH3, BIG, { type: "sub", lo: 10, hi: 10, n: 6 }, { type: "sub", lo: 7, hi: 9, n: 5, hide: true }, { type: "ten", n: 2 }] },
            { d: "2026-12-18", name: "주간 복습", set: [{ type: "review", n: 20 }] }] },
        { name: "4주", goal: "10 이하의 빼기와 더하기를 그림 없이 해요.",
          set: [{ type: "sub", lo: 5, hi: 10, n: 12, hide: true }, { type: "add", lo: 6, hi: 10, n: 8, hide: true }],
          days: [
            { d: "2026-12-21", set: [TH4, BIG, { type: "vadd", n: 2 }, { type: "vsub", n: 1 }, { type: "sub", lo: 10, hi: 10, n: 5, hide: true }, { type: "add", lo: 8, hi: 10, n: 4, hide: true }, { type: "ten", n: 1, hide: true }] },
            { d: "2026-12-22", set: [TH4, BIG, { type: "vadd", n: 1 }, { type: "vsub", n: 2 }, { type: "sub", lo: 7, hi: 10, n: 7, hide: true }, { type: "add", lo: 6, hi: 10, n: 3, hide: true }] },
            { d: "2026-12-23", set: [TH4, BIG, { type: "vadd", n: 2 }, { type: "vsub", n: 1 }, { type: "sub", lo: 5, hi: 10, n: 6, hide: true }, { type: "split", lo: 8, hi: 10, n: 4, hide: true }] },
            { d: "2026-12-24", name: "주간 복습", set: [{ type: "review", n: 20 }] }] },
        { name: "마무리", goal: "한 달 동안 배운 것을 모아서 확인해요.",
          set: [{ type: "sub", lo: 5, hi: 10, n: 12, hide: true }, { type: "add", lo: 6, hi: 10, n: 8, hide: true }],
          days: [
            { d: "2026-12-28", set: [TH4, BIG, { type: "vadd", n: 1 }, { type: "vsub", n: 2 }, { type: "sub", lo: 5, hi: 10, n: 6, hide: true }, { type: "add", lo: 6, hi: 10, n: 4, hide: true }] },
            { d: "2026-12-29", name: "한 달 복습", set: [{ type: "review", n: 20, month: true }] },
            { d: "2026-12-30", name: "12월 점검", test: true,
              set: [{ type: "split", lo: 7, hi: 10, n: 8 }, { type: "sub", lo: 4, hi: 10, n: 16, hide: true }, { type: "ten", n: 6 }],
              bonus: [{ type: "think", kinds: ["half", "double", "tens", "place", "blank"], odd: true, n: 5 }] }] }
      ]
    }
  };
})();
