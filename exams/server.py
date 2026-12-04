#!/usr/bin/env python3
"""Practice-exam server for the CSA study hub.

Serves the hub (so exams.html can use assets/app.css) and a small JSON API. When you submit
an exam, your answers are saved in exams/results/ and graded in the background by Claude Code
running headless (`claude -p`), using your own Claude login, no API key.

    python3 exams/server.py            # then open http://localhost:8643/exams.html
    python3 exams/server.py --open     # same, and opens the browser
    python3 exams/server.py --host 0.0.0.0   # reachable from other devices (phone over Tailscale)

Standard library only; works on macOS and Linux.
"""
import argparse
import json
import os
import queue
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BANK = HERE / "bank"
RESULTS = HERE / "results"
GRADE_TIMEOUT = 15 * 60

GRADE_SCHEMA = {
    "type": "object",
    "properties": {
        "parts": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "score": {"type": "number"},
                    "verdict": {"type": "string", "enum": ["full", "partial", "wrong", "blank"]},
                    "feedback": {"type": "string"},
                    "missing": {"type": "array", "items": {"type": "string"}},
                },
                "required": ["id", "score", "verdict", "feedback", "missing"],
            },
        },
        "overall": {"type": "string"},
        "study": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["parts", "overall", "study"],
}

PROMPT_HEAD = """You are grading a written practice exam for the course "Computer Systems Architecture"
(University of Bucharest, lecturer Cristian Rusu). Grade like a fair university examiner:

- Score each part from 0 to its maximum, in steps of 0.5, using the rubric. Award a rubric point
  when the idea is clearly there, even in different words, in note form, or in Romanian.
- Do not take points off for brevity, only for missing or wrong content. Irrelevant padding earns
  nothing but costs nothing, unless it contradicts itself.
- Numeric answers (conversions, two's complement, IEEE 754 bits, register values, cycle counts) must be
  exact: check them yourself, digit by digit; equivalent forms (hex vs binary, with or without leading
  zeros, results that correctly account for overflow) are fine. Table questions: score each cell as the
  rubric says. Show the correct value in the feedback for every wrong cell.
- For "what does this code compute / what is in the register" the exact result matters, and the
  explanation is needed for full marks when the question asks for one.
- Anything correct and relevant beyond the model answer can earn rubric points it fits.
- Empty answer: score 0, verdict "blank", feedback "No answer.", missing = the rubric points.
- feedback: 1-3 short sentences to the student ("you"): what was right, what was wrong and why.
  Plain English, spell out acronyms. missing: the key points they lost marks for (short phrases).
- overall: 2-3 sentences on the whole paper. study: 2-5 concrete things to revise, each naming the
  lecture/slide (e.g. "IEEE 754 rounding, lecture 0x05 slide 23").
Return one entry in "parts" for every part id below, in the same order.

"""


def claude_bin():
    found = shutil.which("claude")
    if found:
        return found
    for p in ("~/.local/bin/claude", "~/.claude/local/claude", "/opt/homebrew/bin/claude",
              "/usr/local/bin/claude", "~/.npm-global/bin/claude"):
        p = os.path.expanduser(p)
        if os.path.exists(p):
            return p
    return None


def load_exam(exam_id):
    path = BANK / f"{exam_id}.json"
    if not path.is_file() or "/" in exam_id or ".." in exam_id or exam_id == "index":
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def all_parts(exam):
    for s in exam["subjects"]:
        for p in s["parts"]:
            yield s, p


def public_exam(exam):
    """The exam without model answers and rubrics."""
    out = {k: exam.get(k) for k in ("id", "title", "focus", "minutes", "total", "kind", "date", "partial")}
    out["subjects"] = [{
        "n": s["n"], "title": s["title"], "points": s["points"],
        "parts": [{k: p[k] for k in ("id", "points", "q", "code", "note") if k in p} for p in s["parts"]],
    } for s in exam["subjects"]]
    return out


def attempts(exam_id):
    d = RESULTS / exam_id
    if not d.is_dir():
        return []
    out = []
    for f in sorted(d.glob("*.json")):
        try:
            r = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        out.append({"attempt": r["attempt"], "status": r["status"], "score": r.get("score"),
                    "total": r.get("total"), "submitted": r.get("submitted")})
    return out


def write_result(rec):
    d = RESULTS / rec["exam"]
    d.mkdir(parents=True, exist_ok=True)
    tmp = d / f".{rec['attempt']}.tmp"
    tmp.write_text(json.dumps(rec, indent=1, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, d / f"{rec['attempt']}.json")


def read_result(exam_id, attempt):
    if "/" in exam_id or "/" in attempt or ".." in exam_id + attempt:
        return None
    f = RESULTS / exam_id / f"{attempt}.json"
    if not f.is_file():
        return None
    return json.loads(f.read_text(encoding="utf-8"))


def build_prompt(exam, answers):
    lines = [PROMPT_HEAD, f"EXAM: {exam['title']} ({exam['total']} points)\n"]
    for s, p in all_parts(exam):
        lines.append(f"=== PART {p['id']} ({p['points']} points) - subject {s['n']}: {s['title']}")
        lines.append(f"QUESTION: {p['q']}")
        if p.get("code"):
            lines.append("CODE:\n" + p["code"])
        if p.get("note"):
            lines.append("N.B.: " + p["note"])
        lines.append("MODEL ANSWER: " + p["answer"])
        lines.append("RUBRIC: " + " | ".join(p["rubric"]))
        if p.get("refs"):
            lines.append("SLIDES: " + ", ".join(
                r.replace("c", "lecture ", 1).replace(" s", " slide ") for r in p["refs"]))
        ans = (answers.get(p["id"]) or "").strip()
        lines.append("STUDENT ANSWER:\n" + (ans if ans else "(empty)"))
        lines.append("")
    return "\n".join(lines)


def run_claude(prompt, model):
    exe = claude_bin()
    if not exe:
        raise RuntimeError("The `claude` command was not found. Install Claude Code and log in, then press Regrade.")
    cmd = [exe, "-p", "--output-format", "json", "--tools", "",
           "--json-schema", json.dumps(GRADE_SCHEMA)]
    if model:
        cmd += ["--model", model]
    proc = subprocess.run(cmd, input=prompt, capture_output=True, text=True,
                          timeout=GRADE_TIMEOUT, cwd=str(HERE))
    try:
        out = json.loads(proc.stdout)
    except ValueError:
        raise RuntimeError(f"claude exited with code {proc.returncode}: {(proc.stderr or proc.stdout)[-600:]}")
    if out.get("is_error") or not out.get("structured_output"):
        raise RuntimeError("claude returned no grade: " + str(out.get("result") or out)[:600])
    return out["structured_output"]


def grade(rec, model):
    exam = load_exam(rec["exam"])
    answers = rec["answers"]
    by_id = {p["id"]: (s, p) for s, p in all_parts(exam)}
    if not any((a or "").strip() for a in answers.values()):
        graded = {"parts": [{"id": i, "score": 0, "verdict": "blank", "feedback": "No answer.",
                             "missing": by_id[i][1]["rubric"]} for i in by_id],
                  "overall": "Nothing was answered.", "study": []}
    else:
        graded = run_claude(build_prompt(exam, answers), model)
    got = {g["id"]: g for g in graded["parts"]}
    parts, total = [], 0.0
    for pid, (s, p) in by_id.items():
        g = got.get(pid) or {"score": 0, "verdict": "wrong", "feedback": "The grader skipped this part; press Regrade.", "missing": []}
        score = max(0.0, min(float(p["points"]), round(float(g["score"]) * 2) / 2))
        total += score
        parts.append({"id": pid, "subject": s["n"], "points": p["points"], "score": score,
                      "verdict": g.get("verdict", "partial"), "feedback": g.get("feedback", ""),
                      "missing": g.get("missing", []), "answer": p["answer"], "rubric": p["rubric"],
                      "refs": p.get("refs", [])})
    rec.update(status="graded", score=total, total=exam["total"], parts=parts,
               overall=graded.get("overall", ""), study=graded.get("study", []),
               graded=time.strftime("%Y-%m-%dT%H:%M:%S"), error=None)


JOBS = queue.Queue()


def worker(model):
    while True:
        exam_id, attempt = JOBS.get()
        rec = read_result(exam_id, attempt)
        if not rec:
            continue
        print(f"[grade] {exam_id} {attempt} ...", flush=True)
        try:
            grade(rec, model)
            print(f"[grade] {exam_id} {attempt}: {rec['score']}/{rec['total']}", flush=True)
        except Exception as e:  # keep the answers, show the error, allow a regrade
            rec.update(status="error", error=str(e))
            print(f"[grade] {exam_id} {attempt} failed: {e}", flush=True)
        write_result(rec)


def pending_on_start():
    """Answers submitted while the server was down (or mid-grade) get graded now."""
    for f in sorted(RESULTS.glob("*/*.json")):
        try:
            r = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if r.get("status") == "grading":
            JOBS.put((r["exam"], r["attempt"]))


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, fmt, *args):  # quiet: the grader prints its own progress
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path in ("/", "/exams"):
            self.send_response(302)
            self.send_header("Location", "/exams.html")
            self.end_headers()
            return
        if path.startswith("/exams/bank/") or path.startswith("/exams/results/"):
            return self.send_json({"error": "not here"}, 404)
        if not path.startswith("/api/"):
            return super().do_GET()
        bits = path.strip("/").split("/")[1:]
        if bits == ["exams"]:
            out = []
            for f in sorted(BANK.glob("*.json")):
                if f.name == "index.json":  # the list used by exams.html without this server
                    continue
                e = json.loads(f.read_text(encoding="utf-8"))
                out.append({"id": e["id"], "title": e["title"], "focus": e.get("focus", ""),
                            "kind": e.get("kind", "practice"), "date": e.get("date"), "partial": e.get("partial", False),
                            "minutes": e["minutes"], "total": e["total"],
                            "subjects": [{"title": s["title"], "points": s["points"]} for s in e["subjects"]],
                            "attempts": attempts(e["id"])})
            return self.send_json({"exams": out, "grader": bool(claude_bin())})
        if len(bits) == 2 and bits[0] == "exam":
            e = load_exam(bits[1])
            return self.send_json(public_exam(e)) if e else self.send_json({"error": "no such exam"}, 404)
        if len(bits) == 3 and bits[0] == "result":
            r = read_result(bits[1], bits[2])
            if not r:
                return self.send_json({"error": "no such attempt"}, 404)
            if r["status"] == "grading":  # what is ahead in the queue, for the waiting screen
                r["queue"] = JOBS.qsize()
            return self.send_json(r)
        self.send_json({"error": "unknown"}, 404)

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        try:
            n = int(self.headers.get("Content-Length") or 0)
            data = json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            return self.send_json({"error": "bad json"}, 400)
        if path == "/api/submit":
            exam = load_exam(str(data.get("exam", "")))
            if not exam:
                return self.send_json({"error": "no such exam"}, 404)
            ids = {p["id"] for _, p in all_parts(exam)}
            answers = {k: str(v)[:20000] for k, v in (data.get("answers") or {}).items() if k in ids}
            attempt = time.strftime("%Y%m%d-%H%M%S")
            rec = {"exam": exam["id"], "title": exam["title"], "attempt": attempt, "status": "grading",
                   "submitted": time.strftime("%Y-%m-%dT%H:%M:%S"), "elapsed": data.get("elapsed"),
                   "host": os.uname().nodename if hasattr(os, "uname") else "", "answers": answers}
            write_result(rec)
            JOBS.put((exam["id"], attempt))
            return self.send_json({"exam": exam["id"], "attempt": attempt})
        if path == "/api/regrade":
            r = read_result(str(data.get("exam", "")), str(data.get("attempt", "")))
            if not r:
                return self.send_json({"error": "no such attempt"}, 404)
            r.update(status="grading", error=None)
            write_result(r)
            JOBS.put((r["exam"], r["attempt"]))
            return self.send_json({"ok": True})
        self.send_json({"error": "unknown"}, 404)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8643)
    ap.add_argument("--model", default="opus", help="model the grader uses (default: opus)")
    ap.add_argument("--open", action="store_true", help="open the exams page in the browser")
    args = ap.parse_args()
    RESULTS.mkdir(exist_ok=True)
    threading.Thread(target=worker, args=(args.model,), daemon=True).start()
    pending_on_start()
    srv = ThreadingHTTPServer((args.host, args.port), Handler)
    url = f"http://localhost:{args.port}/exams.html"
    print(f"CSA practice exams: {url}")
    print("Grader:", claude_bin() or "NOT FOUND (install Claude Code; answers are still saved)")
    print("Ctrl-C to stop.", flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print()
        sys.exit(0)


if __name__ == "__main__":
    main()
