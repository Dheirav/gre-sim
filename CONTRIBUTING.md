# Adding questions

This is the file to hand an AI assistant (or a person) before writing a new bank. The format itself is in
`banks-md/FORMAT.md`; this page is the rules around it.

1. One file per bank in `banks-md/`. `# bank:` is a unique name, `# section:` is `quant` or `verbal`.
2. Write original questions in GRE style. Never copy or reword questions from ETS, POWERPREP, or any published prep
   book; they are copyrighted and this repository is public.
3. Every question id must be unique across all banks; `tools/md2bank.py` refuses duplicates. Use a fresh prefix per
   bank, for example `qa01`, `qa02` in one bank and `qb01` in the next.
4. A measure needs at least 27 questions across the selected banks, with the type mix the engine asks for. Quant:
   quantitative comparison (`qc`), multiple choice (`mc`), select-all (`mcm`), numeric entry (`num`). Verbal: text
   completion (`tc`), sentence equivalence (`se`), reading (`rc`, with a `### P` passage). The home screen says what
   is short.
5. Set `diff=1|2|3` honestly. The second section is drawn from the harder or easier pool by difficulty, so inflated
   difficulties make the adaptive step meaningless.
6. Write an `explain:` line for every question. The results page shows it on a miss, and it is most of the value.
7. Run `python3 tools/md2bank.py` (rewrites `banks/*.js` and the script tags in `index.html`), then
   `node tests/engine.test.js`. Both must pass before the bank is done.

Do not change timings, section sizes or the scaled-score tables without saying so; they were anchored on a real
practice test and the README records how. Keep the app working from `file://` in Chrome: no modules, no fetch, no
external fonts or scripts. `banks/seen-seed.js` is ignored by git on purpose; do not commit one.
