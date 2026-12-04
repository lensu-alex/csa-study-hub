#!/usr/bin/env python3
"""Write exams/bank/index.json (the list of papers) so exams.html can show them without the local server
(e.g. on GitHub Pages: take a paper, then mark it yourself against the model answers).
Run after adding or removing a paper in exams/bank/."""
import json, pathlib
bank = pathlib.Path(__file__).resolve().parent / "bank"
ids = sorted(f.stem for f in bank.glob("*.json") if f.name != "index.json")
(bank / "index.json").write_text(json.dumps(ids, indent=1) + "\n", encoding="utf-8")
print(f"{len(ids)} papers in {bank / 'index.json'}")
