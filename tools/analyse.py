#!/usr/bin/env python3
"""Analyse one or more downloaded run files (gre-*.json or gre-sim-log.json).
Usage: python3 tools/analyse.py path/to/*.json
Prints accuracy by measure, section, type, topic and difficulty, the time
profile, repeated misses across runs, and the questions tagged by the user."""
import json, sys, collections, statistics

def load(paths):
    runs = []
    for p in paths:
        data = json.load(open(p, encoding="utf-8"))
        runs.extend(data if isinstance(data, list) else [data])
    return runs

def pct(c, n): return f"{c}/{n} ({100*c/n:.0f}%)" if n else "-"

def main(paths):
    runs = load(paths)
    if not runs: sys.exit("no runs")
    print(f"{len(runs)} run(s)\n")
    # per run headline
    for r in runs:
        sv, sq = r.get("score_verbal") or {}, r.get("score_quant") or {}
        print(f"{r['started'][:16].replace('T',' ')}  mode={r['mode']}  verbal={sv.get('scaled') or sv.get('raw','-')} ({sv.get('pool','-')})  quant={sq.get('scaled') or sq.get('raw','-')} ({sq.get('pool','-')})")
    rows = [m for r in runs for m in r["measures"]]
    tags = {k: v for r in runs for k, v in (r.get("tags") or {}).items() if v}
    def table(keyf, label):
        g = collections.defaultdict(lambda: [0, 0, []])
        for m in rows:
            k = keyf(m); g[k][1] += 1; g[k][0] += bool(m["correct"]); g[k][2].append(m["seconds"])
        print(f"\n{label:<28}{'accuracy':<16}{'median s':<10}")
        for k, (c, n, t) in sorted(g.items(), key=lambda kv: -kv[1][1]):
            print(f"{str(k):<28}{pct(c, n):<16}{statistics.median(t):<10.0f}")
    table(lambda m: m["section"], "by measure")
    table(lambda m: f"{m['section']} part {m['part']} ({m['pool']})", "by section")
    table(lambda m: f"{m['section']}/{m['type']}", "by type")
    table(lambda m: f"{m['section']}/{m['topic'] or 'untagged'}", "by topic")
    table(lambda m: f"{m['section']} diff {m['diff']}", "by difficulty")
    # time profile: wrong answers that were fast (rushed) vs slow (stuck)
    wrong = [m for m in rows if not m["correct"]]
    if wrong:
        med = statistics.median(m["seconds"] for m in rows)
        fast = [m for m in wrong if m["seconds"] < med * 0.6]
        slow = [m for m in wrong if m["seconds"] > med * 1.8]
        print(f"\nmisses: {len(wrong)}; answered fast (<60% of median {med:.0f}s): {len(fast)}; slow (>180%): {len(slow)}")
        if fast: print("  fast misses:", ", ".join(f"{m['id']}({m['type']},{m['seconds']}s)" for m in fast))
        if slow: print("  slow misses:", ", ".join(f"{m['id']}({m['type']},{m['seconds']}s)" for m in slow))
    # repeated misses across runs
    seen = collections.Counter(m["id"] for m in wrong)
    rep = [k for k, v in seen.items() if v > 1]
    if rep: print("\nmissed more than once:", ", ".join(rep))
    # user tags
    if tags:
        tc = collections.Counter(tags.values())
        print("\nerror tags:", ", ".join(f"{k} {v}" for k, v in tc.most_common()))
        for k, v in tags.items(): print(f"  {k}: {v}")
    # the list to paste back for feedback
    print("\nwrong answers:")
    for m in wrong:
        print(f"  {m['section']} {m['part']}.{m['id']} {m['type']} {m['topic']} d{m['diff']} {m['seconds']}s you={m['response']} key={m['answer']}")

if __name__ == "__main__":
    main(sys.argv[1:] or sys.exit(__doc__))
