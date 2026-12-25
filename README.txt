CSA Study Hub
=============

Study site for Computer Systems Architecture (University of Bucharest, Cristian Rusu, Fall 2026).
Live: https://lensu-alex.github.io/csa-study-hub/   Locally: open index.html (or any static server).
Progress is kept in the browser; the Flashcards page saves/loads a progress file to move it between devices.

Pages
  index.html  lectures (slide viewer with an English explanation per slide), quizzes, flashcards,
              cheat sheet, glossary, search. Lectures 0x09-0x0C exist only in Romanian.
  asm.html    assembly lab: x86 AT&T simulator + gdb console (assets/x86.js, assets/gdb.js),
              lessons, exercises that check themselves, past + practice lab tests, tracing drills.
  rv.html     RISC-V lab (lab part 0x02): Ripes-like RV32IMC simulator (assets/rv32.js, byte-exact: real
              encodings), encoder/decoder, 5-stage pipeline tool, lessons, exercises, the RISC-V parts of the
              past lab tests + practice tests, drills. Page code assets/rv.js; content guide tools/RV-GUIDE.md.
  colocviu.html  the January final lab assessment as whole timed papers (x86 + RISC-V + general parts in the
              original order): 15 past papers composed from data/asm-tests.js + data/rv-tests.js (data/coloc.js), and
              6 generated practice papers (data/coloc-practice.js). Check: node tools/coloc-check.js
  index.html#/practice  practice exercises in two sets, by chapter, with levels, hints and worked solutions:
              "final" = every exercise of seminars 0x00-0x05 (marked From Seminar) + new ones of the past-final kinds,
              "coloc" = one chapter per kind of question in the past colocviu papers. Data: data/practice-*.js,
              chapters data/practice-chapters.js, format tools/PRACTICE-GUIDE.md. Check: node tools/practice-check.js
  exams.html  final-exam practice, graded by Claude Code on your laptop (see below).

Folders
  pdfs/, pdfs-ro/  original PDFs from cs.unibuc.ro/~crusu/asc_en and /asc (gitignored; the viewer links
                   to the course site instead)
  slides/ thumbs/  every page as an image (tools/build.py)
  data/            slides.js (generated), notes-1..4.js (explanations per slide), quiz-1..4.js,
                   theory-1..4.js (flashcards), gloss-*.js (glossary), cheats.js (cheat sheet),
                   asm-lessons.js, asm-exercises.js, asm-tests.js (x86 lab), rv-lessons.js, rv-exercises.js,
                   rv-tests.js (RISC-V lab), formats in tools/*GUIDE.md
  exams/bank/      final exams as JSON (past-* = real papers translated, exam01-08 = practice)
  tools/           build.py (render slides), asm-run.js (run a program in the simulator from the CLI),
                   test/ (differential test of the simulator against Unicorn)

Adding a lecture (e.g. when 0x09+ appear in English)
  1. Put the PDF in pdfs/ (or pdfs-ro/), add/adjust its entry in DOCS in tools/build.py.
  2. python3 -m venv .venv && .venv/bin/pip install pymupdf && .venv/bin/python tools/build.py . [ids]   (ids, e.g. c9 c10: only render those, keep the rest)
  3. Rewrite that lecture's block in data/notes-N.js (slide numbers change!) and its quiz/theory refs.
  Bump ?v=N on the script tags in index.html / asm.html after changes (GitHub Pages caches ~10 min).

Simulator checks
  node tools/asm-run.js prog.s --bp et_exit        run a program, show registers
  .venv/bin/pip install unicorn; .venv/bin/python tools/test/fuzz.py 600 1 > /tmp/c.json; node tools/test/fuzzcheck.js /tmp/c.json
    (needs clang; compares random instruction sequences with Unicorn; only undefined-flag cases may differ)
  node tools/rv-run.js prog.s [--bp label | --call proc --args '["&v",5]']   run a RISC-V program
  node tools/rv-check.js                            check every RISC-V lesson snippet, exercise and test
  .venv/bin/pip install unicorn capstone; .venv/bin/python tools/test/rvfuzz.py 300
    (RISC-V: random programs vs Unicorn, random words vs the Capstone decoder)

Practice exams (exams.html)
  Start:   python3 exams/server.py --open        (http://localhost:8643/exams.html)
  Shortcut: sh ../lensu-alex.github.io/local/make-shortcut.sh   once per laptop: one "Exam Prep" shortcut for all hubs
  Without the server (GitHub Pages) the page reads exams/bank/ directly and you mark yourself against the model
  answers; after adding a paper run python3 exams/make-index.py (writes exams/bank/index.json).
  Needs python3 and Claude Code (`claude`, logged in). Attempts + grades go to exams/results/ (gitignored,
  synced between laptops with proj data pull / push).
