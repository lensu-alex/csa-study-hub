# Handoff

**State (2026-12-03):** CSA study hub built from the TTCS hub, published on GitHub Pages
(https://lensu-alex.github.io/csa-study-hub/). All content written and checked.

- Theory: 12 lecture decks (0x00-0x05 English, 0x06-0x0C Romanian), English note on every slide (542),
  ~290 quiz questions, ~290 theory flashcards, glossary, 160-row cheat sheet; seminars and lab handouts in the viewer.
- Assembly lab (asm.html): own x86 simulator (assets/x86.js, differential-tested against Unicorn), gdb console,
  14 lessons, 59 exercises (214 tests), 33 lab tests (real past tests translated + 6 practice), tracing drills.
- Final exam (exams.html): 10 real past finals translated (2020-2025) + 8 practice papers; local Claude grader on
  port 8643 (TTCS uses 8642).

**Next:** when new lectures/labs appear on cs.unibuc.ro/~crusu/asc_en, add them (README.txt). Possible extras:
RISC-V simulator (lab part 0x02), more drills. Official answers we think are wrong are noted in each exam's answer text.

**Machine-specific:** pdfs/, pdfs-ro/, txt/ and .venv exist only on the Mac (gitignored; re-download with the
URLs in data/slides.js). exams/results/ is private and synced via `proj data`.

**2026-12-04:** fixed the quiz "Next question" button showing before an answer (CSS `[hidden]` rule in assets/app.css); full browser sweep of every page found no errors.
