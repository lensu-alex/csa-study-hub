# Practice exercises (index.html#/practice, data/practice-*.js)

The Practice page has two sets, each split into chapters (data/practice-chapters.js):
- **final**: written exercises for the final exam, one chapter per seminar/lecture block. Every exercise worked in
  Rusu's seminars 0x00–0x05 is included with `orig: true`, plus new exercises of the same kinds.
- **coloc**: written exercises in the style of the January lab assessment (colocviu), one chapter per kind of
  question in the past papers. All new, each says which past question it is like (`like`).

The reader: a first-year CS student (English-language program). Plain English, short sentences, every acronym
spelled out the first time in an exercise. Read tools/CONTENT-GUIDE.md for the course background.

## Format
data/practice-<name>.js:

    window.CSA_PRACTICE = (window.CSA_PRACTICE || []).concat([
      { id: "f-num-1", set: "final", ch: "num", lvl: 1, topic: "…", q: "statement", hints: ["…", "…"], a: "worked solution", ans: "short answer", doc: "c1", p: 30 },
      { id: "f-num-o1", set: "final", ch: "num", lvl: 2, orig: true, doc: "s0", p: 12, topic: "…", q: "…", hints: [...], a: "…", ans: "…" },
      { id: "c-rv-enc-1", set: "coloc", ch: "rv-enc", lvl: 2, like: "Lab test 3, 2025 · RISC-V 0x02", doc: "lab2", p: 4, topic: "…", q: "…", hints: [...], a: "…", ans: "…",
        run: { sim: "rv", code: "main:\n  ..." } },
      ...
    ]);

- id     unique, never renamed or reused later (saved progress is keyed by it).
         final: "f-<ch>-<k>" for new ones, "f-<ch>-o<k>" for seminar originals. coloc: "c-<ch>-<k>".
- set, ch  set ("final" | "coloc") and a chapter id from data/practice-chapters.js.
- lvl    1 = easy (one idea, a few lines), 2 = medium (the standard exam / colocviu question),
         3 = hard (several steps, a trap, the hardest question of a paper).
- orig   final set only: true ONLY for an exercise that is set or solved in the seminar notes (s0..s5). Statement as
         in the notes, cleaned up and translated to clear English; solution = the notes' solution typed out, missing steps
         filled in. If the notes are wrong, correct it and say so in one line ("The notes write …; it should be …").
         If the notes only state an exercise without a solution, include it with orig and write the solution yourself.
- doc, p  where the theory is (new exercises) or where the exercise is solved (originals): a doc id of the hub
         (c1..c12 lectures, s0..s5 seminars, lab0/lab1/lab2 lab handouts, lp2/lp4/lp7, tut1..tut4) and its page number
         (1-based, as in slides/<doc>/NNN.jpg). Pick a page that really shows that theory: grep txt/lectures/<doc>.txt.
         Seminar solution decks are incremental (each slide adds a line): for originals use the page where the solution is complete.
- like   coloc set (and optional for new final exercises): the past question this mirrors, as a short label,
         e.g. "Lab test 2, 2024 · c" or "Final 2025 v3 · subject 6".
- topic  a few plain words ("two's complement overflow"); it is shown as the first hint ("Method: …").
- hints  1–3 hints, each a nudge, not the solution.
- a      full worked solution. ans: the short final answer (one line).
- run    optional: { sim: "asm" | "rv", code } adds an "Open in the simulator" button to the solution (x86 AT&T
         32-bit program for asm, RISC-V for rv). The code must assemble and run in the site's simulators
         (node tools/asm-run.js file.s / node tools/rv-run.js file.s). Use it when running the code helps.

## Text
Strings are JS strings ("\n" separates paragraphs). Inside: `backticks` = inline code, **bold**, *italic*.
A block between a line "```" and the next line "```" is shown as preformatted code (assembly listings, stack
drawings, tables, truth tables, bit layouts). Inside a code block, write the lines exactly as they should look.
Lines starting with "- " are bullets. No LaTeX: write math in plain text / Unicode (2³², log₂, Σ, ≤, ×, ·, ⊕).
Use straight ASCII quotes for JS strings; typographic quotes inside are fine. No "—" as a sentence joiner.

## Correctness (most important)
Every number in every answer must be checked by running something:
- arithmetic, bases, IEEE 754, entropy, cache fields, CPI: python3 (struct.pack for floats, numpy.float16 if needed).
- x86 code: node tools/asm-run.js prog.s [--bp label] (prints registers, flags, output).
- RISC-V code and encodings: node tools/rv-run.js prog.s [--json] (machine code + state); the encoder in
  assets/rv32.js is byte-exact (checked against Capstone).
- Truth tables / Boolean simplification: brute-force all inputs in python.
Write scratch files in your own temp folder, never in the repo.

## Check
node tools/practice-check.js must print "all good" (it validates every data/practice-*.js file loaded by index.html;
while you work, check your file with: node tools/practice-check.js data/practice-<name>.js).
Do not edit any other file. Do not commit.
