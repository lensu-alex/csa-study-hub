# Content guide for the CSA study hub (Computer Systems Architecture, Univ. of Bucharest, Cristian Rusu)

The site is a clone of the TTCS study hub at ~/Desktop/TTCS-Course (look at its data/ files as examples:
notes-1.js, quiz-1.js, theory.js, glossary.js). Same formats, but the global names start with CSA_.

Slides: slides/<docid>/NNN.jpg (one image per PDF page, 1-based). Slide text (extracted, may be messy):
txt/lectures/<docid>.txt. Look at the slide IMAGES for diagrams/tables/formulas the text misses.
Many decks use incremental builds: consecutive slides repeat the previous one plus one more bullet.
For those, the note may be short ("Adds: …") and point back; do not repeat the whole explanation.

Lecture ids: c0 (0x00 admin), c1, c2, c3 (= lectures 0x03 AND 0x04, one deck), c5, c6..c12 (0x06..0x0C).
c9..c12 slides are in ROMANIAN (c6..c8 are English since 2026-12-25). Notes are always in ENGLISH; for Romanian slides first say in one short line what the
slide says (translate the title/key terms, e.g. "**Memoria cache** = cache memory"), then explain.

The reader: a first-year CS student (English-language program) who finds slides terse. Plain language, short,
spell out every acronym the first time on a slide, concrete examples, worked numbers where the slide has a formula.
Keep each note short: 1–5 lines typical; worked examples may be longer. Mark exam-relevant facts with a "! " box.
Exam: written, in person, materials allowed on the desk, everything from lecture + lab counts. Past finals ask:
base conversions, two's complement, entropy/Huffman/Hamming, Boolean simplification and circuits, IEEE 754,
x86 assembly tracing (AT&T syntax, 32-bit), pipelining, caches, performance (CPI, Amdahl), ELF, boot.
Past finals (Romanian text) are in txt/ (files "*Evaluare Finala*.txt") if you want to see what gets asked.

## Files each writer produces (N = your writer number)
data/notes-N.js
  // header comment like TTCS notes-1.js
  window.CSA_NOTES = Object.assign(window.CSA_NOTES || {}, { c1: { 1: ["…", "- bullet", "    code", "! remember"], 2: [...] }, ... });
  EVERY slide of your lectures gets an entry (title slides and "Last time" slides get one line).
  Inside text: `backticks` = code, **bold**, *italic*. Lines: "text" paragraph, "- " bullet, "    " (4 spaces) code line, "! " remember box.
data/quiz-N.js
  window.CSA_QUIZ = Object.assign(window.CSA_QUIZ || {}, { c1: [ { q, o: [correct, wrong, wrong, wrong], e: explanation, p: slide }, ... ] });
  15–25 multiple-choice questions per lecture (c0: about 6). FIRST option is the correct one (they get shuffled).
  Wrong options must be plausible. Mix concept questions and small computations (convert, compute entropy, simplify…).
  Double-check every computed answer (use python3 to verify numbers).
data/theory-N.js
  window.CSA_THEORY = (window.CSA_THEORY || []).concat([ [question, short answer, lectureNumber, slide], ... ]);
  lectureNumber is the numeric n: 0,1,2,3 (for the 0x03–0x04 deck),5,6,...,12. 20–35 cards per lecture (c0: ~5).
data/gloss-N.js
  window.CSA_GLOSS = (window.CSA_GLOSS || []).concat([ [term, stands for, plain meaning], ... ]);
  Acronyms and jargon that appear on YOUR slides (e.g. LSB, MSB, ALU, CMOS, FSM, IEEE, NaN, CPI, ISA, ELF, MBR…).
  Format as TTCS glossary.js: [ "term|alt spelling", "What it stands for", "Plain meaning" ]; optional 4th "n" for
  names that are not acronyms (instruction names, file names) and optional 5th regex string. Others write the same file
  type for other lectures, so duplicates are fine (they get merged), but keep yours to terms on your slides.

Rules: valid JavaScript (run `node -e "require('./data/notes-N.js')"` style check: e.g.
  node -e "global.window={};require('/abs/path/data/notes-N.js');console.log(Object.keys(window.CSA_NOTES))").
Do not edit any other file. Do not commit. Use straight ASCII quotes for JS strings; typographic quotes inside are fine.
Use the en dash/em dash sparingly; never write "—" as a sentence joiner, prefer commas or colons.
