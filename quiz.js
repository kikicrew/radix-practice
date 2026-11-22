/* 퀴즈 문제 생성, 채점, 약점 가중치 (브라우저/Node 공용) */
(function (root) {
  'use strict';

  const R = typeof module !== 'undefined' && module.exports ? require('./convert.js') : root.Radix;

  const BASE_LIST = [2, 8, 10, 16];
  const PAIRS = [];
  for (const a of BASE_LIST) for (const b of BASE_LIST) if (a !== b) PAIRS.push(`${a}-${b}`);
  const TYPES = [...PAIRS, 'trap'];

  const LEVELS = {
    1: { min: 1, max: 15, label: '4비트 (1–15)' },
    2: { min: 16, max: 255, label: '8비트 (16–255)' },
    3: { min: 256, max: 65535, label: '16비트 (256–65535)' },
  };

  // 0과 1로만 이뤄져서 2·8·10·16진수 어디서나 읽을 수 있는 "함정" 숫자
  const TRAP_DIGITS = ['10', '11', '100', '101', '110', '111', '1000', '1010', '1011', '1100'];

  function accuracy(s) {
    return s && s.total ? s.correct / s.total : null;
  }

  /** 안 풀어본 유형 2, 정답률 100% → 1, 0% → 5 */
  function weightFor(s) {
    const acc = accuracy(s);
    if (acc === null) return 2;
    return 1 + (1 - acc) * 4;
  }

  function pickType(types, stats, rng) {
    const w = types.map((t) => weightFor(stats[t]));
    let r = rng() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < types.length; i++) {
      r -= w[i];
      if (r < 0) return types[i];
    }
    return types[types.length - 1];
  }

  function randBetween(min, max, rng) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeConvert(level, stats, rng) {
    const type = pickType(PAIRS, stats, rng);
    const [from, to] = type.split('-').map(Number);
    const L = LEVELS[level] || LEVELS[1];
    const value = randBetween(L.min, L.max, rng);
    return {
      kind: 'convert', type, from, to, value,
      prompt: R.format(value, from),
      answer: R.format(value, to),
    };
  }

  function makeTrap(rng) {
    const digits = TRAP_DIGITS[Math.floor(rng() * TRAP_DIGITS.length)];
    const base = [2, 8, 16][Math.floor(rng() * 3)];
    const value = R.parse(digits, base);
    const readings = BASE_LIST.map((b) => ({ base: b, value: R.parse(digits, b) }));
    const choices = shuffle([...new Set(readings.map((r) => r.value))], rng).map(String);
    return {
      kind: 'trap', type: 'trap', from: base, to: 10, digits, value,
      prompt: digits, answer: String(value), choices, readings,
    };
  }

  /** mode: 'convert' | 'trap' */
  function makeQuestion(opts = {}) {
    const { level = 1, mode = 'convert', stats = {}, rng = Math.random } = opts;
    return mode === 'trap' ? makeTrap(rng) : makeConvert(level, stats, rng);
  }

  /** 접두어(0x 등)나 앞자리 0, 소문자를 붙여도 정답으로 인정 */
  function checkAnswer(q, input) {
    if (q.kind === 'trap') return String(input).trim() === q.answer;
    return R.isValid(input, q.to) && R.parse(input, q.to) === q.value;
  }

  function recordResult(stats, type, correct) {
    const next = { ...stats };
    const s = { ...(next[type] || { correct: 0, total: 0 }) };
    s.total += 1;
    if (correct) s.correct += 1;
    next[type] = s;
    return next;
  }

  /** 정답률이 낮은 순으로 n개 (100%인 유형은 제외) */
  function weakest(stats, n = 3) {
    return TYPES
      .filter((t) => stats[t] && stats[t].total > 0 && accuracy(stats[t]) < 1)
      .sort((a, b) => accuracy(stats[a]) - accuracy(stats[b]) || stats[b].total - stats[a].total)
      .slice(0, n);
  }

  const api = {
    PAIRS, TYPES, LEVELS, TRAP_DIGITS,
    accuracy, weightFor, pickType, shuffle,
    makeQuestion, checkAnswer, recordResult, weakest,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Quiz = api;
})(typeof window !== 'undefined' ? window : globalThis);
