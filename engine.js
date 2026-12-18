// Pure logic: drawing sections, checking answers, scoring. No DOM. Loaded by
// app.js in the browser and by tests/engine.test.js in Node.
(function (root) {
  const TIMING = { // seconds, per the September 2023 test
    verbal: [{ n: 12, t: 18 * 60 }, { n: 15, t: 23 * 60 }],
    quant:  [{ n: 12, t: 21 * 60 }, { n: 15, t: 26 * 60 }],
    aw: 30 * 60,
  };
  // Type quotas per section, roughly the real mix. RC counts are questions, drawn by passage.
  const QUOTA = {
    verbal: { 12: { tc: 4, se: 3, rc: 5 }, 15: { tc: 5, se: 4, rc: 6 } },
    quant:  { 12: { qc: 4, mc: 4, mcm: 1, num: 3 }, 15: { qc: 5, mc: 5, mcm: 2, num: 3 } },
  };
  // Second-section pool: accuracy on section 1 at or above this goes to the hard pool.
  const HARD_THRESHOLD = 0.6;
  // Raw (0-27) to scaled estimate, hard pool; the easy pool is capped lower.
  // Recalibrated 6 Nov 2026 against POWERPREP Practice Test 2, the only real ETS scoring we have:
  // Quant 23/27 with a hard second section scored 162, Verbal 16/27 scored 154. The first table read
  // about 4 points high at those raws, because Quant loses roughly two points per miss near the top.
  // Still an estimate: two anchor points, the rest interpolated.
  const HARD = {
    quant:  [130,133,136,138,140,142,143,145,146,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,164,166,168,170],
    verbal: [130,133,135,137,139,141,142,144,145,146,147,148,149,150,152,153,154,155,157,158,159,161,162,164,165,167,168,170],
  };
  function scaled(raw, pool, section) {
    raw = Math.max(0, Math.min(27, raw));
    const h = (HARD[section] || HARD.quant)[raw];
    if (pool === "hard") return h;
    return raw >= 15 ? h - 5 : h - 3; // easy pool: ceiling ~165
  }

  function rng(seed) { // mulberry32, so a seed reproduces a draw
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // Weighted pick by difficulty: "mixed" favours 2, "hard" favours 3, "easy" favours 1.
  function weight(diff, pool) {
    if (pool === "hard") return { 1: 0.5, 2: 2, 3: 4 }[diff] || 1;
    if (pool === "easy") return { 1: 4, 2: 2, 3: 0.3 }[diff] || 1;
    return { 1: 1.5, 2: 2, 3: 1.5 }[diff] || 1;
  }
  function weightedTake(items, k, pool, rand, used) {
    const out = [];
    let cand = items.filter(q => !used.has(q.id));
    while (out.length < k && cand.length) {
      const total = cand.reduce((s, q) => s + weight(q.diff, pool), 0);
      let r = rand() * total, idx = 0;
      for (; idx < cand.length; idx++) { r -= weight(cand[idx].diff, pool); if (r <= 0) break; }
      const q = cand[Math.min(idx, cand.length - 1)];
      out.push(q); used.add(q.id); cand = cand.filter(c => c.id !== q.id);
    }
    return out;
  }
  // Draw one section of n questions from the pooled banks of one kind (quant or verbal).
  function drawSection(questions, passages, section, n, pool, rand, used, avoid) {
    avoid = avoid || new Set();
    const fresh = questions.filter(q => !avoid.has(q.id));
    const quota = Object.assign({}, QUOTA[section][n] || QUOTA[section][12]);
    const picked = [];
    if (quota.rc) {
      // pick passages whole until the rc quota is met
      const byP = {};
      fresh.filter(q => q.type === "rc" && !used.has(q.id)).forEach(q => (byP[q.passage] = byP[q.passage] || []).push(q));
      const pids = shuffle(Object.keys(byP), rand);
      let need = quota.rc;
      for (const pid of pids) {
        if (need <= 0) break;
        const qs = byP[pid].filter(q => !used.has(q.id)).slice(0, Math.min(3, need));
        qs.forEach(q => { picked.push(q); used.add(q.id); });
        need -= qs.length;
      }
      delete quota.rc;
    }
    for (const [type, k] of Object.entries(quota)) {
      picked.push(...weightedTake(fresh.filter(q => q.type === type), k, pool, rand, used));
    }
    // top up: first from unseen questions of any type, then from seen ones
    if (picked.length < n) picked.push(...weightedTake(fresh, n - picked.length, pool, rand, used));
    if (picked.length < n) picked.push(...weightedTake(questions, n - picked.length, pool, rand, used));
    // keep RC questions of one passage adjacent; QC first for quant
    const order = { qc: 0, mc: 1, mcm: 1, num: 1, tc: 0, se: 1, rc: 2 };
    picked.sort((a, b) => (order[a.type] - order[b.type]) || ((a.passage || "").localeCompare(b.passage || "")));
    return picked.slice(0, n);
  }

  // Reading-only drill: whole passages, unseen ones first, each passage's questions kept together.
  // n is a target, not a cap: the last passage is finished rather than cut off mid-way.
  function drawReading(questions, n, rand, avoid) {
    avoid = avoid || new Set();
    const rc = questions.filter(q => q.type === "rc");
    const picked = [], have = new Set();
    // First pass: unseen questions. Second pass, only if still short: whatever is left, seen included.
    for (const pass of [q => !avoid.has(q.id), () => true]) {
      const byP = {};
      rc.filter(q => pass(q) && !have.has(q.id)).forEach(q => (byP[q.passage] = byP[q.passage] || []).push(q));
      for (const pid of shuffle(Object.keys(byP), rand)) {
        if (picked.length >= n) break;
        byP[pid].forEach(q => { picked.push(q); have.add(q.id); });
      }
    }
    return picked;
  }

  function normNum(s) {
    if (s == null) return NaN;
    s = String(s).trim().replace(/,/g, "").replace(/−/g, "-").replace(/%$/, "").trim();
    if (!s) return NaN;
    const m = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    return Number(s);
  }
  function sameSet(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    const x = a.slice().sort(), y = b.slice().sort();
    return x.every((v, i) => v === y[i]);
  }
  // response shapes: qc/mc/rc: "B"; mcm/se/tc: ["B","E"]; num: "5/14"
  function isCorrect(q, resp) {
    if (resp == null || resp === "" || (Array.isArray(resp) && !resp.length)) return false;
    switch (q.type) {
      case "qc": case "mc": case "rc":
        if (Array.isArray(q.answer)) return Array.isArray(resp) && sameSet(resp.map(s => String(s).toUpperCase()), q.answer);
        return String(resp).toUpperCase() === q.answer;
      case "mcm": case "se": case "tc": return sameSet(resp.map(s => String(s).toUpperCase()), q.answer);
      case "num": { const v = normNum(resp); return q.answer.some(a => Math.abs(v - a) <= Math.max(1e-6, Math.abs(a) * 0.005)); }
    }
    return false;
  }
  function scoreSection(qs, responses) {
    let correct = 0;
    const detail = qs.map((q, i) => { const ok = isCorrect(q, responses[i]); if (ok) correct++; return ok; });
    return { correct, n: qs.length, detail };
  }
  // Full adaptive run for one measure: returns both sections, pool, raw, scaled.
  function planRun(bank, section, seed, avoid) {
    const rand = rng(seed || Date.now());
    const used = new Set();
    const s1 = drawSection(bank.questions, bank.passages, section, TIMING[section][0].n, "mixed", rand, used, avoid);
    return { rand, used, s1, avoid };
  }
  function planSecond(bank, section, s1Result, state) {
    const pool = (s1Result.correct / s1Result.n) >= HARD_THRESHOLD ? "hard" : "easy";
    const s2 = drawSection(bank.questions, bank.passages, section, TIMING[section][1].n, pool, state.rand, state.used, state.avoid);
    return { pool, s2 };
  }
  function finalScore(s1Result, s2Result, pool, section) {
    const raw = s1Result.correct + s2Result.correct;
    return { raw, scaled: scaled(raw, pool, section), pool };
  }
  function need(section) { const a = QUOTA[section][12], b = QUOTA[section][15]; const out = {}; for (const k of Object.keys(a)) out[k] = (a[k] || 0) + (b[k] || 0); return out; }
  function availability(questions, avoid, section) {
    const unseen = questions.filter(q => !avoid.has(q.id));
    const byType = {}; unseen.forEach(q => byType[q.type] = (byType[q.type] || 0) + 1);
    const req = need(section); const short = [];
    for (const [t, k] of Object.entries(req)) if ((byType[t] || 0) < k) short.push(`${t}: ${byType[t] || 0} unseen of ${k} needed`);
    return { total: questions.length, unseen: unseen.length, byType, need: req, ok: short.length === 0, short };
  }
  const api = { availability, need, TIMING, QUOTA, HARD_THRESHOLD, scaled, rng, drawSection, drawReading, isCorrect, scoreSection, planRun, planSecond, finalScore, normNum };
  if (typeof module !== "undefined") module.exports = api; else root.GRE = api;
})(typeof window !== "undefined" ? window : globalThis);
