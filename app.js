/* 화면 동작 */
(function () {
  'use strict';

  const R = window.Radix;
  const Q = window.Quiz;
  const { t, lang } = window.I18n;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const store = {
    get(k, d) {
      try { const v = localStorage.getItem('radix.' + k); return v == null ? d : JSON.parse(v); } catch { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('radix.' + k, JSON.stringify(v)); } catch { /* 저장 불가 환경 */ }
    },
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (digits, base) =>
    `<span class="num b${base}"><span class="pfx">${R.BASES[base].prefix}</span>${esc(digits)}</span>`;
  const baseName = (b) => t('base.' + b);
  const digitHint = (b) => t('hint.' + b);
  const digitsError = (b) => t('err.digits', { name: baseName(b), hint: digitHint(b) });

  function typeLabel(type) {
    if (type === 'trap') return t('type.trap');
    const [a, b] = type.split('-');
    return `${baseName(a)} → ${baseName(b)}`;
  }

  function ruleFor(from, to) {
    if (from === to) return t('rule.same');
    if (to === 10) return t('rule.to10', { from });
    if (from === 10) return t('rule.from10', { to });
    if (from === 2) return t('rule.from2', { b: R.BASES[to].bits, to });
    if (to === 2) return t('rule.to2', { b: R.BASES[from].bits });
    return t('rule.via2', { b1: R.BASES[from].bits, b2: R.BASES[to].bits });
  }

  function segmented(el, current, onChange) {
    const btns = $$('button', el);
    const set = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === String(v))));
    set(current);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      set(b.dataset.value);
      onChange(b.dataset.value);
    });
    return set;
  }

  /* ---------------- 언어 ---------------- */
  window.I18n.apply(document);
  $('#langBtn').addEventListener('click', () => window.I18n.setLang(lang === 'ko' ? 'en' : 'ko'));

  /* ---------------- 탭 ---------------- */
  function showTab(name) {
    if (!$('#tab-' + name)) name = 'place';
    $$('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    $$('.panel').forEach((p) => { p.hidden = p.id !== 'tab-' + name; });
    store.set('tab', name);
    if (name === 'stats') renderStats();
  }
  $$('.tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));

  /* ---------------- 풀이 렌더링 (변환 탭·퀴즈 공용) ---------------- */
  function renderStage(st, next) {
    if (st.type === 'same') return `<div class="stage step" ${next()}>${t('st.same')}</div>`;

    if (st.type === 'toDecimal') {
      const cols = st.terms.map((x) =>
        `<div class="pv-col b${st.base}${x.digit === 0 ? ' zero' : ''}">
           <span class="pv-place">${st.base}<sup>${x.power}</sup>=${x.place}</span>
           <span class="pv-digit">${x.ch}</span>
         </div>`).join('');
      const nz = st.terms.filter((x) => x.digit !== 0);
      const lines = nz.map((x) =>
        `<div class="calc step" ${next()}>${x.ch}${x.ch !== String(x.digit) ? `(=${x.digit})` : ''} × ${x.place} = <b>${x.product}</b></div>`).join('');
      const zeroNote = nz.length < st.terms.length ? `<div class="note">${t('st.tdZero')}</div>` : '';
      return `<div class="stage">
        <div class="stage-title">${t('st.td1', { name: baseName(st.base) })}</div>
        <div class="pv step" ${next()}>${cols}</div>
        <div class="stage-title">${t('st.td2')}</div>
        ${lines}${zeroNote}
        <div class="sum-line step" ${next()}>${nz.map((x) => x.product).join(' + ') || '0'} = <b>${st.result}</b></div>
      </div>`;
    }

    if (st.type === 'fromDecimal') {
      const rows = st.rows.map((r) =>
        `<div class="ladder-row step" ${next()}>
           <span class="div-base">${st.base}</span>
           <span class="dividend">${r.dividend}</span>
           <span class="rem b${st.base}">${t('st.rem')} <b>${r.remainder}</b>${r.digit !== String(r.remainder) ? ` → ${r.digit}` : ''}</span>
         </div>`).join('');
      const last = st.rows[st.rows.length - 1].quotient;
      return `<div class="stage">
        <div class="stage-title">${t('st.fd1', { base: st.base })}</div>
        <div class="ladder">${rows}
          <div class="ladder-row last step" ${next()}><span class="div-base"></span><span class="dividend">${last}</span><span class="rem">${t('st.fdStop')}</span></div>
        </div>
        <div class="read-up step b${st.base}" ${next()}><span class="arrow">↑</span> ${t('st.fdRead')} ${num(st.result, st.base)}</div>
      </div>`;
    }

    if (st.type === 'groupBits') {
      const weights = Array.from({ length: st.size }, (_, k) => 2 ** (st.size - 1 - k)).join('');
      const cells = st.groups.map((g) =>
        `<div class="grp b${st.base}">
           <span class="grp-weights">${weights}</span>
           <span class="grp-bits">${[...g.bits].map((c, k) => `<span class="${k < g.padCount ? 'pad' : ''}">${c}</span>`).join('')}</span>
           <span class="grp-arrow">▼</span>
           <span class="grp-digit">${g.digit}</span>
         </div>`).join('');
      const padNote = st.pad ? `<div class="note">${t('st.gbPad', { pad: st.pad, size: st.size })}</div>` : '';
      return `<div class="stage">
        <div class="stage-title">${t('st.gb', { size: st.size, name: baseName(st.base) })}</div>
        <div class="groups step" ${next()}>${cells}</div>
        ${padNote}
      </div>`;
    }

    if (st.type === 'expandDigits') {
      const cells = st.groups.map((g) =>
        `<div class="grp b${st.base}">
           <span class="grp-digit">${g.digit}</span>
           <span class="grp-arrow">▼</span>
           <span class="grp-bits">${g.bits}</span>
         </div>`).join('');
      return `<div class="stage">
        <div class="stage-title">${t('st.ed', { size: st.size, name: baseName(st.base) })}</div>
        <div class="groups step" ${next()}>${cells}</div>
        <div class="note step" ${next()}>${t('st.edJoin', { x: num(st.result, 2) })}</div>
      </div>`;
    }
    return '';
  }

  function renderConversion(conv) {
    let i = 0;
    const next = () => `style="--i:${i++}"`;
    let html = `<p class="rule">${ruleFor(conv.from, conv.to)}</p>`;
    for (const st of conv.stages) html += renderStage(st, next);
    html += `<div class="result step" ${next()}>${num(conv.input, conv.from)} = ${num(conv.result, conv.to)}</div>`;
    return html;
  }

  /* ---------------- 1. 자릿값 ---------------- */
  const MAX16 = 0xffff;
  let value = Number(store.get('value', 42)) || 0;
  if (value < 0 || value > MAX16) value = 42;
  let bitCount = value > 255 ? 16 : 8;

  const rowsEl = $('#baseRows');
  rowsEl.innerHTML = R.BASE_LIST.map((b) => `
    <label class="base-row b${b}">
      <span class="chip">${baseName(b)}</span>
      <span class="pfx">${R.BASES[b].prefix}</span>
      <input data-base="${b}" autocomplete="off" spellcheck="false" aria-label="${baseName(b)}">
    </label>`).join('');

  function clearPlaceErrors() {
    $$('.base-row', rowsEl).forEach((r) => r.classList.remove('error'));
    $('#placeError').textContent = '';
  }

  $$('input', rowsEl).forEach((inp) => {
    inp.addEventListener('input', () => {
      const b = Number(inp.dataset.base);
      const row = inp.closest('.base-row');
      if (!inp.value.trim()) { clearPlaceErrors(); return; }
      const ok = R.isValid(inp.value, b);
      const n = ok ? R.parse(inp.value, b) : NaN;
      if (!ok || n > MAX16) {
        clearPlaceErrors();
        row.classList.add('error');
        $('#placeError').textContent = !ok ? digitsError(b) : t('err.range16');
        return;
      }
      clearPlaceErrors();
      setValue(n, b);
    });
    inp.addEventListener('blur', () => { if (!inp.value.trim() || inp.closest('.error')) setValue(value); clearPlaceErrors(); });
  });

  function setValue(n, skipBase) {
    value = n;
    store.set('value', n);
    if (n > 255 && bitCount === 8) bitCount = 16;
    $$('input', rowsEl).forEach((inp) => {
      const b = Number(inp.dataset.base);
      if (b !== skipBase) inp.value = R.format(n, b);
    });
    renderBits();
  }

  const setBitSize = segmented($('#bitSize'), bitCount, (v) => {
    bitCount = Number(v);
    if (bitCount === 8 && value > 255) value &= 0xff;
    setValue(value);
  });

  $('#bits').addEventListener('click', (e) => {
    const b = e.target.closest('.bit');
    if (!b) return;
    setValue(value ^ (1 << Number(b.dataset.i)));
  });

  function groupView(bin, size, base) {
    const pad = (size - (bin.length % size)) % size;
    const p = '0'.repeat(pad) + bin;
    let cells = '';
    for (let i = 0; i < p.length; i += size) {
      const bits = p.slice(i, i + size);
      const d = parseInt(bits, 2).toString(base).toUpperCase();
      cells += `<div class="grp b${base}">
        <span class="grp-bits">${[...bits].map((c, k) => `<span class="${i + k < pad ? 'pad' : ''}">${c}</span>`).join('')}</span>
        <span class="grp-digit">${d}</span>
      </div>`;
    }
    return `<div class="group-line">
      <div class="group-label"><span class="chip b${base}">${baseName(base)}</span> ${t('group.label', { size })}</div>
      <div class="groups">${cells}</div>
      <div class="group-result">= ${num(R.format(value, base), base)}</div>
    </div>`;
  }

  function renderBits() {
    setBitSize(bitCount);
    let html = '';
    for (let n = bitCount / 4 - 1; n >= 0; n--) {
      html += '<div class="nibble">';
      for (let k = 3; k >= 0; k--) {
        const i = n * 4 + k;
        const on = (value >> i) & 1;
        html += `<button class="bit${on ? ' on' : ''}" type="button" data-i="${i}" aria-pressed="${!!on}" aria-label="${t('bits.aria', { v: 2 ** i })}">
          <span class="bit-place">${2 ** i}</span><span class="bit-val">${on}</span></button>`;
      }
      html += '</div>';
    }
    $('#bits').innerHTML = html;

    const parts = [];
    for (let i = bitCount - 1; i >= 0; i--) if ((value >> i) & 1) parts.push(2 ** i);
    $('#bitSum').innerHTML = parts.length
      ? `${parts.join(' + ')} = <b>${value}</b>`
      : `${t('bits.none')} = <b>0</b>`;

    const bin = R.format(value, 2).padStart(bitCount, '0');
    $('#groups').innerHTML = groupView(bin, 4, 16) + groupView(bin, 3, 8);
  }

  /* ---------------- 2. 변환 원리 ---------------- */
  const cvFrom = $('#cvFrom');
  const cvTo = $('#cvTo');
  const opts = R.BASE_LIST.map((b) => `<option value="${b}">${baseName(b)}</option>`).join('');
  cvFrom.innerHTML = opts;
  cvTo.innerHTML = opts;
  cvFrom.value = '10';
  cvTo.value = '2';

  const EXAMPLES = [
    ['45', 10, 2], ['11010110', 2, 16], ['11010110', 2, 8], ['2F', 16, 10],
    ['755', 8, 16], ['200', 10, 16], ['1ED', 16, 8],
  ];
  $('#cvExamples').innerHTML = EXAMPLES.map(([v, f, to], i) =>
    `<button class="example" type="button" data-i="${i}">${num(v, f)} → ${baseName(to)}</button>`).join('');
  $('#cvExamples').addEventListener('click', (e) => {
    const b = e.target.closest('.example');
    if (!b) return;
    const [v, f, to] = EXAMPLES[Number(b.dataset.i)];
    $('#cvInput').value = v;
    cvFrom.value = String(f);
    cvTo.value = String(to);
    runConvert();
  });

  function runConvert() {
    const raw = $('#cvInput').value;
    const from = Number(cvFrom.value);
    const to = Number(cvTo.value);
    $('#cvError').textContent = '';
    if (!R.isValid(raw, from)) {
      $('#cvError').textContent = digitsError(from);
      $('#cvSteps').innerHTML = '';
      return;
    }
    if (R.parse(raw, from) > 0xffffffff) {
      $('#cvError').textContent = t('err.range32');
      $('#cvSteps').innerHTML = '';
      return;
    }
    $('#cvSteps').innerHTML = renderConversion(R.convertSteps(raw, from, to));
  }
  $('#cvGo').addEventListener('click', runConvert);
  $('#cvInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') runConvert(); });
  $('#cvSwap').addEventListener('click', () => {
    const raw = $('#cvInput').value;
    const from = Number(cvFrom.value);
    const to = Number(cvTo.value);
    if (R.isValid(raw, from)) $('#cvInput').value = R.format(R.parse(raw, from), to);
    cvFrom.value = String(to);
    cvTo.value = String(from);
    runConvert();
  });

  /* ---------------- 3. 암기 카드 ---------------- */
  const hex4 = (n) => R.format(n, 2).padStart(4, '0');
  const COMMON = [
    ['FF', 16], ['80', 16], ['7F', 16], ['10', 16], ['100', 16], ['FFFF', 16],
    ['10', 8], ['777', 8], ['10', 2], ['11111111', 2],
  ];
  const DECKS = {
    hex: {
      cards: Array.from({ length: 16 }, (_, n) => ({
        front: num(R.format(n, 16), 16),
        back: `${num(hex4(n), 2)}<small>${t('cards.decimal', { n })}</small>`,
      })),
    },
    pow: {
      cards: Array.from({ length: 17 }, (_, k) => ({
        front: `2<sup>${k}</sup>`,
        back: `${2 ** k}<small>${num('1' + '0'.repeat(k), 2)}</small>`,
      })),
    },
    common: {
      cards: COMMON.map(([d, b]) => {
        const n = R.parse(d, b);
        const others = [2, 8, 16].filter((x) => x !== b).map((x) => num(R.format(n, x), x)).join(' · ');
        return { front: num(d, b), back: `${n}<small>${others}</small>` };
      }),
    },
  };

  const deckSel = $('#deckSel');
  deckSel.innerHTML = Object.keys(DECKS).map((k) => `<option value="${k}">${t('deck.' + k)}</option>`).join('');
  let deckKey = store.get('deck', 'hex');
  if (!DECKS[deckKey]) deckKey = 'hex';
  deckSel.value = deckKey;
  let order = [];
  let pos = 0;

  function loadDeck(shuffle) {
    const len = DECKS[deckKey].cards.length;
    order = Array.from({ length: len }, (_, i) => i);
    if (shuffle) order = Q.shuffle(order, Math.random);
    pos = 0;
    showCard();
  }
  function showCard() {
    const c = DECKS[deckKey].cards[order[pos]];
    $('#flash').classList.remove('flipped');
    $('.flash-front').innerHTML = c.front;
    $('.flash-back').innerHTML = c.back;
    $('#flashPos').textContent = t('cards.pos', { i: pos + 1, n: order.length });
  }
  deckSel.addEventListener('change', () => { deckKey = deckSel.value; store.set('deck', deckKey); loadDeck(false); });
  $('#flash').addEventListener('click', () => $('#flash').classList.toggle('flipped'));
  $('#flPrev').addEventListener('click', () => { pos = (pos - 1 + order.length) % order.length; showCard(); });
  $('#flNext').addEventListener('click', () => { pos = (pos + 1) % order.length; showCard(); });
  $('#flShuffle').addEventListener('click', () => loadDeck(true));

  $('#hexTable').innerHTML =
    `<thead><tr><th>${baseName(10)}</th><th>${baseName(2)}</th><th>${baseName(8)}</th><th>${baseName(16)}</th></tr></thead><tbody>` +
    Array.from({ length: 16 }, (_, n) =>
      `<tr class="${n >= 10 ? 'letter' : ''}"><td>${n}</td><td class="c2">${hex4(n)}</td><td class="c8">${R.format(n, 8)}</td><td class="c16">${R.format(n, 16)}</td></tr>`).join('') +
    '</tbody>';

  /* ---------------- 4. 퀴즈 ---------------- */
  let stats = store.get('stats', {});
  if (typeof stats !== 'object' || !stats) stats = {};
  const quiz = { mode: store.get('quizMode', 'convert'), level: store.get('quizLevel', '1'), q: null, answered: false, score: 0, count: 0, timer: null, timeLeft: 0, running: false, token: 0 };

  function updateModeUI() {
    $('#modeHint').textContent = t('modeHint.' + quiz.mode);
    $('#levelSetting').hidden = quiz.mode === 'trap';
  }
  segmented($('#quizMode'), quiz.mode, (v) => { quiz.mode = v; store.set('quizMode', v); updateModeUI(); });
  segmented($('#quizLevel'), quiz.level, (v) => { quiz.level = v; store.set('quizLevel', v); });
  updateModeUI();

  function startQuiz() {
    quiz.score = 0;
    quiz.count = 0;
    quiz.running = true;
    quiz.token++;
    $('#quizSetup').hidden = true;
    $('#quizSummary').hidden = true;
    $('#quizPlay').hidden = false;
    clearInterval(quiz.timer);
    $('#qTimer').hidden = quiz.mode !== 'time';
    if (quiz.mode === 'time') {
      quiz.timeLeft = 60;
      updateTimer();
      quiz.timer = setInterval(() => {
        quiz.timeLeft--;
        updateTimer();
        if (quiz.timeLeft <= 0) endQuiz();
      }, 1000);
    }
    nextQuestion();
  }

  function updateTimer() {
    const el = $('#qTimer');
    el.textContent = t('q.timer', { t: Math.max(0, quiz.timeLeft) });
    el.classList.toggle('low', quiz.timeLeft <= 10);
  }
  function updateScore() {
    $('#qScore').textContent = t('q.score', { s: quiz.score, c: quiz.count });
  }

  function nextQuestion() {
    if (!quiz.running) return;
    const q = Q.makeQuestion({ level: Number(quiz.level), mode: quiz.mode === 'trap' ? 'trap' : 'convert', stats });
    quiz.q = q;
    quiz.answered = false;
    updateScore();
    $('#qFeedback').innerHTML = '';
    $('#qNext').hidden = true;

    if (q.kind === 'trap') {
      $('#qPrompt').innerHTML = `${num(q.digits, q.from)}<span class="q-sub">${t('q.trap')}</span>`;
      $('#qForm').hidden = true;
      const ch = $('#qChoices');
      ch.hidden = false;
      ch.innerHTML = q.choices.map((c) => `<button class="choice" type="button" data-v="${c}">${c}</button>`).join('');
    } else {
      $('#qPrompt').innerHTML = `${num(q.prompt, q.from)}<span class="q-sub">${t('q.convert', { name: baseName(q.to) })}</span>`;
      $('#qChoices').hidden = true;
      $('#qForm').hidden = false;
      $('#qPrefix').className = `q-prefix b${q.to}`;
      $('#qPrefix').textContent = R.BASES[q.to].prefix;
      const inp = $('#qInput');
      inp.value = '';
      inp.disabled = false;
      inp.placeholder = t('q.placeholder', { hint: digitHint(q.to) });
      $('#qSubmit').disabled = false;
      inp.focus();
    }
  }

  function submitAnswer(answer) {
    const q = quiz.q;
    if (!q || quiz.answered || !quiz.running) return;
    if (q.kind === 'convert' && !String(answer).trim()) return;
    const correct = Q.checkAnswer(q, answer);
    quiz.answered = true;
    quiz.count++;
    if (correct) quiz.score++;
    stats = Q.recordResult(stats, q.type, correct);
    store.set('stats', stats);
    updateScore();

    if (q.kind === 'trap') {
      $$('.choice').forEach((b) => {
        b.disabled = true;
        if (b.dataset.v === q.answer) b.classList.add('right');
        else if (b.dataset.v === String(answer)) b.classList.add('wrong');
      });
    } else {
      $('#qInput').disabled = true;
      $('#qSubmit').disabled = true;
    }

    const head = correct
      ? `<div class="feedback ok">${t('q.ok')}</div>`
      : `<div class="feedback no">${t('q.no', { x: num(q.answer, q.to) })}</div>`;

    if (quiz.mode === 'time') {
      $('#qFeedback').innerHTML = head;
      const tk = quiz.token;
      setTimeout(() => { if (quiz.running && quiz.token === tk) nextQuestion(); }, correct ? 450 : 1500);
      return;
    }

    let explain;
    if (q.kind === 'trap') {
      const readings = q.readings.map((r) =>
        `<span class="reading b${r.base}${r.base === q.from ? ' asked' : ''}">${num(q.digits, r.base)} = ${r.value}</span>`).join('');
      explain = `<p class="rule">${t('q.trapRule', { d: q.digits })}</p>
        <div class="stage"><div class="readings">${readings}</div></div>
        ${renderConversion(R.convertSteps(q.digits, q.from, 10))}`;
    } else {
      explain = renderConversion(R.convertSteps(q.prompt, q.from, q.to));
    }
    $('#qFeedback').innerHTML = `${head}
      <details class="explain"${correct ? '' : ' open'}><summary>${t('q.explain')}</summary><div class="steps">${explain}</div></details>`;
    $('#qNext').hidden = false;
    $('#qNext').focus();
  }

  $('#qForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (quiz.answered) nextQuestion();
    else submitAnswer($('#qInput').value);
  });
  $('#qChoices').addEventListener('click', (e) => {
    const b = e.target.closest('.choice');
    if (b) submitAnswer(b.dataset.v);
  });
  $('#qNext').addEventListener('click', nextQuestion);
  $('#quizStart').addEventListener('click', startQuiz);
  $('#quizStop').addEventListener('click', endQuiz);

  function endQuiz() {
    if (!quiz.running) return;
    quiz.running = false;
    quiz.token++;
    clearInterval(quiz.timer);
    $('#quizPlay').hidden = true;
    $('#quizSetup').hidden = false;
    const pct = quiz.count ? Math.round((quiz.score / quiz.count) * 100) : 0;
    const weak = Q.weakest(stats, 3);
    const s = $('#quizSummary');
    s.hidden = false;
    s.innerHTML = `<h2>${t('sum.title')}</h2>
      <p class="summary-score">${quiz.score} / ${quiz.count}</p>
      <p class="summary-sub">${t('sum.pct', { p: pct })}${quiz.mode === 'time' ? t('sum.time') : ''}</p>
      ${weak.length ? `<p class="hint center">${t('sum.weak', { list: weak.map((x) => `<b>${typeLabel(x)}</b>`).join(', ') })}</p>` : ''}
      <div class="row center"><button class="btn filled" type="button" id="againBtn">${t('sum.again')}</button><button class="btn tonal" type="button" id="toStats">${t('sum.toStats')}</button></div>`;
    $('#againBtn').addEventListener('click', startQuiz);
    $('#toStats').addEventListener('click', () => showTab('stats'));
  }

  /* ---------------- 5. 기록 ---------------- */
  function renderStats() {
    let total = 0;
    let correct = 0;
    for (const type of Q.TYPES) if (stats[type]) { total += stats[type].total; correct += stats[type].correct; }
    const seenTypes = Q.TYPES.filter((type) => stats[type] && stats[type].total).length;
    $('#statTiles').innerHTML = `
      <div class="tile"><div class="v">${total}</div><div class="k">${t('stats.answered')}</div></div>
      <div class="tile"><div class="v">${total ? Math.round((correct / total) * 100) + '%' : '–'}</div><div class="k">${t('stats.overall')}</div></div>
      <div class="tile"><div class="v">${seenTypes}/${Q.TYPES.length}</div><div class="k">${t('stats.types')}</div></div>`;

    const weak = Q.weakest(stats, 3);
    $('#weakBox').innerHTML = weak.length
      ? `<b>${t('stats.weak')}</b><div class="weak-chips">${weak.map((x) => `<span class="chip">${typeLabel(x)} · ${Math.round(Q.accuracy(stats[x]) * 100)}%</span>`).join('')}</div>`
      : (total ? t('stats.all100') : '');

    const rows = Q.TYPES.map((type) => ({ type, s: stats[type], a: Q.accuracy(stats[type]) }))
      .sort((x, y) => (x.a === null) - (y.a === null) || (x.a ?? 0) - (y.a ?? 0));
    $('#statList').innerHTML = rows.map(({ type, s, a }) => {
      if (a === null) {
        return `<div class="stat-row unseen"><span>${typeLabel(type)}</span><div class="bar"><span style="width:0"></span></div><span class="pct">${t('stats.unseen')}</span></div>`;
      }
      const p = Math.round(a * 100);
      const cls = p < 50 ? 'low' : p < 80 ? 'mid' : '';
      return `<div class="stat-row"><span>${typeLabel(type)}</span><div class="bar ${cls}"><span style="width:${p}%"></span></div><span class="pct">${p}% (${s.correct}/${s.total})</span></div>`;
    }).join('');
  }
  $('#statsReset').addEventListener('click', () => {
    if (!confirm(t('stats.confirm'))) return;
    stats = {};
    store.set('stats', stats);
    renderStats();
  });

  /* ---------------- 시작 ---------------- */
  setValue(value);
  runConvert();
  loadDeck(false);
  showTab(store.get('tab', 'place'));
})();
