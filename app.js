// DOM layer. State machine: home -> (aw) -> s1 -> s2 -> results. Practice mode: one section, immediate feedback optional.
(function () {
  const G = window.GRE;
  const $ = s => document.querySelector(s);
  const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (v == null) continue; if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "html") e.innerHTML = v; else e.setAttribute(k, v); } for (const k of kids) if (k != null) e.append(k); return e; };
  const banks = window.GRE_BANKS || [];
  const LOG_KEY = "gre-sim-log", SEEN_KEY = "gre-sim-seen";
  const seen = () => new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"));
  const markSeen = ids => { const st = seen(); ids.forEach(i => st.add(i)); localStorage.setItem(SEEN_KEY, JSON.stringify([...st])); };
  let S = {}; // session state

  function pooled(section, names) {
    const sel = banks.filter(b => b.section === section && names.includes(b.name));
    const questions = [], passages = {};
    sel.forEach(b => { b.questions.forEach(q => questions.push(Object.assign({ bank: b.name }, q))); Object.assign(passages, b.passages); });
    return { questions, passages };
  }
  function fmt(sec) { const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${s.toString().padStart(2, "0")}`; }
  // The top chrome is the exam's: a slate band (title, counter, clock) and, during a section, a toolbar row under it.
  function setHeader(bandKids, toolbarKids) {
    const header = $("header"); header.innerHTML = "";
    header.append(el("div", { class: "band" }, ...bandKids));
    if (toolbarKids) header.append(el("div", { class: "toolbar" }, ...toolbarKids));
  }

  // ---------- home ----------
  function home() {
    S = {};
    const c = $("#calc"); if (c) c.remove(); document.body.classList.remove("calc-open");
    const main = $("main"); main.innerHTML = "";
    const quantBanks = banks.filter(b => b.section === "quant"), verbalBanks = banks.filter(b => b.section === "verbal");
    const sn = seen();
    const bankList = (bs) => el("div", { class: "banks" }, ...bs.map(b => {
      const unseen = b.questions.filter(q => !sn.has(q.id)).length;
      return el("label", {}, el("input", { type: "checkbox", checked: "", value: b.name, "data-sec": b.section, onchange: refreshAvail }), el("span", {}, b.name), el("span", { class: "count" }, `${unseen} of ${b.questions.length} unseen`));
    }));
    const availBox = el("div", { class: "avail", id: "avail" });
    function refreshAvail() {
      availBox.innerHTML = "";
      for (const sec of ["quant", "verbal"]) {
        const pool = pooled(sec, selectedBanks(sec));
        const av = G.availability(pool.questions, sn, sec);
        const types = Object.entries(av.need).map(([t, k]) => `${t} ${av.byType[t] || 0}/${k}`).join(", ");
        availBox.append(el("div", {}, el("b", {}, sec === "quant" ? "Quant" : "Verbal"), ` ${av.unseen} unseen of ${av.total}. Two sections need ${types}. `, el("span", { class: av.ok ? "ok" : "bad" }, av.ok ? "No repeats needed." : "Short: " + av.short.join("; ") + ". Repeats will be used, or run practice mode.")));
      }
      const rc = pooled("verbal", selectedBanks("verbal")).questions.filter(q => q.type === "rc" && !sn.has(q.id));
      availBox.append(el("div", {}, el("b", {}, "Reading only"), ` ${rc.length} unseen reading questions in ${new Set(rc.map(q => q.passage)).size} passages.`));
    }
    const timeScale = el("select", {}, ...[["1", "Standard time"], ["1.25", "+25% time"], ["1.5", "+50% time"], ["0", "Untimed"]].map(([v, t]) => el("option", { value: v }, t)));
    const mode = el("select", {}, ...[["full", "Full test: essay, Verbal x2, Quant x2 (adaptive)"], ["noessay", "Verbal x2 then Quant x2, no essay (adaptive)"], ["verbal", "Verbal only, two adaptive sections"], ["quant", "Quant only, two adaptive sections"], ["reading", "Reading only: whole passages, reading questions only"], ["practice", "Practice: one section, immediate feedback"]].map(([v, t]) => el("option", { value: v }, t)));
    const practiceSec = el("select", {}, el("option", { value: "quant" }, "Quant"), el("option", { value: "verbal" }, "Verbal"));
    const practiceN = el("input", { type: "number", value: "15", min: "5", max: "40" });
    const seed = el("input", { type: "number", placeholder: "Optional" });
    const field = (label, ...ctl) => el("label", { class: "field" }, el("span", {}, label), ...ctl);
    // Start lives in the toolbar row, as the exam's Continue does, so it never scrolls out of reach under the bank lists.
    setHeader([el("span", { class: "title" }, "GRE simulator")],
      [el("button", { onclick: showLog }, "Results log"), el("span", { class: "grow" }), el("button", { class: "primary", onclick: () => start(mode.value, timeScale.value, practiceSec.value, +practiceN.value, seed.value) }, "Start")]);
    main.append(
      el("div", { class: "panel narrow" }, el("h2", {}, "Start a run"),
        el("p", { class: "small", style: "margin-top:6px" }, "Verbal 12 then 15 questions (18 and 23 minutes), Quant 12 then 15 (21 and 26 minutes), essay 30 minutes. The second section of each measure comes from a harder pool if you score 60% or more on the first, otherwise an easier one, and the scaled estimate depends on the pool. No negative marking; mark and skip freely within a section."),
        el("div", { class: "setup" },
          field("Mode", mode),
          field("Practice section", practiceSec),
          field("Time", timeScale),
          el("label", { class: "field inline" }, el("span", {}, "Questions"), practiceN, el("span", { class: "small" }, "practice and reading runs")),
          field("Seed", seed)),
        el("h3", {}, "Quant banks"), bankList(quantBanks),
        el("h3", {}, "Verbal banks"), bankList(verbalBanks),
        el("h3", {}, "Unseen questions"), availBox,
        el("p", { class: "small", style: "margin:16px 0 0" }, "Banks live in banks-md/*.md; run python3 tools/md2bank.py after editing. A seed repeats a draw exactly.")
      ));
    refreshAvail();
  }
  function selectedBanks(section) { return [...document.querySelectorAll(`input[type=checkbox][data-sec=${section}]:checked`)].map(i => i.value); }

  // ---------- run orchestration ----------
  function start(mode, scale, pSec, pN, seedStr) {
    const seed = seedStr ? +seedStr : Date.now() % 1e9;
    S = { mode, scale: +scale, seed, started: new Date().toISOString(), measures: [], responses: {}, times: {}, marks: {} };
    const plan = [];
    if (mode === "full") plan.push("aw", "verbal", "quant");
    else if (mode === "noessay") plan.push("verbal", "quant");
    else if (mode === "practice") plan.push("practice:" + pSec + ":" + pN);
    else if (mode === "reading") plan.push("reading:" + pN);
    else plan.push(mode);
    S.plan = plan; S.step = 0;
    S.quantNames = selectedBanks("quant"); S.verbalNames = selectedBanks("verbal");
    S.seen = seen();
    const measures = plan.filter(p => p === "quant" || p === "verbal");
    const problems = measures.map(sec => G.availability(pooled(sec, sec === "quant" ? S.quantNames : S.verbalNames).questions, S.seen, sec)).filter(av => !av.ok);
    if (problems.length && !confirm("Not enough unseen questions to fill both sections without repeats:\n" + problems.map(p => p.short.join("; ")).join("\n") + "\n\nContinue with repeats? (Cancel to go back; practice mode or a new bank avoids this.)")) return;
    nextStep();
  }
  function nextStep() {
    const step = S.plan[S.step++];
    if (!step) return results();
    if (step === "aw") return essay();
    if (step.startsWith("reading")) return reading(+step.split(":")[1]);
    if (step.startsWith("practice")) { const [, sec, n] = step.split(":"); return practice(sec, +n); }
    runMeasure(step);
  }
  function runMeasure(section) {
    const bank = pooled(section, section === "quant" ? S.quantNames : S.verbalNames);
    if (bank.questions.length < 27) { alert(`Need at least 27 ${section} questions across the selected banks; have ${bank.questions.length}.`); return home(); }
    const st = G.planRun(bank, section, S.seed + (section === "quant" ? 1 : 2), S.seen);
    const m = { section, bank, state: st, sections: [] };
    S.measures.push(m);
    runSection(m, st.s1, G.TIMING[section][0].t, 1, (resp, times, marks) => {
      const r1 = G.scoreSection(st.s1, resp);
      markSeen(st.s1.map(q => q.id));
      m.sections.push({ qs: st.s1, resp, times, marks, result: r1, pool: "mixed" });
      const { pool, s2 } = G.planSecond(bank, section, r1, st);
      runSection(m, s2, G.TIMING[section][1].t, 2, (resp2, times2, marks2) => {
        const r2 = G.scoreSection(s2, resp2);
        markSeen(s2.map(q => q.id));
        m.sections.push({ qs: s2, resp: resp2, times: times2, marks: marks2, result: r2, pool });
        m.final = G.finalScore(r1, r2, pool, section);
        nextStep();
      });
    });
  }

  // ---------- section runner ----------
  function runSection(m, qs, seconds, idx, done) {
    const resp = qs.map(() => null), times = qs.map(() => 0), marks = qs.map(() => false);
    let cur = 0, left = Math.round(seconds * (S.scale || 0)), timed = S.scale > 0, tick = null, lastT = Date.now(), reviewing = false;
    const sectionName = { quant: "Quantitative Reasoning", verbal: "Verbal Reasoning" }[m.section] || m.section;
    const title = el("span", { class: "title" }, m.title ? `${m.title[0] + m.title.slice(1).toLowerCase()}, ${qs.length} questions` : `${sectionName}, section ${idx} of 2`);
    const counter = el("span", { class: "counter" });
    const timer = el("span", { class: "timer" + (timed ? "" : " untimed") });
    const hideBtn = el("button", { onclick: () => { timer.hidden = !timer.hidden; hideBtn.textContent = timer.hidden ? "Show time" : "Hide time"; } }, "Hide time");
    const calcBtn = m.section === "quant" ? el("button", { onclick: toggleCalc }, "Calculator") : null;
    const toolbar = el("div", { class: "toolbar" });
    const header = $("header"); header.innerHTML = "";
    header.append(el("div", { class: "band" }, title, el("span", { class: "grow" }), counter, el("span", { class: "grow" }), calcBtn, timer, hideBtn), toolbar);
    function tock() { const now = Date.now(); times[cur] += (now - lastT) / 1000; lastT = now; if (timed) { left--; timer.textContent = fmt(Math.max(0, left)); if (left <= 0) finish(); } else timer.textContent = "Untimed"; }
    tick = setInterval(tock, 1000); tock();
    function finish() { clearInterval(tick); $("#calc") && ($("#calc").hidden = true); document.body.classList.remove("calc-open"); done(resp, times, marks); }
    const answered = i => !(resp[i] == null || (Array.isArray(resp[i]) && !resp[i].length) || resp[i] === "");
    function render() {
      reviewing = false;
      const q = qs[cur]; counter.textContent = `Question ${cur + 1} of ${qs.length}`;
      markSeen([q.id]);
      toolbar.innerHTML = "";
      toolbar.append(
        el("button", { onclick: () => { marks[cur] = !marks[cur]; render(); }, class: marks[cur] ? "marked" : "" }, marks[cur] ? "Marked" : "Mark"),
        el("button", { onclick: review }, "Review"),
        el("span", { class: "grow" }),
        el("button", { onclick: () => { if (cur > 0) { cur--; render(); } }, ...(cur === 0 ? { disabled: "" } : {}) }, "Back"),
        cur < qs.length - 1 ? el("button", { class: "primary", onclick: () => { cur++; render(); } }, "Next") : el("button", { class: "primary", onclick: () => { if (confirm("End this section? You cannot return to it.")) finish(); else review(); } }, "End section"));
      const main = $("main"); main.innerHTML = "";
      main.append(el("div", { class: "panel" }, questionView(q, m.bank.passages, resp[cur], v => { resp[cur] = v; })));
      window.scrollTo(0, 0);
    }
    // The exam's review screen: every question as a cell, its status under the number. Click a cell to go there.
    function review() {
      reviewing = true;
      counter.textContent = `Review, ${qs.length} questions`;
      toolbar.innerHTML = "";
      toolbar.append(el("button", { onclick: render }, "Return to question"), el("span", { class: "grow" }), el("button", { class: "primary", onclick: () => { if (confirm("End this section? You cannot return to it.")) finish(); } }, "End section"));
      const left = qs.filter((_, i) => !answered(i)).length, markedN = marks.filter(Boolean).length;
      const cells = qs.map((q, i) => el("button", { type: "button", class: "cell" + (i === cur ? " current" : "") + (marks[i] ? " marked" : "") + (answered(i) ? "" : " unanswered"), onclick: () => { cur = i; render(); } },
        el("b", {}, String(i + 1)), el("span", {}, marks[i] ? "Marked" : answered(i) ? "Answered" : "Not answered")));
      const main = $("main"); main.innerHTML = "";
      main.append(el("div", { class: "panel" }, el("h2", {}, "Review"),
        el("p", { class: "small", style: "margin-top:6px" }, `${qs.length - left} answered, ${left} not answered, ${markedN} marked. Select a question to return to it.`),
        el("div", { class: "grid" }, ...cells)));
      window.scrollTo(0, 0);
    }
    render();
  }
  function typeName(t) { return { qc: "Quantitative comparison", mc: "Multiple choice", mcm: "Select all that apply", num: "Numeric entry", tc: "Text completion", se: "Sentence equivalence", rc: "Reading" }[t] || t; }

  // ---------- question view ----------
  function questionView(q, passages, value, set) {
    const wrap = el("div");
    const multi = q.type === "rc" && Array.isArray(q.answer); // reading select-all
    const instr = { qc: "Compare Quantity A and Quantity B. Select A if A is greater, B if B is greater, C if equal, D if the relationship cannot be determined.", mc: "Select one answer.", mcm: "Select all that apply.", num: "Enter a number. Fractions like 5/14 and decimals are accepted.", tc: "Select one word for each blank.", se: "Select exactly two answers that produce sentences alike in meaning.", rc: multi ? "Select all that apply." : "Select one answer." }[q.type];
    const qbox = el("div");
    qbox.append(el("p", { class: "instr" }, instr));
    if (q.type === "qc") qbox.append(el("div", { class: "stem" }, q.stem), el("div", { class: "qc" }, el("div", {}, el("h4", {}, "Quantity A"), q.qa), el("div", {}, el("h4", {}, "Quantity B"), q.qb)));
    else qbox.append(el("div", { class: "stem" }, q.stem));
    if (q.type === "qc") {
      qbox.append(radio([["A", "Quantity A is greater."], ["B", "Quantity B is greater."], ["C", "The two quantities are equal."], ["D", "The relationship cannot be determined from the information given."]], value, set));
    } else if (q.type === "mc" || (q.type === "rc" && !multi)) {
      qbox.append(radio(q.options.map(o => [o.key, o.text]), value, set));
    } else if (q.type === "mcm" || q.type === "se" || multi) {
      qbox.append(checks(q.options.map(o => [o.key, o.text]), value || [], set, q.type === "se" ? 2 : 0));
    } else if (q.type === "num") {
      const inp = el("input", { class: "num", type: "text", value: value || "", oninput: e => set(e.target.value) });
      qbox.append(inp); setTimeout(() => inp.focus(), 0);
    } else if (q.type === "tc") {
      const v = (value || q.blanks.map(() => null)).slice();
      q.blanks.forEach((opts, bi) => {
        const b = el("div", { class: "blank" }, el("h4", {}, `Blank (${["i", "ii", "iii"][bi]})`));
        b.append(radio(opts.map(o => [o.key, o.text]), v[bi], k => { v[bi] = k; set(v.slice()); }, `b${bi}`));
        qbox.append(b);
      });
    }
    if (q.passage) {
      wrap.append(el("div", { class: "split" }, passageView(passages[q.passage] || ""), qbox));
    } else wrap.append(qbox);
    return wrap;
  }
  function passageView(text) {
    const box = el("div", { class: "passage" });
    const lines = (text || "").split("\n");
    let i = 0;
    while (i < lines.length) {
      if (/^\|/.test(lines[i])) {
        const rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) { if (!/^\|\s*-{2,}/.test(lines[i])) rows.push(lines[i].replace(/^\||\|$/g, "").split("|").map(c => c.trim())); i++; }
        const t = el("table", {});
        rows.forEach((r, ri) => t.append(el("tr", {}, ...r.map(c => el(ri === 0 ? "th" : "td", {}, c)))));
        box.append(t);
      } else { box.append(el("p", {}, lines[i])); i++; }
    }
    return box;
  }
  // Options are drawn like the exam's: the letter in a circle (square for select-all), the native input kept for the keyboard.
  function radio(items, value, set, name) {
    const n = name || "r" + Math.random().toString(36).slice(2);
    const box = el("div", { class: "opts" });
    items.forEach(([k, t]) => box.append(el("label", {}, el("input", { type: "radio", name: n, value: k, ...(value === k ? { checked: "" } : {}), onchange: () => set(k) }), el("span", { class: "key", "aria-hidden": "true" }, k), el("span", {}, t))));
    return box;
  }
  function checks(items, value, set, max) {
    const box = el("div", { class: "opts" });
    const cur = new Set(value);
    items.forEach(([k, t]) => box.append(el("label", {}, el("input", { type: "checkbox", value: k, ...(cur.has(k) ? { checked: "" } : {}), onchange: e => { if (e.target.checked) { if (max && cur.size >= max) { e.target.checked = false; return; } cur.add(k); } else cur.delete(k); set([...cur]); } }), el("span", { class: "key", "aria-hidden": "true" }, k), el("span", {}, t))));
    return box;
  }

  // ---------- calculator ----------
  function toggleCalc() {
    let c = $("#calc");
    if (!c) {
      c = el("div", { id: "calc" });
      const disp = el("input", { type: "text", readonly: "" });
      const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "√", "+", "(", ")", "C", "="];
      const grid = el("div", { class: "keys" });
      let expr = "";
      const show = () => { disp.value = expr || "0"; };
      keys.forEach(k => grid.append(el("button", { onclick: () => {
        if (k === "C") expr = "";
        else if (k === "=") { try { const js = expr.replace(/÷/g, "/").replace(/×/g, "*").replace(/−/g, "-").replace(/√\(?([\d.]+)\)?/g, "Math.sqrt($1)"); if (!/^[\d.+\-*/()\sMathsqr]+$/.test(js)) throw 0; const v = Function("return (" + js + ")")(); expr = String(Math.round(v * 1e8) / 1e8); } catch { expr = "Error"; } }
        else { if (expr === "Error") expr = ""; expr += k; }
        show(); } }, k)));
      c.append(disp, grid); document.body.append(c); show();
    } else c.hidden = !c.hidden;
    document.body.classList.toggle("calc-open", !c.hidden);
  }

  // ---------- essay ----------
  function essay() {
    const prompts = [
      "As people rely more and more on technology to solve problems, the ability of humans to think for themselves will surely deteriorate.",
      "Governments should place few, if any, restrictions on scientific research and development.",
      "Universities should require every student to take a substantial number of courses outside the student's field of study.",
      "The best way to teach is to praise positive actions and ignore negative ones.",
      "In any field of inquiry, the beginner is more likely than the expert to make important contributions.",
    ];
    const p = prompts[S.seed % prompts.length];
    let left = Math.round(G.TIMING.aw * (S.scale || 0)), timed = S.scale > 0;
    const timer = el("span", { class: "timer" + (timed ? "" : " untimed") });
    const ta = el("textarea", { class: "essay", spellcheck: "false", "aria-label": "Your response" });
    const wc = el("span", { class: "small num" }, "0 words");
    ta.addEventListener("input", () => { wc.textContent = ta.value.trim().split(/\s+/).filter(Boolean).length + " words"; });
    const finish = () => { clearInterval(t); S.essay = { prompt: p, text: ta.value, seconds: Math.round(G.TIMING.aw * (S.scale || 0)) - left }; nextStep(); };
    setHeader([el("span", { class: "title" }, "Analytical Writing, Analyze an Issue"), el("span", { class: "grow" }), timer],
      [wc, el("span", { class: "grow" }), el("button", { class: "primary", onclick: () => confirm("Submit the essay and continue?") && finish() }, "Continue")]);
    const main = $("main"); main.innerHTML = "";
    main.append(el("div", { class: "panel" }, el("p", { style: "font-weight:600;max-width:75ch" }, p), el("p", { class: "small", style: "max-width:75ch" }, "Write a response in which you discuss the extent to which you agree or disagree with the statement and explain your reasoning. Consider ways in which the statement might or might not hold true and explain how these considerations shape your position."), ta));
    const t = setInterval(() => { if (timed) { left--; timer.textContent = fmt(Math.max(0, left)); if (left <= 0) finish(); } else timer.textContent = "Untimed"; }, 1000);
    timer.textContent = timed ? fmt(left) : "Untimed";
    setTimeout(() => ta.focus(), 0);
  }

  // ---------- practice ----------
  function practice(section, n) {
    const bank = pooled(section, section === "quant" ? S.quantNames : S.verbalNames);
    const rand = G.rng(S.seed), used = new Set();
    const qs = G.drawSection(bank.questions, bank.passages, section, Math.min(n, 15), "mixed", rand, used, S.seen);
    while (qs.length < n && used.size < bank.questions.length) qs.push(...G.drawSection(bank.questions, bank.passages, section, Math.min(15, n - qs.length), "mixed", rand, used, S.seen));
    const m = { section, title: "PRACTICE", bank, sections: [] };
    S.measures.push(m);
    const perQ = section === "quant" ? 105 : 90;
    runSection(m, qs, qs.length * perQ, 1, (resp, times, marks) => {
      const r = G.scoreSection(qs, resp);
      markSeen(qs.map(q => q.id));
      m.sections.push({ qs, resp, times, marks, result: r, pool: "practice" });
      m.final = { raw: r.correct, scaled: null, pool: "practice" };
      nextStep();
    });
  }

  // ---------- reading only ----------
  // Reading is where most Verbal points were lost on POWERPREP 2, so this mode drills it alone:
  // whole passages, 105 seconds a question (reading the passage is part of the cost).
  function reading(n) {
    const bank = pooled("verbal", S.verbalNames);
    const qs = G.drawReading(bank.questions, n, G.rng(S.seed), S.seen);
    if (!qs.length) { alert("No reading questions in the selected Verbal banks."); return home(); }
    const m = { section: "verbal", title: "READING", bank, sections: [] };
    S.measures.push(m);
    runSection(m, qs, qs.length * 105, 1, (resp, times, marks) => {
      const r = G.scoreSection(qs, resp);
      markSeen(qs.map(q => q.id));
      m.sections.push({ qs, resp, times, marks, result: r, pool: "reading" });
      m.final = { raw: r.correct, scaled: null, pool: "reading" };
      nextStep();
    });
  }

  // ---------- results ----------
  function results() {
    const main = $("main"); main.innerHTML = "";
    const record = { started: S.started, mode: S.mode, seed: S.seed, scale: S.scale, measures: [], essay: S.essay || null, tags: {} };
    const save = () => { const log = JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); log.push(record); localStorage.setItem(LOG_KEY, JSON.stringify(log)); alert("Saved to the results log in this browser."); };
    const sectionName = { quant: "Quantitative Reasoning", verbal: "Verbal Reasoning" };
    for (const m of S.measures) {
      const panel = el("div", { class: "panel" });
      const f = m.final || {};
      const total = m.sections.reduce((n, sec) => n + sec.qs.length, 0);
      panel.append(el("h2", {}, m.title ? "Reading" : sectionName[m.section] || m.section),
        el("div", { class: "scoreline" }, el("span", { class: "score" }, f.scaled ? String(f.scaled) : `${f.raw} of ${total}`, el("small", {}, f.scaled ? "estimate" : "correct")),
          el("span", { class: "small" }, f.pool === "practice" ? "Practice mode, no scaled score." : f.pool === "reading" ? "Reading only, no scaled score." : `Raw ${f.raw} of 27. Second section drawn from the ${f.pool} pool. Scaled scores are an estimate anchored on POWERPREP Practice Test 2; ETS does not publish the conversion.`)));
      // the map of the run: the review grid again, now coloured by result; a cell jumps to its row below
      const cells = [], rows = [];
      m.sections.forEach((sec, si) => sec.qs.forEach((q, i) => {
        const ok = sec.result.detail[i], n = cells.length + 1;
        cells.push(el("button", { type: "button", class: "cell " + (ok ? "right" : "wrong"), onclick: () => { const r = rows[n - 1]; r.scrollIntoView({ block: "center" }); } },
          el("b", {}, String(n)), el("span", {}, (ok ? "Right" : "Wrong") + (sec.marks[i] ? ", marked" : ""))));
      }));
      panel.append(el("div", { class: "grid" }, ...cells),
        el("div", { class: "legend" }, el("span", {}, el("i", { class: "right" }), "right"), el("span", {}, el("i", { class: "wrong" }), "wrong")));
      // breakdown by type and topic
      const byType = {}, byTopic = {};
      m.sections.forEach(sec => sec.qs.forEach((q, i) => { const ok = sec.result.detail[i]; const t = byType[q.type] = byType[q.type] || { n: 0, c: 0 }; t.n++; if (ok) t.c++; const tp = byTopic[q.topic || "untagged"] = byTopic[q.topic || "untagged"] || { n: 0, c: 0 }; tp.n++; if (ok) tp.c++; }));
      const tbl = (obj, label, name) => el("table", {}, el("tr", {}, el("th", {}, label), el("th", { class: "n" }, "Right"), el("th", { class: "n" }, "Of")), ...Object.entries(obj).map(([k, v]) => el("tr", {}, el("td", {}, name(k)), el("td", { class: "n" }, String(v.c)), el("td", { class: "n" }, String(v.n)))));
      panel.append(el("h3", {}, "Breakdown"), el("div", { class: "two" }, tbl(byType, "By type", typeName), tbl(byTopic, "By topic", k => k)));
      // per-question table with tagging
      let n = 0;
      m.sections.forEach((sec, si) => sec.qs.forEach((q, i) => {
        const ok = sec.result.detail[i]; n++;
        const key = `${m.section}-${si}-${q.id}`;
        const tag = el("select", { class: "tag", "aria-label": "Tag this question", onchange: e => { record.tags[key] = e.target.value; } }, ...["", "concept", "slip", "one-case", "misread-direction", "vocab", "rushed", "unsure-but-right"].map(v => el("option", { value: v }, v || "Tag")));
        rows.push(el("tr", { class: ok ? "" : "bad" }, el("td", { class: "n" }, String(n)), el("td", {}, typeName(q.type) + (q.topic ? ", " + q.topic : "") + ", d" + q.diff), el("td", {}, fmtAns(q, sec.resp[i])), el("td", {}, fmtAns(q, q.answer)), el("td", {}, ok ? el("span", { class: "ok" }, "Right") : el("span", { class: "bad" }, "Wrong")), el("td", { class: "n" }, Math.round(sec.times[i]) + " s" + (sec.marks[i] ? ", M" : "")), el("td", { class: "tag" }, tag), el("td", { class: "small" }, ok ? "" : q.explain)));
        record.measures.push({ section: m.section, part: si + 1, pool: sec.pool, id: q.id, bank: q.bank, type: q.type, diff: q.diff, topic: q.topic, correct: ok, seconds: Math.round(sec.times[i]), response: sec.resp[i], answer: q.answer });
      }));
      panel.append(el("h3", {}, "Every question"), el("table", {}, el("tr", {}, el("th", { class: "n" }, "#"), el("th", {}, "Type"), el("th", {}, "You"), el("th", {}, "Key"), el("th", {}, "Result"), el("th", { class: "n" }, "Time"), el("th", {}, "Tag"), el("th", {}, "Explanation")), ...rows));
      record["score_" + m.section] = f;
      main.append(panel);
    }
    if (S.essay) main.append(el("div", { class: "panel" }, el("h2", {}, "Essay"), el("p", { class: "small", style: "margin-top:6px;max-width:75ch" }, "Not auto-scored. Rubric: 4 = clear position, adequate development with relevant examples, generally organised, adequate control with some errors; 5 = well-chosen examples and clear logical flow; 6 = insight and precise, varied language."), el("p", { style: "font-weight:600;max-width:75ch" }, S.essay.prompt), el("pre", { class: "essay-text" }, S.essay.text)));
    const report = () => {
      const lines = [`# GRE sim run ${S.started.slice(0, 16).replace("T", " ")}`, `mode: ${S.mode}, seed: ${S.seed}, time scale: ${S.scale}`, ""];
      for (const m of S.measures) {
        const f = m.final || {};
        lines.push(`## ${m.section}: ${f.scaled ? f.scaled + " est" : f.raw + " correct"} (raw ${f.raw}, pool ${f.pool})`, "", "| sec.q | id | type | topic | diff | result | secs | you | key | tag |", "|---|---|---|---|---|---|---|---|---|---|");
        m.sections.forEach((sec, si) => sec.qs.forEach((q, i) => {
          const key = `${m.section}-${si}-${q.id}`;
          lines.push(`| ${si + 1}.${i + 1} | ${q.id} | ${q.type} | ${q.topic} | ${q.diff} | ${sec.result.detail[i] ? "ok" : "WRONG"} | ${Math.round(sec.times[i])} | ${fmtAns(q, sec.resp[i])} | ${fmtAns(q, q.answer)} | ${record.tags[key] || ""} |`);
        }));
        lines.push("");
      }
      if (S.essay) lines.push("## essay", "", S.essay.prompt, "", S.essay.text, "");
      return lines.join("\n");
    };
    const copyReport = () => { const t = report(); navigator.clipboard.writeText(t).then(() => alert("Report copied. Paste it into the chat for feedback."), () => { const a = el("a", { href: "data:text/markdown;charset=utf-8," + encodeURIComponent(t), download: "gre-report.md" }); document.body.append(a); a.click(); a.remove(); }); };
    const dl = () => { const a = el("a", { href: "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(record, null, 2)), download: `gre-${S.started.slice(0, 19).replace(/[:T]/g, "-")}.json` }); document.body.append(a); a.click(); a.remove(); };
    setHeader([el("span", { class: "title" }, "Results"), el("span", { class: "grow" }), el("button", { onclick: home }, "Home")],
      [el("span", { class: "small" }, "Tag each miss before saving; tags go into the log and the report."), el("span", { class: "grow" }), el("button", { onclick: copyReport }, "Copy report for feedback"), el("button", { onclick: dl }, "Download JSON"), el("button", { class: "primary", onclick: save }, "Save to log")]);
    window.scrollTo(0, 0);
  }
  function fmtAns(q, a) { if (a == null) return "—"; if (Array.isArray(a)) return q.type === "num" ? a.map(x => Math.round(x * 1000) / 1000).join(" or ") : a.join(", "); return String(a); }
  function showLog() {
    const log = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    setHeader([el("span", { class: "title" }, "Results log"), el("span", { class: "grow" }), el("button", { onclick: home }, "Home")]);
    const main = $("main"); main.innerHTML = "";
    const scoreCell = s => el("td", { class: "n" }, s ? (s.scaled ? String(s.scaled) : s.raw + " raw") : "");
    const rows = log.map(r => el("tr", {}, el("td", {}, r.started.slice(0, 16).replace("T", " ")), el("td", {}, r.mode), scoreCell(r.score_verbal), scoreCell(r.score_quant), el("td", { class: "n" }, String(r.measures.filter(x => !x.correct).length))));
    const ids = el("input", { type: "text", placeholder: "v05 v04 v13", "aria-label": "Question ids to mark as seen", style: "width:260px" });
    main.append(el("div", { class: "panel narrow" }, el("h2", {}, "Saved runs"),
      log.length ? el("table", { style: "margin-top:12px" }, el("tr", {}, el("th", {}, "When"), el("th", {}, "Mode"), el("th", { class: "n" }, "Verbal"), el("th", { class: "n" }, "Quant"), el("th", { class: "n" }, "Misses")), ...rows)
        : el("p", { class: "empty" }, "No runs saved yet. A results page has a Save to log button."),
      el("div", { class: "actions" },
        el("span", { class: "grow" }),
        el("button", { onclick: () => { if (confirm("Clear the log?")) { localStorage.removeItem(LOG_KEY); showLog(); } }, ...(log.length ? {} : { disabled: "" }) }, "Clear log"),
        el("button", { onclick: () => { const a = el("a", { href: "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(log, null, 2)), download: "gre-sim-log.json" }); document.body.append(a); a.click(); a.remove(); }, ...(log.length ? {} : { disabled: "" }) }, "Download full log"))),
      el("div", { class: "panel narrow" }, el("h2", {}, "Seen questions"),
        el("p", { class: "small", style: "margin-top:6px" }, `${seen().size} questions have been shown in this browser and will not be drawn again. Reset to allow repeats, or paste ids (like q05, r12, w31) from a run done on paper to mark them as seen.`),
        el("div", { class: "row", style: "margin-top:10px" }, ids, el("button", { onclick: () => { const found = ids.value.match(/[a-z]+\d{2,}/g) || []; markSeen(found); alert(found.length + " marked as seen."); showLog(); } }, "Mark as seen"), el("span", { class: "grow" }), el("button", { onclick: () => { if (confirm(`Forget the ${seen().size} questions already served, so they can appear again?`)) { localStorage.removeItem(SEEN_KEY); showLog(); } } }, `Reset seen (${seen().size})`))));
  }
  window.addEventListener("DOMContentLoaded", () => {
    if (window.GRE_SEEN_SEED && window.GRE_SEEN_SEED.length) markSeen(window.GRE_SEEN_SEED);
    if (location.hash === "#reading") { home(); start("reading", "1", "verbal", 12, "7"); return; }
    if (location.hash === "#essay") { S = { seed: 1, scale: 1, plan: [], step: 0, measures: [] }; essay(); return; }
    if (!banks.length) { setHeader([el("span", { class: "title" }, "GRE simulator")]); $("main").innerHTML = "<div class='panel narrow'><p class=empty>No question banks loaded. Run <code>python3 tools/md2bank.py</code> in the project folder and reload.</p></div>"; return; } home(); });
})();
