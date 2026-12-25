# Handoff

**2026-12-25 (night):** lectures 0x06, 0x07 and 0x08 appeared in English on the course page and replaced the Romanian decks (same slides, same numbers, so notes,
quiz refs and saved progress are unchanged); their notes no longer translate slide titles. `tools/build.py . c9 c10` now renders only the named decks.
**Next:** do the same for 0x09-0x0C when they appear in English: PDF into pdfs/, `pdf=EN + ...` and no `lang="ro"` in build.py, run it for those ids,
clean the translation lead-ins in data/notes-4.js, the "0x09-0x0C exist only in Romanian" line in assets/app.js and README.txt, bump `?v=`.

**2026-12-25 (evening):** one Desktop shortcut, "Exam Prep", opens the front page with all hubs at http://localhost:8640 and Claude corrects exams in each of them (server: `../lensu-alex.github.io/local/`, shortcut: `sh ../lensu-alex.github.io/local/make-shortcut.sh`, once per laptop). `exams/start.sh` now opens that server; the per-hub shortcut and script are gone. This hub's `exams/server.py` still does its own grading logic. Every page links back to "All subjects".

**2026-12-25:** the public exam page is self-check only (model answers and rubrics, no mention of Claude). Claude grading works when the page is opened through the local server / Desktop shortcut.

**State (2026-12-03):** CSA study hub built from the TTCS hub, published on GitHub Pages
(https://lensu-alex.github.io/csa-study-hub/). All content written and checked.

- Theory: 12 lecture decks (0x00-0x08 English, 0x09-0x0C Romanian), English note on every slide (542),
  ~290 quiz questions, ~290 theory flashcards, glossary, 160-row cheat sheet; seminars and lab handouts in the viewer.
- Assembly lab (asm.html): own x86 simulator (assets/x86.js, differential-tested against Unicorn), gdb console,
  14 lessons, 59 exercises (214 tests), 33 lab tests (real past tests translated + 6 practice), tracing drills.
- Final exam (exams.html): 10 real past finals translated (2020-2025) + 8 practice papers; local Claude grader on
  port 8643 (TTCS uses 8642).

- RISC-V lab (rv.html, added 2026-12-04): Ripes-like RV32IMC simulator (assets/rv32.js, byte-exact encodings;
  differential-tested vs Unicorn + Capstone: tools/test/rvfuzz.py), encoder/decoder, 5-stage pipeline tool, drills,
  15 lessons, 53 exercises (procedure tests enforce callee-saved regs), 11 tests: the RISC-V + performance/cache parts
  of the 7 January colocviu papers (2024: Part 0x01+0x02, 2025: Part 0x01 + RISC-V questions of 0x02) + 4 practice.
  Official-key corrections are noted in each test's intro/explanations. Check: `node tools/rv-check.js`.

- Colocviu page (colocviu.html, 2026-12-04, user asked for "a page with colocviu tests and what you generate"):
  whole January papers with one timer; past ones reference questions in asm-tests/rv-tests (data/coloc.js, `lead` shows
  the shared objdump listing), 6 new practice papers inline (data/coloc-practice.js). asm.js / rv.js have an embed mode
  (window.LAB_EMBED) so their widgets work on this page. Check: `node tools/coloc-check.js`.
- Final exams page (exams.html, nav "Final exams"): now also works without the server (Pages): papers from
  exams/bank/index.json (`python3 exams/make-index.py` after adding one), self-marking against model answers.

**Next:** when new lectures/labs appear on cs.unibuc.ro/~crusu/asc_en, add them (README.txt). Possible extras:
per-slide notes for seminar/lab/tutoring PDFs. Official answers we think are wrong are noted in each exam's answer text.

**Machine-specific:** pdfs/, pdfs-ro/, txt/ and .venv exist only on the Mac (gitignored; re-download with the
URLs in data/slides.js). exams/results/ is private and synced via `proj data`.

**2026-12-04:** added the RISC-V lab; fixed the quiz "Next question" button showing before an answer (CSS `[hidden]` rule in assets/app.css); full browser sweep of every page found no errors.


- 2026-12-16: **Practice page** (index.html#/practice, nav "Practice"), asked for by the user: 353 written exercises.
  Final set (204): every Seminar 0x00-0x05 exercise (orig, 80) + new ones per chapter (num, info, logic, arith, isa,
  mem, bin). Colocviu set (149): 11 chapters, one per kind of past colocviu question, each with a `like` label.
  Mistakes found in Rusu's seminar notes are corrected and flagged inside the solutions (e.g. s5 ex. 1 a/c impossible,
  s5 ex. 7b CPI 2.125, s3 ex. 11 0.2+0.3 = 0.5 exactly, s2 ex. 13 needs a >= b). Check: node tools/practice-check.js.
  Seminar 0x05 in the viewer is now the 52-page solution deck (pdfs-ro/...Seminar 0x05 - rezolvari.pdf, from /~crusu/asc/).
  Fixed the asm-tests explanation claiming the simulator rejects `inc var` without a suffix (it assumes l).
  Next: if new seminars/lab tests appear, add exercises to the matching data/practice-*.js (ids never renumbered).

