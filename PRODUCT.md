# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People preparing for the GRE General Test on their own, on a laptop, who want timed practice that behaves like the real
computer-delivered test. The first user wrote the question banks for his own preparation; the second is a friend who will
clone the repo and add questions with an AI assistant. Nobody administers it to anyone else.

## Product Purpose

A local, single-folder simulator of the GRE: full test, single measure, reading-only drill or practice mode, with the
real section lengths and timings, the two-stage adaptive second section, mark and review, an on-screen calculator in
Quant, and a results page that scores the run, breaks it down by type and topic, and lets the user tag each miss. Success
is a practice run that feels like the exam and a results page that tells the user what to fix.

## Positioning

It runs from a folder with no server and no account, questions are plain Markdown files anyone can write, and the second
section is drawn from a harder or easier pool with the scaled estimate depending on the pool, as on the real test.

## Operating Context

Opened in Chrome from the filesystem or from GitHub Pages. A run is 30 minutes to about 2 hours of sustained attention
with a clock in the corner. Results are kept in the browser's local storage, downloaded as JSON, or copied as a Markdown
report to paste into a chat for feedback. Questions are added by writing `banks-md/*.md` and running
`python3 tools/md2bank.py`, which also rewrites the script tags in `index.html`.

## Capabilities and Constraints

- Plain HTML, CSS and JavaScript, no build step, no framework, no network calls. Must keep working from `file://`.
- Question types: quantitative comparison, multiple choice, select-all, numeric entry, text completion (1 to 3 blanks),
  sentence equivalence, reading comprehension with a passage beside the question.
- Timings and section sizes are fixed by the real test (Verbal 12 then 15, Quant 12 then 15, essay 30 minutes).
- Scaled scores are estimates re-anchored on POWERPREP Practice Test 2; the results page must keep saying so.
- A question counts as seen once shown; seen ids live in local storage. `banks/seen-seed.js` is the first user's personal
  history and is not part of what other people clone.
- The DOM is built in `app.js` with a small `el()` helper; screens are home, section, review, essay, results, log.
- Confirmed by the owner on 18 Dec 2026: primary device is a laptop; phone gets a usable fallback, not a first-class layout.

## Brand Commitments

Confirmed on 18 Dec 2026: the look should stay close to the real ETS test screen, so that practice feels like the exam.
No ETS logos, names or trade dress; the resemblance is in layout logic, calm density, and the top bar with the timer.

## Evidence on Hand

- 20 question banks in `banks-md/`, written by the owner, GRE-style, original wording.
- `tests/engine.test.js` covers the engine.
- No screenshots of the real test are in the repo; the layout is from the owner's memory of taking POWERPREP.

## Product Principles

- The tool disappears into the test: nothing on screen that the real exam would not show during a section.
- Every number the user sees during a section is one they would see on the real test; everything else waits for results.
- Results explain, not just score: the per-question table with time, key and explanation is the product.
- Anyone can add questions with a text editor and one command.
