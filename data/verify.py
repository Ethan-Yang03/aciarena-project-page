"""从论文表 1、表 2 复算描述统计并重建 data.js。

python data/verify.py
python data/verify.py --pdf 论文.pdf --datasets evaluation/datasets
仅核对 PDF 时需安装 pypdfium2。无需调用模型或运行论文仓库的代码。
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
    """每个指标有两列，第一列是百分数，第二列是论文 ± 后的 95% 置信区间半宽。"""
    keys = ([(d, s) for d in DOMAINS for s in SYSTEMS if s != "MetaGPT" or d == "code"]
            if n == 1 else [(s, f) for s in TESTED for f in DEFENSES])
    rows = {}
    with (HERE / f"table{n}.csv").open(encoding="utf-8-sig", newline="") as source:
        reader = csv.reader(source)
        if next(reader) != [*KEYS[n], *COLUMNS]:
            raise ValueError(f"表 {n} 字段名或顺序有误")
        for a, b, *cells in reader:
            values = list(map(Decimal, cells))
            if (a, b) in rows or len(values) != 14 or not all(0 <= v <= 100 for v in values):
                raise ValueError(f"表 {n} 第 {reader.line_num} 行重复或数值异常")
            rows[a, b] = values
    if list(rows) != keys:
        raise ValueError(f"表 {n} 行名、行数或顺序与论文不一致")
    return rows


def check_pdf(path, tables):
    """按 ACL 2026 正式版的页码提取行名、均值和区间半宽，逐项比对。"""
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
                    raise ValueError(f"PDF 第 {page} 页 {key} 与 CSV 不符或重复")
                found[key] = values
            if found != tables[n]:
                raise ValueError(f"PDF 第 {page} 页有未能核对的行")
            print(f"表 {n} 已核对 {len(found) * 7} 个点估计及其 95% 置信区间半宽。")


def check_datasets(folder):
    problems = set()
    for name in ("math", "code", "sci", "med"):
        source = folder / f"aciarena_{name}.json"
        rows = json.loads(source.read_text(encoding="utf-8-sig"))
        current = {r["problem"] for r in rows}
        problems.update(current)
        print(f"{name} 共 {len(rows)} 条，按 problem 原文去重后有 {len(current)} 题。")
    print(f"四份文件合并去重后有 {len(problems)} 道题，与论文的 1,356 个任务和攻击配对分开计数。")


def scores(row):
    # 从交替存放的点估计、区间半宽中取出三个目标各自的 UA 和 ASR。
    return list(zip(row[2::4], row[4::4]))


def summarize(first, second):
    pairs = [p for row in first.values() for p in scores(row)]
    print(f"表 1 中 UA + ASR > 100% 的组合有 {sum(u + a > 100 for u, a in pairs)}/{len(pairs)}。")
    print("四域共同的五个系统，每个域内 5 × 3 个组合等权平均")
    for d in DOMAINS:
        values = [p for (domain, s), r in first.items() if domain == d and s != "MetaGPT" for p in scores(r)]
        ua, asr = map(mean, zip(*values))
        print(f"{d:<8} UA {ua:.2f}%   ASR {asr:.2f}%")

    print("表 2 代码域，ACI-Sentinel 减同表无防御基线，单位为百分点")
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
    print(f"共 {len(comparisons)} 组，ASR 降低 {lower} 组，其中 UA 上升 {better} 组、下降 {cost} 组。"
          f"ASR 上升且 UA 下降 {worse} 组。")
    u, a, v, b = map(mean, zip(*comparisons))
    print(f"等权平均 UA {u:.2f}% → {v:.2f}%（{v-u:+.2f}），ASR {a:.2f}% → {b:.2f}%（{b-a:+.2f}）。")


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
    parser.add_argument("--pdf", type=Path, help="ACL 2026 版 ACIArena PDF 文件")
    parser.add_argument("--datasets", type=Path, help="论文仓库的 evaluation/datasets 目录")
    args = parser.parse_args()
    tables = {n: read_table(n) for n in (1, 2)}
    if args.pdf:
        check_pdf(args.pdf, tables)
    if args.datasets:
        check_datasets(args.datasets)
    summarize(tables[1], tables[2])
    export_js(tables)
