# Lab content guide (Assembly section of the CSA study hub)

Course: Computer Systems Architecture, Univ. of Bucharest (Cristian Rusu). The lab is x86 assembly, 32-bit,
GNU as AT&T syntax, built with `gcc -m32 prog.s -o prog` and debugged with gdb (`b label`, `run`, `stepi`, `i r`,
`x/4dw &v`, `p $eax`). Programs start at `main:` (`.global main`), data in `.data`, code in `.text`, and end with
the exit system call (`movl $1, %eax` / `xorl %ebx, %ebx` / `int $0x80`) or `ret` from main. Later labs: the stack,
procedures with cdecl (push args, call, addl $4k, %esp; prologue pushl %ebp / movl %esp, %ebp; callee-saved
%ebx %esi %edi %ebp), calling printf/scanf, floating point with the FPU (flds/fildl/fstps, st(0)…) and SSE (movss, addss).
Sources (English): txt/"Computer Systems Architecture (CSA) - Laboratory Part 0x00.txt", "… Part 0x01.txt",
the lab test model, and slide images in slides/lab0/NNN.jpg, slides/lab1/NNN.jpg (page = PDF page). Romanian
extras: txt/*Probleme Rezolvate*.txt, txt/*Tutoriat*.txt, txt/*Test*Laborator*.txt; PDFs in pdfs/ and pdfs-ro/.

## The simulator (ground truth for every answer)
assets/x86.js runs in the browser and in node. CLI:
  node tools/asm-run.js prog.s [--bp label] [--stdin "5\n"] [--vars '{"n":4,"v":[1,2,3,4]}'] [--mem v:long:4]
It prints registers at the breakpoint (or the end), flags, stdout and memory. It supports the integer instruction set,
int $0x80 (exit 1, read 3, write 4), printf/scanf/puts/putchar/getchar/fflush/exit/strlen/malloc, x87 and scalar SSE.
printf output is line-buffered like a terminal: without "\n" or fflush it is lost if the program exits with int $0x80.
Unknown instructions or assembler errors are reported with the line number. If you find a simulator bug, write it down
in your report (exact program + expected vs actual) and work around it; do NOT edit assets/x86.js.
EVERY register value / output / memory value you put in an answer must come from running the program in the simulator.

## Text format (used in lessons, tasks, explanations)
An array of lines: "text" paragraph · "- " bullet · "    " (4 spaces) code line (consecutive ones form a block)
· "! " remember box · "## " heading. Inside text: `code`, **bold**, *italic*. A code block that contains "main:" gets a
"Run in the simulator" button, so make such blocks complete programs.

## data/asm-lessons.js
window.ASM_LESSONS = [ { id: "l01", title, blurb, ref: "lab0 12" (doc id + page), body: [lines] }, ... ]
About 12–14 lessons, short and concrete, in lab order: 1 registers & data types (.long/.word/.byte/.ascii/.asciz/.space,
little endian, sizes) · 2 mov & addressing, suffixes b/w/l, $ vs no $ (value vs address) · 3 add/sub/inc/dec/neg,
flags (CF ZF SF OF) · 4 mul/div (edx:eax, clearing edx, SIGFPE), imul · 5 logic & shifts (and/or/xor/not, shl/shr/sar,
tricks: xor reg,reg; test; masks) · 6 cmp & jumps (signed jg/jl vs unsigned ja/jb), if/else patterns · 7 loops (loop
with %ecx, while-style), 8 arrays (lea, (%edi,%ecx,4), .word vs .long element size), 9 strings & system calls
(read/write, int $0x80), 10 gdb (the exact commands and how their output looks; what `b`, `stepi`, `i r` show),
11 the stack (push/pop, %esp), 12 procedures & cdecl frames, 13 printf/scanf (args pushed right to left, clean up,
%ecx/%edx clobbered, fflush), 14 floating point (FPU stack, SSE). Each lesson: explanation, 1–3 runnable examples,
the classic mistakes ("! " boxes), and what the lab test asks about it.

## data/asm-exercises.js
window.ASM_EX = [ {
  id: "e01", title, level: 1|2|3, topic: "loops" (one of: data, arithmetic, muldiv, logic, jumps, loops, arrays,
  strings, syscalls, stack, procedures, printf, float), lesson: "l07",
  task: [lines]  (says exactly where the result must go: a register at label et_exit, a variable, or the output),
  starter: "full program text with the .data given and an empty spot to write code",
  solution: "a full working solution",
  hint: "one sentence",
  tests: [ { name: "example", vars: { n: 4, v: [1,2,3,4] }, stdin: "...",
             expect: { regs: { eax: 10 }, mem: { sum: 10, arr: [1,2] }, stdout: "10\n", exit: 0 } }, ... ],
  at: "et_exit"   (optional: label where `regs` are checked; default = when the program ends)
}, ... ]
`vars` replaces the values of labelled declarations in .data (same directive, values in order; a string for .ascii/.asciz).
`mem` values are read with the label's own element size (from its directive). Expected values: unsigned or signed numbers
both fine for registers (compared as 32-bit). stdout is compared after trimming trailing whitespace on each line.
Write about 45 exercises spread over all topics, easy → lab-test level, at least 3 tests each, including edge cases
(n=1, zero, negative numbers where meaningful). Run the solution against every test with the CLI before writing it down
(write a small node script that loads your file and checks every exercise's solution against its tests using
assets/x86.js: X.assemble(src, {vars}), new X.Machine(p, {stdin}), m.run(new Set([p.symbols.get(at).instr])) ...).

## data/asm-tests.js
window.ASM_TESTS = [ {
  id: "past-2025-1", title: "Lab test 1, 2025", kind: "past" | "practice", source: "pdf file name", minutes, total,
  intro: [lines],
  questions: [
    { id: "1", points, type: "mc", q: [lines], code?: "program", options: ["…","…"], answer: 0 (index), explain: [lines] },
    { id: "2", points, type: "value", q: [lines], code?: "program", gdb?: "b et_exit; run; i r eax",
      fields: [ { label: "EAX", answer: "0x1a", base: "hex"|"dec"|"any", reg?: "eax", at?: "et_exit", step?: 2 } ],
      explain: [lines] },
    { id: "3", points, type: "code", q: [lines], starter, solution, tests: [...same as exercises...], at? },
    { id: "4", points, type: "text", q: [lines], answer: [lines]  (model answer, the student self-grades) }
  ] }, ... ]
For "value" fields computed from `code`, add reg + at (breakpoint label; omit = end of program) and, when the gdb
sequence uses stepi after a breakpoint, `step: N` (number of stepi after stopping at `at`) so the site can check the
answer by running the program. Memory-size or table answers without a program just give `answer`.
Translate the past lab tests (Romanian) into English and keep their structure and points.
