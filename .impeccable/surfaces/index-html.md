---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief: index.html (the whole simulator: home, section, review, essay, results, log)

Scope: one single-page app, all screens, mode Operate. The user is sitting a timed practice test on a laptop for 30 minutes
to two hours; the job is to answer questions under the clock, then read the results. Content and behaviour are fixed by
app.js and engine.js; this brief covers only how it looks and how the screens are organised.

Audience: self-preparing GRE takers (the owner and a friend who will clone it). Action: start a run, answer, review, end a
section, read results, tag misses. Proof/content: the owner's own question banks. Constraints: plain HTML/CSS/JS, must work
from file://, laptop first with a usable phone fallback, no ETS marks or trade dress.

Unresolved: none for this pass. A later pass may add a phone layout for the split passage view.

## Direction contract

THESIS: This surface is a rehearsal of the real test screen. It owns the exam's calm, dense, status-strip-first
organisation, and refuses the study-app default: cards, friendly rounded tiles, progress rings, a cheerful dashboard.

OWN-WORLD: The computer-delivered GRE's screen, held to type, palette, density and one move. Palette: a deep slate-blue
shell band (#1c3d5e) with white text; a cool paper ground (#eceef1); white work panels with a hairline (#c7ccd3) border;
ink #1b1f24; muted #5b6470; the same slate blue as the only accent (primary button, selection, focus); state colours do
jobs only: amber #b4690e for a marked question, green #1f6f3f for right, red #a3281f for wrong. Type: one sans family,
system-ui stack, 15px body, 1.5 line height, tabular numerals on every clock and count, a 1.2 scale with no display face.
Density: the exam's, text runs 70ch, options sit in a plain radio list with the letter in a small circle, Quantity A and B
in a two-column ruled table.

STORY: The visitor recognises the exam screen on sight, trusts that the clock and the counts are the ones they will see
on test day, answers without the interface asking for attention, and at the end reads a results table that tells them what
to fix.

FIRST VIEWPORT: Home. The slate band across the top reads "GRE simulator" left and nothing else. Below it one white panel,
max 880px wide, centred: a heading "Start a run", a two-column setup form (Mode, Time, Seed on the left; Practice section
and question count on the right), then two short bank lists as checkbox columns under "Quant banks" and "Verbal banks",
then the "Unseen questions" status lines in muted text with green or red only on the verdict word, and the primary action
"Start" bottom right of the panel in slate blue, "Results log" as a quiet secondary to its left. Section screen: band
carries section name left, "Question 3 of 12" centre, clock and "Hide time" right; a toolbar row under the band with
Mark, Review on the left and Back, Next on the right, so the question panel below is only the question.

FORM: The exam status strip and review grid. Position: pinned, not ranked. seed: none (pinned). The owner's words on
18 Dec 2026: "Close to the real ETS test", "Same layout logic as the actual GRE screen: calm, dense, top bar with timer,
so practice feels like the exam", device "Laptop". Signature move: the review grid, every question of the section as a
numbered cell showing answered, not answered or marked, opened from Review mid-section and reused on the results page as
the map of the run.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
