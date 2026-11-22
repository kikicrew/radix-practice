/* 화면 동작 테스트 (jsdom). 실행: npm test (또는 node tests/ui.test.js) */
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { JSDOM } = require('jsdom');

const DIR = path.join(__dirname, '..');
const SCRIPTS = ['i18n.js', 'convert.js', 'quiz.js', 'app.js'];
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8').replace(/<script[^>]*><\/script>/g, '');

let passed = 0;
function check(name, fn) {
  try { fn(); passed++; } catch (e) { console.error(`✗ ${name}: ${e.message}`); process.exitCode = 1; }
}

function boot(lang, navLang = 'en-US') {
  const errors = [];
  const dom = new JSDOM(html, { url: 'http://localhost/', pretendToBeVisual: true, runScripts: 'outside-only' });
  const w = dom.window;
  Object.defineProperty(w.navigator, 'languages', { value: [navLang] });
  if (lang) w.localStorage.setItem('radix.lang', JSON.stringify(lang));
  w.addEventListener('error', (e) => errors.push(e.message));
  w.confirm = () => true;
  w.HTMLElement.prototype.focus = function () {};
  for (const f of SCRIPTS) w.eval(fs.readFileSync(path.join(DIR, f), 'utf8'));
  return { w, d: w.document, errors };
}

check('문구표: 한국어와 영어 키가 같음', () => {
  const { w } = boot('ko');
  const { ko, en } = w.I18n.dict;
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ko).sort());
});

check('언어 자동 선택: 브라우저 언어를 따름', () => {
  assert.equal(boot(null, 'ko-KR').w.I18n.lang, 'ko');
  assert.equal(boot(null, 'en-US').w.I18n.lang, 'en');
  assert.equal(boot(null, 'ja-JP').w.I18n.lang, 'en');
  assert.equal(boot('ko', 'en-US').w.I18n.lang, 'ko', '저장한 선택이 우선');
});

for (const lang of ['ko', 'en']) {
  const { w, d, errors } = boot(lang);
  const t = w.I18n.t;
  const R = w.Radix;
  const $ = (s) => d.querySelector(s);
  const $$ = (s) => [...d.querySelectorAll(s)];
  const click = (el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  const type = (el, v) => { el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const inp = (b) => $(`#baseRows input[data-base="${b}"]`);
  const c = (name, fn) => check(`[${lang}] ${name}`, fn);

  c('초기화 오류 없음, 언어 적용', () => {
    assert.deepEqual(errors, []);
    assert.equal(d.documentElement.lang, lang);
    assert.equal(d.title, t('app.title'));
    assert.equal($('.tab[data-tab="quiz"]').textContent, t('tab.quiz'));
  });

  c('자릿값: 초기값 42', () => {
    assert.equal(inp(2).value, '101010');
    assert.equal(inp(8).value, '52');
    assert.equal(inp(10).value, '42');
    assert.equal(inp(16).value, '2A');
    assert.equal($$('#bits .bit').length, 8);
    assert.match($('#bitSum').textContent, /32 \+ 8 \+ 2 = 42/);
  });

  c('자릿값: 16진수 입력 → 나머지 갱신', () => {
    type(inp(16), 'ff');
    assert.equal(inp(10).value, '255');
    assert.equal(inp(2).value, '11111111');
    assert.equal($$('#bits .bit.on').length, 8);
  });

  c('자릿값: 비트 클릭', () => {
    click($('#bits .bit[data-i="0"]'));
    assert.equal(inp(10).value, '254');
    assert.equal(inp(16).value, 'FE');
  });

  c('자릿값: 255 초과 → 16비트 자동 전환', () => {
    type(inp(10), '511');
    assert.equal($$('#bits .bit').length, 16);
    assert.equal($('#bitSize button[data-value="16"]').getAttribute('aria-pressed'), 'true');
  });

  c('자릿값: 잘못된 입력 오류 표시', () => {
    type(inp(2), '102');
    assert.equal($('#placeError').textContent, t('err.digits', { name: t('base.2'), hint: t('hint.2') }));
    assert.ok(inp(2).closest('.base-row').classList.contains('error'));
    assert.equal(inp(10).value, '511', '다른 칸은 유지');
  });

  c('자릿값: 8비트로 줄이면 하위 8비트만', () => {
    click($('#bitSize button[data-value="8"]'));
    assert.equal(inp(10).value, '255');
    assert.equal($$('#bits .bit').length, 8);
  });

  c('변환: 기본 45 → 2진수', () => {
    assert.match($('#cvSteps .result').textContent, /101101/);
    assert.equal($$('#cvSteps .ladder-row').length, 7);
  });

  c('변환: 예제 8→16은 2단계', () => {
    click($$('#cvExamples .example')[4]);
    assert.equal($$('#cvSteps .stage').length, 2);
    assert.match($('#cvSteps .result').textContent, /0x1ED/);
  });

  c('변환: 서로 바꾸기', () => {
    click($('#cvSwap'));
    assert.equal($('#cvFrom').value, '16');
    assert.equal($('#cvTo').value, '8');
    assert.equal($('#cvInput').value, '1ED');
    assert.match($('#cvSteps .result').textContent, /0o755/);
  });

  c('변환: 모든 종류의 풀이가 그려짐', () => {
    for (const [v, f, to] of [['1011', 2, 10], ['200', 10, 16], ['11010110', 2, 8], ['2F', 16, 2], ['7', 8, 8]]) {
      $('#cvInput').value = v;
      $('#cvFrom').value = String(f);
      $('#cvTo').value = String(to);
      click($('#cvGo'));
      assert.ok($('#cvSteps .result'), `${v} ${f}→${to}`);
    }
  });

  c('변환: 잘못된 입력', () => {
    $('#cvInput').value = 'XYZ';
    $('#cvFrom').value = '10';
    click($('#cvGo'));
    assert.ok($('#cvError').textContent.length > 0);
    assert.equal($('#cvSteps').innerHTML, '');
  });

  c('카드: 넘기기와 뒤집기', () => {
    assert.match($('.flash-front').textContent, /0x0/);
    click($('#flNext'));
    assert.match($('.flash-front').textContent, /0x1/);
    click($('#flash'));
    assert.ok($('#flash').classList.contains('flipped'));
    click($('#flNext'));
    assert.ok(!$('#flash').classList.contains('flipped'));
    const sel = $('#deckSel');
    sel.value = 'pow';
    sel.dispatchEvent(new w.Event('change'));
    assert.equal($('#flashPos').textContent, t('cards.pos', { i: 1, n: 17 }));
    assert.equal($$('#hexTable tbody tr').length, 16);
  });

  function readConvertQuestion() {
    const promptNum = $('#qPrompt .num');
    const from = Number([...promptNum.classList].find((x) => /^b\d+$/.test(x)).slice(1));
    const to = Number([...$('#qPrefix').classList].find((x) => /^b\d+$/.test(x)).slice(1));
    const digits = promptNum.textContent.slice(R.BASES[from].prefix.length);
    return { from, to, answer: R.format(R.parse(digits, from), to) };
  }

  c('퀴즈: 변환 정답 / 오답', () => {
    click($('#quizMode button[data-value="convert"]'));
    click($('#quizLevel button[data-value="2"]'));
    click($('#quizStart'));
    assert.equal($('#quizPlay').hidden, false);
    let q = readConvertQuestion();
    assert.notEqual(q.from, q.to);
    $('#qInput').value = q.answer.toLowerCase();
    $('#qForm').dispatchEvent(new w.Event('submit', { cancelable: true }));
    assert.ok($('#qFeedback .feedback.ok'), '정답 처리');
    assert.equal($('#qNext').hidden, false);
    click($('#qNext'));
    q = readConvertQuestion();
    $('#qInput').value = 'Z';
    $('#qForm').dispatchEvent(new w.Event('submit', { cancelable: true }));
    assert.ok($('#qFeedback .feedback.no'), '오답 처리');
    assert.ok($('#qFeedback details[open] .result'), '오답이면 풀이 펼침');
    assert.equal($('#qScore').textContent, t('q.score', { s: 1, c: 2 }));
    click($('#quizStop'));
    assert.equal($('#quizSummary').hidden, false);
    assert.match($('#quizSummary').textContent, /1 \/ 2/);
  });

  c('퀴즈: 함정 모드', () => {
    click($('#quizMode button[data-value="trap"]'));
    assert.equal($('#levelSetting').hidden, true);
    click($('#quizStart'));
    assert.equal($('#qForm').hidden, true);
    const promptNum = $('#qPrompt .num');
    const from = Number([...promptNum.classList].find((x) => /^b\d+$/.test(x)).slice(1));
    const digits = promptNum.textContent.slice(R.BASES[from].prefix.length);
    const answer = String(R.parse(digits, from));
    const btn = $$('.choice').find((b) => b.dataset.v === answer);
    click(btn);
    assert.ok(btn.classList.contains('right'));
    assert.ok($('#qFeedback .readings'));
    click($('#quizStop'));
  });

  c('퀴즈: 타임어택 타이머', () => {
    click($('#quizMode button[data-value="time"]'));
    click($('#quizStart'));
    assert.equal($('#qTimer').hidden, false);
    assert.equal($('#qTimer').textContent, t('q.timer', { t: 60 }));
    click($('#quizStop'));
    assert.match($('#quizSummary').textContent, new RegExp(t('sum.time').trim().replace(/[·]/g, '.')));
  });

  c('기록: 집계와 저장', () => {
    click($('.tab[data-tab="stats"]'));
    assert.equal($('#tab-stats').hidden, false);
    assert.equal($$('#statList .stat-row').length, 13);
    assert.match($('#statTiles').textContent, new RegExp(`3\\s*${t('stats.answered')}`));
    assert.ok($('#weakBox').textContent.includes(t('stats.weak')));
    const saved = JSON.parse(w.localStorage.getItem('radix.stats'));
    assert.equal(Object.values(saved).reduce((a, s) => a + s.total, 0), 3);
  });

  c('남은 자리표시자({name} 등)가 없음', () => {
    assert.doesNotMatch(d.body.textContent, /\{\w+\}/);
  });

  if (lang === 'en') {
    c('영어 화면에 한글이 섞이지 않음', () => {
      const clone = d.body.cloneNode(true);
      clone.querySelector('#langBtn').remove();
      const attrs = [...clone.querySelectorAll('[aria-label],[placeholder]')]
        .map((el) => (el.getAttribute('aria-label') || '') + (el.getAttribute('placeholder') || '')).join(' ');
      const found = (clone.textContent + attrs).match(/[가-힣]+/g);
      assert.equal(found, null, `한글 발견: ${found && found.slice(0, 5).join(', ')}`);
    });
  }

  c('기록 지우기', () => {
    click($('#statsReset'));
    assert.match($('#statTiles').textContent, new RegExp(`0\\s*${t('stats.answered')}`));
  });

  c('실행 중 오류 없음', () => assert.deepEqual(errors, []));
}

console.log(process.exitCode ? `실패가 있어요 (${passed}개 통과)` : `✓ 화면 테스트 ${passed}개 모두 통과`);
