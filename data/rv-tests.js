// Lab-test bank for the RISC-V section (format: tools/RV-GUIDE.md, section data/rv-tests.js).
// Past tests: the RISC-V parts (Partea 0x01) of the 2024 and 2025 lab tests, plus their performance/cache and
// RISC-V general questions, translated; every official answer re-checked (corrections are marked in the explanations).
// Practice tests: original, 3 points each. Register values / encodings come from assets/rv32.js; pipeline, CPI and
// cache answers follow the rules in tools/RV-GUIDE.md. Generated and checked with a script; edit with care.

window.RV_TESTS = [
 {
  "id": "rv-past-2024-1",
  "title": "Lab test 1, 2024 — RISC-V, performance and cache",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 1 Laborator 2024.pdf",
  "minutes": 40,
  "total": 4,
  "intro": [
   "Final lab assessment (colocviu), January 2025, series 13. These are Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) of the paper; the x86 Part 0x00 (6p) is on the Assembly lab page.",
   "Translated from Romanian. Every value below was checked in the simulator or recomputed by hand."
  ],
  "questions": [
   {
    "id": "a",
    "points": 0.75,
    "type": "text",
    "q": [
     "Why does RISC-V have many more registers than x86? Give at least 2 reasons."
    ],
    "answer": [
     "- **Load-store architecture:** arithmetic and logic instructions work only on registers (there is no `addl %eax, x` with a memory operand), so every intermediate value needs a register.",
     "- **Simple instructions:** what x86 does in one complex instruction takes several RISC-V instructions, and the partial results have to live somewhere.",
     "- **Encoding room:** every instruction is 32 bits with 5-bit register fields (R-type has three of them), so 32 registers cost nothing extra; x86 kept 3-bit fields (8 registers) for compatibility.",
     "- **Calling convention:** arguments and return values travel in registers (a0–a7), so procedure calls touch the stack much less than in x86.",
     "- There are no overlapping pieces of one register (`al`/`ah`/`ax`/`eax`): each of the 32 registers is a separate 32-bit register."
    ],
    "explain": [
     "The key accepts any two correct reasons."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "Consider a minimal RISC-V processor (RV32I) that implements no security mechanism. What does the code below do on such a processor? Describe every step from the start to the end of the execution (say how the registers change at each step).",
     "    .data",
     "    x: .long 0x00f28293",
     "    .text",
     "    .global main",
     "    main:",
     "    la a0, x",
     "    jr a0",
     "    li a7, 93",
     "    li a0, 0",
     "    ecall"
    ],
    "code": ".data\nx: .long 0x00f28293\n.text\n.global main\nmain:\nla a0, x\njr a0\nli a7, 93\nli a0, 0\necall",
    "answer": [
     "1. `la a0, x` (= `auipc a0, 0x10000` + `addi a0, a0, 0`): a0 = 0x10000000, the address of x.",
     "2. `jr a0`: pc = 0x10000000. Execution jumps into the **.data** area; nothing stops it, because the processor has no protection that forbids executing data.",
     "3. The word at x, 0x00f28293, is fetched as an instruction: opcode 0x13 (OP-IMM), rd = 5 (t0), funct3 = 0 (addi), rs1 = 5 (t0), imm = 0x00f = 15 → `addi t0, t0, 15`: t0 = t0 + 15 (= 15 if t0 was 0).",
     "4. pc = 0x10000004: the next word is 0x00000000 (nothing else in .data). The all-zero word is defined as an **illegal instruction** in RISC-V, so the processor raises an exception and the program crashes; the `li a7, 93 … ecall` lines are never reached."
    ],
    "explain": [
     "Official key: \"jumps into .data, puts 15 in t0 (decoding of addi t0, t0, 15), then segfault\". The simulator agrees on the first part; the crash it reports is *illegal instruction 0x0000 at 0x10000004* (on Linux: SIGILL rather than SIGSEGV). Either answer gets the points; the important part is decoding the data word.",
     "Decoding 0x00f28293: 0000 0000 1111 | 00101 | 000 | 00101 | 0010011 → imm = 15, rs1 = t0, funct3 = 0, rd = t0, opcode = 0x13."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "What value is in `a0` after the following instructions, knowing that `pc` is initially 0? Show the effect of each instruction.",
     "    auipc a0, 0x12345",
     "    srli a0, a0, 4",
     "    auipc a1, 0x10000",
     "    add a0, a0, a1",
     "Give the values in hex."
    ],
    "code": "main:\nauipc a0, 0x12345\nsrli a0, a0, 4\nauipc a1, 0x10000\nadd a0, a0, a1\n",
    "fields": [
     {
      "label": "a0 after line 1",
      "answer": "0x12345000",
      "base": "hex"
     },
     {
      "label": "a0 after line 2",
      "answer": "0x1234500",
      "base": "hex"
     },
     {
      "label": "a1 after line 3",
      "answer": "0x10000008",
      "base": "hex"
     },
     {
      "label": "a0 at the end",
      "answer": "0x11234508",
      "base": "hex"
     }
    ],
    "explain": [
     "`auipc rd, imm` = pc + (imm << 12). Each instruction is 4 bytes, so the instructions are at pc 0, 4, 8, 12.",
     "1. pc = 0: a0 = 0 + 0x12345000 = 0x12345000.",
     "2. `srli a0, a0, 4`: a0 = 0x01234500 (shift right by one hex digit).",
     "3. pc = 8: a1 = 8 + 0x10000000 = 0x10000008 (the trap: auipc adds its own pc, not 0).",
     "4. a0 = 0x01234500 + 0x10000008 = **0x11234508** (official answer, confirmed in the simulator)."
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "We want to jump to the function `func` with the instruction `jal a7, func`. What changes must be made to the function so that it returns correctly?"
    ],
    "answer": [
     "`jal a7, func` writes the return address (pc + 4) into **a7**, not into ra. So inside func:",
     "- return with `jr a7` (= `jalr x0, a7, 0`) instead of `ret` (which is `jr ra`), and do not overwrite a7 in the body (a7 is also the ecall number register!);",
     "- or, if func calls other procedures or needs a7, save **a7** on the stack (where you would normally save ra) and restore it before `jr a7`."
    ],
    "explain": [
     "Any answer with this idea gets the points. In RISC-V any register can be the link register; `ret` is only a shorthand for `jalr x0, ra, 0`."
    ]
   },
   {
    "id": "II.a",
    "points": 0.5,
    "type": "value",
    "q": [
     "A processor has a 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-back). Consider the sequence:",
     "    lw a0, 0(gp)",
     "    add a1, a0, a2",
     "    sw a1, 4(gp)",
     "Identify the data hazards and their type. We use stalls to solve them (the instruction it depends on must finish write-back before the current instruction can enter execute). How many cycles does the whole sequence take? (You can draw a cycle table.)"
    ],
    "fields": [
     {
      "label": "number of data hazards",
      "answer": "2",
      "base": "dec"
     },
     {
      "label": "total cycles",
      "answer": "11",
      "base": "dec"
     }
    ],
    "explain": [
     "Two RAW (read after write) hazards: `add` reads a0 written by `lw`, and `sw` reads a1 written by `add`.",
     "    cycle           1  2  3  4  5  6  7  8  9  10 11",
     "    lw a0, 0(gp)    F  D  E  M  W",
     "    add a1, a0, a2     F  D  S  S  E  M  W",
     "    sw a1, 4(gp)          F  D  S  S  S  S  E  M  W",
     "add cannot execute before lw has finished WB (cycle 5), so its E is in cycle 6; sw waits for add's WB (cycle 8), so its E is in cycle 9. **11 cycles** (official answer)."
    ]
   },
   {
    "id": "II.b",
    "points": 0.5,
    "type": "value",
    "q": [
     "A system has a main memory of 2^16 bytes and a cache with a total capacity of 4 KB, with a block size of 64 bytes (for both main memory and cache). Compute the number of blocks in main memory and the number of lines (blocks) in the cache. With a direct-mapped scheme, where will address 0x2F3C be placed in the cache?"
    ],
    "fields": [
     {
      "label": "blocks in main memory",
      "answer": "1024",
      "base": "dec"
     },
     {
      "label": "cache lines",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "cache line (index)",
      "answer": "60",
      "base": "dec"
     },
     {
      "label": "offset in the line",
      "answer": "0x3c",
      "base": "hex"
     },
     {
      "label": "tag (binary, write 0b…)",
      "answer": "0b0010",
      "base": "any"
     }
    ],
    "explain": [
     "Blocks in memory: 2^16 / 2^6 = 2^10 = 1024. Cache lines: 4 KB / 64 B = 2^12 / 2^6 = 2^6 = 64.",
     "Address split (16 bits): offset = log2(64) = 6 bits, index = log2(64 lines) = 6 bits, tag = the remaining 16 − 12 = 4 bits.",
     "0x2F3C = 0010 | 111100 | 111100 → tag 0010, index 111100 = 60, offset 111100 = 0x3C (byte 60 = word 15 of the line)."
    ]
   }
  ]
 },
 {
  "id": "rv-past-2024-2",
  "title": "Lab test 2, 2024 — RISC-V, performance and cache",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 2 Laborator 2024.pdf",
  "minutes": 40,
  "total": 4,
  "intro": [
   "Final lab assessment (colocviu), 16 January 2025, series 14, variant 1. These are Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) of the paper; the x86 Part 0x00 (6p) is on the Assembly lab page.",
   "Translated from Romanian, answers verified (one small slip in the official key is pointed out in II.a)."
  ],
  "questions": [
   {
    "id": "a",
    "points": 0.75,
    "type": "text",
    "q": [
     "Does a `ret` placed anywhere inside a simple RISC-V procedure (not recursive, calling no other procedure) work? And in a simple x86 procedure? Explain."
    ],
    "answer": [
     "**RISC-V: yes.** `ret` is `jalr x0, ra, 0`: it jumps to the address in **ra**. A leaf procedure never changes ra, so the return address is there during the whole procedure, whatever the stack looks like.",
     "**x86: not necessarily.** `ret` pops the return address from the **top of the stack**. If the procedure has pushed anything (`push %ebp`, saved registers, local space), the top of the stack is not the return address any more, and `ret` jumps to a wrong address."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "Suppose you are designing a new RISC-V processor and want to add your own extension. Among others, it will contain 2 new instructions: `instr1`, R format, with opcode = 0b0000111, funct3 = 0b000, funct7 = 0b1111111, and `instr2`, U format, with opcode = 0b0000111. Is this a good decision? Explain."
    ],
    "answer": [
     "**No.** The two instructions share the opcode, and the U format uses all the bits the R format uses for funct7, rs2, rs1 and funct3 as its immediate. So some words are both an instr1 and an instr2, and the decoder cannot tell them apart.",
     "Example: `instr1 a0, a1, a2` = 1111111 | 01100 | 01011 | 000 | 01010 | 0000111 = **0xFEC58507**, and `instr2 a0, 0xFEC58` (upper immediate 0xFEC58, i.e. the value 0xFEC58000) = 0xFEC58 | 01010 | 0000111 = **0xFEC58507** too.",
     "The opcode (the low 7 bits) must decide the format; different formats need different opcodes."
    ],
    "explain": [
     "Bonus: 0b0000111 (0x07) is not even free: it is the standard LOAD-FP opcode (`flw`/`fld` of the F/D extensions). Custom extensions should use the reserved custom opcodes 0x0B, 0x2B, 0x5B, 0x7B."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "What value is in `a0` after the following instructions, knowing that `pc` is initially 0? Show the effect of each instruction.",
     "    auipc a0, 0x12345",
     "    auipc a1, 0x12345",
     "    beq a0, a1, label",
     "    slli a0, a1, 4",
     "    j final",
     "    label:",
     "    srli a0, a1, 4",
     "    final:",
     "Give the values in hex."
    ],
    "code": "main:\nauipc a0, 0x12345\nauipc a1, 0x12345\nbeq a0, a1, label\nslli a0, a1, 4\nj final\nlabel:\nsrli a0, a1, 4\nfinal:\n",
    "fields": [
     {
      "label": "a0 after line 1",
      "answer": "0x12345000",
      "base": "hex"
     },
     {
      "label": "a1 after line 2",
      "answer": "0x12345004",
      "base": "hex"
     },
     {
      "label": "a0 at the end",
      "answer": "0x23450040",
      "base": "hex"
     }
    ],
    "explain": [
     "1. pc = 0: a0 = 0x12345000. 2. pc = 4: a1 = 0x12345004 — the same immediate gives a different value, because auipc adds its own pc.",
     "3. a0 ≠ a1, so `beq` is **not** taken. 4. `slli a0, a1, 4`: 0x12345004 << 4 = 0x1_2345_0040, the top digit falls off 32 bits → **0x23450040**. 5. `j final` skips the srli.",
     "Official answer, confirmed in the simulator."
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "Suppose a2 holds the address of the function `func`, and we jump to it with `jalr a7, a2, 0`. What changes must be made to the function so that it returns correctly?"
    ],
    "answer": [
     "`jalr a7, a2, 0` jumps to a2 + 0 and writes the return address (pc + 4) into **a7**, not ra.",
     "So func must return with `jr a7` (`jalr x0, a7, 0`) and must not change a7 on the way; if it calls other procedures or needs a7, it saves **a7** on the stack (instead of ra) and restores it before returning."
    ]
   },
   {
    "id": "II.a",
    "points": 0.5,
    "type": "value",
    "q": [
     "Consider a 32-bit computer. It can do: arithmetic/logic operations (1 cycle), memory reads/writes (2 cycles) and branches/jumps (3 cycles). To execute an arithmetic/logic operation, the program uses a pseudo-instruction made of the arithmetic/logic instruction itself, two reads (the operands) and one write (the result). A program has 10% arithmetic/logic pseudo-instructions, 60% other memory reads/writes (40% reads and 20% writes) and 30% branches/jumps.",
     "We add a new instruction that replaces the arithmetic/logic pseudo-instruction, including the two reads and the write. The new instruction needs 3 cycles. By how much (in percent) is the system improved?",
     "*(Write decimals like 2.8, not 2.80.)*"
    ],
    "fields": [
     {
      "label": "CPI before",
      "answer": "2.8",
      "base": "any"
     },
     {
      "label": "CPI after",
      "answer": "2.4",
      "base": "any"
     },
     {
      "label": "improvement in % (2 decimals, no % sign)",
      "answer": "14.29",
      "base": "any"
     }
    ],
    "explain": [
     "The pseudo-instruction costs 1 + 2·2 (two reads) + 2 (one write) = 7 cycles.",
     "CPI before = 0.1·7 + 0.4·2 + 0.2·2 + 0.3·3 = 0.7 + 0.8 + 0.4 + 0.9 = **2.8**.",
     "CPI after = 0.1·3 + 0.4·2 + 0.2·2 + 0.3·3 = 0.3 + 0.8 + 0.4 + 0.9 = **2.4**.",
     "Improvement = (2.8 − 2.4) / 2.8 = 0.4 / 2.8 = 14.2857…% ≈ **14.29%** (time saved per instruction).",
     "*Note on the official key:* it writes the first term as 0.5 instead of 0.7 (0.1·7 = 0.7), but its sums 2.8 and 2.4 are right; it rounds 14.2857 down to 14.28. (Measured as a speedup instead, 2.8 / 2.4 = 1.167, i.e. 16.7% faster; the course uses the CPI reduction.)"
    ]
   },
   {
    "id": "II.b",
    "points": 0.5,
    "type": "value",
    "q": [
     "A system has a main memory of 2^20 bytes and a cache with a total capacity of 16 KB, with a block size of 64 bytes. Compute the number of blocks in main memory and the number of cache lines. With direct mapping, suppose line 42 holds the tag 0b001101. Which main-memory address does the byte at offset 20 of this line correspond to?"
    ],
    "fields": [
     {
      "label": "blocks in main memory",
      "answer": "16384",
      "base": "dec"
     },
     {
      "label": "cache lines",
      "answer": "256",
      "base": "dec"
     },
     {
      "label": "address",
      "answer": "0x34a94",
      "base": "hex"
     }
    ],
    "explain": [
     "Blocks: 2^20 / 2^6 = 2^14 = 16384. Lines: 16 KB / 64 B = 2^14 / 2^6 = 2^8 = 256.",
     "Address (20 bits) = tag (20 − 8 − 6 = 6 bits) | index (8 bits) | offset (6 bits).",
     "tag 001101 | index 42 = 00101010 | offset 20 = 010100 → 0011 0100 1010 1001 0100 = **0x34A94**.",
     "Byte offset 20 is word 5 of the line (counting from 0: 20 / 4 = 5); the official key calls it \"the word with offset 6\", which is the 6th word counting from 1. The address is the same."
    ]
   }
  ]
 },
 {
  "id": "rv-past-2024-3",
  "title": "Lab test 3, 2024 — RISC-V, performance and cache",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 3 Laborator 2024.pdf",
  "minutes": 40,
  "total": 4,
  "intro": [
   "Final lab assessment (colocviu), 16 January 2025, series 14, variant 2. These are Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) of the paper; the x86 Part 0x00 (6p) is on the Assembly lab page.",
   "Translated from Romanian. **Two corrections to the official key:** question d (the skeleton does restore ra; what it loses is the caller's s0) and II.b (the hex of the address has a typo)."
  ],
  "questions": [
   {
    "id": "a",
    "points": 0.75,
    "type": "text",
    "q": [
     "Suppose main contains the C call `f(g(x) + 1)`. After some optimisations, the compiler uses the jumps `call f` and `jmp g` respectively (f is entered with a call, g is reached with a plain jump, e.g. from inside f). Will execution ever return to main on a RISC-V processor? And on an x86 one (with the jump to g being `jmp g`; in RISC-V `j g`)?"
    ],
    "answer": [
     "**RISC-V: yes, it returns to main.** `j g` does not change ra, so ra still holds the return address into main that `call f` wrote. When g executes `ret` (`jr ra`), it goes straight back to main. The way back through f is skipped, so the result can be wrong (the `+ 1` / the rest of f is not done), but the return happens.",
     "**x86: most likely not.** `ret` in g pops whatever is on top of the stack. If f pushed anything before the `jmp g` (its frame: `push %ebp`, saved registers, locals, arguments for g), the top of the stack is not a valid return address, and the program jumps to garbage (typically a segmentation fault)."
    ],
    "explain": [
     "A jump to g from a frameless f (nothing pushed) is exactly the \"tail call\" optimisation and works on both architectures; the question is about the case where the stack is not back to how `call f` left it."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "You are designing a new RISC-V processor with your own extension. It contains, among others, `instr1`, I format, with opcode = 0b0000101 and funct3 = 0b000, and `instr2`, U format, with opcode = 0b0000101. Is this a good decision? Explain."
    ],
    "answer": [
     "**No.** Same opcode, two formats: the U-type immediate covers exactly the bits that the I format uses for imm, rs1 and funct3, so some words decode as both.",
     "Example: `instr1 a0, a1, 0` = 000000000000 | 01011 | 000 | 01010 | 0000101 = **0x00058505**, and `instr2 a0, 0x58` (upper immediate 0x00058, i.e. the value 0x58000) = 0x00058 | 01010 | 0000101 = **0x00058505** as well."
    ],
    "explain": [
     "Worse still: 0b0000101 ends in **01**, and every 32-bit RISC-V instruction must end in **11**. A word whose low 2 bits are not 11 is read as a 16-bit compressed (RVC) instruction, so these instructions could never even be decoded as 32-bit ones on a processor with the C extension."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "What value is in `a0` after the following instructions, knowing that `pc` is initially 0? Show the effect of each instruction.",
     "    auipc a0, 0x12345",
     "    auipc a1, 0x12345",
     "    beq a0, a1, label",
     "    slli a0, a1, 8",
     "    j final",
     "    label:",
     "    srli a0, a1, 8",
     "    final:",
     "Give the values in hex."
    ],
    "code": "main:\nauipc a0, 0x12345\nauipc a1, 0x12345\nbeq a0, a1, label\nslli a0, a1, 8\nj final\nlabel:\nsrli a0, a1, 8\nfinal:\n",
    "fields": [
     {
      "label": "a1 after line 2",
      "answer": "0x12345004",
      "base": "hex"
     },
     {
      "label": "a0 at the end",
      "answer": "0x34500400",
      "base": "hex"
     }
    ],
    "explain": [
     "a0 = 0x12345000 (pc 0), a1 = 0x12345004 (pc 4): different, so `beq` is not taken.",
     "`slli a0, a1, 8` = 0x12345004 << 8 = 0x12_3450_0400 → the top two hex digits fall off → **0x34500400**; `j final` skips the srli. Official answer, confirmed in the simulator."
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "Here is a procedure skeleton. What does it do?",
     "    proc:",
     "        addi sp, sp, -16",
     "        addi s0, sp, 8",
     "        sw ra, 4(s0)",
     "        sw s0, 0(s0)",
     "        // code that no longer changes sp",
     "        lw s0, 0(s0)",
     "        lw ra, 4(s0)",
     "        addi sp, sp, 16",
     "        ret"
    ],
    "code": "main:\n    li s0, 0x1234        # a value the caller keeps in s0\n    call proc\n    li a7, 10            # check: ra brought us back, but s0 is no longer 0x1234\n    ecall\nproc:\n    addi sp, sp, -16\n    addi s0, sp, 8\n    sw ra, 4(s0)\n    sw s0, 0(s0)\n    lw s0, 0(s0)\n    lw ra, 4(s0)\n    addi sp, sp, 16\n    ret",
    "answer": [
     "The bug is the **order**: `addi s0, sp, 8` overwrites s0 **before** it is saved. So `sw s0, 0(s0)` stores the *new* s0 (its own address, sp + 8), and the caller's s0 is lost for good.",
     "At the end, `lw s0, 0(s0)` reads back that same value (sp + 8), so s0 does not change, and `lw ra, 4(s0)` still finds ra at sp + 12: **the procedure returns correctly**, but it returns with s0 = its own frame address instead of the caller's s0. s0 is callee-saved, so the caller (which may keep a value or its frame pointer in s0) breaks after the call.",
     "Fix: save s0 first, then set the frame pointer: `addi sp, sp, -16; sw ra, 12(sp); sw s0, 8(sp); addi s0, sp, 16` … `lw ra, 12(sp); lw s0, 8(sp); addi sp, sp, 16; ret`."
    ],
    "explain": [
     "**The official key is wrong here.** It says \"the load into ra at the end is no longer done from the right location (s0 changes on the previous line, taking its old value)\". But the value `lw s0, 0(s0)` loads is the one `sw s0, 0(s0)` stored, which is s0 itself, so s0 does not move and ra is read from the right place (assuming the body leaves s0 alone, as it should with a frame pointer).",
     "Run the program attached to this question: main puts 0x1234 in s0, calls proc and comes back fine (ra was right), but s0 = 0x7fffffe8 afterwards, not 0x1234. The site's procedure checker would report \"s0 not restored\"."
    ]
   },
   {
    "id": "II.a",
    "points": 0.5,
    "type": "value",
    "q": [
     "A 32-bit computer can do: arithmetic/logic operations (1 cycle), memory reads/writes (2 cycles) and branches/jumps (4 cycles). An arithmetic/logic operation is done by a pseudo-instruction made of the operation itself, two reads (operands) and one write (result). A program has 20% arithmetic/logic pseudo-instructions, 60% other memory reads/writes (30% reads, 30% writes) and 20% branches/jumps.",
     "We add a new instruction that replaces the pseudo-instruction (including the two reads and the write); it needs 4 cycles. By how much (in percent) is the system improved?",
     "*(Write decimals like 3.4, not 3.40.)*"
    ],
    "fields": [
     {
      "label": "CPI before",
      "answer": "3.4",
      "base": "any"
     },
     {
      "label": "CPI after",
      "answer": "2.8",
      "base": "any"
     },
     {
      "label": "improvement in % (2 decimals, no % sign)",
      "answer": "17.65",
      "base": "any"
     }
    ],
    "explain": [
     "Pseudo-instruction: 1 + 2·2 + 2 = 7 cycles.",
     "CPI before = 0.2·7 + 0.3·2 + 0.3·2 + 0.2·4 = 1.4 + 0.6 + 0.6 + 0.8 = **3.4**. CPI after = 0.2·4 + 0.6 + 0.6 + 0.8 = **2.8**.",
     "Improvement = 0.6 / 3.4 = 17.647…% ≈ **17.65%** (the official key truncates it to 17.64%)."
    ]
   },
   {
    "id": "II.b",
    "points": 0.5,
    "type": "value",
    "q": [
     "A system has a main memory of 2^24 bytes and a 16 KB cache with 32-byte blocks. Compute the number of blocks in main memory and the number of cache lines. With direct mapping, line 20 holds the tag 0b0001001011. Which main-memory address does the byte at offset 28 (the word at offset 7) of this line correspond to?"
    ],
    "fields": [
     {
      "label": "blocks in main memory",
      "answer": "524288",
      "base": "dec"
     },
     {
      "label": "cache lines",
      "answer": "512",
      "base": "dec"
     },
     {
      "label": "address",
      "answer": "0x12c29c",
      "base": "hex"
     }
    ],
    "explain": [
     "Blocks: 2^24 / 2^5 = 2^19 = 524288. Lines: 2^14 / 2^5 = 2^9 = 512.",
     "Address (24 bits) = tag (24 − 9 − 5 = 10 bits) | index (9 bits) | offset (5 bits).",
     "tag 0001001011 | index 20 = 000010100 | offset 28 = 11100 → 0001 0010 1100 0010 1001 1100 = **0x12C29C**.",
     "*Correction:* the official key writes exactly this binary string but converts it to \"0x12B29B\". Grouping the bits by 4 gives 1, 2, C, 2, 9, C: the right hex is 0x12C29C. (Check: 75·2^14 + 20·32 + 28 = 1229468 = 0x12C29C.)"
    ]
   }
  ]
 },
 {
  "id": "rv-past-2024-4",
  "title": "Lab test 4, 2024 — RISC-V, performance and cache",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 4 Laborator 2024.pdf",
  "minutes": 40,
  "total": 4,
  "intro": [
   "Final lab assessment (colocviu), January 2025, series 15. These are Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) of the paper; the x86 Part 0x00 (6p) is on the Assembly lab page.",
   "Translated from Romanian; all official answers check out."
  ],
  "questions": [
   {
    "id": "a",
    "points": 0.75,
    "type": "text",
    "q": [
     "Do all RISC-V instructions have a compressed version? If yes, explain why. If not, give 2 different situations in which instructions cannot be compressed, with reasons. Why does x86 not have such an extension?"
    ],
    "answer": [
     "**No.** 32 bits cannot always be squeezed into 16: a compressed instruction has room for fewer and smaller fields, so only common special cases have a 16-bit form. For example:",
     "- **immediate too large:** `c.addi` has a 6-bit signed immediate (−32…31), so `addi a0, a0, 100` cannot be compressed; `c.li` likewise;",
     "- **destination ≠ source:** most compressed arithmetic is two-operand (`c.add rd, rs2` means rd = rd + rs2), so `add a0, a1, a2` or `addi a0, a1, 1` cannot be compressed;",
     "- **registers outside x8–x15:** forms with 3-bit register fields (`c.lw`, `c.sw`, `c.and`, `c.sub`, …) can only name s0, s1, a0–a5, so `lw t0, 0(t1)` has no compressed form;",
     "- and many instructions (e.g. `slt`, `mul`, most branches) have no 16-bit form at all.",
     "**x86** already has variable-length encodings (1 to 15 bytes): each instruction is encoded in as few bytes as it needs, with no unused fixed-size fields, so a separate \"compressed\" extension would gain nothing."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "Consider a minimal RISC-V processor (RV32I) that implements no security mechanism. What does the code below do on such a processor? Describe every step (say how the registers change at each step).",
     "    .data",
     "    x: .long 0x00ee0333",
     "    .text",
     "    .global main",
     "    main:",
     "    la a0, x",
     "    jr a0",
     "    li a7, 93",
     "    li a0, 0",
     "    ecall"
    ],
    "code": ".data\nx: .long 0x00ee0333\n.text\n.global main\nmain:\nla a0, x\njr a0\nli a7, 93\nli a0, 0\necall",
    "answer": [
     "1. `la a0, x`: a0 = 0x10000000 (address of x). 2. `jr a0`: pc = 0x10000000, execution continues **in .data**.",
     "3. The word 0x00ee0333 is executed as an instruction: 0000000 | 01110 | 11100 | 000 | 00110 | 0110011 → opcode 0x33 (R-type), funct3 = 0, funct7 = 0 → `add`, rd = 6 (**t1**), rs1 = 28 (**t3**), rs2 = 14 (**a4**): **`add t1, t3, a4`**, t1 = t3 + a4.",
     "4. pc = 0x10000004 holds 0x00000000, an illegal instruction: the program crashes there (official key: \"segfault\"; precisely, an illegal-instruction exception)."
    ],
    "explain": [
     "Run it: all registers start at 0, so t1 becomes 0 + 0. Put e.g. `li t3, 5` and `li a4, 7` before `la` to see t1 = 12."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "What value is in `a0` after the following instructions, knowing that `pc` is initially 0? Show the effect of each instruction.",
     "    auipc a0, 0x12345",
     "    slli a0, a0, 4",
     "    auipc a1, 0x1",
     "    add a0, a0, a1",
     "Give the values in hex."
    ],
    "code": "main:\nauipc a0, 0x12345\nslli a0, a0, 4\nauipc a1, 0x1\nadd a0, a0, a1\n",
    "fields": [
     {
      "label": "a0 after line 2",
      "answer": "0x23450000",
      "base": "hex"
     },
     {
      "label": "a1 after line 3",
      "answer": "0x1008",
      "base": "hex"
     },
     {
      "label": "a0 at the end",
      "answer": "0x23451008",
      "base": "hex"
     }
    ],
    "explain": [
     "a0 = 0x12345000 (pc 0); `slli 4` → 0x23450000 (the 1 falls off); `auipc a1, 0x1` at pc 8 → a1 = 0x1000 + 8 = 0x1008; sum = **0x23451008**. Official answer, confirmed."
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "Here is a procedure skeleton. What does it do?",
     "    proc:",
     "        addi sp, sp, -8",
     "        sw ra, 4(sp)",
     "        sw s0, 0(sp)",
     "        addi sp, sp, -8",
     "        // code that no longer changes sp",
     "        lw s0, 0(sp)",
     "        lw ra, 4(sp)",
     "        addi sp, sp, 16",
     "        ret"
    ],
    "code": "main:\n    li s0, 0x1234\n    call proc\n    li a7, 10            # never reached: ret jumps to address 0 = main, forever\n    ecall\nproc:\n    addi sp, sp, -8\n    sw ra, 4(sp)\n    sw s0, 0(sp)\n    addi sp, sp, -8\n    lw s0, 0(sp)\n    lw ra, 4(sp)\n    addi sp, sp, 16\n    ret",
    "answer": [
     "ra and s0 are saved at 4(sp) and 0(sp), but then sp moves down by 8 more. At the end they are loaded from 0(sp) and 4(sp) of the **new** sp, i.e. from the 8 bytes below the saved values (uninitialised local space), not from where they were stored.",
     "So s0 and ra get garbage, and `ret` jumps to an unpredictable address. The right offsets are **12(sp) for ra and 8(sp) for s0** (or restore them after `addi sp, sp, 8`)."
    ],
    "explain": [
     "Run the attached program: the loaded ra is 0 (empty stack memory), so `ret` jumps to address 0, which is main, and the program loops until the simulator stops it."
    ]
   },
   {
    "id": "II.a",
    "points": 0.5,
    "type": "value",
    "q": [
     "A processor has a 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-back). Consider:",
     "    lw a0, 0(gp)",
     "    add a1, a0, a2",
     "    sub a3, a1, a0",
     "Identify the data hazards and their type. We use forwarding: for an instruction in a hazard to enter execute, the instruction it depends on must have finished the memory stage if it is a memory access, or the execute stage otherwise. How many cycles does the whole sequence take?"
    ],
    "fields": [
     {
      "label": "number of data hazards (pairs of instructions)",
      "answer": "2",
      "base": "dec"
     },
     {
      "label": "total cycles",
      "answer": "8",
      "base": "dec"
     }
    ],
    "explain": [
     "RAW hazards: lw → add (a0) and add → sub (a1). (sub also reads a0 from lw, but by then lw has long finished, so it costs nothing; the key counts 2 hazards.)",
     "    cycle           1  2  3  4  5  6  7  8",
     "    lw a0, 0(gp)    F  D  E  M  W",
     "    add a1, a0, a2     F  D  S  E  M  W",
     "    sub a3, a1, a0        F  D  S  E  M  W",
     "Only the load-use pair costs a stall: add needs a0 from lw's MEM (cycle 4), so its E is in cycle 5. sub gets a1 forwarded from add's EX, but it is one cycle behind add anyway. **8 cycles** (official answer)."
    ]
   },
   {
    "id": "II.b",
    "points": 0.5,
    "type": "value",
    "q": [
     "A system has a main memory of 2^18 bytes and an 8 KB cache with 128-byte blocks. Compute the number of blocks in main memory and the number of cache lines. With direct mapping, where will address 0xA1F0 be placed in the cache?"
    ],
    "fields": [
     {
      "label": "blocks in main memory",
      "answer": "2048",
      "base": "dec"
     },
     {
      "label": "cache lines",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "cache line (index)",
      "answer": "3",
      "base": "dec"
     },
     {
      "label": "offset in the line",
      "answer": "0x70",
      "base": "hex"
     },
     {
      "label": "tag",
      "answer": "5",
      "base": "dec"
     }
    ],
    "explain": [
     "Blocks: 2^18 / 2^7 = 2^11 = 2048. Lines: 2^13 / 2^7 = 2^6 = 64. Address (18 bits) = tag 5 bits | index 6 bits | offset 7 bits.",
     "0xA1F0 = 00 1010 0001 1111 0000 → offset = last 7 bits 1110000 = 0x70 (word 28), index = next 6 bits 000011 = **3**, tag = 00101 = **5** (the key writes it as 101, dropping the leading zeros of the 18-bit address)."
    ]
   }
  ]
 },
 {
  "id": "rv-past-2025-1",
  "title": "Lab test 1, 2025 — RISC-V part",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 1 Laborator 2025.pdf",
  "minutes": 50,
  "total": 5.25,
  "intro": [
   "Final lab assessment (colocviu), 17 January 2026 (groups 131–134, 151, variant A). Part 0x01 (RISC-V, 3p) plus the RISC-V and comparison questions of Part 0x02 (general questions 0x00, 0x01, 0x02, 0x04, 0x05: 2.25p). Part 0x00 (x86, 3p) and the float question 0x03 are on the Assembly lab page.",
   "Exercise 0x00 is split here into the code (0.75p) and the stack drawing (0.25p); on the paper it is one 1-point exercise."
  ],
  "questions": [
   {
    "id": "0x00",
    "points": 0.75,
    "type": "code",
    "q": [
     "Write a RISC-V procedure `productNotFixedPoints` that receives as arguments the address of an array of integers and its length, and computes the product of the elements that are **not** equal to their index (the elements with v[i] ≠ i, indexing from 0). In this procedure you will use **only the registers s0–s11** for the extra values you need, and **none of t0–t6**.",
     "The procedure gets a0 = address of v, a1 = n and returns the product in a0. The checker calls it directly and also checks that every s-register you use is restored (callee-saved). It does not check the \"no t-registers\" rule; respect it yourself."
    ],
    "starter": ".data\nv: .long 0, 5, 2, 3, 7\nn: .long 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call productNotFixedPoints\n    li a7, 1             # print the result (expected 35)\n    ecall\n    li a7, 10\n    ecall\n\nproductNotFixedPoints:\n    # a0 = address of v, a1 = n  ->  a0 = product of the v[i] with v[i] != i\n    # use only s0-s11 for extra values (save and restore them), no t0-t6\n\n    ret\n",
    "solution": ".data\nv: .long 0, 5, 2, 3, 7\nn: .long 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call productNotFixedPoints\n    li a7, 1             # print the result (35)\n    ecall\n    li a7, 10\n    ecall\n\nproductNotFixedPoints:\n    addi sp, sp, -8\n    sw ra, 4(sp)\n    sw s0, 0(sp)\n    add s0, sp, x0\n    addi sp, sp, -12\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    li s1, 0                  # s1 = i\n    li s2, 1                  # s2 = product\nproductNotFixedPointsLoop:\n    beq s1, a1, productNotFixedPointsExit\n    lw s3, 0(a0)              # s3 = v[i]\n    bne s3, s1, isNotFixedPoint\nproductNotFixedPointsCont:\n    addi s1, s1, 1\n    addi a0, a0, 4\n    j productNotFixedPointsLoop\nisNotFixedPoint:\n    mul s2, s2, s3\n    j productNotFixedPointsCont\nproductNotFixedPointsExit:\n    add a0, s2, x0\n    lw s3, -12(s0)\n    lw s2, -8(s0)\n    lw s1, -4(s0)\n    lw ra, 4(s0)\n    lw s0, 0(s0)\n    addi sp, sp, 20\n    jr ra\n",
    "tests": [
     {
      "name": "v = {0, 5, 2, 3, 7}: 5 · 7",
      "vars": {
       "v": [
        0,
        5,
        2,
        3,
        7
       ],
       "n": 5
      },
      "call": "productNotFixedPoints",
      "args": [
       "&v",
       5
      ],
      "expect": {
       "regs": {
        "a0": 35
       }
      }
     },
     {
      "name": "every element is a fixed point: empty product = 1",
      "vars": {
       "v": [
        0,
        1,
        2,
        3
       ],
       "n": 4
      },
      "call": "productNotFixedPoints",
      "args": [
       "&v",
       4
      ],
      "expect": {
       "regs": {
        "a0": 1
       }
      }
     },
     {
      "name": "n = 1, v = {4}",
      "vars": {
       "v": [
        4
       ],
       "n": 1
      },
      "call": "productNotFixedPoints",
      "args": [
       "&v",
       1
      ],
      "expect": {
       "regs": {
        "a0": 4
       }
      }
     },
     {
      "name": "negative elements: {-2, 1, 3, 9}",
      "vars": {
       "v": [
        -2,
        1,
        3,
        9
       ],
       "n": 4
      },
      "call": "productNotFixedPoints",
      "args": [
       "&v",
       4
      ],
      "expect": {
       "regs": {
        "a0": -54
       }
      }
     }
    ],
    "explain": [
     "The official solution (above, under \"solution\") keeps i in s1, the product in s2 and v[i] in s3, walking the array with a0 itself. Every s-register it touches (s0–s3) is saved first and restored at the end, and ra is saved too (not needed for a leaf procedure, but it is the lab's standard frame).",
     "Start the product at **1**, not 0. `bne s3, s1` compares the element with its index; the multiply is skipped for fixed points."
    ]
   },
   {
    "id": "0x00 stack",
    "points": 0.25,
    "type": "text",
    "q": [
     "For your `productNotFixedPoints`, draw the stack at the moment it reaches its maximum depth."
    ],
    "answer": [
     "Model answer for the official solution (S = the value of sp when the procedure is entered; every cell is 4 bytes):",
     "    address   content",
     "    S - 4     ra (return address into main)",
     "    S - 8     main's s0            <- s0 (add s0, sp, x0)",
     "    S - 12    main's s1",
     "    S - 16    main's s2",
     "    S - 20    main's s3            <- sp at maximum depth",
     "The maximum depth is reached right after `sw s3, 0(sp)` and lasts until the restores: 20 bytes below S. Later the procedure reads them back through s0 (`-12(s0)` … `0(s0)`) and frees all 20 bytes with `addi sp, sp, 20`.",
     "Your drawing must match **your** program: one cell for every register you saved, in the order you stored them, and an arrow for where sp (and s0, if you use it as a frame pointer) points."
    ]
   },
   {
    "id": "0x01",
    "points": 1,
    "type": "value",
    "q": [
     "Find the number of cycles needed to run the following instructions, knowing that all data hazards are solved with stalls. The processor has a 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-Back).",
     "    lw t0, 4(gp)",
     "    lw s1, 12(gp)",
     "    add t0, t0, s1",
     "    sw t0, 0(gp)"
    ],
    "fields": [
     {
      "label": "total cycles",
      "answer": "12",
      "base": "dec"
     }
    ],
    "explain": [
     "Hazards: add needs t0 (lw #1) and s1 (lw #2); sw needs t0 from add. Without forwarding, a consumer reads its registers in ID, which can share the cycle of the producer's WB (registers are written in the first half of the cycle, read in the second), so its E comes the cycle after the producer's WB.",
     "    cycle           1  2  3  4  5  6  7  8  9  10 11 12",
     "    lw t0, 4(gp)    F  D  E  M  W",
     "    lw s1, 12(gp)      F  D  E  M  W",
     "    add t0, t0, s1        F  D  S  S  E  M  W",
     "    sw t0, 0(gp)             F  D  S  S  S  S  E  M  W",
     "add waits for lw #2's WB (cycle 6) → E in 7; sw waits for add's WB (cycle 9) → E in 10, WB in **12**. Official answer: 12 cycles."
    ]
   },
   {
    "id": "0x02",
    "points": 1,
    "type": "value",
    "q": [
     "A 32-bit computer executes arithmetic instructions in 20% of the cases, only memory accesses in 30% of the cases, and floating-point instructions in the rest. An arithmetic instruction needs 3 cycles, a memory access 5 cycles, and a floating-point instruction 4 cycles plus one extra memory access. Another 32-bit computer executes the same instructions with the same frequencies: arithmetic 3 cycles, memory access 3 cycles, floating point 10 cycles but without an extra memory access. Find the CPI and IPC of each system. Which one performs better?",
     "*(Decimals: write e.g. 6.6, not 6.60.)* Round IPC to 3 decimals."
    ],
    "fields": [
     {
      "label": "CPI system 1",
      "answer": "6.6",
      "base": "any"
     },
     {
      "label": "IPC system 1",
      "answer": "0.152",
      "base": "any"
     },
     {
      "label": "CPI system 2",
      "answer": "6.5",
      "base": "any"
     },
     {
      "label": "IPC system 2",
      "answer": "0.154",
      "base": "any"
     },
     {
      "label": "better system (1 or 2)",
      "answer": "2",
      "base": "dec"
     }
    ],
    "explain": [
     "Floating point on system 1 = 4 cycles + one memory access (5) = 9 cycles; the rest is 100 − 20 − 30 = 50%.",
     "CPI1 = 0.2·3 + 0.3·5 + 0.5·9 = 0.6 + 1.5 + 4.5 = **6.6**, IPC1 = 1 / 6.6 ≈ 0.1515.",
     "CPI2 = 0.2·3 + 0.3·3 + 0.5·10 = 0.6 + 0.9 + 5 = **6.5**, IPC2 = 1 / 6.5 ≈ 0.1538.",
     "Same clock assumed, lower CPI = higher IPC = faster: **system 2**. (Official answer.)"
    ]
   },
   {
    "id": "II.0x00",
    "points": 0.25,
    "type": "mc",
    "q": [
     "In RISC-V, two different instruction encodings also guarantee two different behaviours."
    ],
    "options": [
     "True",
     "False"
    ],
    "answer": 1,
    "explain": [
     "**False.** Many different words do the same thing. `add a0, a0, x0` = 0x50533 and `addi a0, a0, 0` = 0x50513 both leave every register unchanged; any instruction whose destination is x0 (`addi x0, x0, 5`, `add x0, a1, a2`, …) does nothing, like the official `nop` (0x00000013). A compressed instruction and its 32-bit twin (`c.mv s0, sp` vs `mv s0, sp`) also behave identically with different encodings."
    ]
   },
   {
    "id": "II.0x01",
    "points": 0.5,
    "type": "text",
    "q": [
     "State the difference between a B-type instruction `b label` and a J-type instruction `j label`, knowing that both jump to the label."
    ],
    "answer": [
     "The size of the offset they can encode. **B-type** (beq, bne, blt, …) has a 13-bit signed offset (12 stored bits, imm[0] is always 0): only **short** jumps, within about ±4 KiB of the instruction. **J-type** (`jal`, so `j` = `jal x0, label`) has a 21-bit signed offset: **long** jumps, about ±1 MiB.",
     "B-type has less room because it also encodes two source registers (rs1, rs2) and funct3; J-type only has rd. Also: B-type is conditional, J-type is unconditional and can save a return address in rd."
    ],
    "explain": [
     "Official key: \"short jumps in B, long jumps in J\"."
    ]
   },
   {
    "id": "II.0x02",
    "points": 0.5,
    "type": "text",
    "q": [
     "How does the `call` instruction in x86 differ from the one in RISC-V?"
    ],
    "answer": [
     "x86 `call` **pushes the return address on the stack** (esp −= 4, then jumps); `ret` pops it.",
     "RISC-V `call` (a pseudo-instruction: `auipc ra, …` + `jalr ra, …`, or `jal ra, label`) **puts the return address in the register ra**; the stack is not touched. `ret` = `jalr x0, ra, 0`. That is why a procedure that calls others must save ra itself."
    ]
   },
   {
    "id": "II.0x04",
    "points": 0.25,
    "type": "mc",
    "q": [
     "Consider the RISC-V instruction `addi` (an I-type instruction). What is the range of immediate values it accepts?"
    ],
    "options": [
     "[0, 4095]",
     "[-2047, 2048]",
     "[-4094, 4095]",
     "[-2048, 2047]",
     "[0, 0xFFFFFF]"
    ],
    "answer": 3,
    "explain": [
     "The I-type immediate is 12 bits, **signed** (two's complement, sign-extended to 32 bits): −2^11 … 2^11 − 1 = **[−2048, 2047]**. That is why `li` with a bigger value needs `lui` + `addi`."
    ]
   },
   {
    "id": "II.0x05",
    "points": 0.75,
    "type": "value",
    "q": [
     "Below are two code fragments, x86 on the left and RISC-V on the right. In both cases the label `main` is at address 0xAF0AB024. What is the address of the instruction at label `et`? How did you find it? *Hint (from the paper): everything you need is in this test. The x86 listing of Part 0x00 contains the line `0x0a: 8049195: mov (%eax),%eax`, followed by `0x0b: 8049197: cmp %eax,0x10(%ebp)`.*",
     "    (x86)                     (RISC-V)",
     "    main:                     main:",
     "        mov (%eax), %eax          add s0, sp, x0",
     "    et:                       et:",
     "        add $2, %ebx              addi sp, sp, -4"
    ],
    "fields": [
     {
      "label": "et in x86",
      "answer": "0xaf0ab026",
      "base": "hex"
     },
     {
      "label": "et in RISC-V",
      "answer": "0xaf0ab028",
      "base": "hex"
     }
    ],
    "explain": [
     "**RISC-V:** every (uncompressed) instruction is 4 bytes, so et = 0xAF0AB024 + 4 = **0xAF0AB028**.",
     "**x86:** instructions have variable length. In the listing, `mov (%eax),%eax` starts at 0x8049195 and the next instruction at 0x8049197, so it is **2 bytes** (8b 00) → et = 0xAF0AB024 + 2 = **0xAF0AB026**. (Official answer.)"
    ]
   }
  ]
 },
 {
  "id": "rv-past-2025-3",
  "title": "Lab test 3, 2025 — RISC-V part",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 3 Laborator 2025.pdf",
  "minutes": 50,
  "total": 5.25,
  "intro": [
   "Final lab assessment (colocviu), 17 January 2026 (groups 141–144, 152, variant A). Part 0x01 (RISC-V, 3p) plus the RISC-V questions of Part 0x02 (0x00, 0x01, 0x02, 0x04, 0x05: 2.25p). Part 0x00 (x86, 3p) and the float question 0x03 are on the Assembly lab page.",
   "Exercise 0x00 is split here into the code (0.75p) and the stack drawing (0.25p). The paper prints no points for general question 0x00; 0.25p is what makes Part 0x02 add up to 3."
  ],
  "questions": [
   {
    "id": "0x00",
    "points": 0.75,
    "type": "code",
    "q": [
     "Write a RISC-V procedure `sumEvenDigits` that computes the **sum of the even digits** of a number. In this procedure you will use **at least one register among s1–s11** for the extra values you need, not only t0–t6.",
     "a0 = the number (≥ 0); return the sum in a0. The checker calls the procedure directly and checks that the s-registers are restored."
    ],
    "starter": ".text\n.global main\nmain:\n    li a0, 1234\n    call sumEvenDigits\n    li a7, 1             # print the result (expected 6)\n    ecall\n    li a7, 10\n    ecall\n\nsumEvenDigits:\n    # a0 = x  ->  a0 = sum of the even digits of x\n    # use at least one of s1-s11 (save it and restore it)\n\n    ret\n",
    "solution": ".text\n.global main\nmain:\n    li a0, 1234\n    call sumEvenDigits\n    li a7, 1             # print the result (expected 6)\n    ecall\n    li a7, 10\n    ecall\n\nsumEvenDigits:\n    addi sp, sp, -8\n    sw ra, 4(sp)\n    sw s0, 0(sp)\n    add s0, sp, x0\n    addi sp, sp, -4\n    sw s1, 0(sp)\n    li s1, 0                  # s1 = sum\n    li t0, 10\n    li t1, 2\nsumEvenDigitsLoop:\n    beqz a0, sumEvenDigitsLoopExit\n    rem t2, a0, t0            # t2 = last digit\n    rem t3, t2, t1\n    beqz t3, isEvenDigit\nsumEvenDigitsLoopCont:\n    div a0, a0, t0\n    j sumEvenDigitsLoop\nisEvenDigit:\n    add s1, s1, t2\n    j sumEvenDigitsLoopCont\nsumEvenDigitsLoopExit:\n    add a0, s1, x0\n    lw ra, 4(s0)\n    lw s1, -4(s0)\n    lw s0, 0(s0)\n    addi sp, sp, 12\n    jr ra\n",
    "tests": [
     {
      "name": "1234 → 2 + 4",
      "call": "sumEvenDigits",
      "args": [
       1234
      ],
      "expect": {
       "regs": {
        "a0": 6
       }
      }
     },
     {
      "name": "2468 → 20",
      "call": "sumEvenDigits",
      "args": [
       2468
      ],
      "expect": {
       "regs": {
        "a0": 20
       }
      }
     },
     {
      "name": "no even digit: 13579 → 0",
      "call": "sumEvenDigits",
      "args": [
       13579
      ],
      "expect": {
       "regs": {
        "a0": 0
       }
      }
     },
     {
      "name": "zeros count as even (add 0): 8008 → 16",
      "call": "sumEvenDigits",
      "args": [
       8008
      ],
      "expect": {
       "regs": {
        "a0": 16
       }
      }
     },
     {
      "name": "x = 0 → 0",
      "call": "sumEvenDigits",
      "args": [
       0
      ],
      "expect": {
       "regs": {
        "a0": 0
       }
      }
     }
    ],
    "explain": [
     "Digit loop: `rem t2, a0, 10` is the last digit, `div a0, a0, 10` drops it, stop when a0 = 0. A digit is even when `rem digit, 2` is 0.",
     "The official solution keeps the sum in s1, so s1 (and s0, ra) go on the stack first."
    ]
   },
   {
    "id": "0x00 stack",
    "points": 0.25,
    "type": "text",
    "q": [
     "Draw the stack at the moment it reaches its maximum depth (for your program)."
    ],
    "answer": [
     "Model answer for the official solution (S = sp when sumEvenDigits is entered):",
     "    address   content",
     "    S - 4     ra (return address into main)",
     "    S - 8     main's s0            <- s0 (add s0, sp, x0)",
     "    S - 12    main's s1            <- sp at maximum depth",
     "Only s1 is used among s1–s11 (t0–t4 hold the constants and digits, which is allowed here: \"at least one s-register, not only t0–t6\"). The procedure calls nothing, so this frame is the deepest the stack gets: 12 bytes. It is restored through s0 (`4(s0)`, `-4(s0)`, `0(s0)`) and freed with `addi sp, sp, 12`.",
     "Your drawing must match your program: one cell per saved register, in your order."
    ]
   },
   {
    "id": "0x01",
    "points": 1,
    "type": "value",
    "q": [
     "Find the number of cycles needed to run the following instructions, knowing that all data hazards are solved with stalls. 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-Back).",
     "    lw a0, 4(gp)",
     "    lw a2, 8(gp)",
     "    xor a1, a0, a2",
     "    sw a1, 0(gp)"
    ],
    "fields": [
     {
      "label": "total cycles",
      "answer": "12",
      "base": "dec"
     }
    ],
    "explain": [
     "Same shape as in variant 1: xor needs both loads, sw needs xor.",
     "    cycle           1  2  3  4  5  6  7  8  9  10 11 12",
     "    lw a0, 4(gp)    F  D  E  M  W",
     "    lw a2, 8(gp)       F  D  E  M  W",
     "    xor a1, a0, a2        F  D  S  S  E  M  W",
     "    sw a1, 0(gp)             F  D  S  S  S  S  E  M  W",
     "**12 cycles** (official answer). With forwarding (Ripes' 5-stage processor) it would be 9: only the load-use stall before xor would remain."
    ]
   },
   {
    "id": "0x02",
    "points": 1,
    "type": "value",
    "q": [
     "Consider the code below:",
     "    main:",
     "        addi t0, t0, 0",
     "    et:",
     "        addi t0, t0, 0",
     "        beq t0, x0, et",
     "Write in hex the encoding of `beq t0, x0, et`, knowing that the opcode is 0x63, funct3 is 0x0 and the instruction is B-type. **Important:** for a backward jump (to et, the instruction right above), the jump is relative to the current pc, so the immediate is −4 (the current pc is 0x8 and et is at 0x4). The B format is `imm[12|10:5] rs2 rs1 funct3 imm[4:1|11] opcode`."
    ],
    "code": "main:\naddi t0, t0, 0\net:\naddi t0, t0, 0\nbeq t0, x0, et\n",
    "fields": [
     {
      "label": "encoding",
      "answer": "0xfe028ee3",
      "base": "hex"
     }
    ],
    "explain": [
     "rs2 = x0 = 00000, rs1 = t0 = x5 = 00101, funct3 = 000, opcode = 1100011.",
     "Immediate −4 on 13 bits (imm[12] … imm[0]): 4 = 0000000000100 → invert 1111111111011 → +1 = **1111111111100**.",
     "imm[12] = 1, imm[10:5] = 111111 → first field 1111111; imm[4:1] = 1110, imm[11] = 1 → field imm[4:1|11] = 11101.",
     "1111111 | 00000 | 00101 | 000 | 11101 | 1100011 → 1111 1110 0000 0010 1000 1110 1110 0011 = **0xFE028EE3** (official answer; the simulator assembles the same word). If you run the attached program, it loops forever (t0 stays 0, so the branch is always taken) until the simulator stops it; look at the machine code instead."
    ]
   },
   {
    "id": "II.0x00",
    "points": 0.25,
    "type": "mc",
    "q": [
     "The registers s0–s11 are a good choice for storing values we expect to persist even after calling other procedures."
    ],
    "options": [
     "True",
     "False"
    ],
    "answer": 0,
    "explain": [
     "**True.** s0–s11 are **callee-saved**: any procedure that uses them must restore them before returning, so after a call they still hold your values. t0–t6 and a0–a7 are caller-saved: a call may destroy them."
    ]
   },
   {
    "id": "II.0x01",
    "points": 0.5,
    "type": "text",
    "q": [
     "Why, in the encoding of a B-type instruction, do we not write the value of imm[0]?"
    ],
    "answer": [
     "Because it is **always 0**: branch targets are multiples of 2 (instructions are 4 bytes, or 2 with the C extension), so every offset is even and its bit 0 would carry no information. Dropping it lets the same 12 bits encode offsets twice as far (±4 KiB instead of ±2 KiB). Negative offsets are even too (the two's complement of an even number is even)."
    ]
   },
   {
    "id": "II.0x02",
    "points": 0.5,
    "type": "text",
    "q": [
     "Given the following .data section:",
     "    .data",
     "        .ascii \"sir\"",
     "        .word 5",
     "Write one instruction that loads the value 5 from .data into register s1."
    ],
    "code": ".data\n.ascii \"sir\"\n.word 5\n.text\nmain:\n    lw s1, 3(gp)\n    li a7, 10\n    ecall\n",
    "answer": [
     "**`lw s1, 3(gp)`**. .data starts at gp = 0x10000000; \"sir\" is 3 bytes with no terminator (`.ascii`), so the word 5 starts at offset 3."
    ],
    "explain": [
     "Note: offset 3 is not a multiple of 4, so this is a **misaligned** load. The assembler in the lab (and this site) does not pad `.word` here, and Ripes and the simulator allow the access; on real hardware it may trap or be slow. Run the attached program: s1 = 5."
    ]
   },
   {
    "id": "II.0x04",
    "points": 0.25,
    "type": "mc",
    "q": [
     "Consider the RISC-V instruction `beq` (a B-type instruction). What is the range of immediate values it accepts?"
    ],
    "options": [
     "[-2047, 2048]",
     "[-4096, 4095]",
     "[-4094, 4095]",
     "[-2^11, 2^12]",
     "[-2^11, 2^12 - 1]"
    ],
    "answer": 1,
    "explain": [
     "The B-type offset is 13 bits signed (imm[12:1] stored, imm[0] = 0): −2^12 … 2^12 − 1 = **[−4096, 4095]**, the official answer. Since the offset is always even, the largest usable value is actually 4094."
    ]
   },
   {
    "id": "II.0x05",
    "points": 0.75,
    "type": "text",
    "q": [
     "Explain why instruction decoding can be parallelised in RISC-V, unlike decoding in x86."
    ],
    "answer": [
     "RISC-V instructions have a **fixed length** (4 bytes; with the C extension 2 or 4, told apart by the low 2 bits), so the decoder knows where each instruction starts without decoding the previous one and can decode several at once. x86 instructions are 1 to 15 bytes long (prefixes, opcode, ModRM, SIB, displacement, immediate): you only know where the next one starts after decoding the current one, so decoding is sequential."
    ]
   }
  ]
 },
 {
  "id": "rv-past-2025-4",
  "title": "Lab test 4, 2025 — RISC-V part",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 4 Laborator 2025.pdf",
  "minutes": 50,
  "total": 5.25,
  "intro": [
   "Final lab assessment (colocviu), 17 January 2026 (groups 141–144, 152, variant B). Part 0x01 (RISC-V, performance, cache: 3p) plus the RISC-V questions of Part 0x02 (0x00, 0x01, 0x02, 0x04, 0x05: 2.25p). Part 0x00 (x86, 3p) and the float question 0x03 are on the Assembly lab page.",
   "Exercise 0x00 is split here into the code (0.75p) and the stack drawing (0.25p). General question 0x00 has no printed points; 0.25p makes Part 0x02 add up to 3. **One correction:** in II.0x02 the official key loads into the wrong register."
  ],
  "questions": [
   {
    "id": "0x00",
    "points": 0.75,
    "type": "code",
    "q": [
     "Write a RISC-V procedure `productOddDigits` that computes the **product of the odd digits** of a number. Use **at least one register among s1–s11** for the extra values, not only t0–t6.",
     "a0 = the number (≥ 0); return the product in a0. A number with no odd digit gives 1 (the empty product), as in the official solution. The checker calls the procedure directly and checks that the s-registers are restored."
    ],
    "starter": ".text\n.global main\nmain:\n    li a0, 12345\n    call productOddDigits\n    li a7, 1             # print the result (expected 15)\n    ecall\n    li a7, 10\n    ecall\n\nproductOddDigits:\n    # a0 = x  ->  a0 = product of the odd digits of x\n    # use at least one of s1-s11 (save it and restore it)\n\n    ret\n",
    "solution": ".text\n.global main\nmain:\n    li a0, 12345\n    call productOddDigits\n    li a7, 1             # print the result (expected 15)\n    ecall\n    li a7, 10\n    ecall\n\nproductOddDigits:\n    addi sp, sp, -8\n    sw ra, 4(sp)\n    sw s0, 0(sp)\n    add s0, sp, x0\n    addi sp, sp, -4\n    sw s1, 0(sp)\n    li s1, 1                  # s1 = product\n    li t0, 10\n    li t1, 2\n    li t4, 1\nproductOddDigitsLoop:\n    beqz a0, productOddDigitsLoopExit\n    rem t2, a0, t0            # t2 = last digit\n    rem t3, t2, t1\n    beq t3, t4, isOddDigit\nproductOddDigitsLoopCont:\n    div a0, a0, t0\n    j productOddDigitsLoop\nisOddDigit:\n    mul s1, s1, t2\n    j productOddDigitsLoopCont\nproductOddDigitsLoopExit:\n    add a0, s1, x0\n    lw ra, 4(s0)\n    lw s1, -4(s0)\n    lw s0, 0(s0)\n    addi sp, sp, 12\n    jr ra\n",
    "tests": [
     {
      "name": "12345 → 1 · 3 · 5",
      "call": "productOddDigits",
      "args": [
       12345
      ],
      "expect": {
       "regs": {
        "a0": 15
       }
      }
     },
     {
      "name": "907 → 63 (the 0 is skipped)",
      "call": "productOddDigits",
      "args": [
       907
      ],
      "expect": {
       "regs": {
        "a0": 63
       }
      }
     },
     {
      "name": "no odd digit: 2468 → 1",
      "call": "productOddDigits",
      "args": [
       2468
      ],
      "expect": {
       "regs": {
        "a0": 1
       }
      }
     },
     {
      "name": "7 → 7",
      "call": "productOddDigits",
      "args": [
       7
      ],
      "expect": {
       "regs": {
        "a0": 7
       }
      }
     },
     {
      "name": "999 → 729",
      "call": "productOddDigits",
      "args": [
       999
      ],
      "expect": {
       "regs": {
        "a0": 729
       }
      }
     }
    ],
    "explain": [
     "Same digit loop as for the sum, but the accumulator starts at **1** and you multiply. A digit is odd when `rem digit, 2` is 1 (for non-negative numbers)."
    ]
   },
   {
    "id": "0x00 stack",
    "points": 0.25,
    "type": "text",
    "q": [
     "Draw the stack at the moment it reaches its maximum depth (for your program)."
    ],
    "answer": [
     "Model answer for the official solution (S = sp when productOddDigits is entered):",
     "    address   content",
     "    S - 4     ra (return address into main)",
     "    S - 8     main's s0            <- s0 (add s0, sp, x0)",
     "    S - 12    main's s1            <- sp at maximum depth",
     "Only s1 is used among s1–s11 (t0–t4 hold the constants and digits, which is allowed here: \"at least one s-register, not only t0–t6\"). The procedure calls nothing, so this frame is the deepest the stack gets: 12 bytes. It is restored through s0 (`4(s0)`, `-4(s0)`, `0(s0)`) and freed with `addi sp, sp, 12`.",
     "Your drawing must match your program: one cell per saved register, in your order."
    ]
   },
   {
    "id": "0x01",
    "points": 1,
    "type": "value",
    "q": [
     "A 32-bit processor executes arithmetic instructions in 25% of the cases, only memory calls in 30% of the cases, and floating-point instructions in the rest. An arithmetic instruction needs 2 cycles, a memory access 4 cycles, and a floating-point instruction also 4 cycles but it makes one extra memory access. Find the CPI and IPC of this processor. Would it be more efficient if arithmetic instructions needed 6 cycles, but a new floating-point circuit made those instructions take only 5 cycles, with no other memory access? Justify numerically by computing CPI and IPC for this specification.",
     "*(Decimals: write e.g. 6.6, not 6.60.)* Round IPC to 3 decimals."
    ],
    "fields": [
     {
      "label": "CPI now",
      "answer": "5.3",
      "base": "any"
     },
     {
      "label": "IPC now",
      "answer": "0.189",
      "base": "any"
     },
     {
      "label": "CPI with the change",
      "answer": "4.95",
      "base": "any"
     },
     {
      "label": "IPC with the change",
      "answer": "0.202",
      "base": "any"
     },
     {
      "label": "is the change better? (yes/no)",
      "answer": "yes",
      "base": "any"
     }
    ],
    "explain": [
     "Floating point = 45% of the instructions; now it costs 4 + 4 (the extra memory access) = 8 cycles.",
     "CPI1 = 0.25·2 + 0.3·4 + 0.45·8 = 0.5 + 1.2 + 3.6 = **5.3**, IPC1 = 1 / 5.3 ≈ 0.1887.",
     "CPI2 = 0.25·6 + 0.3·4 + 0.45·5 = 1.5 + 1.2 + 2.25 = **4.95**, IPC2 = 1 / 4.95 ≈ 0.2020.",
     "CPI2 < CPI1, so **yes**, the change is worth it even though arithmetic gets 3× slower: floating point is the most frequent and most expensive class. (Official answer.)"
    ]
   },
   {
    "id": "0x02",
    "points": 1,
    "type": "value",
    "q": [
     "A 32-bit computer has a main memory of 2^22 B and a 16 KiB cache, both divided into blocks of 512 B. Find the number of blocks in main memory and the number of blocks in the cache. Find where, in the cache, the variable at memory address 0xFEAB is mapped (direct mapping)."
    ],
    "fields": [
     {
      "label": "blocks in main memory",
      "answer": "8192",
      "base": "dec"
     },
     {
      "label": "blocks in the cache",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "offset",
      "answer": "0xab",
      "base": "hex"
     },
     {
      "label": "index (cache line)",
      "answer": "31",
      "base": "dec"
     },
     {
      "label": "tag",
      "answer": "3",
      "base": "dec"
     }
    ],
    "explain": [
     "Memory: 2^22 / 2^9 = 2^13 = 8192 blocks. Cache: 2^14 / 2^9 = 2^5 = 32 blocks.",
     "Address (22 bits) = tag 8 bits | index 5 bits | offset 9 bits.",
     "0xFEAB = 11 | 11111 | 010101011 → offset = 0 1010 1011 = **0x0AB**, index = 11111 = **31** (0x1F), tag = 11 = **3** (as an 8-bit field 00000011). Official answer."
    ]
   },
   {
    "id": "II.0x00",
    "points": 0.25,
    "type": "mc",
    "q": [
     "The registers s0–s11 are a good choice for storing values that we will use in several distinct procedures (for example, keeping the constant π in register s0 and always reading it from there inside the procedures)."
    ],
    "options": [
     "True",
     "False"
    ],
    "answer": 1,
    "explain": [
     "**False.** \"Callee-saved\" means every procedure **may use** s0–s11, as long as it restores them before returning; inside another procedure s0 can hold anything (s0 is also the frame pointer). They are not global variables. Pass shared values as arguments (a0–a7) or keep them in memory (.data)."
    ]
   },
   {
    "id": "II.0x01",
    "points": 0.5,
    "type": "text",
    "q": [
     "Why, in the encoding of a J-type instruction, do we not write the value of imm[0]?"
    ],
    "answer": [
     "Because it is **always 0**: jump targets are instruction addresses, which are multiples of 2 (4 without the C extension), so the offsets are always even (negative ones too). The 20 stored bits hold imm[20:1], doubling the reach to ±1 MiB."
    ]
   },
   {
    "id": "II.0x02",
    "points": 0.5,
    "type": "text",
    "q": [
     "Given the following .data section:",
     "    .data",
     "        .ascii \"sir\"",
     "        .byte 5",
     "Write one instruction that loads the value 5 from .data into register **a0**."
    ],
    "code": ".data\n.ascii \"sir\"\n.byte 5\n.text\nmain:\n    lb a0, 3(gp)\n    li a7, 10\n    ecall\n",
    "answer": [
     "**`lb a0, 3(gp)`** (or `lbu a0, 3(gp)`). \"sir\" takes bytes 0–2 of .data (`.ascii`, no terminator), so the byte 5 is at gp + 3. It is a single byte, so load it with `lb`/`lbu`, not `lw` (lw would also read 3 bytes after it)."
    ],
    "explain": [
     "*Correction:* the official key writes `lb s1, 3(gp)`, but the question asks for **a0** (the key mixed it up with the other variant, which loads into s1). Run the attached program: a0 = 5."
    ]
   },
   {
    "id": "II.0x04",
    "points": 0.25,
    "type": "mc",
    "q": [
     "Consider the RISC-V instruction `beq` (a B-type instruction). What is the range of immediate values it accepts?"
    ],
    "options": [
     "[-2047, 2048]",
     "[-2^11, 2^12]",
     "[-2^11, 2^12 - 1]",
     "[-4094, 4095]",
     "[-4096, 4095]"
    ],
    "answer": 4,
    "explain": [
     "13-bit signed offset (imm[0] = 0 is not stored): **[−4096, 4095]**, the official answer; in practice even values only, so up to 4094."
    ]
   },
   {
    "id": "II.0x05",
    "points": 0.75,
    "type": "text",
    "q": [
     "Explain why instruction decoding can be parallelised in RISC-V, unlike decoding in x86."
    ],
    "answer": [
     "Fixed-length encoding: every RISC-V instruction is 4 bytes (2 or 4 with the C extension, recognisable from the low 2 bits), so the start of every instruction is known in advance and several can be decoded at the same time. x86 instructions have variable length (1–15 bytes), so the start of the next instruction is only known after decoding the current one."
    ]
   }
  ]
 },
 {
  "id": "rv-practice-1",
  "title": "Practice test 1 — RISC-V part",
  "kind": "practice",
  "source": "original, in the style of the 2024–2025 lab tests",
  "minutes": 30,
  "total": 3,
  "intro": [
   "30 minutes, 3 points, like Part 0x01 of the lab test. A procedure with s-registers, its stack, an auipc trace, an S-type encoding, a pipeline, CPI, cache mapping and one RISC-V vs x86 question.",
   "Work on paper first; every answer was checked in the simulator or by hand with the course's rules."
  ],
  "questions": [
   {
    "id": "0x00",
    "points": 0.75,
    "type": "code",
    "q": [
     "Write a procedure `countDivisible(v, n, k)` that returns the number of elements of the array v (n integers, possibly negative) that are divisible by k (k ≠ 0). Keep the loop state (pointer or index, counter) in **s-registers**; you may use t-registers only for short temporary values.",
     "a0 = address of v, a1 = n, a2 = k; return the count in a0. The checker calls it directly and checks that s0–s11 and sp are restored."
    ],
    "starter": ".data\nv: .long 3, 6, 7, 9, 12\nn: .long 5\nk: .long 3\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    lw a2, k\n    call countDivisible\n    li a7, 1             # print the result (expected 4)\n    ecall\n    li a7, 10\n    ecall\n\ncountDivisible:\n    # a0 = &v, a1 = n, a2 = k  ->  a0 = how many v[i] are divisible by k\n    # keep the loop state in s-registers (save and restore them)\n\n    ret\n",
    "solution": ".data\nv: .long 3, 6, 7, 9, 12\nn: .long 5\nk: .long 3\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    lw a2, k\n    call countDivisible\n    li a7, 1             # print the result (expected 4)\n    ecall\n    li a7, 10\n    ecall\n\ncountDivisible:\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    addi s0, sp, 20          # frame pointer = sp at entry\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    mv s1, a0                # s1 = pointer to the current element\n    mv s2, a1                # s2 = elements left\n    li s3, 0                 # s3 = count\ncdLoop:\n    beqz s2, cdDone\n    lw t0, 0(s1)\n    rem t0, t0, a2           # remainder of v[i] / k\n    bnez t0, cdNext\n    addi s3, s3, 1\ncdNext:\n    addi s1, s1, 4\n    addi s2, s2, -1\n    j cdLoop\ncdDone:\n    mv a0, s3\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n",
    "tests": [
     {
      "name": "{3, 6, 7, 9, 12}, k = 3 → 4",
      "vars": {
       "v": [
        3,
        6,
        7,
        9,
        12
       ],
       "n": 5,
       "k": 3
      },
      "call": "countDivisible",
      "args": [
       "&v",
       5,
       3
      ],
      "expect": {
       "regs": {
        "a0": 4
       }
      }
     },
     {
      "name": "same array, k = 5 → 0",
      "vars": {
       "v": [
        3,
        6,
        7,
        9,
        12
       ],
       "n": 5,
       "k": 5
      },
      "call": "countDivisible",
      "args": [
       "&v",
       5,
       5
      ],
      "expect": {
       "regs": {
        "a0": 0
       }
      }
     },
     {
      "name": "negatives: {-4, 4, 5, -6}, k = 2 → 3",
      "vars": {
       "v": [
        -4,
        4,
        5,
        -6
       ],
       "n": 4,
       "k": 2
      },
      "call": "countDivisible",
      "args": [
       "&v",
       4,
       2
      ],
      "expect": {
       "regs": {
        "a0": 3
       }
      }
     },
     {
      "name": "n = 1: {10}, k = 10 → 1",
      "vars": {
       "v": [
        10
       ],
       "n": 1,
       "k": 10
      },
      "call": "countDivisible",
      "args": [
       "&v",
       1,
       10
      ],
      "expect": {
       "regs": {
        "a0": 1
       }
      }
     },
     {
      "name": "only the first n count: n = 2 of {5, 7, 10}, k = 5 → 1",
      "vars": {
       "v": [
        5,
        7,
        10
       ],
       "n": 2,
       "k": 5
      },
      "call": "countDivisible",
      "args": [
       "&v",
       2,
       5
      ],
      "expect": {
       "regs": {
        "a0": 1
       }
      }
     }
    ],
    "explain": [
     "x is divisible by k exactly when `rem x, k` is 0; this also works for negative x (rem keeps the sign of the dividend, and −0 is 0).",
     "The model solution uses the handout's frame: save ra and s0, set s0 = sp at entry, then save s1–s3 before using them, and restore in the opposite order."
    ]
   },
   {
    "id": "0x00 stack",
    "points": 0.25,
    "type": "text",
    "q": [
     "Draw the stack of your `countDivisible` at its maximum depth (addresses relative to the sp at entry, and what each cell holds)."
    ],
    "answer": [
     "Model answer for the model solution (S = sp when countDivisible is entered, s0 = S as in the handout's frame):",
     "    address   content",
     "    S - 4     ra (return address into main)",
     "    S - 8     main's s0",
     "    S - 12    main's s1",
     "    S - 16    main's s2",
     "    S - 20    main's s3           <- sp at maximum depth",
     "countDivisible calls nothing, so its own frame is the deepest point: 20 bytes. sp points at the last saved register until the restores."
    ]
   },
   {
    "id": "0x01",
    "points": 0.5,
    "type": "value",
    "q": [
     "pc is initially 0. What values do the registers below hold after these instructions run (until the program runs past the last line)? Give them in hex.",
     "    lui a0, 0x80000",
     "    auipc a1, 0x80000",
     "    bltu a0, a1, L",
     "    srai a0, a0, 8",
     "    j end",
     "    L:",
     "    srai a0, a1, 4",
     "    end:"
    ],
    "code": "main:\nlui a0, 0x80000\nauipc a1, 0x80000\nbltu a0, a1, L\nsrai a0, a0, 8\nj end\nL:\nsrai a0, a1, 4\nend:\n",
    "fields": [
     {
      "label": "a1",
      "answer": "0x80000004",
      "base": "hex"
     },
     {
      "label": "a0 at the end",
      "answer": "0xf8000000",
      "base": "hex"
     }
    ],
    "explain": [
     "`lui a0, 0x80000`: a0 = 0x80000000 (lui does not add pc). `auipc a1, 0x80000` at pc 4: a1 = 0x80000000 + 4 = **0x80000004**.",
     "`bltu`: unsigned 0x80000000 < 0x80000004 → taken, jump to L (the signed comparison would also be true here: both are negative, −2147483648 < −2147483644).",
     "`srai a0, a1, 4`: **arithmetic** shift copies the sign bit (1) into the 4 new top bits: 0x80000004 → **0xF8000000** (the low 4 falls off). With `srli` it would be 0x08000000."
    ]
   },
   {
    "id": "0x02",
    "points": 0.25,
    "type": "value",
    "q": [
     "Encode `sw a1, 8(sp)` in hex. S-type: `imm[11:5] rs2 rs1 funct3 imm[4:0] opcode`, opcode = 0x23, funct3 = 0b010 for sw."
    ],
    "fields": [
     {
      "label": "encoding",
      "answer": "0xb12423",
      "base": "hex"
     }
    ],
    "explain": [
     "rs2 = a1 = x11 = 01011 (the register being stored), rs1 = sp = x2 = 00010 (the base), imm = 8 = 0000000 | 01000.",
     "0000000 | 01011 | 00010 | 010 | 01000 | 0100011 → 0000 0000 1011 0001 0010 0100 0010 0011 = **0x00B12423**.",
     "S-type splits the immediate so that rs1 and rs2 stay in the same bit positions as in R-type; that keeps the decoder simple."
    ]
   },
   {
    "id": "0x03",
    "points": 0.5,
    "type": "value",
    "q": [
     "A 5-stage pipeline (IF, ID, EX, MEM, WB) runs:",
     "    add t0, a0, a1",
     "    sub t1, t0, a2",
     "    and t2, a3, a4",
     "    or t3, t1, t2",
     "How many cycles does it take (a) with stalls only (no forwarding), (b) with forwarding and hazard detection (Ripes' 5-stage processor)?"
    ],
    "fields": [
     {
      "label": "(a) stalls only",
      "answer": "12",
      "base": "dec"
     },
     {
      "label": "(b) forwarding",
      "answer": "8",
      "base": "dec"
     }
    ],
    "explain": [
     "RAW hazards: add → sub (t0), sub → or (t1), and → or (t2). Without forwarding the consumer's ID must reach the producer's WB cycle:",
     "    cycle           1  2  3  4  5  6  7  8  9  10 11 12",
     "    add t0, a0, a1  F  D  E  M  W",
     "    sub t1, t0, a2     F  D  S  S  E  M  W",
     "    and t2, a3, a4        F  D  S  S  E  M  W",
     "    or t3, t1, t2            F  D  S  S  S  S  E  M  W",
     "sub waits for add's WB (5) → E in 6; `and` is independent but cannot overtake sub (in-order), so E in 7; or waits for and's WB (9) → E in 10, done in **12**.",
     "With forwarding, ALU results go straight from EX/MEM to the next EX: no stalls at all, n + 4 = **8** cycles. Only a load followed by its user would still cost a cycle."
    ]
   },
   {
    "id": "0x04",
    "points": 0.25,
    "type": "value",
    "q": [
     "A program has 40% ALU instructions (1 cycle), 25% loads (4 cycles), 15% stores (2 cycles) and 20% branches (3 cycles). Find CPI and IPC. Decimals: write e.g. 2.3, not 2.30. Round IPC to 3 decimals."
    ],
    "fields": [
     {
      "label": "CPI",
      "answer": "2.3",
      "base": "any"
     },
     {
      "label": "IPC",
      "answer": "0.435",
      "base": "any"
     }
    ],
    "explain": [
     "CPI = Σ frequency × cycles = 0.4·1 + 0.25·4 + 0.15·2 + 0.2·3 = 0.4 + 1 + 0.3 + 0.6 = **2.3**; IPC = 1 / 2.3 ≈ **0.435**."
    ]
   },
   {
    "id": "0x05",
    "points": 0.25,
    "type": "value",
    "q": [
     "Main memory has 2^16 bytes; the cache is direct-mapped, 2 KiB, with 32-byte blocks. How many lines does the cache have, and where does address 0x7A6C go (line, offset, tag)?"
    ],
    "fields": [
     {
      "label": "cache lines",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "line (index)",
      "answer": "19",
      "base": "dec"
     },
     {
      "label": "offset",
      "answer": "12",
      "base": "dec"
     },
     {
      "label": "tag",
      "answer": "15",
      "base": "dec"
     }
    ],
    "explain": [
     "Lines = 2^11 / 2^5 = 64 → index 6 bits; offset = 5 bits; tag = 16 − 11 = 5 bits.",
     "0x7A6C = 01111 | 010011 | 01100 → tag 01111 = **15**, index 010011 = **19**, offset 01100 = **12** (word 3 of the line)."
    ]
   },
   {
    "id": "0x06",
    "points": 0.25,
    "type": "mc",
    "q": [
     "The x86 instruction `addl %eax, (%ebx)` adds a register to a value in memory. Why does RISC-V need three instructions (`lw t0, 0(a1)`, `add t0, t0, a0`, `sw t0, 0(a1)`) for the same thing?"
    ],
    "options": [
     "RISC-V has no addressing with a base register",
     "RISC-V is a load-store architecture: only loads and stores access memory, arithmetic works on registers only",
     "RISC-V instructions are 16 bits, too short for a memory operand",
     "The RISC-V add instruction can only add immediates"
    ],
    "answer": 1,
    "explain": [
     "Load-store: memory is touched only by `lw/lh/lb/sw/sh/sb`. That keeps every instruction simple and the same size (easy to pipeline), at the cost of more instructions and more registers for temporaries."
    ]
   }
  ]
 },
 {
  "id": "rv-practice-2",
  "title": "Practice test 2 — RISC-V part",
  "kind": "practice",
  "source": "original, in the style of the 2024–2025 lab tests",
  "minutes": 30,
  "total": 3,
  "intro": [
   "30 minutes, 3 points. This one has a **nested call**, so the stack at maximum depth holds two frames. Also: a loop trace with auipc, a J-type encoding, a load-use pipeline, comparing two improvements, a set-associative cache and compressed instructions."
  ],
  "questions": [
   {
    "id": "0x00",
    "points": 0.75,
    "type": "code",
    "q": [
     "Write two procedures:",
     "- `maxDigit(x)`: returns the largest decimal digit of x ≥ 0 (0 for x = 0);",
     "- `sumMaxDigits(v, n)`: returns the sum of maxDigit(v[i]) over the n elements of v (non-negative). It **must call** `maxDigit` for every element.",
     "Follow the calling convention: values that must survive a call go in s-registers (saved/restored), and sumMaxDigits must save ra. The checker calls both procedures directly and checks s0–s11 and sp."
    ],
    "starter": ".data\nv: .long 19, 405, 7, 0\nn: .long 4\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call sumMaxDigits\n    li a7, 1             # print the result (expected 21)\n    ecall\n    li a7, 10\n    ecall\n\nsumMaxDigits:\n    # a0 = &v, a1 = n  ->  a0 = sum of maxDigit(v[i])\n\n    ret\n\nmaxDigit:\n    # a0 = x  ->  a0 = largest digit of x\n\n    ret\n",
    "solution": ".data\nv: .long 19, 405, 7, 0\nn: .long 4\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call sumMaxDigits\n    li a7, 1             # print the result (expected 21)\n    ecall\n    li a7, 10\n    ecall\n\nsumMaxDigits:\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    addi s0, sp, 20\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    mv s1, a0                # s1 = pointer   (must survive the calls,\n    mv s2, a1                # s2 = left        so they live in\n    li s3, 0                 # s3 = sum         s-registers)\nsmLoop:\n    beqz s2, smDone\n    lw a0, 0(s1)\n    call maxDigit            # destroys ra, a0, t-registers\n    add s3, s3, a0\n    addi s1, s1, 4\n    addi s2, s2, -1\n    j smLoop\nsmDone:\n    mv a0, s3\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n\nmaxDigit:\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    addi s0, sp, 12\n    sw s1, 0(sp)\n    li s1, 0                 # s1 = largest digit so far\n    li t1, 10\nmdLoop:\n    beqz a0, mdDone\n    rem t0, a0, t1\n    ble t0, s1, mdSkip\n    mv s1, t0\nmdSkip:\n    div a0, a0, t1\n    j mdLoop\nmdDone:\n    mv a0, s1\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n",
    "tests": [
     {
      "name": "{19, 405, 7, 0} → 9 + 5 + 7 + 0",
      "vars": {
       "v": [
        19,
        405,
        7,
        0
       ],
       "n": 4
      },
      "call": "sumMaxDigits",
      "args": [
       "&v",
       4
      ],
      "expect": {
       "regs": {
        "a0": 21
       }
      }
     },
     {
      "name": "{99, 88} → 17",
      "vars": {
       "v": [
        99,
        88
       ],
       "n": 2
      },
      "call": "sumMaxDigits",
      "args": [
       "&v",
       2
      ],
      "expect": {
       "regs": {
        "a0": 17
       }
      }
     },
     {
      "name": "n = 1: {123} → 3",
      "vars": {
       "v": [
        123
       ],
       "n": 1
      },
      "call": "sumMaxDigits",
      "args": [
       "&v",
       1
      ],
      "expect": {
       "regs": {
        "a0": 3
       }
      }
     },
     {
      "name": "n = 0 → 0",
      "vars": {
       "v": [
        5
       ],
       "n": 0
      },
      "call": "sumMaxDigits",
      "args": [
       "&v",
       0
      ],
      "expect": {
       "regs": {
        "a0": 0
       }
      }
     },
     {
      "name": "maxDigit(1928) = 9",
      "call": "maxDigit",
      "args": [
       1928
      ],
      "expect": {
       "regs": {
        "a0": 9
       }
      }
     },
     {
      "name": "maxDigit(0) = 0",
      "call": "maxDigit",
      "args": [
       0
      ],
      "expect": {
       "regs": {
        "a0": 0
       }
      }
     }
    ],
    "explain": [
     "The classic bug: keeping the pointer or the sum in t- or a-registers across `call maxDigit`. The callee may destroy them (here maxDigit itself overwrites t0, t1 and a0). Anything you need after a call goes into s-registers.",
     "sumMaxDigits must save ra because `call maxDigit` overwrites it; without that, its own `ret` would jump back into its loop."
    ]
   },
   {
    "id": "0x00 stack",
    "points": 0.25,
    "type": "text",
    "q": [
     "Draw the stack at its maximum depth when main calls `sumMaxDigits` (for the model solution, or for yours). Mark where sp and each s0 point."
    ],
    "answer": [
     "The deepest point is inside maxDigit, after `sw s1, 0(sp)`. S = sp when sumMaxDigits is entered:",
     "    address   content",
     "    S - 4     ra (return address into main)              sumMaxDigits' frame,",
     "    S - 8     main's s0                                  its s0 = S",
     "    S - 12    main's s1",
     "    S - 16    main's s2",
     "    S - 20    main's s3",
     "    S - 24    ra (return address into sumMaxDigits,      maxDigit's frame,",
     "              the add after call maxDigit)               its s0 = S - 20",
     "    S - 28    sumMaxDigits' s0 (= S)",
     "    S - 32    sumMaxDigits' s1 (the array pointer)       <- sp at maximum depth",
     "32 bytes in total. Each frame stores the **caller's** values: maxDigit saves the s0 and s1 that belong to sumMaxDigits, and puts them back before `ret`."
    ]
   },
   {
    "id": "0x01",
    "points": 0.5,
    "type": "value",
    "q": [
     "pc is initially 0. What values do the registers below hold after these instructions run (until the program runs past the last line)? Give them in hex.",
     "    auipc t0, 0",
     "    li t1, 3",
     "    loop:",
     "    addi t0, t0, 4",
     "    addi t1, t1, -1",
     "    bnez t1, loop",
     "    auipc a0, 0",
     "    sub a0, a0, t0"
    ],
    "code": "main:\nauipc t0, 0\nli t1, 3\nloop:\naddi t0, t0, 4\naddi t1, t1, -1\nbnez t1, loop\nauipc a0, 0\nsub a0, a0, t0\n",
    "fields": [
     {
      "label": "t0",
      "answer": "0xc",
      "base": "hex"
     },
     {
      "label": "a0",
      "answer": "0x8",
      "base": "hex"
     },
     {
      "label": "instructions executed (decimal)",
      "answer": "13",
      "base": "dec"
     }
    ],
    "explain": [
     "`auipc t0, 0` at pc 0: t0 = 0. `li t1, 3` is one addi (small immediate). The loop body (3 instructions) runs 3 times: t0 = 12 (0xc), t1 = 0.",
     "The loop occupies pc 8, 12, 16, so `auipc a0, 0` is at pc 20: a0 = 0x14; a0 − t0 = 20 − 12 = **8**.",
     "Instructions executed: 2 + 3·3 + 2 = **13**. `bnez t1, loop` is the pseudo-instruction `bne t1, x0, loop`."
    ]
   },
   {
    "id": "0x02",
    "points": 0.25,
    "type": "value",
    "q": [
     "In the code below, `jal ra, loop` is at address 0x10 and `loop` is at 0x08. Encode it in hex. J-type: `imm[20|10:1|11|19:12] rd opcode`, opcode = 0x6F.",
     "    main:",
     "        li a0, 0",
     "        j start",
     "    loop:",
     "        ret",
     "        nop",
     "    start:",
     "        jal ra, loop",
     "        li a7, 10",
     "        ecall"
    ],
    "code": "main:\n    li a0, 0\n    j start\nloop:\n    ret\n    nop\nstart:\n    jal ra, loop\n    li a7, 10\n    ecall\n",
    "fields": [
     {
      "label": "encoding",
      "answer": "0xff9ff0ef",
      "base": "hex"
     }
    ],
    "explain": [
     "Offset = 0x08 − 0x10 = **−8**. On 21 bits: 8 = 0 0000 0000 0000 0000 1000 → two's complement 1 1111 1111 1111 1111 1000.",
     "imm[20] = 1, imm[10:1] = 1111111100, imm[11] = 1, imm[19:12] = 11111111; rd = ra = x1 = 00001.",
     "1 | 1111111100 | 1 | 11111111 | 00001 | 1101111 → 1111 1111 1001 1111 1111 0000 1110 1111 = **0xFF9FF0EF**. (Run it and look at the machine code of line 8.)"
    ]
   },
   {
    "id": "0x03",
    "points": 0.5,
    "type": "value",
    "q": [
     "5-stage pipeline. How many cycles does this sequence need (a) with stalls only, (b) with forwarding + hazard detection?",
     "    lw t0, 0(a0)",
     "    lw t1, 4(a0)",
     "    add t2, t0, t1",
     "    sw t2, 8(a0)"
    ],
    "fields": [
     {
      "label": "(a) stalls only",
      "answer": "12",
      "base": "dec"
     },
     {
      "label": "(b) forwarding",
      "answer": "9",
      "base": "dec"
     }
    ],
    "explain": [
     "(a) add reads t0, t1 in ID no earlier than the WB of the second lw; sw waits for add's WB:",
     "    cycle           1  2  3  4  5  6  7  8  9  10 11 12",
     "    lw t0, 0(a0)    F  D  E  M  W",
     "    lw t1, 4(a0)       F  D  E  M  W",
     "    add t2, t0, t1        F  D  S  S  E  M  W",
     "    sw t2, 8(a0)             F  D  S  S  S  S  E  M  W",
     "(b) With forwarding only the **load-use** hazard costs: a loaded value exists at the end of MEM, so add's EX must come after lw #2's MEM (cycle 5) → one stall. add → sw is forwarded for free.",
     "    cycle           1  2  3  4  5  6  7  8  9",
     "    lw t0, 0(a0)    F  D  E  M  W",
     "    lw t1, 4(a0)       F  D  E  M  W",
     "    add t2, t0, t1        F  D  S  E  M  W",
     "    sw t2, 8(a0)             F  D  S  E  M  W",
     "**12** and **9** cycles."
    ]
   },
   {
    "id": "0x04",
    "points": 0.25,
    "type": "value",
    "q": [
     "A processor runs 50% ALU instructions (1 cycle), 20% loads (5 cycles), 10% stores (1 cycle) and 20% branches (2 cycles). Compute the CPI. Which change is better: branch prediction that makes branches cost 1 cycle, or a data cache that makes loads cost 3 cycles? Give the CPI after the better change. Decimals: write e.g. 2.3, not 2.30."
    ],
    "fields": [
     {
      "label": "CPI now",
      "answer": "2",
      "base": "any"
     },
     {
      "label": "CPI with branch prediction",
      "answer": "1.8",
      "base": "any"
     },
     {
      "label": "CPI with the data cache",
      "answer": "1.6",
      "base": "any"
     }
    ],
    "explain": [
     "CPI = 0.5·1 + 0.2·5 + 0.1·1 + 0.2·2 = 0.5 + 1 + 0.1 + 0.4 = **2**.",
     "Branch prediction: 0.2·(2 − 1) = 0.2 saved → **1.8**. Data cache: 0.2·(5 − 3) = 0.4 saved → **1.6**. The cache wins: it saves 2 cycles on each load, prediction only 1 per branch, with the same frequency. (This is Lab 11, exercise 2.)"
    ]
   },
   {
    "id": "0x05",
    "points": 0.25,
    "type": "value",
    "q": [
     "Main memory 2^20 bytes; cache 8 KiB, **2-way set-associative**, 64-byte blocks. How many sets are there, and for address 0x3C5A7 find the set, the offset and the tag."
    ],
    "fields": [
     {
      "label": "sets",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "set",
      "answer": "22",
      "base": "dec"
     },
     {
      "label": "offset",
      "answer": "39",
      "base": "dec"
     },
     {
      "label": "tag",
      "answer": "0x3c",
      "base": "hex"
     }
    ],
    "explain": [
     "Lines = 8 KiB / 64 B = 128; 2 lines per set → **64 sets** → 6 set bits; offset 6 bits; tag = 20 − 12 = 8 bits.",
     "0x3C5A7 = 0011 1100 | 0101 10 | 10 0111 → tag 00111100 = **0x3C** (60), set 010110 = **22**, offset 100111 = **39**.",
     "Set-associative: the set index chooses the set like a direct-mapped index; inside the set the block can go into either of the 2 lines (replacement: LRU, FIFO, …)."
    ]
   },
   {
    "id": "0x06",
    "points": 0.25,
    "type": "mc",
    "q": [
     "Which of these instructions has **no** RV32C compressed (16-bit) form?"
    ],
    "options": [
     "addi a0, a0, 1",
     "mv s0, sp",
     "lw a0, 4(a1)",
     "addi a0, a1, 1",
     "li a5, 31"
    ],
    "answer": 3,
    "explain": [
     "`addi a0, a1, 1` has a destination different from its source; c.addi is two-operand (rd = rd + imm), and c.addi4spn only adds to sp. The others: `c.addi a0, 1`, `c.mv s0, sp`, `c.lw a0, 4(a1)` (a0, a1 are among x8–x15), `c.li a5, 31` (31 fits in the 6-bit signed immediate)."
    ]
   }
  ]
 },
 {
  "id": "rv-practice-3",
  "title": "Practice test 3 — RISC-V part",
  "kind": "practice",
  "source": "original, in the style of the 2024–2025 lab tests",
  "minutes": 30,
  "total": 3,
  "intro": [
   "30 minutes, 3 points. A procedure that writes to memory, a jalr trace, an I-type encoding, reordering code to remove a load-use stall, CPI and IPC, finding an address from a cache line, and division by zero (RISC-V vs x86)."
  ],
  "questions": [
   {
    "id": "0x00",
    "points": 0.75,
    "type": "code",
    "q": [
     "Write a procedure `clampArray(v, n, lim)` that replaces every element of v (n integers) **greater than lim** with lim, in place, and returns how many elements it changed. Keep the loop state in s-registers.",
     "a0 = address of v, a1 = n, a2 = lim (signed); return the count in a0. The checker calls it directly, then checks the array and that s0–s11 and sp are restored."
    ],
    "starter": ".data\nv: .long 5, 12, -3, 40, 7\nn: .long 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    li a2, 10\n    call clampArray\n    li a7, 1             # print the result (expected 2; v becomes 5 10 -3 10 7)\n    ecall\n    li a7, 10\n    ecall\n\nclampArray:\n    # a0 = &v, a1 = n, a2 = lim  ->  v[i] = min(v[i], lim); a0 = number of changed elements\n\n    ret\n",
    "solution": ".data\nv: .long 5, 12, -3, 40, 7\nn: .long 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    li a2, 10\n    call clampArray\n    li a7, 1             # print the result (expected 2; v becomes 5 10 -3 10 7)\n    ecall\n    li a7, 10\n    ecall\n\nclampArray:\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    addi s0, sp, 20\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    mv s1, a0                # s1 = pointer\n    mv s2, a1                # s2 = elements left\n    li s3, 0                 # s3 = changed elements\ncaLoop:\n    beqz s2, caDone\n    lw t0, 0(s1)\n    ble t0, a2, caNext       # v[i] <= lim: leave it\n    sw a2, 0(s1)             # v[i] = lim\n    addi s3, s3, 1\ncaNext:\n    addi s1, s1, 4\n    addi s2, s2, -1\n    j caLoop\ncaDone:\n    mv a0, s3\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n",
    "tests": [
     {
      "name": "{5, 12, -3, 40, 7}, lim 10",
      "vars": {
       "v": [
        5,
        12,
        -3,
        40,
        7
       ],
       "n": 5
      },
      "call": "clampArray",
      "args": [
       "&v",
       5,
       10
      ],
      "expect": {
       "regs": {
        "a0": 2
       },
       "mem": {
        "v": [
         5,
         10,
         -3,
         10,
         7
        ]
       }
      }
     },
     {
      "name": "negative limit: lim -5 changes everything",
      "vars": {
       "v": [
        5,
        12,
        -3,
        40,
        7
       ],
       "n": 5
      },
      "call": "clampArray",
      "args": [
       "&v",
       5,
       -5
      ],
      "expect": {
       "regs": {
        "a0": 5
       },
       "mem": {
        "v": [
         -5,
         -5,
         -5,
         -5,
         -5
        ]
       }
      }
     },
     {
      "name": "equal to the limit is not changed: {3}, lim 3",
      "vars": {
       "v": [
        3
       ],
       "n": 1
      },
      "call": "clampArray",
      "args": [
       "&v",
       1,
       3
      ],
      "expect": {
       "regs": {
        "a0": 0
       },
       "mem": {
        "v": [
         3
        ]
       }
      }
     },
     {
      "name": "only the first n: n = 2 of {50, 60, 70}, lim 0",
      "vars": {
       "v": [
        50,
        60,
        70
       ],
       "n": 2
      },
      "call": "clampArray",
      "args": [
       "&v",
       2,
       0
      ],
      "expect": {
       "regs": {
        "a0": 2
       },
       "mem": {
        "v": [
         0,
         0,
         70
        ]
       }
      }
     }
    ],
    "explain": [
     "Use the **signed** comparison (`ble`/`bgt`, i.e. blt/bge), not bleu/bgtu: with lim = −5, an unsigned compare would treat −5 as 0xFFFFFFFB, bigger than every element.",
     "The store goes back to the same address: `sw a2, 0(s1)`."
    ]
   },
   {
    "id": "0x00 stack",
    "points": 0.25,
    "type": "text",
    "q": [
     "Draw the stack of your `clampArray` at its maximum depth."
    ],
    "answer": [
     "Model answer for the model solution (S = sp when clampArray is entered, s0 = S as in the handout's frame):",
     "    address   content",
     "    S - 4     ra (return address into main)",
     "    S - 8     main's s0",
     "    S - 12    main's s1",
     "    S - 16    main's s2",
     "    S - 20    main's s3           <- sp at maximum depth",
     "clampArray calls nothing, so its own frame is the deepest point: 20 bytes. sp points at the last saved register until the restores."
    ]
   },
   {
    "id": "0x01",
    "points": 0.5,
    "type": "value",
    "q": [
     "pc is initially 0 and all registers are 0. What are ra and a0 at the end (hex), and how many instructions are executed?",
     "    auipc t0, 0",
     "    jalr ra, t0, 16",
     "    addi a0, a0, 1",
     "    j end",
     "    slli a0, ra, 2",
     "    jalr x0, ra, 0",
     "    end:"
    ],
    "code": "main:\nauipc t0, 0\njalr ra, t0, 16\naddi a0, a0, 1\nj end\nslli a0, ra, 2\njalr x0, ra, 0\nend:\n",
    "fields": [
     {
      "label": "ra",
      "answer": "0x8",
      "base": "hex"
     },
     {
      "label": "a0",
      "answer": "0x21",
      "base": "hex"
     },
     {
      "label": "instructions executed (decimal)",
      "answer": "6",
      "base": "dec"
     }
    ],
    "explain": [
     "The instructions sit at 0x00, 0x04, 0x08, 0x0c, 0x10, 0x14; `end` is 0x18. a0 starts at 0.",
     "0x00: t0 = 0. 0x04: `jalr ra, t0, 16` → ra = 0x04 + 4 = **8**, pc = t0 + 16 = 0x10.",
     "0x10: a0 = ra << 2 = 32. 0x14: `jalr x0, ra, 0` (= `ret`) → pc = 8, nothing saved.",
     "0x08: a0 = **33** (0x21). 0x0c: `j end` → done. 6 instructions executed."
    ]
   },
   {
    "id": "0x02",
    "points": 0.25,
    "type": "value",
    "q": [
     "Encode `lw a0, -4(s0)` in hex. I-type: `imm[11:0] rs1 funct3 rd opcode`, opcode = 0x03, funct3 = 0b010 for lw."
    ],
    "fields": [
     {
      "label": "encoding",
      "answer": "0xffc42503",
      "base": "hex"
     }
    ],
    "explain": [
     "imm = −4 on 12 bits = 1111 1111 1100 (0xFFC); rs1 = s0 = x8 = 01000; rd = a0 = x10 = 01010.",
     "111111111100 | 01000 | 010 | 01010 | 0000011 → 1111 1111 1100 0100 0010 0101 0000 0011 = **0xFFC42503**."
    ]
   },
   {
    "id": "0x03",
    "points": 0.5,
    "type": "value",
    "q": [
     "The processor has forwarding and hazard detection (Ripes' 5-stage processor). How many cycles does the code take? Then move `lw a2, 4(a0)` up to be the second instruction (it is independent of the addi): how many cycles now?",
     "    lw a1, 0(a0)",
     "    addi a1, a1, 1",
     "    lw a2, 4(a0)",
     "    add a3, a1, a2",
     "    sw a3, 8(a0)"
    ],
    "fields": [
     {
      "label": "cycles as written",
      "answer": "11",
      "base": "dec"
     },
     {
      "label": "cycles after the move",
      "answer": "9",
      "base": "dec"
     }
    ],
    "explain": [
     "With forwarding only load-use costs a stall, and there are two of them: lw a1 → addi, and lw a2 → add.",
     "    cycle           1  2  3  4  5  6  7  8  9  10 11",
     "    lw a1, 0(a0)    F  D  E  M  W",
     "    addi a1, a1, 1     F  D  S  E  M  W",
     "    lw a2, 4(a0)          F  D  S  E  M  W",
     "    add a3, a1, a2           F  D  S  S  E  M  W",
     "    sw a3, 8(a0)                F  D  S  S  E  M  W",
     "After moving the second load up, each loaded value is used two instructions later, when it is already available from MEM:",
     "    cycle           1  2  3  4  5  6  7  8  9",
     "    lw a1, 0(a0)    F  D  E  M  W",
     "    lw a2, 4(a0)       F  D  E  M  W",
     "    addi a1, a1, 1        F  D  E  M  W",
     "    add a3, a1, a2           F  D  E  M  W",
     "    sw a3, 8(a0)                F  D  E  M  W",
     "**11 → 9** cycles (= n + 4: no stall at all). Compilers do exactly this (\"instruction scheduling\")."
    ]
   },
   {
    "id": "0x04",
    "points": 0.25,
    "type": "value",
    "q": [
     "A program has 40% arithmetic instructions (2 cycles), 35% memory instructions (6 cycles) and 25% branches (3 cycles). Find CPI and IPC (3 decimals). Decimals: write e.g. 2.3, not 2.30."
    ],
    "fields": [
     {
      "label": "CPI",
      "answer": "3.65",
      "base": "any"
     },
     {
      "label": "IPC",
      "answer": "0.274",
      "base": "any"
     }
    ],
    "explain": [
     "CPI = 0.4·2 + 0.35·6 + 0.25·3 = 0.8 + 2.1 + 0.75 = **3.65**; IPC = 1 / 3.65 = 0.27397… ≈ **0.274**."
    ]
   },
   {
    "id": "0x05",
    "points": 0.25,
    "type": "value",
    "q": [
     "Main memory 2^24 bytes; direct-mapped cache of 32 KiB with 64-byte blocks. How many lines does the cache have? Line 300 holds the tag 0b000110110. Which memory address does byte 44 of that line come from?"
    ],
    "fields": [
     {
      "label": "cache lines",
      "answer": "512",
      "base": "dec"
     },
     {
      "label": "address",
      "answer": "0x1b4b2c",
      "base": "hex"
     }
    ],
    "explain": [
     "Lines = 2^15 / 2^6 = 2^9 = 512 → index 9 bits, offset 6 bits, tag 24 − 15 = 9 bits.",
     "Concatenate tag | index | offset: 000110110 | 100101100 (300) | 101100 (44) → 0001 1011 0100 1011 0010 1100 = **0x1B4B2C**.",
     "Check: 54·2^15 + 300·64 + 44 = 1769472 + 19200 + 44 = 1788716 = 0x1B4B2C."
    ]
   },
   {
    "id": "0x06",
    "points": 0.25,
    "type": "mc",
    "q": [
     "What does `div a2, a0, a1` do in RISC-V when a1 = 0 (a0 = 7)?"
    ],
    "options": [
     "The processor raises an exception and the program stops (like SIGFPE on x86)",
     "a2 = 0",
     "a2 = −1 (all bits 1) and execution continues",
     "a2 = 7"
    ],
    "answer": 2,
    "explain": [
     "RISC-V division **never traps**: dividing by zero gives quotient −1 (0xFFFFFFFF; for divu the largest unsigned value, the same bits) and `rem` gives the dividend (here 7). If you care, test the divisor with a branch. x86 `div` raises a divide error (SIGFPE). Try it in the simulator: `li a0, 7; li a1, 0; div a2, a0, a1; rem a3, a0, a1`."
    ]
   }
  ]
 },
 {
  "id": "rv-practice-4",
  "title": "Practice test 4 — RISC-V part",
  "kind": "practice",
  "source": "original, in the style of the 2024–2025 lab tests",
  "minutes": 30,
  "total": 3,
  "intro": [
   "30 minutes, 3 points. A nested call like the lab's `elements_with_divisors`, what `la` really assembles to, a B-type encoding, a pipeline, comparing two processors with different clocks, hits and misses in a small cache, and the zero register."
  ],
  "questions": [
   {
    "id": "0x00",
    "points": 0.75,
    "type": "code",
    "q": [
     "Write `digitSum(x)` (sum of the decimal digits of x ≥ 0) and `countWithDigitSum(v, n, k)`, which returns how many of the n elements of v have digit sum equal to k. countWithDigitSum **must call** digitSum.",
     "a0 = address of v, a1 = n, a2 = k. The checker calls both procedures directly and checks that s0–s11 and sp are restored."
    ],
    "starter": ".data\nv: .long 12, 30, 111, 5, 21\nn: .long 5\nk: .long 3\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    lw a2, k\n    call countWithDigitSum\n    li a7, 1             # print the result (expected 4)\n    ecall\n    li a7, 10\n    ecall\n\ncountWithDigitSum:\n    # a0 = &v, a1 = n, a2 = k  ->  a0 = how many v[i] have digitSum(v[i]) == k\n\n    ret\n\ndigitSum:\n    # a0 = x  ->  a0 = sum of the digits of x\n\n    ret\n",
    "solution": ".data\nv: .long 12, 30, 111, 5, 21\nn: .long 5\nk: .long 3\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    lw a2, k\n    call countWithDigitSum\n    li a7, 1             # print the result (expected 4)\n    ecall\n    li a7, 10\n    ecall\n\ncountWithDigitSum:\n    addi sp, sp, -24\n    sw ra, 20(sp)\n    sw s0, 16(sp)\n    addi s0, sp, 24\n    sw s1, 12(sp)\n    sw s2, 8(sp)\n    sw s3, 4(sp)\n    sw s4, 0(sp)\n    mv s1, a0                # s1 = pointer\n    mv s2, a1                # s2 = elements left\n    li s3, 0                 # s3 = count\n    mv s4, a2                # s4 = k (a2 is not safe across the call)\ncwLoop:\n    beqz s2, cwDone\n    lw a0, 0(s1)\n    call digitSum\n    bne a0, s4, cwNext\n    addi s3, s3, 1\ncwNext:\n    addi s1, s1, 4\n    addi s2, s2, -1\n    j cwLoop\ncwDone:\n    mv a0, s3\n    lw s4, 0(sp)\n    lw s3, 4(sp)\n    lw s2, 8(sp)\n    lw s1, 12(sp)\n    lw s0, 16(sp)\n    lw ra, 20(sp)\n    addi sp, sp, 24\n    ret\n\ndigitSum:\n    addi sp, sp, -8\n    sw ra, 4(sp)\n    sw s0, 0(sp)\n    addi s0, sp, 8\n    li t0, 0                 # sum\n    li t1, 10\ndsLoop:\n    beqz a0, dsDone\n    rem t2, a0, t1\n    add t0, t0, t2\n    div a0, a0, t1\n    j dsLoop\ndsDone:\n    mv a0, t0\n    lw s0, 0(sp)\n    lw ra, 4(sp)\n    addi sp, sp, 8\n    ret\n",
    "tests": [
     {
      "name": "{12, 30, 111, 5, 21}, k = 3 → 4",
      "vars": {
       "v": [
        12,
        30,
        111,
        5,
        21
       ],
       "n": 5,
       "k": 3
      },
      "call": "countWithDigitSum",
      "args": [
       "&v",
       5,
       3
      ],
      "expect": {
       "regs": {
        "a0": 4
       }
      }
     },
     {
      "name": "same array, k = 5 → 1",
      "vars": {
       "v": [
        12,
        30,
        111,
        5,
        21
       ],
       "n": 5,
       "k": 5
      },
      "call": "countWithDigitSum",
      "args": [
       "&v",
       5,
       5
      ],
      "expect": {
       "regs": {
        "a0": 1
       }
      }
     },
     {
      "name": "{99, 909, 18}, k = 18 → 2",
      "vars": {
       "v": [
        99,
        909,
        18
       ],
       "n": 3,
       "k": 18
      },
      "call": "countWithDigitSum",
      "args": [
       "&v",
       3,
       18
      ],
      "expect": {
       "regs": {
        "a0": 2
       }
      }
     },
     {
      "name": "n = 1: {0}, k = 0 → 1",
      "vars": {
       "v": [
        0
       ],
       "n": 1,
       "k": 0
      },
      "call": "countWithDigitSum",
      "args": [
       "&v",
       1,
       0
      ],
      "expect": {
       "regs": {
        "a0": 1
       }
      }
     },
     {
      "name": "digitSum(4096) = 19",
      "call": "digitSum",
      "args": [
       4096
      ],
      "expect": {
       "regs": {
        "a0": 19
       }
      }
     }
    ],
    "explain": [
     "k arrives in a2, a caller-saved register: after `call digitSum` you may not rely on it, so the model solution copies it into s4 first (pointer, counter and remaining count also live in s-registers). This particular digitSum happens not to touch a2, so a solution that keeps k in a2 passes the tests, but it is still wrong by the convention: a different digitSum could use a2 freely.",
     "digitSum is a leaf and uses only t-registers, so it needs no saving at all; the model keeps the handout's ra/s0 frame to make the stack drawing complete."
    ]
   },
   {
    "id": "0x00 stack",
    "points": 0.25,
    "type": "text",
    "q": [
     "Draw the stack at its maximum depth for the model solution (S = sp when countWithDigitSum is entered)."
    ],
    "answer": [
     "The deepest point is inside digitSum, after its two stores:",
     "    address   content",
     "    S - 4     ra (return address into main)              countWithDigitSum's frame,",
     "    S - 8     main's s0                                  its s0 = S",
     "    S - 12    main's s1",
     "    S - 16    main's s2",
     "    S - 20    main's s3",
     "    S - 24    main's s4",
     "    S - 28    ra (return address into countWithDigitSum) digitSum's frame,",
     "    S - 32    countWithDigitSum's s0 (= S)               its s0 = S - 24",
     "                                                         <- sp = S - 32",
     "32 bytes. (If your digitSum saves nothing, your maximum depth is 24 bytes, inside countWithDigitSum; that is fine as long as the drawing matches your code.)"
    ]
   },
   {
    "id": "0x01",
    "points": 0.5,
    "type": "value",
    "q": [
     "pc is initially 0 (x is at 0x10000000, the start of .data). Give a0, a2 and a3 in hex at the end.",
     "    .data",
     "    x: .word 7",
     "    y: .word 9",
     "    .text",
     "    main:",
     "    la a0, y",
     "    lw a1, 0(a0)",
     "    auipc a2, 0",
     "    sub a3, a0, a2"
    ],
    "code": ".data\nx: .word 7\ny: .word 9\n.text\nmain:\nla a0, y\nlw a1, 0(a0)\nauipc a2, 0\nsub a3, a0, a2\n",
    "fields": [
     {
      "label": "a0",
      "answer": "0x10000004",
      "base": "hex"
     },
     {
      "label": "a2",
      "answer": "0xc",
      "base": "hex"
     },
     {
      "label": "a3",
      "answer": "0xffffff8",
      "base": "hex"
     }
    ],
    "explain": [
     "`la a0, y` is two instructions: `auipc a0, 0x10000` (pc 0 → a0 = 0x10000000) and `addi a0, a0, 4` → a0 = **0x10000004** (y is the second word of .data).",
     "`lw a1, 0(a0)` → a1 = 9, at pc 8. So `auipc a2, 0` is at pc **12**: a2 = 0xc (not 8: la took 8 bytes).",
     "a3 = 0x10000004 − 0xc = **0x0FFFFFF8**."
    ]
   },
   {
    "id": "0x02",
    "points": 0.25,
    "type": "value",
    "q": [
     "Encode `bne a0, a1, L` where L is 12 bytes after the bne (forward). B-type: `imm[12|10:5] rs2 rs1 funct3 imm[4:1|11] opcode`, opcode = 0x63, funct3 = 0b001.",
     "    main:",
     "        bne a0, a1, L",
     "        nop",
     "        nop",
     "    L:",
     "        nop"
    ],
    "fields": [
     {
      "label": "encoding",
      "answer": "0xb51663",
      "base": "hex"
     }
    ],
    "explain": [
     "imm = 12 = 0 0000 0000 1100 (13 bits): imm[12] = 0, imm[10:5] = 000000, imm[4:1] = 0110, imm[11] = 0.",
     "rs2 = a1 = 01011, rs1 = a0 = 01010: 0000000 | 01011 | 01010 | 001 | 01100 | 1100011 → **0x00B51663**."
    ]
   },
   {
    "id": "0x03",
    "points": 0.5,
    "type": "value",
    "q": [
     "5-stage pipeline. Cycles for this code (a) with stalls only, (b) with forwarding + hazard detection?",
     "    lw t0, 0(gp)",
     "    addi t1, zero, 5",
     "    add t2, t0, t1",
     "    sw t2, 4(gp)"
    ],
    "fields": [
     {
      "label": "(a) stalls only",
      "answer": "12",
      "base": "dec"
     },
     {
      "label": "(b) forwarding",
      "answer": "8",
      "base": "dec"
     }
    ],
    "explain": [
     "(a) add needs t0 (lw, WB 5) and t1 (addi, WB 6): it reads them in ID at cycle 6, E in 7. sw needs t2: E after add's WB (9).",
     "    cycle             1  2  3  4  5  6  7  8  9  10 11 12",
     "    lw t0, 0(gp)      F  D  E  M  W",
     "    addi t1, zero, 5     F  D  E  M  W",
     "    add t2, t0, t1          F  D  S  S  E  M  W",
     "    sw t2, 4(gp)               F  D  S  S  S  S  E  M  W",
     "(b) The addi between the load and its user hides the load-use delay: add's EX (cycle 5) comes after lw's MEM (cycle 4). No stalls: n + 4 = **8**.",
     "    cycle             1  2  3  4  5  6  7  8",
     "    lw t0, 0(gp)      F  D  E  M  W",
     "    addi t1, zero, 5     F  D  E  M  W",
     "    add t2, t0, t1          F  D  E  M  W",
     "    sw t2, 4(gp)               F  D  E  M  W"
    ]
   },
   {
    "id": "0x04",
    "points": 0.25,
    "type": "value",
    "q": [
     "Processor A runs at 1 GHz with CPI 2. Processor B runs at 1.5 GHz with CPI 2.7 for the same program of 10^9 instructions. How long (in seconds) does each take? Decimals: write e.g. 2.3, not 2.30."
    ],
    "fields": [
     {
      "label": "time on A (s)",
      "answer": "2",
      "base": "any"
     },
     {
      "label": "time on B (s)",
      "answer": "1.8",
      "base": "any"
     }
    ],
    "explain": [
     "Time = instructions × CPI / frequency. A: 10^9 · 2 / 10^9 = **2 s**. B: 10^9 · 2.7 / 1.5·10^9 = **1.8 s**.",
     "B is faster although its CPI is worse: CPI alone compares processors only at the same clock."
    ]
   },
   {
    "id": "0x05",
    "points": 0.25,
    "type": "value",
    "q": [
     "A tiny cache has 4 lines of 16 bytes. The processor reads the addresses 0x00, 0x04, 0x40, 0x10, 0x00, 0x44 (in this order, cache empty at the start). How many hits are there if the cache is (a) direct-mapped, (b) 2-way set-associative (2 sets) with LRU?"
    ],
    "fields": [
     {
      "label": "(a) hits, direct-mapped",
      "answer": "1",
      "base": "dec"
     },
     {
      "label": "(b) hits, 2-way LRU",
      "answer": "3",
      "base": "dec"
     }
    ],
    "explain": [
     "Block number = address / 16: 0, 0, 4, 1, 0, 4.",
     "(a) line = block mod 4: blocks 0 and 4 both go to line 0. 0 miss, 0 **hit**, 4 miss (evicts 0), 1 miss (line 1), 0 miss (evicts 4), 4 miss → **1 hit**.",
     "(b) set = block mod 2: blocks 0 and 4 both go to set 0, which has room for two. 0 miss, 0 hit, 4 miss, 1 miss (set 1), 0 hit, 4 hit → **3 hits**. Associativity removes the conflict misses between blocks 0 and 4."
    ]
   },
   {
    "id": "0x06",
    "points": 0.25,
    "type": "mc",
    "q": [
     "What does `addi x0, x0, 5` do?"
    ],
    "options": [
     "x0 becomes 5",
     "Nothing: writes to x0 are discarded (x0 is always 0)",
     "It is an illegal instruction",
     "It adds 5 to sp"
    ],
    "answer": 1,
    "explain": [
     "x0 is hard-wired to 0; any write to it is ignored. That is how RISC-V gets many instructions for free: `nop` = `addi x0, x0, 0`, `j label` = `jal x0, label`, `ret` = `jalr x0, ra, 0`, `mv rd, rs` = `addi rd, rs, 0`. x86 has no such register."
    ]
   }
  ]
 }
];
