/* 실행: npm test (또는 node tests/logic.test.js) */
const assert = require('node:assert/strict');
const R = require('../convert.js');
const Q = require('../quiz.js');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`✗ ${name}\n  ${e.message}`);
    process.exitCode = 1;
  }
}

test('parse / format 기본', () => {
  assert.equal(R.parse('1011', 2), 11);
  assert.equal(R.parse('0b1011', 2), 11);
  assert.equal(R.parse('17', 8), 15);
  assert.equal(R.parse('0o17', 8), 15);
  assert.equal(R.parse('ff', 16), 255);
  assert.equal(R.parse('0xFF', 16), 255);
  assert.equal(R.parse('0B', 16), 11, '16진수의 0B는 접두어가 아니라 11');
  assert.equal(R.parse('1111_0000', 2), 240);
  assert.equal(R.format(255, 16), 'FF');
  assert.equal(R.withPrefix(5, 2), '0b101');
});

test('잘못된 입력 거부', () => {
  assert.equal(R.isValid('102', 2), false);
  assert.equal(R.isValid('8', 8), false);
  assert.equal(R.isValid('G', 16), false);
  assert.equal(R.isValid('', 10), false);
  assert.equal(R.isValid('0x', 16), false);
  assert.throws(() => R.parse('2', 2));
});

test('모든 진법 쌍, 0–4096 전 범위에서 풀이 결과 = 실제 값', () => {
  for (const from of R.BASE_LIST) {
    for (const to of R.BASE_LIST) {
      if (from === to) continue;
      for (let n = 0; n <= 4096; n++) {
        const conv = R.convertSteps(R.format(n, from), from, to);
        const last = conv.stages[conv.stages.length - 1];
        assert.equal(last.result, R.format(n, to), `${n}: ${from}→${to}`);
        assert.equal(conv.result, R.format(n, to));
      }
    }
  }
});

test('큰 값 샘플 (16비트 ~ 32비트)', () => {
  for (const n of [65535, 65536, 123456, 0xdeadbeef, 0xffffffff]) {
    for (const from of R.BASE_LIST) for (const to of R.BASE_LIST) {
      if (from === to) continue;
      const conv = R.convertSteps(R.format(n, from), from, to);
      assert.equal(conv.stages.at(-1).result, R.format(n, to));
    }
  }
});

test('풀이 단계 모양', () => {
  const d = R.toDecimalSteps('1011', 2);
  assert.deepEqual(d.terms.map((t) => t.place), [8, 4, 2, 1]);
  assert.equal(d.result, '11');

  const f = R.fromDecimalSteps(13, 2);
  assert.deepEqual(f.rows.map((r) => r.remainder), [1, 0, 1, 1]);
  assert.equal(f.result, '1101');

  const g = R.groupBitsSteps('11010110', 16);
  assert.deepEqual(g.groups.map((x) => x.bits), ['1101', '0110']);
  assert.equal(g.result, 'D6');

  const g8 = R.groupBitsSteps('11010110', 8);
  assert.equal(g8.pad, 1);
  assert.deepEqual(g8.groups.map((x) => x.bits), ['011', '010', '110']);
  assert.equal(g8.result, '326');

  const e = R.expandDigitsSteps('2F', 16);
  assert.deepEqual(e.groups.map((x) => x.bits), ['0010', '1111']);
  assert.equal(e.result, '101111');

  const c = R.convertSteps('755', 8, 16);
  assert.deepEqual(c.stages.map((s) => s.type), ['expandDigits', 'groupBits']);
  assert.equal(c.result, '1ED');
});

test('퀴즈: 변환 문제는 정답을 인정하고 오답은 거부', () => {
  let seed = 1;
  const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (const level of [1, 2, 3]) {
    const L = Q.LEVELS[level];
    for (let i = 0; i < 500; i++) {
      const q = Q.makeQuestion({ level, rng });
      assert.ok(q.from !== q.to);
      assert.ok(q.value >= L.min && q.value <= L.max);
      assert.equal(R.parse(q.prompt, q.from), q.value);
      assert.ok(Q.checkAnswer(q, q.answer));
      assert.ok(Q.checkAnswer(q, q.answer.toLowerCase()));
      assert.ok(Q.checkAnswer(q, R.BASES[q.to].prefix + q.answer));
      assert.ok(Q.checkAnswer(q, '0' + q.answer));
      assert.ok(!Q.checkAnswer(q, R.format(q.value + 1, q.to)));
      assert.ok(!Q.checkAnswer(q, ''));
    }
  }
});

test('퀴즈: 함정 문제', () => {
  for (let i = 0; i < 200; i++) {
    const q = Q.makeQuestion({ mode: 'trap' });
    assert.ok([2, 8, 16].includes(q.from));
    assert.ok(q.choices.includes(q.answer));
    assert.equal(q.choices.length, 4, '네 진법으로 읽은 값이 모두 달라야 함');
    assert.ok(Q.checkAnswer(q, q.answer));
  }
});

test('퀴즈: 약한 유형이 더 자주 나온다', () => {
  let stats = {};
  for (let i = 0; i < 10; i++) stats = Q.recordResult(stats, '16-8', false);
  for (const t of Q.PAIRS) if (t !== '16-8') for (let i = 0; i < 10; i++) stats = Q.recordResult(stats, t, true);
  let hits = 0;
  const N = 20000;
  for (let i = 0; i < N; i++) if (Q.makeQuestion({ stats }).type === '16-8') hits++;
  // 가중치: 16-8 = 5, 나머지 11개 = 1 → 기대 비율 5/16 ≈ 0.31
  assert.ok(hits / N > 0.25 && hits / N < 0.37, `비율 ${hits / N}`);
  assert.deepEqual(Q.weakest(stats), ['16-8']);
});

test('recordResult는 원본을 바꾸지 않음', () => {
  const s = {};
  const s2 = Q.recordResult(s, '2-10', true);
  assert.deepEqual(s, {});
  assert.deepEqual(s2['2-10'], { correct: 1, total: 1 });
});

console.log(process.exitCode ? `실패가 있어요 (${passed}개 통과)` : `✓ 테스트 ${passed}개 모두 통과`);
