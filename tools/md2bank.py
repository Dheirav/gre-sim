#!/usr/bin/env python3
"""Convert banks-md/*.md into banks/*.js for the simulator. Stdlib only."""
import json, re, sys, pathlib, difflib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "banks-md", ROOT / "banks"
OPT = re.compile(r"\(([A-I])\)\s*")
BLANK = re.compile(r"^\((i{1,3})\)\s*(.*)$")

def split_opts(text):
    parts = OPT.split(text)
    # parts: ['', 'A', 'text', 'B', 'text', ...]
    out = []
    for i in range(1, len(parts) - 1, 2):
        out.append({"key": parts[i], "text": parts[i + 1].strip()})
    return out

def parse_num(s):
    s = s.strip().replace(",", "").replace("−", "-").rstrip("%").strip()
    if "/" in s:
        a, b = s.split("/", 1)
        return float(a) / float(b)
    return float(s)

def parse(path):
    name = section = None
    passages, questions = {}, []
    cur = None
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.rstrip()
        m = re.match(r"^#\s*bank:\s*(.+)$", line)
        if m: name = m.group(1).strip(); continue
        m = re.match(r"^#\s*section:\s*(quant|verbal)\s*$", line)
        if m: section = m.group(1); continue
        m = re.match(r"^###\s+P\s+(\S+)\s*$", line)
        if m:
            cur = {"_kind": "P", "id": m.group(1), "lines": []}; passages[cur["id"]] = cur; continue
        m = re.match(r"^###\s+Q\s+(\S+)\s+(qc|mc|mcm|num|tc|se|rc)((?:\s+\w+=\S+)*)\s*$", line)
        if m:
            attrs = dict(a.split("=", 1) for a in m.group(3).split())
            cur = {"_kind": "Q", "id": m.group(1), "type": m.group(2), "diff": int(attrs.get("diff", 2)),
                   "topic": attrs.get("topic", ""), "passage": attrs.get("passage"),
                   "stem": [], "options": [], "blanks": [], "qa": None, "qb": None, "answer": None, "explain": []}
            questions.append(cur); continue
        if cur is None or not line.strip():
            if cur and cur["_kind"] == "P" and not line.strip(): cur["lines"].append("")
            continue
        if cur["_kind"] == "P":
            cur["lines"].append(re.sub(r"^>\s?", "", line)); continue
        if line.startswith("answer:"):
            cur["answer"] = line[7:].strip(); continue
        if line.startswith("explain:"):
            cur["explain"].append(line[8:].strip()); continue
        if cur["explain"] and not line.startswith(("(", "A:", "B:")):
            cur["explain"].append(line.strip()); continue
        if cur["type"] == "qc" and re.match(r"^[AB]:\s", line):
            cur["qa" if line[0] == "A" else "qb"] = line[2:].strip(); continue
        mb = BLANK.match(line)
        if cur["type"] == "tc" and mb:
            cur["blanks"].append(split_opts(mb.group(2))); continue
        if line.lstrip().startswith("(") and OPT.match(line.lstrip()):
            cur["options"].extend(split_opts(line.strip())); continue
        cur["stem"].append(line.strip())
    if not name or not section:
        sys.exit(f"{path}: missing '# bank:' or '# section:' header")
    qs = []
    for q in questions:
        ans = q["answer"]
        if ans is None: sys.exit(f"{path}: {q['id']} has no answer")
        if q["type"] == "num":
            answer = [parse_num(a) for a in ans.split("|")]
        elif q["type"] in ("qc", "mc") or (q["type"] == "rc" and "," not in ans and not " ".join(q["stem"]).lower().startswith("select all")):
            answer = ans.strip().upper()
        else:
            answer = sorted(a.strip().upper() for a in ans.split(","))
        if q["passage"] and q["passage"] not in passages:
            sys.exit(f"{path}: {q['id']} refers to unknown passage {q['passage']}")
        if not q["passage"] and " ".join(q["stem"]).lower().startswith("refer to"):
            sys.exit(f"{path}: {q['id']} says 'Refer to' but has no passage= attribute, so the table would never be shown")
        if q["type"] == "rc" and q["passage"] not in passages:
            sys.exit(f"{path}: {q['id']} refers to unknown passage {q['passage']}")
        if q["type"] == "tc" and len(q["blanks"]) != len(answer):
            sys.exit(f"{path}: {q['id']} has {len(q['blanks'])} blanks but {len(answer)} answers")
        if q["type"] == "se" and len(answer) != 2:
            sys.exit(f"{path}: {q['id']} sentence equivalence needs exactly two answers")
        qs.append({"id": q["id"], "type": q["type"], "diff": q["diff"], "topic": q["topic"],
                   "passage": q["passage"], "stem": "\n".join(q["stem"]).strip(),
                   "qa": q["qa"], "qb": q["qb"], "options": q["options"], "blanks": q["blanks"],
                   "answer": answer, "explain": " ".join(q["explain"]).strip()})
    ps = {pid: "\n".join(p["lines"]).strip() for pid, p in passages.items()}
    return {"name": name, "section": section, "passages": ps, "questions": qs}

def signature(q, passages):
    """Normalised full text of a question (stem, quantities, options), for duplicate detection.
    Character-level, because Quant stems are mostly symbols and digits."""
    text = " ".join([q["stem"], q.get("qa") or "", q.get("qb") or ""] +
                    [o["text"] for o in q["options"]] + [o["text"] for b in q["blanks"] for o in b])
    return re.sub(r"\s+", "", text.lower())

def main():
    OUT.mkdir(exist_ok=True)
    names = []
    seen_sigs = []   # (signature, bank, id)
    seen_ids = {}
    dropped = []
    for md in sorted(SRC.glob("*.md")):
        if md.name == "FORMAT.md": continue
        bank = parse(md)
        kept = []
        for q in bank["questions"]:
            if q["id"] in seen_ids:
                sys.exit(f"{md.name}: id {q['id']} already used in {seen_ids[q['id']]}; ids must be unique across banks")
            sig = signature(q, bank["passages"])
            dup = None
            for osig, obank, oid in seen_sigs:
                if not sig or not osig: continue
                if abs(len(sig) - len(osig)) > 0.15 * max(len(sig), len(osig)): continue
                # Same wording with different numbers is a different question (short Quant stems
                # share most of their characters), so the numbers have to match as well.
                if re.findall(r"\d+(?:\.\d+)?", sig) != re.findall(r"\d+(?:\.\d+)?", osig): continue
                j = difflib.SequenceMatcher(None, sig, osig, autojunk=False).ratio()
                if j >= 0.92: dup = (obank, oid, j); break
            if dup:
                dropped.append(f"{bank['name']}:{q['id']} duplicates {dup[0]}:{dup[1]} (overlap {dup[2]:.2f})")
                continue
            seen_ids[q["id"]] = bank["name"]; seen_sigs.append((sig, bank["name"], q["id"])); kept.append(q)
        bank["questions"] = kept
        js = OUT / (bank["name"] + ".js")
        js.write_text("window.GRE_BANKS=window.GRE_BANKS||[];window.GRE_BANKS.push(" +
                      json.dumps(bank, ensure_ascii=False) + ");\n", encoding="utf-8")
        names.append(bank["name"])
        by = {}
        for q in bank["questions"]: by[q["type"]] = by.get(q["type"], 0) + 1
        print(f"{bank['name']}: {len(bank['questions'])} questions, {len(bank['passages'])} passages, {by}")
    (OUT / "index.js").write_text("window.GRE_BANK_FILES=" + json.dumps(names) + ";\n")
    # index.html loads banks by script tag; regenerate the tag list
    idx = ROOT / "index.html"
    if idx.exists():
        html = idx.read_text(encoding="utf-8")
        tags = "\n".join(f'<script src="banks/{n}.js"></script>' for n in names)
        html = re.sub(r"<!-- banks -->.*?<!-- /banks -->", f"<!-- banks -->\n{tags}\n<!-- /banks -->", html, flags=re.S)
        idx.write_text(html, encoding="utf-8")
    for d in dropped: print("DROPPED duplicate:", d)
    print("wrote", len(names), "bank(s);", len(dropped), "duplicate(s) dropped")

if __name__ == "__main__":
    main()
