(() => {
  'use strict';

  /* ---------- settings ---------- */
  // Same origin when served by FastAPI (Render). Falls back to localhost if you open index.html directly.
  const API_BASE = location.protocol === 'file:' ? 'http://localhost:8000' : '';
  const CURRENCY = '$';            // change to '₹', '€', ... if you like
  const REQUEST_TIMEOUT_MS = 90000; // free hosting can take a while to wake up
  const MIN_SCAN_MS = 1100;         // keep the scan animation visible even if the API is instant

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const form = $('#riskForm');
  const stage = $('#stage');
  const level = $('#level');
  const ring = $('#ring');
  const pctNum = $('#pctNum');
  const chip = $('#chip');
  const note = $('#note');
  const gauge = $('#gauge');
  const dot = $('#dot');
  const tickLabel = $('#tickLabel');
  const banner = $('#banner');
  const submitBtn = $('#submitBtn');
  const btnLabel = $('#btnLabel');
  const resetBtn = $('#resetBtn');
  const share = $('#share');
  const shareVal = $('#shareVal');
  const shareFill = $('#shareFill');

  const LEVEL_EMPTY = 330; // shield fill hidden below the shield
  let countFrame = null;
  let busy = false;

  $$('[data-currency]').forEach((el) => { el.textContent = CURRENCY; });

  /* ---------- opening sequence ---------- */
  setTimeout(() => stage.classList.remove('booting'), reduceMotion ? 0 : 1500);

  /* ---------- validation ---------- */
  const NUMERIC = {
    person_age:                 { label: 'Age', min: 18, max: 100, int: true },
    person_income:              { label: 'Annual income', min: 1 },
    person_emp_length:          { label: 'Time in current job', min: 0, max: 60 },
    loan_amnt:                  { label: 'Loan amount', min: 1 },
    loan_int_rate:              { label: 'Interest rate', min: 0.1, max: 40 },
    cb_person_cred_hist_length: { label: 'Length of credit history', min: 0, max: 60, int: true },
  };
  const CHOICES = {
    person_home_ownership:     'Choose the applicant\'s home ownership.',
    loan_intent:               'Choose what the loan is for.',
    loan_grade:                'Choose a loan grade.',
    cb_person_default_on_file: 'Say whether a past default is on file.',
  };

  function validate() {
    const errors = {};
    for (const [name, r] of Object.entries(NUMERIC)) {
      const raw = form.elements[name].value.trim();
      if (raw === '') { errors[name] = `Enter ${r.label.toLowerCase()}.`; continue; }
      const n = Number(raw);
      if (!Number.isFinite(n)) { errors[name] = `${r.label} must be a number.`; continue; }
      if (r.int && !Number.isInteger(n)) { errors[name] = `${r.label} must be a whole number.`; continue; }
      if (r.min !== undefined && n < r.min) { errors[name] = `${r.label} must be at least ${r.min}.`; continue; }
      if (r.max !== undefined && n > r.max) { errors[name] = `${r.label} must be ${r.max} or less.`; continue; }
    }
    for (const [name, msg] of Object.entries(CHOICES)) {
      if (!form.elements[name].value) errors[name] = msg;
    }
    return errors;
  }

  function showErrors(errors) {
    clearErrors();
    let first = null;
    for (const [name, msg] of Object.entries(errors)) {
      const field = $(`[data-field="${name}"]`);
      const out = $(`[data-err="${name}"]`);
      if (!field || !out) continue;
      field.classList.add('invalid');
      out.textContent = msg;
      void field.offsetWidth;
      field.classList.add('nudge');
      if (!first) first = field;
    }
    if (first) {
      const target = $('input, select', first);
      first.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      if (target) target.focus({ preventScroll: true });
    }
  }

  function clearErrors(name) {
    const fields = name ? $$(`[data-field="${name}"]`) : $$('[data-field]');
    fields.forEach((f) => {
      f.classList.remove('invalid', 'nudge');
      const out = $('.err', f);
      if (out) out.textContent = '';
    });
  }

  function showBanner(msg) { banner.textContent = msg; banner.hidden = false; }
  function hideBanner() { banner.hidden = true; banner.textContent = ''; }

  /* ---------- loan vs income readout ---------- */
  function updateShare() {
    const income = parseFloat(form.elements.person_income.value);
    const amount = parseFloat(form.elements.loan_amnt.value);
    if (income > 0 && amount >= 0) {
      const r = amount / income;
      shareVal.textContent = `${Math.round(r * 100)}%`;
      shareFill.style.width = `${Math.min(r, 1) * 100}%`;
      share.dataset.level = r > 0.4 ? 'high' : r > 0.2 ? 'mid' : 'low';
    } else {
      shareVal.textContent = '--';
      shareFill.style.width = '0';
      share.dataset.level = 'none';
    }
  }

  /* ---------- stage state ---------- */
  function setState(state) { stage.dataset.state = state; }

  function resetStage() {
    cancelCount();
    stage.classList.remove('stale');
    setState('idle');
    level.style.transform = `translateY(${LEVEL_EMPTY}px)`;
    pctNum.textContent = '--';
    chip.textContent = 'Waiting for an application';
    note.textContent = 'Fill in the application and select Assess risk.';
    dot.style.left = '0%';
  }

  function cancelCount() {
    if (countFrame) cancelAnimationFrame(countFrame);
    countFrame = null;
  }

  function countTo(target, duration = 1500) {
    cancelCount();
    if (reduceMotion) { pctNum.textContent = target.toFixed(1); return; }
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      pctNum.textContent = (target * eased).toFixed(1);
      if (t < 1) countFrame = requestAnimationFrame(tick);
    };
    countFrame = requestAnimationFrame(tick);
  }

  function showResult(data) {
    const p = clamp(Number(data.default_probability), 0, 1);
    const th = clamp(Number(data.threshold), 0, 1);
    const risky = Number(data.default_prediction) === 1;
    const thText = (th * 100).toFixed(1);

    stage.classList.remove('stale');
    setState(risky ? 'risk' : 'safe');

    // shield fills to the probability (top of shield ~8, bottom ~272)
    level.style.transform = `translateY(${272 - p * 264}px)`;

    // gauge
    gauge.style.setProperty('--th', `${th * 100}%`);
    tickLabel.textContent = `Cut-off ${thText}%`;
    requestAnimationFrame(() => { dot.style.left = `${p * 100}%`; });

    // numbers + words
    countTo(p * 100);
    chip.textContent = data.Result || (risky ? 'High Risk' : 'Low Risk');
    note.textContent = risky
      ? `The estimated default chance is above the ${thText}% cut-off. Review this application closely before approving it.`
      : `The estimated default chance is below the ${thText}% cut-off, so this application falls in the low-risk range.`;

    // one ring pulse
    ring.classList.remove('go');
    void ring.offsetWidth;
    ring.classList.add('go');
  }

  /* ---------- API ---------- */
  class ApiError extends Error {
    constructor(status, detail) { super(detail || `Request failed (${status})`); this.status = status; this.detail = detail; }
  }

  function buildPayload() {
    const f = form.elements;
    const income = parseFloat(f.person_income.value);
    const amount = parseFloat(f.loan_amnt.value);
    return {
      person_age: parseInt(f.person_age.value, 10),
      person_income: income,
      person_home_ownership: f.person_home_ownership.value,
      person_emp_length: parseFloat(f.person_emp_length.value),
      loan_intent: f.loan_intent.value,
      loan_grade: f.loan_grade.value,
      loan_amnt: amount,
      loan_int_rate: parseFloat(f.loan_int_rate.value),
      loan_percent_income: Math.round((amount / income) * 100) / 100,
      cb_person_default_on_file: f.cb_person_default_on_file.value,
      cb_person_cred_hist_length: parseInt(f.cb_person_cred_hist_length.value, 10),
    };
  }

  async function requestPrediction(payload) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        let detail = '';
        try {
          const j = await res.json();
          detail = Array.isArray(j.detail)
            ? j.detail.map((d) => `${(d.loc || []).slice(-1)[0]}: ${d.msg}`).join('; ')
            : (j.detail || '');
        } catch (_) { /* body was not JSON */ }
        throw new ApiError(res.status, detail);
      }
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function setBusy(on) {
    busy = on;
    submitBtn.disabled = on;
    submitBtn.classList.toggle('loading', on);
    btnLabel.textContent = on ? 'Assessing' : 'Assess risk';
  }

  /* ---------- submit ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    hideBanner();

    const errors = validate();
    if (Object.keys(errors).length) { showErrors(errors); return; }
    clearErrors();

    const payload = buildPayload();
    const started = performance.now();

    setBusy(true);
    cancelCount();
    stage.classList.remove('stale');
    level.style.transform = `translateY(${LEVEL_EMPTY}px)`;
    dot.style.left = '0%';
    pctNum.textContent = '--';
    chip.textContent = 'Assessing';
    note.textContent = 'Checking the application against the model.';
    setState('scanning');

    if (window.matchMedia('(max-width: 959px)').matches) {
      stage.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }

    const slowTimer = setTimeout(() => {
      note.textContent = 'Still working. The server may be waking up after a quiet period.';
    }, 6000);

    try {
      const data = await requestPrediction(payload);
      const remaining = MIN_SCAN_MS - (performance.now() - started);
      if (remaining > 0) await sleep(remaining);
      showResult(data);
    } catch (err) {
      resetStage();
      if (err.name === 'AbortError') {
        showBanner('The server took too long to respond. Try again in a moment.');
      } else if (err instanceof ApiError) {
        showBanner(err.status === 422
          ? `The server could not read this application. ${err.detail}`
          : `The server returned an error (${err.status}). ${err.detail}`.trim());
      } else {
        showBanner('Could not reach the CrediShield server. Check your connection and try again.');
      }
    } finally {
      clearTimeout(slowTimer);
      setBusy(false);
    }
  });

  /* ---------- live behaviour ---------- */
  form.addEventListener('input', (e) => {
    const name = e.target.name;
    if (name) clearErrors(name);
    if (name === 'person_income' || name === 'loan_amnt') updateShare();
    const s = stage.dataset.state;
    if (s === 'safe' || s === 'risk') {
      stage.classList.add('stale');
      note.textContent = 'You changed the application. Select Assess risk to update this result.';
    }
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    clearErrors();
    hideBanner();
    updateShare();
    resetStage();
  });

  /* ---------- example applications ---------- */
  const SAMPLES = {
    low: {
      person_age: 34, person_income: 85000, person_home_ownership: 'MORTGAGE',
      person_emp_length: 9, loan_intent: 'HOMEIMPROVEMENT', loan_grade: 'B',
      loan_amnt: 8000, loan_int_rate: 10.99, cb_person_default_on_file: 'N',
      cb_person_cred_hist_length: 10,
    },
    high: {
      person_age: 22, person_income: 24000, person_home_ownership: 'RENT',
      person_emp_length: 1, loan_intent: 'MEDICAL', loan_grade: 'E',
      loan_amnt: 15000, loan_int_rate: 17.5, cb_person_default_on_file: 'Y',
      cb_person_cred_hist_length: 2,
    },
  };

  $$('[data-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sample = SAMPLES[btn.dataset.sample];
      for (const [name, value] of Object.entries(sample)) form.elements[name].value = value;
      clearErrors();
      hideBanner();
      updateShare();
      const s = stage.dataset.state;
      if (s === 'safe' || s === 'risk') {
        stage.classList.add('stale');
        note.textContent = 'You changed the application. Select Assess risk to update this result.';
      }
    });
  });

  updateShare();
})();
