# Bank format

One file per bank. Header lines, then questions. Blank lines between blocks
are optional. Run `python3 tools/md2bank.py` after editing; it rewrites
`banks/*.js` and `banks/index.js`.

```
# bank: quant-2026-11-03          (unique name)
# section: quant                   (quant or verbal)

### P pA                           (a reading passage; id must be unique in the bank)
Passage text, as many lines as needed. A leading "> " is allowed and stripped.

### Q q01 qc diff=2 topic=integers [passage=pA]
Stem lines.
A: Quantity A text                 (qc only)
B: Quantity B text                 (qc only)
(A) option (B) option (C) option   (mc, mcm, se, rc: options may share a line or take one each)
(i) (A) word (B) word (C) word     (tc: one line per blank, (i) (ii) (iii); letters continue D-F, G-I)
answer: D                          (qc: A-D. mc/rc: one letter. mcm/se/tc: letters comma-separated. num: number, fraction, or alternatives separated by |)
explain: one or more lines
```

Types: qc (quantitative comparison), mc (one answer), mcm (one or more
answers), num (numeric entry), tc (text completion, 1 to 3 blanks), se
(sentence equivalence, pick two), rc (reading, needs passage=).
diff: 1 easy, 2 medium, 3 hard. topic: free text, used in the breakdown.
