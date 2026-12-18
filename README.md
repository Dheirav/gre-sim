# GRE simulator

A local GRE practice test that behaves like the real computer-delivered exam: same section lengths and timings, the
same two-stage adaptive second section, mark and review, an on-screen calculator in Quant, and a results page that scores
the run, breaks it down by type and topic, and shows every question with your answer, the key, your time and an
explanation. One folder, no server, no account, nothing leaves your browser.

## Use it

Online: https://dheirav.github.io/gre-sim/

Or clone it and open `index.html` in Chrome:

    git clone https://github.com/Dheirav/gre-sim.git
    cd gre-sim
    # then open index.html, or serve the folder:
    python3 -m http.server 8000      # http://localhost:8000

Results and the list of questions you have already seen are stored in the browser you use, so stick to one browser
(or download the JSON from the results page).

## What it does

- **Full test**: essay 30 min, Verbal 12 + 15 questions (18 + 23 min), Quant 12 + 15 (21 + 26 min), in the real order.
- **Single measure**, **no essay**, **reading only** (whole passages at 105 s a question) or **practice** (one section,
  any length, immediate feedback).
- The second section of each measure is drawn from a harder pool if you score 60% or better on the first, otherwise an
  easier pool. The scaled estimate (130 to 170) depends on which pool you got, as on the real test. No negative marking.
- Mark, skip, review screen, per-section clock, hide-time button, calculator in Quant.
- Results: scaled estimate, breakdown by type and topic, every question with your answer, the key, time taken and an
  explanation, plus a tag dropdown per miss (concept / slip / one-case / misread-direction / vocab / rushed). Save to the
  browser log, download JSON, or copy a Markdown report to paste into a chat for feedback.
- A question counts as seen once shown and is not drawn again until you reset the seen list (Results log screen).

Scaled scores are an estimate; ETS does not publish the conversion. The table was anchored on POWERPREP Practice Test 2
(Quant 23/27 on the hard section scored 162, Verbal 16/27 scored 154), with separate Quant and Verbal tables because
Quant loses about two points per miss near the top.

## Add your own questions

Questions are plain Markdown files in `banks-md/`. Read `banks-md/FORMAT.md`, write a new file, then:

    python3 tools/md2bank.py      # rewrites banks/*.js and the script tags in index.html
    node tests/engine.test.js     # checks the engine still draws valid sections

Reload the page and tick the new bank on the home screen. A measure needs at least 27 questions across the selected
banks of that kind, with a spread of types (the home screen tells you what is short).

If you write questions with an AI assistant, point it at `CONTRIBUTING.md` first: it has the rules (original wording,
unique ids, the type mix, difficulty, explanations) and the two commands to run afterwards. Do not paste in questions
from ETS or prep books, because this repository is public.

## Analyse your runs

Download the JSON from a results page (or the full log from the Results log screen), then:

    python3 tools/analyse.py ~/Downloads/gre-*.json

prints accuracy by section, type, topic and difficulty, fast and slow misses, questions missed more than once, and your
error tags.

## Layout

| File | What it is |
|---|---|
| `index.html` | the page; the bank script tags between the markers are generated |
| `app.js` | the screens: home, section, review, essay, results, log |
| `engine.js` | drawing sections, the adaptive second pool, scoring, scaled tables |
| `style.css` | the look, kept close to the real test screen |
| `banks-md/` | question banks you edit |
| `banks/` | generated from `banks-md/`, do not edit by hand |
| `tools/md2bank.py` | the generator |
| `tools/analyse.py` | run analysis |
| `tests/engine.test.js` | engine tests |

Shortcuts for smoke-testing: `index.html#reading` starts a 12-question reading run; `index.html#essay` opens the essay.
