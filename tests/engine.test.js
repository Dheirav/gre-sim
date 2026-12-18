// node tests/engine.test.js
const assert = require("assert");
const G = require("../engine.js");
// synthetic bank: 60 quant questions over types and difficulties
function mk(section) {
  const types = section === "quant" ? ["qc", "mc", "mcm", "num"] : ["tc", "se", "rc"];
  const qs = [], passages = {};
  let i = 0;
  for (const t of types) for (const d of [1, 2, 3]) for (let k = 0; k < 6; k++) {
    const q = { id: `${t}${d}${k}`, type: t, diff: d, topic: "x", stem: "s", options: [], blanks: [], answer: null, passage: null };
    if (t === "qc") q.answer = "A";
    if (t === "mc") q.answer = "B";
    if (t === "mcm") q.answer = ["A", "C"];
    if (t === "num") q.answer = [0.5];
    if (t === "tc") { q.answer = ["B", "E"]; q.blanks = [[], []]; }
    if (t === "se") q.answer = ["B", "D"];
    if (t === "rc") { q.answer = "B"; q.passage = "p" + Math.floor(i / 3); passages[q.passage] = "text"; }
    qs.push(q); i++;
  }
  return { name: section, section, passages, questions: qs };
}
for (const section of ["quant", "verbal"]) {
  const bank = mk(section);
  const st = G.planRun(bank, section, 42);
  assert.strictEqual(st.s1.length, 12, "section 1 has 12");
  assert.strictEqual(new Set(st.s1.map(q => q.id)).size, 12, "no duplicates in s1");
  // perfect section 1 -> hard pool; zero -> easy pool
  const good = G.scoreSection(st.s1, st.s1.map(q => q.answer));
  assert.strictEqual(good.correct, 12);
  const st2 = { rand: st.rand, used: new Set(st.used) };
  const hard = G.planSecond(bank, section, good, st2);
  assert.strictEqual(hard.pool, "hard"); assert.strictEqual(hard.s2.length, 15);
  assert.ok(!hard.s2.some(q => st.s1.find(p => p.id === q.id)), "s2 reuses nothing from s1");
  const hardShare = hard.s2.filter(q => q.diff === 3).length / 15;
  const bad = G.scoreSection(st.s1, st.s1.map(() => null));
  const st3 = { rand: G.rng(7), used: new Set(st.used) };
  const easy = G.planSecond(bank, section, bad, st3);
  assert.strictEqual(easy.pool, "easy");
  const easyShare = easy.s2.filter(q => q.diff === 3).length / 15;
  assert.ok(hardShare > easyShare, `hard pool should carry more diff-3 (${hardShare} vs ${easyShare})`);
  // scoring table
  assert.strictEqual(G.finalScore(good, { correct: 15 }, "hard").scaled, 170);
  assert.strictEqual(G.scaled(27, "easy"), 165);
  assert.strictEqual(G.scaled(0, "hard"), 130);
  // Anchors from POWERPREP Practice Test 2 (6 Nov 2026).
  assert.strictEqual(G.scaled(23, "hard", "quant"), 162);
  assert.strictEqual(G.scaled(16, "hard", "verbal"), 154);
  console.log(section, "ok: hard diff-3 share", hardShare.toFixed(2), "easy", easyShare.toFixed(2));
}
// answer checking
const num = { type: "num", answer: [5 / 14] };
assert.ok(G.isCorrect(num, "5/14")); assert.ok(G.isCorrect(num, "0.357")); assert.ok(!G.isCorrect(num, "0.33"));
assert.ok(G.isCorrect({ type: "num", answer: [-9] }, "−9%"));
assert.ok(G.isCorrect({ type: "se", answer: ["B", "D"] }, ["d", "b"]));
assert.ok(!G.isCorrect({ type: "se", answer: ["B", "D"] }, ["B"]));
assert.ok(G.isCorrect({ type: "tc", answer: ["B", "E", "H"] }, ["B", "E", "H"]));
assert.ok(!G.isCorrect({ type: "qc", answer: "D" }, null));
{
  const bank = mk("quant"); const avoid = new Set(bank.questions.slice(0, 50).map(q => q.id));
  const st = G.planRun(bank, "quant", 1, avoid);
  assert.ok(st.s1.every(q => !avoid.has(q.id)), "section 1 avoids seen questions when enough remain");
  const av = G.availability(bank.questions, avoid, "quant");
  assert.strictEqual(av.unseen, 22); assert.ok(!av.ok && av.short.length, "availability reports a shortfall");
  const big = new Set(bank.questions.slice(0, 70).map(q => q.id));
  const st2 = G.planRun(bank, "quant", 1, big);
  assert.strictEqual(st2.s1.length, 12, "still fills a section by reusing seen questions");
  assert.ok(G.availability(bank.questions, new Set(), "quant").ok);
}
{
  // reading-only draw: reading questions only, passages whole and adjacent, unseen first
  const qs = []; for (let p = 0; p < 6; p++) for (let i = 0; i < 3; i++) qs.push({ id: `p${p}q${i}`, type: "rc", passage: "P" + p, diff: 2 });
  qs.push({ id: "t1", type: "tc", diff: 2 }, { id: "s1", type: "se", diff: 2 });
  const seen = new Set(["p0q0", "p0q1", "p0q2", "p1q0"]);
  const d = G.drawReading(qs, 7, G.rng(3), seen);
  assert.ok(d.every(q => q.type === "rc"), "reading draw holds only reading questions");
  assert.ok(d.length >= 7 && d.length <= 9, "finishes the last passage instead of cutting it");
  assert.ok(d.every(q => !seen.has(q.id)), "unseen questions first");
  for (let i = 1; i < d.length; i++) if (d[i].passage !== d[i - 1].passage) assert.ok(!d.slice(0, i - 1).some(q => q.passage === d[i].passage), "passages stay together");
  assert.strictEqual(G.drawReading(qs, 30, G.rng(3), seen).length, 18, "falls back to seen passages when unseen run out");
}
{
  // reading select-all (found 7 Nov 2026: these were rendered as radios and could never be scored right)
  const q = { type: "rc", answer: ["A", "C"] };
  assert.ok(G.isCorrect(q, ["C", "A"]), "reading select-all scores as a set");
  assert.ok(!G.isCorrect(q, ["A"]) && !G.isCorrect(q, "A"), "a partial or single answer is wrong");
  assert.ok(G.isCorrect({ type: "rc", answer: "B" }, "b"), "single-answer reading unchanged");
}
console.log("engine tests passed");
