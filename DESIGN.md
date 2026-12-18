---
name: GRE simulator
description: A rehearsal of the computer-delivered GRE screen; a slate status band, one white work panel, colour only for state.
colors:
  band-slate: "#1c3d5e"
  band-ink: "#ffffff"
  band-ink-mute: "#c9d6e4"
  accent-slate: "#1c3d5e"
  accent-slate-deep: "#15304b"
  accent-tint: "#e6edf5"
  focus-blue: "#2f6fb3"
  mark-amber: "#b4690e"
  mark-tint: "#fbf1e3"
  right-green: "#1f6f3f"
  right-tint: "#e5f2ea"
  wrong-red: "#a3281f"
  wrong-tint: "#f9e8e6"
  paper-ground: "#eceef1"
  panel-white: "#ffffff"
  hairline: "#c7ccd3"
  hairline-soft: "#e1e4e8"
  control-stroke: "#8e97a3"
  control-stroke-hover: "#6f7a88"
  ink: "#1b1f24"
  ink-mute: "#5b6470"
typography:
  score:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.25
  timer:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    letterSpacing: "0.02em"
    fontVariation: "tabular-nums"
  body:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  control:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
  small:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "system-ui, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.04em"
  mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "13px"
rounded:
  none: "0px"
  hair: "2px"
  base: "3px"
  key: "5px"
  circle: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "20px"
  xl: "24px"
  gutter: "32px"
  foot: "48px"
components:
  button-secondary:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.base}"
    padding: "6px 14px"
    height: "32px"
  button-secondary-hover:
    backgroundColor: "#f3f5f7"
  button-primary:
    backgroundColor: "{colors.accent-slate}"
    textColor: "{colors.band-ink}"
    typography: "{typography.control}"
    rounded: "{rounded.base}"
    padding: "6px 14px"
    height: "32px"
    width: "84px"
  button-primary-hover:
    backgroundColor: "{colors.accent-slate-deep}"
  button-marked:
    backgroundColor: "{colors.mark-tint}"
    textColor: "{colors.mark-amber}"
    rounded: "{rounded.base}"
  button-band:
    backgroundColor: "transparent"
    textColor: "{colors.band-ink}"
    rounded: "{rounded.base}"
    padding: "6px 14px"
    height: "32px"
  input-text:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.base}"
    padding: "5px 8px"
    height: "32px"
  panel:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "20px 24px"
  band:
    backgroundColor: "{colors.band-slate}"
    textColor: "{colors.band-ink}"
    typography: "{typography.control}"
    padding: "0 20px"
    height: "44px"
  toolbar:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    padding: "6px 20px"
    height: "44px"
  option-key:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink-mute}"
    typography: "{typography.small}"
    rounded: "{rounded.circle}"
    size: "26px"
  option-key-checked:
    backgroundColor: "{colors.accent-slate}"
    textColor: "{colors.band-ink}"
  option-row-checked:
    backgroundColor: "{colors.accent-tint}"
  review-cell:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "8px 10px"
    height: "54px"
  review-cell-marked:
    backgroundColor: "{colors.mark-tint}"
    textColor: "{colors.mark-amber}"
  review-cell-right:
    backgroundColor: "{colors.right-tint}"
    textColor: "{colors.right-green}"
  review-cell-wrong:
    backgroundColor: "{colors.wrong-tint}"
    textColor: "{colors.wrong-red}"
---

# Design System: GRE simulator

## Overview

**Creative North Star: "The Test-Day Screen"**

The simulator borrows the organisation of the computer-delivered GRE and nothing else: a deep slate status band across the top carrying the section name, the question count and the clock; a white toolbar row of plain bordered buttons; and below them one white work panel on a cool paper ground. The panel holds only the question. Nothing animates for attention, nothing is a card with a soft shadow, and the only colour on a section screen is the slate of the one primary button and the checked answer key. Colour otherwise does a job: amber means marked, green means right, red means wrong or not answered.

Density is the exam's. Body text is 15px at 1.5, stems and option lists run to 70ch, options are a radio list with the letter in a small circle, Quantity A and B sit in a two-column ruled table, and every clock and count is set in tabular numerals so nothing shifts as it ticks. The build refuses the study-app default (dashboard tiles, progress rings, rounded friendly cards) because the point is that a practice run looks like the real section screen. No ETS marks or trade dress appear; the resemblance is layout logic alone.

**Key Characteristics:**
- Status strip first: band (44px, slate) then toolbar (44px, white, hairline below), both sticky.
- One system sans family, 1.2 scale, no display face, tabular numerals on every number.
- Flat surfaces with hairline borders; the floating calculator is the only shadow.
- Slate is the single accent; amber, green and red appear only as state.
- 3px radius everywhere except the circular answer key.

## Colors

A slate shell over cool grey paper, white panels, near-black ink, and three low-saturation state colours each paired with a tint.

### Primary
- **Band Slate** (`band-slate`, `accent-slate`): the header band background and the only accent: primary button fill, checked answer key, current review cell ring, text selection tint via `accent-tint`, link colour. The deeper `accent-slate-deep` is the primary button's hover.
- **Focus Blue** (`focus-blue`): a lighter blue for the 2px focus-visible outline so it reads against both the slate band (where the outline flips to white) and the white panel.

### Secondary (state colours; never decorative)
- **Mark Amber** (`mark-amber` over `mark-tint`): a question the test taker marked for review: the Mark toolbar button when active, the review cell, the legend swatch.
- **Right Green** (`right-green` over `right-tint`): a correct answer on the results map, and the "No repeats needed" verdict word on Home.
- **Wrong Red** (`wrong-red` over `wrong-tint`): a wrong answer on the results map, a missed row in the results table, and "Not answered" in the review grid.

### Neutral
- **Paper Ground** (`paper-ground`): page background; also the hover fill for option rows, bank rows, review cells and clickable table rows.
- **Panel White** (`panel-white`): work panel, toolbar, buttons, inputs, review cells, calculator.
- **Hairline** (`hairline`) and **Hairline Soft** (`hairline-soft`): panel and cell borders, column rules and table header rule use the stronger line; table row rules, the actions divider and the QC column-header underline use the soft one.
- **Control Stroke** (`control-stroke`, hover `control-stroke-hover`): the border of buttons, selects, inputs, the essay textarea and the answer key circle.
- **Ink** (`ink`) and **Ink Mute** (`ink-mute`): text and secondary text (instructions, field labels, counts, legend, table headers, empty states).
- **Band Ink** (`band-ink`, `band-ink-mute`): white text in the band; the muted blue-white is the untimed clock label.

### Named Rules
**The One Accent Rule.** Slate is the only colour that may be used for emphasis. On a section screen the slate appears on the band, one primary button and the checked key, and nowhere else.

**The Colour Does A Job Rule.** Amber, green and red mean marked, right and wrong. They never colour headings, icons, or decoration, and each always sits on its own tint or as text on white.

## Typography

**Display Font:** none; headings use the body family at 600.
**Body Font:** system-ui (with Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif)
**Label/Mono Font:** ui-monospace (SF Mono, Menlo, Consolas) for inline `code` only.

**Character:** The platform's own sans, set at the sizes a test screen uses. Weight is the only contrast: 600 for headings, the band title, the clock, the score and the option key letter; 400 for everything else. The ramp is roughly 1.2 and never leaves 12 to 34px.

### Hierarchy
- **Score** (600, 34px, 1.25, -0.01em, tabular): the scaled estimate on the results page only, with a 14px muted qualifier beside it.
- **Headline** (600, 20px, 1.25): the one `h2` at the top of a panel ("Start a run", "Review", results heading).
- **Title** (600, 16px, 1.25, 20px above and 6px below): `h3` subsections inside a panel (Quant banks, Verbal banks, Unseen questions).
- **Timer** (600, 17px, 0.02em, tabular, min-width 5ch, right-aligned): the clock in the band. Untimed falls to 14px 400 in the muted band ink.
- **Body** (400, 15px, 1.5): stems, passages, option text, the essay; stems and passages are capped at 70ch, the essay transcript at 75ch.
- **Control** (400, 14px): buttons, selects, inputs, field labels, bank names, band text, table cells. Primary buttons are 600.
- **Small** (400, 13px, muted): instructions above a stem, counts, legend, availability lines, review cell status line (12px), the `p.small` explainer under a heading (62ch).
- **Label** (600, 12px to 13px, uppercase, 0.04em, muted): table column headers and the `h4` headers of the Quantity A / B table and of each text-completion blank.

### Named Rules
**The Tabular Rule.** Every clock, counter, score, cell number and right-aligned numeric column sets `font-variant-numeric: tabular-nums`. A number that shifts its neighbours as it changes is a bug.

**The Column-Header Rule.** The uppercase 0.04em label exists for table headers and the Quantity A / B column heads. It is not an eyebrow: it never sits above a heading as a category tag.

## Layout

The page is a sticky two-row header (band 44px, toolbar 44px) over a centred `main` of max 1120px with 20px side padding and 48px bottom padding. Work sits in white panels with 20px by 24px internal padding, stacked 16px apart. Home and other form-like screens use `.panel.narrow`, 880px centred (see the desktop capture). Headings are the only thing between the panel edge and the content.

Spacing steps observed: 4, 8, 12, 16, 20, 24, 32, 48px. Grids use 32px column gutters (setup form, bank lists), 28px between passage and question in the reading split, 24px between the two results columns, 8px between review cells and 4px between option rows. Form fields are a 140px label column plus a flexible control.

Reading questions split the panel into two equal columns, the passage on the left with a hairline right rule and 24px padding, scrolling independently inside `100vh - 220px`. Quantity A and B is a bordered two-column table capped at 720px. The review grid is `auto-fill, minmax(118px, 1fr)`.

Under 760px the padding drops to 12px, the band and toolbar to 12px sides, all two-column grids collapse to one, the passage moves above the question with a bottom rule and a 40vh cap, field labels stack over their controls, and the calculator docks to the bottom edge. The phone layout is a fallback, not a first-class design.

## Elevation & Depth

Flat. Depth is carried by the band's dark fill, hairline borders and tonal fills: paper ground under white panels, tints under state cells. The one shadow belongs to the on-screen calculator because it floats over the question; nothing at rest in the flow casts one. The current review cell is marked with an inset 1px ring in slate rather than a lift.

### Shadow Vocabulary
- **Calculator float** (`box-shadow: 0 6px 20px rgba(27, 31, 36, .14)`): only on the fixed `#calc` palette, 236px wide, pinned top-right under the toolbar.

### Named Rules
**The Floats-Only Rule.** A shadow means the element is detached from the page (the calculator). Panels, cells, buttons and tables never carry one.

## Shapes

Near-square. Every panel, button, input, cell, table and tint box uses the 3px base radius; inline code and legend swatches use 2px. The single-answer key is a 26px circle (22px inside text-completion blanks); the select-all key is the same square at 5px. Borders are 1px hairlines, with the key circle at 1.5px. Presses translate 1px down; there is no scale, no glow, no pill.

## Components

### Buttons
- **Shape:** 3px radius, 32px min height, 6px by 14px padding, 14px text, 1px `control-stroke` border, 120ms ease-out background and border transitions, 80ms transform.
- **Secondary (default):** white fill, ink text; hover fill `#f3f5f7` with the darker stroke. Used for Mark, Review, Back, Hide time, Results log, Copy report, Download JSON.
- **Primary:** slate fill and border, white 600 text, min-width 84px; hover deepens to `accent-slate-deep`. One per screen: Start, Next or End section, Continue, Save to log.
- **Marked:** amber text and border on the amber tint; the Mark button while the current question is marked.
- **Band:** transparent on the slate with a 45 percent white border, hover 10 percent white fill and 70 percent border; focus outline is white. Used for Hide time.
- **Active / Disabled:** 1px downward translate; disabled sits at 45 percent opacity with no hover.

### Inputs / Fields
- **Style:** white, 1px `control-stroke`, 3px radius, 5px by 8px padding, 32px min height, 14px text; hover darkens the stroke. Numeric entry is 17px, 200px wide. The calculator display is 20px right-aligned tabular.
- **Focus:** the global 2px `focus-blue` outline, 2px offset.
- **Textarea (essay):** 55vh tall, 12px by 14px padding, 15px at 1.55, vertical resize only.
- **Field:** 140px muted label plus control; inline variant appends a short muted note.

### Cards / Containers
- **Panel:** white, 1px hairline, 3px radius, 20px by 24px padding, 16px between panels. `narrow` caps at 880px centred.
- **Actions row:** flex, right-aligned, 10px gaps, 20px above with a 16px padded soft hairline rule on top; primary at the far right.
- **Quantity table (`.qc`):** bordered two-column box, 10px by 14px cells, hairline between columns, uppercase label heads.

### Navigation (band and toolbar)
- **Band:** 44px slate strip, 14px white text, 24px gaps, 20px side padding; title at 600, counter centre, timer and Hide time right. Sticky at the top.
- **Toolbar:** 44px white strip under the band with a hairline below, 8px gaps; left group Mark and Review (or Return to question), right group Back and Next, so the panel below holds only the question.

### Answer options (signature)
- **Row:** 26px key column plus text, 7px by 10px padding, transparent 1px border, 3px radius; hover fills with paper ground.
- **Key:** 26px circle, 1.5px stroke, 13px 600 muted letter; checked turns slate with a white letter, and the row gains a hairline border on the accent tint. Checkbox keys are 5px squares.
- **Blank chips (text completion):** the same row rendered as an inline bordered chip, 22px key, 8px gaps, wrapping.

### Review grid (signature)
- **Cell:** white, hairline, 3px radius, 8px by 10px padding, 54px min height; 15px 600 number over a 12px muted status line. Hover darkens the border on paper ground.
- **States:** `current` adds a slate border and inset 1px slate ring; `marked` amber border on amber tint; `unanswered` keeps the white cell and sets the status line red; `right` and `wrong` take the green or red tint with a matching softened border (`#a9d3b6`, `#e3b0ab`). The legend repeats the states as 12px swatches.

### Tables
- 14px, full width, collapsed borders; 7px by 10px cells with soft hairline row rules; uppercase 12px muted headers on a stronger rule; numeric columns right-aligned tabular; clickable rows take the paper hover; a missed row takes the red tint.

## Do's and Don'ts

### Do:
- **Do** keep every screen to band, toolbar, one panel; the panel shows only what the exam would show mid-section.
- **Do** place exactly one primary (slate) button per screen at the far right of the toolbar or actions row.
- **Do** set every number that changes or aligns in tabular numerals.
- **Do** cap reading text at 70ch and keep the 15px / 1.5 body.
- **Do** use the paper ground as the hover fill for any clickable row or cell.

### Don't:
- **Don't** add shadows to anything in the flow; the calculator is the only float.
- **Don't** use amber, green or red for anything but marked, right and wrong (or not answered) state.
- **Don't** introduce a display face, a second family, a size above 34px, or a radius above 5px.
- **Don't** add dashboard tiles, progress rings, icons or decorative illustration; the build has none.
- **Don't** reuse the uppercase column-header label as an eyebrow or kicker above headings.
