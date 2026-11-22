/* 진법 변환 로직 + 풀이 단계 생성 (브라우저/Node 공용) */
(function (root) {
  'use strict';

  const DIGITS = '0123456789ABCDEF';
  const BASES = {
    2: { name: '2진수', prefix: '0b', bits: 1 },
    8: { name: '8진수', prefix: '0o', bits: 3 },
    10: { name: '10진수', prefix: '', bits: 0 },
    16: { name: '16진수', prefix: '0x', bits: 4 },
  };
  const BASE_LIST = [2, 8, 10, 16];

  /** 공백·밑줄을 지우고, 그 진법의 접두어(0b/0o/0x)가 있으면 떼어낸다. */
  function clean(str, base) {
    let s = String(str == null ? '' : str).trim().toUpperCase().replace(/[\s_]/g, '');
    const p = BASES[base] ? BASES[base].prefix.toUpperCase() : '';
    if (p && s.startsWith(p)) s = s.slice(p.length);
    return s;
  }

  function isValid(str, base) {
    const s = clean(str, base);
    if (!s) return false;
    const allowed = DIGITS.slice(0, base);
    for (const ch of s) if (!allowed.includes(ch)) return false;
    return true;
  }

  function parse(str, base) {
    if (!isValid(str, base)) {
      throw new Error(`'${str}' is not a valid base-${base} number`);
    }
    let n = 0;
    for (const ch of clean(str, base)) n = n * base + DIGITS.indexOf(ch);
    return n;
  }

  function format(n, base) {
    return n.toString(base).toUpperCase();
  }

  function withPrefix(n, base) {
    return BASES[base].prefix + format(n, base);
  }

  function stripZeros(s) {
    const t = s.replace(/^0+/, '');
    return t || '0';
  }

  /** N진수 → 10진수: 각 자리 × 자릿값을 더한다. */
  function toDecimalSteps(str, base) {
    const s = clean(str, base);
    const terms = [...s].map((ch, i) => {
      const power = s.length - 1 - i;
      const place = base ** power;
      const digit = DIGITS.indexOf(ch);
      return { ch, digit, power, place, product: digit * place };
    });
    const total = terms.reduce((a, t) => a + t.product, 0);
    return { type: 'toDecimal', base, input: s, terms, result: String(total) };
  }

  /** 10진수 → N진수: 계속 나누고 나머지를 아래에서 위로 읽는다. */
  function fromDecimalSteps(n, base) {
    const rows = [];
    let cur = n;
    if (cur === 0) rows.push({ dividend: 0, quotient: 0, remainder: 0, digit: '0' });
    while (cur > 0) {
      const q = Math.floor(cur / base);
      const r = cur % base;
      rows.push({ dividend: cur, quotient: q, remainder: r, digit: DIGITS[r] });
      cur = q;
    }
    const result = rows.map((r) => r.digit).reverse().join('');
    return { type: 'fromDecimal', base, input: String(n), rows, result };
  }

  /** 2진수 → 8/16진수: 오른쪽부터 3/4비트씩 묶는다. */
  function groupBitsSteps(bin, base) {
    const size = BASES[base].bits;
    const s = clean(bin, 2);
    const pad = (size - (s.length % size)) % size;
    const padded = '0'.repeat(pad) + s;
    const groups = [];
    for (let i = 0; i < padded.length; i += size) {
      const bits = padded.slice(i, i + size);
      const value = parseInt(bits, 2);
      groups.push({ bits, value, digit: DIGITS[value], padCount: i === 0 ? pad : 0 });
    }
    const result = stripZeros(groups.map((g) => g.digit).join(''));
    return { type: 'groupBits', base, size, input: s, pad, groups, result };
  }

  /** 8/16진수 → 2진수: 한 자리를 3/4비트로 펼친다. */
  function expandDigitsSteps(str, base) {
    const size = BASES[base].bits;
    const s = clean(str, base);
    const groups = [...s].map((ch) => {
      const value = DIGITS.indexOf(ch);
      return { digit: ch, value, bits: value.toString(2).padStart(size, '0') };
    });
    const result = stripZeros(groups.map((g) => g.bits).join(''));
    return { type: 'expandDigits', base, size, input: s, groups, result };
  }

  /** from진수 문자열을 to진수로 바꾸는 풀이 전체 */
  function convertSteps(str, from, to) {
    const value = parse(str, from);
    const input = clean(str, from);
    const stages = [];
    if (from === to) {
      stages.push({ type: 'same', result: input });
    } else if (to === 10) {
      stages.push(toDecimalSteps(input, from));
    } else if (from === 10) {
      stages.push(fromDecimalSteps(value, to));
    } else if (from === 2) {
      stages.push(groupBitsSteps(input, to));
    } else if (to === 2) {
      stages.push(expandDigitsSteps(input, from));
    } else {
      // 8 ↔ 16: 2진수를 거쳐 간다
      const expanded = expandDigitsSteps(input, from);
      stages.push(expanded, groupBitsSteps(expanded.result, to));
    }
    return { from, to, input, value, stages, result: format(value, to) };
  }

  const api = {
    DIGITS, BASES, BASE_LIST,
    clean, isValid, parse, format, withPrefix, stripZeros,
    toDecimalSteps, fromDecimalSteps, groupBitsSteps, expandDigitsSteps,
    convertSteps,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Radix = api;
})(typeof window !== 'undefined' ? window : globalThis);
