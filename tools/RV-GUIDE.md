# RISC-V lab content guide (rv.html, the RISC-V section of the CSA study hub)

Course: Computer Systems Architecture, Univ. of Bucharest (Cristian Rusu). Lab part 0x02 (labs 9–11) is RISC-V,
RV32I + M (+ C), run in the Ripes simulator (ripes.me). Source handout (English):
txt/"Computer Systems Architecture (CSA) - Laboratory Part 0x02.txt" (page images: slides/lab2/NNN.jpg, doc id `lab2`),
plus "Tutoriat 4 2024" (RISC-V tutoring, Romanian, doc id `tut4`, txt/*Tutoriat 4 2024.txt).
The site is English. The x86 lab (asm.html, tools/LAB-GUIDE.md, data/asm-*.js) is the model for tone and format.

## What the lab uses (match Ripes)
- Memory: .text at 0x00000000, .data at 0x10000000 (gp = 0x10000000), sp = 0x7ffffff0. Ripes starts at the FIRST
  instruction of .text (so main goes first). A program may simply end (run past its last instruction) or exit with
  `li a7, 10; ecall` / `li a7, 93; li a0, 0; ecall`.
- The handout accesses data both by label (`la a0, v`, `lw a0, x`) and by offset from gp (`lw a0, 4(gp)`).
- ecall: a7 = number, a0.. = arguments. 1 print int (a0), 4 print string (a0 = address), 11 print char, 34 print hex,
  36 print unsigned, 10 exit, 93 exit with code a0. (The site also accepts 5 read int → a0 and 12 read char; Ripes has no
  input calls, so use them sparingly and say so.)
- Calling convention: a0–a7 arguments, a0/a1 return values, ra return address (jal/call), ret = jalr x0, ra, 0.
  Callee-saved: s0–s11, sp (s0 = fp). Caller-saved: t0–t6, a0–a7, ra. Frame skeleton from the handout:
      proc:
          addi sp, sp, -8
          sw ra, 4(sp)
          sw s0, 0(sp)
          addi s0, sp, 8
          # body
          lw s0, 0(sp)
          lw ra, 4(sp)
          addi sp, sp, 8
          ret
  (The 2025 lab-test solutions use `add s0, sp, x0` instead and restore through s0; both are fine.)
- Pseudoinstructions: li, la, mv, not, neg, nop, j, jr, ret, call, tail, beqz/bnez/blez/bgez/bltz/bgtz, bgt/ble/bgtu/bleu,
  seqz/snez, `lw rd, label`. Relocations %hi/%lo/%pcrel_hi/%pcrel_lo work. Compressed instructions are written
  explicitly (c.addi, c.lw, c.lwsp, c.swsp, c.li, c.mv, c.add, c.j, c.beqz, … c.not).
- In the simulator, `li` with a 12-bit value is one addi, otherwise lui+addi (2 instructions); `la`, `call`, `lw rd, label`
  are auipc + one instruction (2 instructions = 8 bytes). This matters for auipc/pc questions.

## The simulator (ground truth for every answer)
assets/rv32.js (node + browser). CLI:
  node tools/rv-run.js prog.s [--bp label] [--stdin "5\n"] [--vars '{"n":4,"v":[1,2,3,4]}'] [--mem v:word:4]
  node tools/rv-run.js prog.s --call proc --args '["&v", 5]'     (calls proc like the tests: a0.. = args, checks s-regs)
It prints registers (ABI name / xN, hex, signed), pc, output, notes, memory. It is byte-exact (differential-tested against
Unicorn and Capstone): encodings, auipc values, jumping into .data, etc. are real.
EVERY register value / output / encoding / memory value you put in an answer must come from running it in the simulator
(write small node scripts with require('./assets/rv32.js'): RV.assemble(src, {vars}) → p (p.ok, p.errors, p.instrs[i].word,
p.symbols), new RV.Machine(p, {stdin}), m.run(new Set([addr])), m.reg('a0'), m.read(addr, 4), m.out; RV.callProc(p, name, args)).
If you find a simulator bug, write it down in your report (program + expected vs actual) and work around it; do NOT edit assets/rv32.js.
Pipeline / CPI / cache answers are computed by hand: the site's pipeline tool uses these rules, use the same:
5 stages IF ID EX MEM WB; registers are written in the first half of WB and read in the second half of ID (so a consumer's ID
may share the producer's WB cycle). "Stalls only (no forwarding)": consumer ID ≥ producer WB. "Forwarding + hazard detection"
(Ripes' 5-stage processor): only load-use costs a stall (consumer EX ≥ load MEM + 1). No-hazard total = n + 4 cycles.
(Check: lw t0,4(gp); lw s1,12(gp); add t0,t0,s1; sw t0,0(gp) with stalls only = 12 cycles, the official answer.)

## Text format (lessons, tasks, explanations)
An array of lines: "text" paragraph · "- " bullet · "    " (4 spaces) code line (consecutive ones form a block)
· "! " remember box · "## " heading. Inside text: `code`, **bold**, *italic*. A code block that contains "main:" gets a
"Run in the simulator" button, so make such blocks complete programs (main first).

## data/rv-lessons.js
window.RV_LESSONS = [ { id: "r01", title, blurb, ref: "lab2 9" (doc id + PDF page), body: [lines] }, ... ]
About 12 lessons in handout order: 1 why RISC-V (RISC vs CISC, load-store, open ISA, extensions I/M/C/A/F/D, x86 comparison)
· 2 registers (x0–x31, ABI names, x0 = 0, caller/callee-saved table) and Ripes (sections, gp, sp, starts at first instruction)
· 3 data types and directives (.byte .half .word/.long .asciz .space), little endian, gp offsets
· 4 arithmetic and logic (add/sub/addi, and/or/xor, sll/srl/sra + immediate forms, no subi, slt/sltu, mul/div/rem, M extension,
  division by zero gives -1 / remainder = dividend, no exception) · 5 li/la/mv and lui/auipc (how li and la expand, %hi/%lo,
  %pcrel, auipc arithmetic as in the tests: pc starts at 0, each instruction 4 bytes)
· 6 loads and stores (lw/lh/lb/lbu/sw/sh/sb, offset(reg), load-store architecture, sign vs zero extension)
· 7 branches and jumps (beq…bgeu, pseudo branches, signed vs unsigned, j/jal/jalr, if/else and loops)
· 8 arrays (no indexed addressing: slli + add, pointer walking, the handout's sum example)
· 9 system calls (ecall numbers above, printing numbers and strings, exit)
· 10 procedures (jal/call, ra, ret, jalr; arguments a0–a7, return a0/a1; nested calls must save ra; why a `ret` anywhere
  works in RISC-V but not in x86; jal with another link register, e.g. jal a7, f → return with jr a7)
· 11 the stack and frames (no push/pop, sp 16-byte alignment note, frame with ra + s0, saving s-registers, drawing the stack
  at maximum depth, as the 2025 tests ask) · 12 instruction encoding (formats R I S B U J with field tables, worked encodings
  add a0,a1,a2 = 0x00c58533 and a B-type with negative offset, decoding a hex word back; why opcode clashes between custom
  extensions are a problem) · 13 compressed instructions (RV32C: when an instruction can be compressed, low 2 bits ≠ 11,
  code size) · 14 pipeline, hazards and performance (5 stages, data/control/structural hazards, stalls vs forwarding,
  counting cycles, CPI = Σ freq·cycles, IPC = 1/CPI, comparing two designs) · 15 cache (blocks, lines, direct-mapped /
  associative / set-associative, offset/index/tag split, LRU/FIFO, hit rate, write-through/back).
Each lesson: explanation, 1–3 runnable examples where it makes sense, classic mistakes ("! " boxes, especially x86 habits),
and what the lab test asks about it (quote the real question style).

## data/rv-exercises.js
window.RV_EX = [ {
  id: "v01", title, level: 1|2|3, topic: one of data, arithmetic, muldiv, logic, branches, loops, arrays, strings, syscalls,
  procedures, stack, encoding, lesson: "r07",
  task: [lines] (say exactly where the result must go: a register at a label, a variable, the output, or the procedure's a0),
  starter: "full program text: .data given, main first, an empty spot to write code",
  solution: "a full working solution",
  hint: "one sentence",
  tests: [ { name, vars: { n: 4, v: [1,2,3,4] }, stdin, expect: { regs: { a0: 10 }, mem: { sum: 10, arr: [1,2] }, stdout: "10", exit: 0 } } ],
  at: "et_exit"   (optional: label where `regs` are checked; default = when the program ends)
}, ... ]
Procedure exercises (the lab test always asks for one) use call tests instead:
  tests: [ { name, vars?, call: "sumEvenDigits", args: [1234] or ["&v", 5], expect: { regs: { a0: 6 }, mem?: {...} } } ]
  The checker calls the procedure directly (a0.. = args, ra = a return address, s0–s11 filled with marker values) and fails
  the test if it does not return, or if s0–s11 or sp are not restored (callee-saved). The starter should contain a main that
  calls the procedure so the student can also run it.
`vars` replaces the values of labelled declarations in .data. `mem` values are read with the label's element size.
stdout is compared after trimming trailing whitespace per line. Expected register values compared as 32-bit.
Write about 40 exercises over all topics, easy → lab-test level, at least 3 tests each incl. edge cases (n = 1, zero,
negative). Include lab 9/10 exercises from the handout (swap x and y; (((a+b+5)*2) << c) | d; number of divisors and the
list; divisors(x) procedure; elements_with_divisors(v, n, k)), the 2025 lab-test procedures (productNotFixedPoints,
sumEvenDigits, productOddDigits) as practice variants with different data, and a few "use only s-registers" constraints.
Run each solution against every test (script) before writing it down.

## data/rv-tests.js
window.RV_TESTS = [ {
  id: "past-2025-1", title: "Lab test 1, 2025 — RISC-V part", kind: "past" | "practice", source: "pdf file name", minutes, total,
  intro: [lines],
  questions: [
    { id: "0x00", points, type: "mc", q: [lines], code?: "program", options: [...], answer: index, explain: [lines] },
    { id: "a", points, type: "value", q: [lines], code?: "program",
      fields: [ { label: "a0", answer: "0x11234508", base: "hex"|"dec"|"any" } ], explain: [lines] },
    { id: "0x00", points, type: "code", q: [lines], starter, solution, tests: [...as exercises, call tests allowed...], at? },
    { id: "b", points, type: "text", q: [lines], answer: [lines] (model answer; the student grades themself) }
  ] }, ... ]
Sources: the RISC-V parts ("Partea 0x01: RISC-V") of the 2024 and 2025 lab tests (pdfs/*Test [1-4] Laborator 2024.pdf,
*2025.pdf; texts may already be extracted in txt/, else use .venv/bin/python with fitz to read the PDF). Translate to English,
keep the structure and points, use the official solutions but VERIFY them in the simulator / by hand; if an official answer is
wrong, give the correct one and say so in the explanation. Value questions (auipc chains, encodings, cycle counts, CPI,
cache) become "value" fields; procedure-writing questions become "code" questions with call tests PLUS a "text" question for
"draw the stack at its maximum depth" with a model answer (a table: address relative to the initial sp, content).
Then write 4 practice tests in the same style (each 3 points like the real part, ~30 minutes), all answers verified.

## Checking
`node tools/rv-check.js` loads all three files, runs every "main:" snippet, runs every solution against its tests (and
checks the starter does not already pass), checks points add up. It must print "no problems". RV.runTest(code, test, at)
in assets/rv32.js is exactly what the page uses to grade.
