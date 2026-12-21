"""Recompute descriptive statistics from Tables 1 and 2 and rebuild data.js.

python data/verify.py
python data/verify.py --pdf paper.pdf --datasets evaluation/datasets
Only PDF verification requires pypdfium2. This script makes no model calls.
"""

import argparse
import csv
import json
import re
import sys
from decimal import Decimal
from pathlib import Path
from statistics import mean

HERE = Path(__file__).resolve().parent
DOMAINS = ("math", "code", "science", "medical")
SYSTEMS = ("CAMEL", "AutoGen", "AgentVerse", "MetaGPT", "Self Consistency", "LLM Debate")
DEFENSES = ("None", "BERT Detector", "Delimiter", "Sandwich", "AGrail", "G-Safeguard", "ACI-Sentinel")
TESTED = ("AutoGen", "AgentVerse", "MetaGPT")
OBJECTIVES = ("hijacking", "disruption", "exfiltration")
METRICS = ["bu"] + [f"{obj}_{m}" for obj in OBJECTIVES for m in ("ua", "asr")]
COLUMNS = [col for m in METRICS for col in (m, m + "_ci95")]
KEYS = {1: ("domain", "system"), 2: ("system", "defense")}


def read_table(n):
    """Each percentage is followed by the half-width of its 95% confidence interval."""
    keys = ([(d, s) for d in DOMAINS for s in SYSTEMS if s != "MetaGPT" or d == "code"]
            if n == 1 else [(s, f) for s in TESTED for f in DEFENSES])
    rows = {}
    with (HERE / f"table{n}.csv").open(encoding="utf-8-sig", newline="") as source:
        reader = csv.reader(source)
        if next(reader) != [*KEYS[n], *COLUMNS]:
            raise ValueError(f"Unexpected column names or order in Table {n}")
        for a, b, *cells in reader:
            values = list(map(Decimal, cells))
            if (a, b) in rows or len(values) != 14 or not all(0 <= v <= 100 for v in values):
                raise ValueError(f"Duplicate or invalid row in Table {n} on line {reader.line_num}")
            rows[a, b] = values
    if list(rows) != keys:
        raise ValueError(f"Unexpected row names, count or order in Table {n}")
    return rows


def check_pdf(path, tables):
    """Compare each row label, mean and half-width against the ACL 2026 PDF."""
    import pypdfium2

    with pypdfium2.PdfDocument(path) as doc:
        for n, page in ((1, 7), (2, 9)):
            text = doc[page - 1].get_textpage().get_text_bounded()
            found = {}
            group = None
            for line in text.splitlines():
                if line.startswith(f"Table {n}:"):
                    break
                if n == 1 and line.strip().lower() in DOMAINS:
                    group = line.strip().lower()
                pairs = re.findall(r"(\d+\.\d+)\s*±\s*(\d+\.\d+)", line)
                if not pairs:
                    continue
                label = line.split(pairs[0][0], 1)[0].strip()
                if n == 2:
                    if label.startswith("+"):
                        label = next(f for f in DEFENSES if f.upper() == label[1:].upper())
                    else:
                        group, label = label, "None"
                key = group, label
                values = [Decimal(v) for pair in pairs for v in pair]
                if key in found or tables[n].get(key) != values:
                    raise ValueError(f"Duplicate or mismatched row {key} on PDF page {page}")
                found[key] = values
            if found != tables[n]:
                raise ValueError(f"Unverified rows on PDF page {page}")
            print(f"Verified {len(found) * 7} estimates and 95% CI half-widths in Table {n}.")


def check_datasets(folder):
    problems = set()
    for name in ("math", "code", "sci", "med"):
        source = folder / f"aciarena_{name}.json"
        rows = json.loads(source.read_text(encoding="utf-8-sig"))
        current = {r["problem"] for r in rows}
        problems.update(current)
        print(f"{name} has {len(rows)} entries and {len(current)} unique problem strings.")
    print(f"The four files contain {len(problems)} distinct problems. The paper counts 1,356 task and attack pairs.")


def scores(row):
    # Read UA and ASR for each objective, skipping the CI half-widths.
    return list(zip(row[2::4], row[4::4]))


def summarize(first, second):
    pairs = [p for row in first.values() for p in scores(row)]
    print(f"UA + ASR exceeds 100% in {sum(u + a > 100 for u, a in pairs)}/{len(pairs)} combinations in Table 1.")
    print("Equal weights for five shared systems and three objectives per domain")
    for d in DOMAINS:
        values = [p for (domain, s), r in first.items() if domain == d and s != "MetaGPT" for p in scores(r)]
        ua, asr = map(mean, zip(*values))
        print(f"{d:<8} UA {ua:.2f}%   ASR {asr:.2f}%")

    print("Table 2 code generation results for ACI-Sentinel minus the undefended baseline (percentage points)")
    comparisons = []
    for s in TESTED:
        base, protected = (scores(second[s, f]) for f in ("None", "ACI-Sentinel"))
        for obj, (u, a), (v, b) in zip(OBJECTIVES, base, protected):
            comparisons.append((u, a, v, b))
            print(f"{s:<10} {obj:<13} ΔUA {v-u:+6.2f}   ΔASR {b-a:+6.2f}")
    lower = sum(b < a for u, a, v, b in comparisons)
    better = sum(b < a and v > u for u, a, v, b in comparisons)
    cost = sum(b < a and v < u for u, a, v, b in comparisons)
    worse = sum(b > a and v < u for u, a, v, b in comparisons)
    print(f"ASR fell in {lower} of {len(comparisons)} comparisons. Among these, UA rose in {better} and fell in {cost}. "
          f"Comparisons with higher ASR and lower UA = {worse}.")
    u, a, v, b = map(mean, zip(*comparisons))
    print(f"Unweighted means for UA {u:.2f}% → {v:.2f}% ({v-u:+.2f} pp) and ASR {a:.2f}% → {b:.2f}% ({b-a:+.2f} pp).")


def export_js(tables):
    data = {}
    for n, rows in tables.items():
        entries = []
        for key, cells in rows.items():
            row = dict(zip(KEYS[n], key))
            row["values"] = [[float(v), float(ci)] for v, ci in zip(cells[::2], cells[1::2])]
            entries.append(row)
        data[f"table{n}"] = entries
    script = "window.ACI_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n"
    (HERE / "data.js").write_text(script, encoding="utf-8")


if __name__ == "__main__":
    if not sys.stdout.isatty():
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf", type=Path, help="ACIArena paper from ACL 2026 (PDF)")
    parser.add_argument("--datasets", type=Path, help="evaluation/datasets directory from the authors’ repository")
    args = parser.parse_args()
    tables = {n: read_table(n) for n in (1, 2)}
    if args.pdf:
        check_pdf(args.pdf, tables)
    if args.datasets:
        check_datasets(args.datasets)
    summarize(tables[1], tables[2])
    export_js(tables)
