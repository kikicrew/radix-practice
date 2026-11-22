/* 화면 문구 (한국어 / English). 브라우저 언어가 한국어면 ko, 아니면 en */
(function (root) {
  'use strict';

  const dict = {
    ko: {
      'app.title': '진법 연습장',
      'app.subtitle': '2 · 8 · 10 · 16진수를 하나의 원리로',
      'lang.switch': 'English',
      'lang.switchAria': 'Switch to English',
      'nav.aria': '메뉴',
      'tab.place': '자릿값',
      'tab.convert': '변환 원리',
      'tab.cards': '암기 카드',
      'tab.quiz': '퀴즈',
      'tab.stats': '기록',

      'base.2': '2진수',
      'base.8': '8진수',
      'base.10': '10진수',
      'base.16': '16진수',
      'hint.2': '0, 1',
      'hint.8': '0~7',
      'hint.10': '0~9',
      'hint.16': '0~9, A~F',

      'place.title': '숫자 하나, 네 가지 표기',
      'place.hint': '아무 칸에나 입력하면 나머지 칸이 같이 바뀌어요. 앞에 붙는 <b>0b · 0o · 0x</b>는 어떤 진법인지 알려주는 표시예요.',
      'bits.title': '비트를 눌러 켜고 끄기',
      'bits.8': '8비트',
      'bits.16': '16비트',
      'bits.hint': '칸 위의 작은 숫자가 그 자리의 <b>자릿값</b>이에요. 켜진 칸의 자릿값을 더하면 10진수 값이 돼요.',
      'bits.aria': '자릿값 {v}',
      'bits.none': '켜진 비트가 없으면',
      'group.label': '{size}비트씩 묶기',
      'tip.title': '이것만 기억하기',
      'tip.1': 'N진수의 자릿값은 오른쪽부터 N<sup>0</sup>, N<sup>1</sup>, N<sup>2</sup> … 순서예요.',
      'tip.2': '8 = 2<sup>3</sup>이라서 2진수 <b>3비트</b>가 8진수 한 자리예요.',
      'tip.3': '16 = 2<sup>4</sup>이라서 2진수 <b>4비트</b>가 16진수 한 자리예요.',
      'tip.4': '8진수 ↔ 16진수는 <b>2진수를 거쳐서</b> 바꿔요.',
      'err.digits': '{name}에는 {hint}만 쓸 수 있어요.',
      'err.range16': '0 ~ 65535 (16비트) 범위까지만 다뤄요.',
      'err.range32': '32비트(4294967295)까지만 풀이해요.',

      'cv.title': '변환 원리 단계별로 보기',
      'cv.go': '풀이 보기',
      'cv.inputAria': '변환할 수',
      'cv.fromAria': '입력 진법',
      'cv.toAria': '바꿀 진법',
      'cv.swapAria': '진법 서로 바꾸기',
      'rule.same': '같은 진법이에요.',
      'rule.to10': '각 자리 숫자 × 자릿값({from}의 거듭제곱)을 모두 더해요.',
      'rule.from10': '{to}로 몫이 0이 될 때까지 나누고, 나머지를 아래에서 위로 읽어요.',
      'rule.from2': '오른쪽부터 {b}비트씩 묶어요. (2의 {b}제곱 = {to})',
      'rule.to2': '한 자리를 {b}비트로 펼쳐요.',
      'rule.via2': '바로 바꾸지 말고 2진수를 거쳐 가요: {b1}비트로 펼친 뒤 → {b2}비트씩 다시 묶기.',
      'st.same': '같은 진법이라 그대로예요.',
      'st.td1': '① 자리마다 자릿값 붙이기 ({name} → 10진수)',
      'st.td2': '② 숫자 × 자릿값',
      'st.tdZero': '0인 자리는 곱해도 0이라 생략했어요.',
      'st.fd1': '① {base}로 계속 나누기 (몫이 0이 될 때까지)',
      'st.rem': '나머지',
      'st.fdStop': '← 몫이 0이면 멈춰요',
      'st.fdRead': '나머지를 <b>아래에서 위로</b> 읽으면 →',
      'st.gb': '오른쪽부터 {size}비트씩 묶기 → 묶음 하나 = {name} 한 자리',
      'st.gbPad': '앞에 0을 {pad}개 채워서 {size}비트를 맞췄어요 (흐린 0).',
      'st.ed': '한 자리씩 {size}비트로 펼치기 ({name} → 2진수)',
      'st.edJoin': '이어 붙이면 {x} (맨 앞의 0은 떼어내요)',

      'cards.title': '플래시카드',
      'cards.deckAria': '카드 묶음',
      'cards.flipAria': '카드 뒤집기',
      'cards.prev': '이전',
      'cards.shuffle': '섞기',
      'cards.next': '다음',
      'cards.pos': '{i} / {n} · 카드를 누르면 뒤집혀요',
      'cards.decimal': '10진수 {n}',
      'deck.hex': '16진수 ↔ 2진수 (0–15)',
      'deck.pow': '2의 거듭제곱',
      'deck.common': '자주 나오는 값',
      'table.title': '0–15 대응표',
      'table.hint': '16진수 한 자리는 2진수 4비트와 같아요. 이 표를 외우면 2진수 ↔ 16진수 변환은 해결돼요.',

      'quiz.title': '퀴즈',
      'quiz.mode': '모드',
      'mode.convert': '변환',
      'mode.trap': '함정',
      'mode.time': '타임어택 60초',
      'quiz.level': '난이도',
      'level.1': '4비트',
      'level.2': '8비트',
      'level.3': '16비트',
      'quiz.start': '시작',
      'quiz.stop': '그만하기',
      'quiz.submit': '확인',
      'quiz.next': '다음 문제',
      'quiz.answerAria': '답 입력',
      'modeHint.convert': '진법 사이 변환 문제예요. 틀리면 단계별 풀이가 나와요. 약한 유형이 더 자주 나와요.',
      'modeHint.trap': '"10"처럼 여러 진법에서 읽을 수 있는 숫자예요. 앞의 표시(0b·0o·0x)를 보고 실제 값을 골라요.',
      'modeHint.time': '60초 동안 최대한 많이 맞혀요. 틀리면 정답만 잠깐 보여줘요.',
      'q.trap': '은(는) 10진수로 얼마일까요?',
      'q.convert': '을(를) <b>{name}</b>로 바꾸면?',
      'q.placeholder': '{hint} 사용',
      'q.score': '{s} / {c} 정답',
      'q.timer': '{t}초',
      'q.ok': '정답이에요!',
      'q.no': '아쉬워요. 정답은 {x}',
      'q.explain': '풀이 보기',
      'q.trapRule': '같은 숫자 "{d}"라도 앞의 표시가 진법을 정해요.',
      'type.trap': '함정: 표기법 구분',
      'sum.title': '결과',
      'sum.pct': '정답률 {p}%',
      'sum.time': ' · 60초 타임어택',
      'sum.weak': '지금까지 약한 유형: {list}',
      'sum.again': '다시 하기',
      'sum.toStats': '기록 보기',

      'stats.answered': '푼 문제',
      'stats.overall': '전체 정답률',
      'stats.types': '풀어본 유형',
      'stats.weak': '집중 연습 추천',
      'stats.all100': '<b>모든 유형 정답률 100%예요.</b> 난이도를 올려 보세요.',
      'stats.byType': '유형별 정답률',
      'stats.reset': '기록 지우기',
      'stats.hint': '정답률이 낮은 유형일수록 퀴즈에 더 자주 나와요.',
      'stats.unseen': '아직 없음',
      'stats.confirm': '퀴즈 기록을 모두 지울까요? 되돌릴 수 없어요.',
    },

    en: {
      'app.title': 'Radix Practice',
      'app.subtitle': 'Binary, octal, decimal and hex, explained by one idea',
      'lang.switch': '한국어',
      'lang.switchAria': '한국어로 보기',
      'nav.aria': 'Menu',
      'tab.place': 'Place value',
      'tab.convert': 'How it works',
      'tab.cards': 'Flashcards',
      'tab.quiz': 'Quiz',
      'tab.stats': 'Progress',

      'base.2': 'Binary',
      'base.8': 'Octal',
      'base.10': 'Decimal',
      'base.16': 'Hex',
      'hint.2': '0 and 1',
      'hint.8': '0–7',
      'hint.10': '0–9',
      'hint.16': '0–9 and A–F',

      'place.title': 'One number, four notations',
      'place.hint': 'Type in any field and the others follow. The <b>0b · 0o · 0x</b> in front tells you which base a number is in.',
      'bits.title': 'Tap bits to turn them on and off',
      'bits.8': '8-bit',
      'bits.16': '16-bit',
      'bits.hint': 'The small number above each bit is its <b>place value</b>. Add up the place values of the bits that are on to get the decimal value.',
      'bits.aria': 'Place value {v}',
      'bits.none': 'No bits on',
      'group.label': 'groups of {size} bits',
      'tip.title': 'Remember just this',
      'tip.1': 'In base N, place values go N<sup>0</sup>, N<sup>1</sup>, N<sup>2</sup> … from the right.',
      'tip.2': '8 = 2<sup>3</sup>, so <b>3 bits</b> of binary make one octal digit.',
      'tip.3': '16 = 2<sup>4</sup>, so <b>4 bits</b> of binary make one hex digit.',
      'tip.4': 'Convert octal ↔ hex <b>by going through binary</b>.',
      'err.digits': '{name} only uses {hint}.',
      'err.range16': 'Only 0–65535 (16-bit) is supported here.',
      'err.range32': 'Steps are shown for values up to 32 bits (4294967295).',

      'cv.title': 'See a conversion step by step',
      'cv.go': 'Show steps',
      'cv.inputAria': 'Number to convert',
      'cv.fromAria': 'From base',
      'cv.toAria': 'To base',
      'cv.swapAria': 'Swap bases',
      'rule.same': 'Same base.',
      'rule.to10': 'Multiply each digit by its place value (powers of {from}) and add them up.',
      'rule.from10': 'Divide by {to} until the quotient is 0, then read the remainders from bottom to top.',
      'rule.from2': 'Group {b} bits at a time from the right. (2^{b} = {to})',
      'rule.to2': 'Expand each digit into {b} bits.',
      'rule.via2': "Don't convert directly. Go through binary: expand into {b1} bits, then regroup {b2} bits at a time.",
      'st.same': 'Same base, so nothing changes.',
      'st.td1': '① Give each digit its place value ({name} → Decimal)',
      'st.td2': '② Digit × place value',
      'st.tdZero': 'Digits that are 0 add nothing, so they are skipped.',
      'st.fd1': '① Keep dividing by {base} until the quotient is 0',
      'st.rem': 'remainder',
      'st.fdStop': '← stop when the quotient is 0',
      'st.fdRead': 'Read the remainders <b>from bottom to top</b> →',
      'st.gb': 'Group {size} bits at a time from the right → each group is one {name} digit',
      'st.gbPad': 'Added {pad} leading zero(s) to make {size} bits (faded).',
      'st.ed': 'Expand each digit into {size} bits ({name} → Binary)',
      'st.edJoin': 'Put together: {x} (drop the leading zeros)',

      'cards.title': 'Flashcards',
      'cards.deckAria': 'Card deck',
      'cards.flipAria': 'Flip card',
      'cards.prev': 'Back',
      'cards.shuffle': 'Shuffle',
      'cards.next': 'Next',
      'cards.pos': '{i} / {n} · tap the card to flip it',
      'cards.decimal': 'decimal {n}',
      'deck.hex': 'Hex ↔ binary (0–15)',
      'deck.pow': 'Powers of 2',
      'deck.common': 'Values you see a lot',
      'table.title': '0–15 cheat sheet',
      'table.hint': 'One hex digit equals 4 bits of binary. Learn this table and binary ↔ hex is solved.',

      'quiz.title': 'Quiz',
      'quiz.mode': 'Mode',
      'mode.convert': 'Convert',
      'mode.trap': 'Trap',
      'mode.time': '60-second sprint',
      'quiz.level': 'Level',
      'level.1': '4-bit',
      'level.2': '8-bit',
      'level.3': '16-bit',
      'quiz.start': 'Start',
      'quiz.stop': 'Stop',
      'quiz.submit': 'Check',
      'quiz.next': 'Next question',
      'quiz.answerAria': 'Your answer',
      'modeHint.convert': 'Convert between bases. Miss one and you get the full steps. Types you miss more come up more often.',
      'modeHint.trap': 'Digits like "10" can be read in any base. Look at the prefix (0b · 0o · 0x) and pick the real value.',
      'modeHint.time': 'Answer as many as you can in 60 seconds. A miss only flashes the answer.',
      'q.trap': 'in decimal?',
      'q.convert': 'in <b>{name}</b>?',
      'q.placeholder': 'use {hint}',
      'q.score': '{s} / {c} correct',
      'q.timer': '{t}s',
      'q.ok': 'Correct!',
      'q.no': 'Not quite. The answer is {x}',
      'q.explain': 'Show steps',
      'q.trapRule': 'Same digits "{d}", but the prefix decides the base.',
      'type.trap': 'Trap: read the prefix',
      'sum.title': 'Results',
      'sum.pct': '{p}% correct',
      'sum.time': ' · 60-second sprint',
      'sum.weak': 'Weakest so far: {list}',
      'sum.again': 'Play again',
      'sum.toStats': 'See progress',

      'stats.answered': 'Answered',
      'stats.overall': 'Overall accuracy',
      'stats.types': 'Types tried',
      'stats.weak': 'Practice these next',
      'stats.all100': '<b>Every type is at 100%.</b> Try a harder level.',
      'stats.byType': 'Accuracy by question type',
      'stats.reset': 'Clear progress',
      'stats.hint': 'The lower your accuracy on a type, the more often it comes up in the quiz.',
      'stats.unseen': 'Not yet',
      'stats.confirm': "Clear all quiz progress? This can't be undone.",
    },
  };

  const KEY = 'radix.lang';

  function detect() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved === 'ko' || saved === 'en') return saved;
    } catch { /* 저장소를 못 쓰면 브라우저 언어로 */ }
    const nav = root.navigator || {};
    const first = (nav.languages && nav.languages[0]) || nav.language || '';
    return /^ko/i.test(first) ? 'ko' : 'en';
  }

  const lang = detect();

  function t(key, vars) {
    let s = dict[lang][key];
    if (s == null) s = dict.ko[key] != null ? dict.ko[key] : key;
    if (!vars) return s;
    return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  }

  function apply(doc) {
    doc.documentElement.lang = lang;
    doc.title = t('app.title');
    doc.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    doc.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    doc.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  }

  function setLang(next) {
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* 무시 */ }
    root.location.reload();
  }

  root.I18n = { dict, lang, t, apply, setLang };
})(window);
