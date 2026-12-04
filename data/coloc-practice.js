/* Practice colocviu papers (original, in the style of the January 2025 and 2026 papers). Every value was checked in
   the site's simulators (assets/x86.js, assets/rv32.js). Checked by tools/coloc-check.js. */
window.COLOC_PRACTICE = [
 {
  "id": "p1",
  "title": "Practice colocviu 1 (2025 style)",
  "style": "2025",
  "minutes": 120,
  "total": 9,
  "intro": [
   "A new paper in the style of the January 2026 colocviu: three parts of 3 points (x86, RISC-V, general questions), 9 points in all. Not an official paper; every answer was checked in the site's simulators.",
   "Topics: x86 listing with signed division (counting elements divisible by k), float call + SSE + printf; RISC-V local maxima with s-registers only, stalls, S-type encoding; general questions on load-store, data alignment, IEEE-754, jal range, instruction sizes."
  ],
  "parts": [
   {
    "title": "Part 0x00: x86 (3 points)",
    "lab": "asm",
    "lead": [
     "**Exercise 0x00 (1.5p).** You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, give the instructions (line numbers) that helped you. Format: line number: address: instruction.",
     "    08049166 <f>:",
     "      0x00: 8049166:             push     %ebp",
     "      0x01: 8049167:             mov      %esp,%ebp",
     "      0x02: 8049169:             sub      $0x10,%esp",
     "      0x03: 804916c:             movl     $0x0,-0x4(%ebp)",
     "      0x04: 8049173:             movl     $0x0,-0x8(%ebp)",
     "      0x05: 804917a:             jmp      804919f <f+0x39>",
     "      0x06: 804917c:             mov      -0x8(%ebp),%eax",
     "      0x07: 804917f:             lea      0x0(,%eax,4),%edx",
     "      0x08: 8049186:             mov      0x8(%ebp),%eax",
     "      0x09: 8049189:             add      %edx,%eax",
     "      0x0a: 804918b:             mov      (%eax),%eax",
     "      0x0b: 804918d:             cltd",
     "      0x0c: 804918e:             idivl    0x10(%ebp)",
     "      0x0d: 8049191:             mov      %edx,%eax",
     "      0x0e: 8049193:             test     %eax,%eax",
     "      0x0f: 8049195:             jne      804919b <f+0x35>",
     "      0x10: 8049197:             addl     $0x1,-0x4(%ebp)",
     "      0x11: 804919b:             addl     $0x1,-0x8(%ebp)",
     "      0x12: 804919f:             mov      -0x8(%ebp),%eax",
     "      0x13: 80491a2:             cmp      0xc(%ebp),%eax",
     "      0x14: 80491a5:             jl       804917c <f+0x16>",
     "      0x15: 80491a7:             mov      -0x4(%ebp),%eax",
     "      0x16: 80491aa:             leave",
     "      0x17: 80491ab:             ret"
    ],
    "questions": [
     {
      "id": "0x00a",
      "points": 0.5,
      "type": "text",
      "q": [
       "How many arguments and how many local variables does procedure `f` use? Which lines show it?"
      ],
      "answer": [
       "**3 arguments**: 0x8(%ebp) (line 0x08), 0xc(%ebp) (line 0x13) and 0x10(%ebp) (line 0x0c), the largest offset being 0x10 → arguments at 0x8, 0xc, 0x10.",
       "**2 local variables**: -0x4(%ebp) (set to 0 at 0x03, incremented at 0x10, returned at 0x15) and -0x8(%ebp) (set to 0 at 0x04, incremented at 0x11). `sub $0x10,%esp` at 0x02 reserves 16 bytes, but only these two slots are used."
      ],
      "explain": [
       "Grading idea as in the real key: 0.25p for the arguments, 0.25p for the locals, each only with the lines that justify it."
      ]
     },
     {
      "id": "0x00b",
      "points": 0.5,
      "type": "text",
      "q": [
       "Explain lines 0x0b–0x0f (`cltd`, `idivl`, `mov`, `test`, `jne`). Under what condition is line 0x10 executed?"
      ],
      "answer": [
       "%eax holds v[i] (lines 0x06–0x0a: arg1 + 4·i, then a 32-bit load). `cltd` (0x0b) sign-extends %eax into %edx:%eax, as signed division needs. `idivl 0x10(%ebp)` (0x0c) divides %edx:%eax by arg3: quotient in %eax, **remainder in %edx**.",
       "Lines 0x0d–0x0f move the remainder to %eax and `test %eax,%eax` sets ZF if it is 0; `jne` skips line 0x10 when the remainder is not 0.",
       "So line 0x10 (`addl $0x1,-0x4(%ebp)`) runs exactly when **v[i] % arg3 == 0**, i.e. v[i] is divisible by arg3."
      ]
     },
     {
      "id": "0x00c",
      "points": 0.5,
      "type": "value",
      "q": [
       "Write what `f` computes (in C or in words) and give the value it returns for the calls below, where `v` is the array `.long 12, 7, 9, -6, 5, 0`:",
       "    f(v, 6, 3)",
       "    f(v, 4, 2)"
      ],
      "fields": [
       {
        "label": "f(v, 6, 3)",
        "answer": "4",
        "base": "dec"
       },
       {
        "label": "f(v, 4, 2)",
        "answer": "2",
        "base": "dec"
       }
      ],
      "explain": [
       "`int f(int *v, int n, int k) { int c = 0; for (int i = 0; i < n; i++) if (v[i] % k == 0) c++; return c; }`: f counts the elements of v divisible by k. The loop is closed by `jl` at 0x14 (i < arg2), the counter i = -0x8(%ebp) starts at 0 (0x04) with step 1 (0x11); the result is the local -0x4(%ebp), moved into %eax at 0x15.",
       "f(v, 6, 3): 12, 9, −6 and 0 are divisible by 3 → **4** (−6 % 3 = 0 and 0 % 3 = 0 both count).",
       "f(v, 4, 2): only the first 4 elements 12, 7, 9, −6 are looked at; 12 and −6 are even → **2**.",
       "Checked in the simulator with the listing rebuilt as a program (result in %eax at et_exit):",
       "    .data",
       "    v: .long 12, 7, 9, -6, 5, 0",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x0,-0x8(%ebp)",
       "        jmp L2",
       "    L4:",
       "        mov -0x8(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        cltd",
       "        idivl 0x10(%ebp)",
       "        mov %edx,%eax",
       "        test %eax,%eax",
       "        jne L3",
       "        addl $0x1,-0x4(%ebp)",
       "    L3:",
       "        addl $0x1,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L4",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    main:",
       "        push $3",
       "        push $6",
       "        push $v",
       "        call f",
       "        add $12, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "0x01",
      "points": 1.5,
      "type": "code",
      "q": [
       "**Exercise 0x01 (1.5p).** You want to compute and print x³ + 1 for a given float x. The `.data` section is:",
       "    x: .float 1.5",
       "    y: .space 4",
       "    one: .float 1",
       "    formatPrintf: .asciz \"cube(x) + 1 = %f\\n\"",
       "The procedure `cubef(x)` (already written in the program, think of it as a library function) receives one float argument on the stack and returns x·x·x **following the FPU conventions** (in st(0)). Write the instruction sequence in main that calls `cubef(x)`, adds 1 to the result with the SIMD instruction `addss`, and prints the result to stdout with a call to `printf`.",
       "*(0.5p the call of cubef with its argument and the clean-up, 0.5p taking the result from the FPU and the addss, 0.5p the printf call.)*"
      ],
      "starter": ".data\nx: .float 1.5\ny: .space 4\none: .float 1\nformatPrintf: .asciz \"cube(x) + 1 = %f\\n\"\n.text\n.global main\ncubef:                      # given: returns x*x*x in st(0) (FPU convention)\n    flds 4(%esp)\n    fmuls 4(%esp)\n    fmuls 4(%esp)\n    ret\nmain:\n    # call cubef(x), add 1 with addss, print with printf\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
      "solution": ".data\nx: .float 1.5\ny: .space 4\none: .float 1\nformatPrintf: .asciz \"cube(x) + 1 = %f\\n\"\n.text\n.global main\ncubef:                      # given: returns x*x*x in st(0) (FPU convention)\n    flds 4(%esp)\n    fmuls 4(%esp)\n    fmuls 4(%esp)\n    ret\nmain:\n    sub $4, %esp\n    movss x, %xmm0\n    movss %xmm0, 0(%esp)        # the float argument: 4 bytes on the stack\n    call cubef\n    add $4, %esp\n    fstps y                     # the result comes back in st(0)\n    movss y, %xmm0\n    addss one, %xmm0            # cube(x) + 1\n    sub $12, %esp\n    movl $formatPrintf, 0(%esp)\n    cvtss2sd %xmm0, %xmm0       # %f takes a double (8 bytes)\n    movsd %xmm0, 4(%esp)\n    call printf\n    add $12, %esp\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
      "tests": [
       {
        "name": "x = 1.5",
        "vars": {
         "x": 1.5
        },
        "expect": {
         "stdout": "cube(x) + 1 = 4.375000"
        }
       },
       {
        "name": "x = -2",
        "vars": {
         "x": -2
        },
        "expect": {
         "stdout": "cube(x) + 1 = -7.000000"
        }
       },
       {
        "name": "x = 0.5",
        "vars": {
         "x": 0.5
        },
        "expect": {
         "stdout": "cube(x) + 1 = 1.125000"
        }
       },
       {
        "name": "x = 10",
        "vars": {
         "x": 10
        },
        "expect": {
         "stdout": "cube(x) + 1 = 1001.000000"
        }
       }
      ],
      "explain": [
       "Three conventions meet here: a float argument is pushed as 4 bytes (here with `movss` into a reserved stack slot), a float result comes back in **st(0)** (so it must be popped with `fstps` into memory before SSE can use it), and printf `%f` always takes a **double**, so convert with `cvtss2sd` and reserve 8 bytes for it after the format address (12 bytes in total).",
       "The newline at the end of the format flushes the output before the exit system call."
      ]
     }
    ]
   },
   {
    "title": "Part 0x01: RISC-V (3 points)",
    "lab": "rv",
    "questions": [
     {
      "id": "0x00",
      "points": 0.75,
      "type": "code",
      "q": [
       "**Exercise 0x00 (1p).** Write a RISC-V procedure `countLocalMax` that receives the address of an array of integers and its length n, and returns the number of **local maxima**: positions i with 1 ≤ i ≤ n − 2 such that v[i] > v[i−1] and v[i] > v[i+1] (the first and last elements never count). In this procedure you will use **only the registers s0–s11** for the extra values you need, and **none of t0–t6**. Draw the stack at its maximum depth (next question).",
       "a0 = address of v, a1 = n; return the count in a0. The checker calls the procedure directly and checks that every s-register you use is restored; the \"no t-registers\" rule is yours to respect."
      ],
      "starter": ".data\nv: .long 1, 3, 2, 5, 4\nn: .long 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call countLocalMax\n    li a7, 1             # print the result (expected 2)\n    ecall\n    li a7, 10\n    ecall\n\ncountLocalMax:\n    # a0 = address of v, a1 = n  ->  a0 = number of i (1 <= i <= n-2) with v[i] > v[i-1] and v[i] > v[i+1]\n    # use only s0-s11 for extra values (save and restore them), no t0-t6\n\n    ret\n",
      "solution": ".data\nv: .long 1, 3, 2, 5, 4\nn: .long 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call countLocalMax\n    li a7, 1             # print the result (expected 2)\n    ecall\n    li a7, 10\n    ecall\n\ncountLocalMax:\n    addi sp, sp, -8\n    sw ra, 4(sp)\n    sw s0, 0(sp)\n    addi s0, sp, 8           # frame pointer = sp at entry\n    addi sp, sp, -20\n    sw s1, 16(sp)\n    sw s2, 12(sp)\n    sw s3, 8(sp)\n    sw s4, 4(sp)\n    sw s5, 0(sp)\n    li s3, 0                 # s3 = count\n    addi s2, a1, -2          # s2 = inner positions left (n - 2)\n    addi s1, a0, 4           # s1 = &v[1]\ncountLoop:\n    blez s2, countDone\n    lw s4, 0(s1)             # v[i]\n    lw s5, -4(s1)            # v[i-1]\n    ble s4, s5, countNext\n    lw s5, 4(s1)             # v[i+1]\n    ble s4, s5, countNext\n    addi s3, s3, 1\ncountNext:\n    addi s1, s1, 4\n    addi s2, s2, -1\n    j countLoop\ncountDone:\n    mv a0, s3\n    lw s5, 0(sp)\n    lw s4, 4(sp)\n    lw s3, 8(sp)\n    lw s2, 12(sp)\n    lw s1, 16(sp)\n    addi sp, sp, 20\n    lw s0, 0(sp)\n    lw ra, 4(sp)\n    addi sp, sp, 8\n    ret\n",
      "tests": [
       {
        "name": "v = {1, 3, 2, 5, 4}: 3 and 5",
        "vars": {
         "v": [
          1,
          3,
          2,
          5,
          4
         ],
         "n": 5
        },
        "call": "countLocalMax",
        "args": [
         "&v",
         5
        ],
        "expect": {
         "regs": {
          "a0": 2
         }
        }
       },
       {
        "name": "increasing {1, 2, 3, 4}",
        "vars": {
         "v": [
          1,
          2,
          3,
          4
         ],
         "n": 4
        },
        "call": "countLocalMax",
        "args": [
         "&v",
         4
        ],
        "expect": {
         "regs": {
          "a0": 0
         }
        }
       },
       {
        "name": "plateau {1, 4, 4, 1} (not strict)",
        "vars": {
         "v": [
          1,
          4,
          4,
          1
         ],
         "n": 4
        },
        "call": "countLocalMax",
        "args": [
         "&v",
         4
        ],
        "expect": {
         "regs": {
          "a0": 0
         }
        }
       },
       {
        "name": "negatives {-1, -5, -2, -7, 0}",
        "vars": {
         "v": [
          -1,
          -5,
          -2,
          -7,
          0
         ],
         "n": 5
        },
        "call": "countLocalMax",
        "args": [
         "&v",
         5
        ],
        "expect": {
         "regs": {
          "a0": 1
         }
        }
       },
       {
        "name": "n = 2",
        "vars": {
         "v": [
          9,
          1
         ],
         "n": 2
        },
        "call": "countLocalMax",
        "args": [
         "&v",
         2
        ],
        "expect": {
         "regs": {
          "a0": 0
         }
        }
       },
       {
        "name": "n = 1",
        "vars": {
         "v": [
          9
         ],
         "n": 1
        },
        "call": "countLocalMax",
        "args": [
         "&v",
         1
        ],
        "expect": {
         "regs": {
          "a0": 0
         }
        }
       }
      ],
      "explain": [
       "The model solution walks the array with a pointer s1 = &v[i] and reads the neighbours at −4(s1) and 4(s1). s2 counts the inner positions left (n − 2; `blez` also covers n = 1 and n = 2, where n − 2 ≤ 0). `ble` gives the strict comparison: equal neighbours do not make a maximum.",
       "Every s-register touched (s0–s5) is saved first and restored at the end; ra is saved too, as in the lab frame skeleton."
      ]
     },
     {
      "id": "0x00 stack",
      "points": 0.25,
      "type": "text",
      "q": [
       "For your `countLocalMax`, draw the stack at the moment it reaches its maximum depth."
      ],
      "answer": [
       "Model answer for the solution above (S = sp when the procedure is entered; every cell is 4 bytes):",
       "    address   content",
       "    S - 4     ra (return address into main)",
       "    S - 8     main's s0",
       "    S - 12    main's s1          (s0 = S, the frame pointer)",
       "    S - 16    main's s2",
       "    S - 20    main's s3",
       "    S - 24    main's s4",
       "    S - 28    main's s5          <- sp at maximum depth",
       "The maximum depth (28 bytes below S) is reached after `sw s5, 0(sp)` and lasts during the whole loop: the procedure calls nothing, so sp does not move again until the restores.",
       "Your drawing must match **your** program: one cell per saved register, in the order you stored them, with sp (and s0 if you use it) marked."
      ]
     },
     {
      "id": "0x01",
      "points": 1,
      "type": "value",
      "q": [
       "Find the number of cycles needed to run the following instructions, knowing that all data hazards are solved with **stalls** (no forwarding). The processor has a 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-Back).",
       "    lw a1, 0(gp)",
       "    addi a2, a1, 3",
       "    lw a3, 8(gp)",
       "    sub a4, a2, a3",
       "    sw a4, 12(gp)"
      ],
      "fields": [
       {
        "label": "number of RAW dependences",
        "answer": "4",
        "base": "dec"
       },
       {
        "label": "total cycles",
        "answer": "15",
        "base": "dec"
       }
      ],
      "explain": [
       "RAW dependences: addi needs a1 (lw #1); sub needs a2 (addi) and a3 (lw #2); sw needs a4 (sub). That is 4 producer → consumer pairs.",
       "Without forwarding a consumer reads its registers in D, which may share the producer's W cycle (written in the first half, read in the second), so its E comes in the cycle after the producer's W.",
       "    cycle               1  2  3  4  5  6  7  8  9  10 11 12 13 14 15",
       "    lw a1, 0(gp)        F  D  E  M  W",
       "    addi a2, a1, 3         F  D  S  S  E  M  W",
       "    lw a3, 8(gp)              F  D  S  S  E  M  W",
       "    sub a4, a2, a3               F  D  S  S  S  S  E  M  W",
       "    sw a4, 12(gp)                   F  D  S  S  S  S  S  S  E  M  W",
       "addi waits for lw #1's W (5) → E in 6. lw #2 is independent, but it cannot overtake addi: E in 7. sub needs addi (W in 8) and lw #2 (W in 9) → E in 10. sw needs sub (W in 12) → E in 13, W in **15**."
      ]
     },
     {
      "id": "0x02",
      "points": 1,
      "type": "value",
      "q": [
       "Write in hex the encoding of the instruction `sw a4, 12(gp)`, knowing that it is S-type, opcode = 0x23 and funct3 = 0x2. (a4 = x14, gp = x3.)",
       "    S-type:  imm[11:5] | rs2 | rs1 | funct3 | imm[4:0] | opcode",
       "             7 bits    | 5   | 5   | 3      | 5        | 7"
      ],
      "fields": [
       {
        "label": "encoding (hex)",
        "answer": "0x00e1a623",
        "base": "hex"
       }
      ],
      "explain": [
       "imm = 12 = 0000000 01100 → imm[11:5] = 0000000, imm[4:0] = 01100. rs2 = a4 = 14 = 01110 (the register that is **stored**), rs1 = gp = 3 = 00011 (the base address).",
       "    0000000 | 01110 | 00011 | 010 | 01100 | 0100011",
       "    0000 0000 1110 0001 1010 0110 0010 0011 = 0x00E1A623",
       "Checked with the simulator's assembler. The classic mistake: swapping rs1 and rs2 (in `sw a4, 12(gp)` the source a4 is rs2, the base gp is rs1)."
      ]
     }
    ]
   },
   {
    "title": "Part 0x02: general questions (3 points)",
    "questions": [
     {
      "id": "II.0x00",
      "points": 0.25,
      "type": "mc",
      "q": [
       "In RISC-V, `add` can take one of its operands directly from memory, as `addl x, %eax` does in x86."
      ],
      "options": [
       "True",
       "False"
      ],
      "answer": 1,
      "explain": [
       "**False.** RISC-V is a load-store architecture: only loads and stores touch memory; arithmetic works on registers only. You first `lw` the value into a register, then `add`."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x01",
      "points": 0.5,
      "type": "text",
      "q": [
       "x86 has `push` and `pop`; RISC-V has no such instructions. Write the RISC-V sequence that does the job of `push s1`, and explain why RISC-V does not provide a single instruction for it."
      ],
      "answer": [
       "    addi sp, sp, -4",
       "    sw s1, 0(sp)",
       "A push does two things: it changes sp **and** writes memory. RISC-V keeps every instruction simple, with at most one memory access and one register result, so all instructions fit the same pipeline and the same few formats. Usually a procedure moves sp once (`addi sp, sp, -16`) and stores several registers at fixed offsets, which is cheaper than one push per register."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x02",
      "points": 0.5,
      "type": "text",
      "q": [
       "Given the following .data section:",
       "    .data",
       "        .half 300",
       "        .byte -2",
       "        .byte 4",
       "        .word 9",
       "Write **one** instruction that loads the value −2 from .data into register t1. What would you get with `lbu` instead?"
      ],
      "answer": [
       "    lb t1, 2(gp)",
       ".data starts at gp (0x10000000): the .half takes bytes 0–1, so the byte −2 is at offset **2**. `lb` sign-extends it: t1 = 0xFFFFFFFE = −2.",
       "With `lbu t1, 2(gp)` the byte 0xFE is zero-extended: t1 = 254."
      ],
      "explain": [
       "Checked in the simulator: after `lb t1, 2(gp)` t1 = −2, after `lbu` 254. `lw t1, 2(gp)` would be wrong twice: wrong size, and a misaligned word."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x03",
      "points": 0.75,
      "type": "value",
      "q": [
       "Analysing an executable, you find the single-precision value x = `0x42F6A000`. What number is it in base 10?"
      ],
      "fields": [
       {
        "label": "value (base 10)",
        "answer": "123.3125",
        "base": "any"
       }
      ],
      "explain": [
       "0x42F6A000 = 0 | 10000101 | 11101101010000000000000. Positive; exponent 133 − 127 = 6.",
       "1.11101101010000000000000 × 2^6 = 1111011.0101 (binary).",
       "Integer part 1111011 = 123; fraction .0101 = 1/4 + 1/16 = 0.3125 → **123.3125** (checked in the simulator: `flds` of the word times 16 with `fistpl` gives 1973 = 123.3125 · 16)."
      ],
      "lab": "asm"
     },
     {
      "id": "II.0x04",
      "points": 0.25,
      "type": "mc",
      "q": [
       "Consider the RISC-V instruction `jal` (a J-type instruction). What is the range of the offsets (in bytes, relative to the jal itself) it can jump to?"
      ],
      "options": [
       "[-2048, 2047]",
       "[-4096, 4094]",
       "[-1048576, 1048574], even values only",
       "[0, 2^20 - 1]",
       "[-2^31, 2^31 - 1]"
      ],
      "answer": 2,
      "explain": [
       "The J-type immediate has 20 stored bits, imm[20:1]; imm[0] is always 0 (not stored). So the offset is a signed 21-bit even number: −2^20 … 2^20 − 2 = **[−1048576, 1048574]**, about ±1 MiB. [−4096, 4094] is the B-type range."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x05",
      "points": 0.75,
      "type": "value",
      "q": [
       "Below are two code fragments, x86 on the left and RISC-V on the right. In both, `main` is at address 0x000400A0. What is the address of the instruction at label `et`? Hint: the x86 encoding of `movl $5000, %eax` is `b8 88 13 00 00`.",
       "    (x86)                     (RISC-V)",
       "    main:                     main:",
       "        movl $5000, %eax          li a0, 5000",
       "    et:                       et:",
       "        incl %eax                 addi a0, a0, 1"
      ],
      "fields": [
       {
        "label": "et in x86",
        "answer": "0x000400a5",
        "base": "hex"
       },
       {
        "label": "et in RISC-V",
        "answer": "0x000400a8",
        "base": "hex"
       }
      ],
      "explain": [
       "**x86:** `b8 88 13 00 00` is 5 bytes (opcode b8 = mov imm32 into %eax, then 5000 = 0x1388 in little endian) → et = 0x400A0 + 5 = **0x400A5**.",
       "**RISC-V:** 5000 does not fit the 12-bit signed immediate of `addi` ([−2048, 2047]), so `li a0, 5000` expands to two instructions, `lui a0, 0x1` + `addi a0, a0, 904` (4096 + 904 = 5000): 8 bytes → et = 0x400A0 + 8 = **0x400A8**. (With `li a0, 50` it would be one addi, 4 bytes.)",
       "Checked in the simulator: `li a0, 5000` assembles to lui + addi."
      ],
      "lab": "rv"
     }
    ]
   }
  ]
 },
 {
  "id": "p2",
  "title": "Practice colocviu 2 (2025 style)",
  "style": "2025",
  "minutes": 120,
  "total": 9,
  "intro": [
   "A new paper in the style of the January 2026 colocviu: three parts of 3 points (x86, RISC-V, general questions), 9 points in all. Not an official paper; every answer was checked in the site's simulators.",
   "Topics: x86 string listing (turning the digits of a string into a number), SSE + libm sqrtf + printf; RISC-V digit reversal with s-registers, CPI/IPC with different clock frequencies, direct-mapped cache; general questions on caller-saved registers, R-type fields, return registers, IEEE-754, RV32C, decoding a word."
  ],
  "parts": [
   {
    "title": "Part 0x00: x86 (3 points)",
    "lab": "asm",
    "lead": [
     "**Exercise 0x00 (1.5p).** You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, give the instructions (line numbers) that helped you. Format: line number: address: instruction. (`movzbl` loads a byte and zero-extends it to 32 bits, `movsbl` sign-extends it.)",
     "    08049176 <f>:",
     "      0x00: 8049176:             push     %ebp",
     "      0x01: 8049177:             mov      %esp,%ebp",
     "      0x02: 8049179:             sub      $0x10,%esp",
     "      0x03: 804917c:             movl     $0x0,-0x4(%ebp)",
     "      0x04: 8049183:             movl     $0x0,-0x8(%ebp)",
     "      0x05: 804918a:             jmp      80491c4 <f+0x4e>",
     "      0x06: 804918c:             mov      -0x8(%ebp),%edx",
     "      0x07: 804918f:             mov      0x8(%ebp),%eax",
     "      0x08: 8049192:             add      %edx,%eax",
     "      0x09: 8049194:             movzbl   (%eax),%eax",
     "      0x0a: 8049197:             mov      %al,-0x9(%ebp)",
     "      0x0b: 804919a:             cmpb     $0x2f,-0x9(%ebp)",
     "      0x0c: 804919e:             jle      80491c0 <f+0x4a>",
     "      0x0d: 80491a0:             cmpb     $0x39,-0x9(%ebp)",
     "      0x0e: 80491a4:             jg       80491c0 <f+0x4a>",
     "      0x0f: 80491a6:             mov      -0x4(%ebp),%edx",
     "      0x10: 80491a9:             mov      %edx,%eax",
     "      0x11: 80491ab:             shl      $0x2,%eax",
     "      0x12: 80491ae:             add      %edx,%eax",
     "      0x13: 80491b0:             add      %eax,%eax",
     "      0x14: 80491b2:             mov      %eax,%edx",
     "      0x15: 80491b4:             movsbl   -0x9(%ebp),%eax",
     "      0x16: 80491b8:             sub      $0x30,%eax",
     "      0x17: 80491bb:             add      %edx,%eax",
     "      0x18: 80491bd:             mov      %eax,-0x4(%ebp)",
     "      0x19: 80491c0:             addl     $0x1,-0x8(%ebp)",
     "      0x1a: 80491c4:             mov      -0x8(%ebp),%edx",
     "      0x1b: 80491c7:             mov      0x8(%ebp),%eax",
     "      0x1c: 80491ca:             add      %edx,%eax",
     "      0x1d: 80491cc:             movzbl   (%eax),%eax",
     "      0x1e: 80491cf:             test     %al,%al",
     "      0x1f: 80491d1:             jne      804918c <f+0x16>",
     "      0x20: 80491d3:             mov      -0x4(%ebp),%eax",
     "      0x21: 80491d6:             leave",
     "      0x22: 80491d7:             ret"
    ],
    "questions": [
     {
      "id": "0x00a",
      "points": 0.5,
      "type": "text",
      "q": [
       "How many arguments does procedure `f` receive, and what is their type? How did you find it?"
      ],
      "answer": [
       "**One argument**, 0x8(%ebp) (lines 0x07 and 0x1b); no other positive offset from %ebp is used.",
       "It is an **address of a character string** (char *): the index -0x8(%ebp) is added to it (0x06–0x08, 0x1a–0x1c) and one **byte** is read from the result (`movzbl (%eax)` at 0x09 and 0x1d). The step of the index is 1 (0x19), so the elements are 1 byte each."
      ]
     },
     {
      "id": "0x00b",
      "points": 0.5,
      "type": "text",
      "q": [
       "Procedure `f` contains a loop. Identify the condition for leaving it, and the condition under which lines 0x0f–0x18 run (explain them; quoting the instructions is not enough)."
      ],
      "answer": [
       "The loop is closed by `jne` at 0x1f (back to 0x06) after `test %al,%al` at 0x1e. %al is s[i] (0x1a–0x1d), so the loop runs while s[i] ≠ 0 and **ends at the null terminator** of the string. (The `jmp` at 0x05 makes it a while loop: the test comes first, so an empty string is handled.)",
       "Inside, the character is kept in the local byte -0x9(%ebp) (0x0a). Lines 0x0b–0x0e skip the update if c ≤ 0x2f or c > 0x39: 0x30–0x39 are the ASCII codes of **'0'–'9'**, so lines 0x0f–0x18 run only for **digit characters**."
      ]
     },
     {
      "id": "0x00c",
      "points": 0.5,
      "type": "value",
      "q": [
       "Explain what lines 0x0f–0x18 compute, then give the value `f` returns for the strings below.",
       "    f(\"a1b2c3\")",
       "    f(\"x7-0\")"
      ],
      "fields": [
       {
        "label": "f(\"a1b2c3\")",
        "answer": "123",
        "base": "dec"
       },
       {
        "label": "f(\"x7-0\")",
        "answer": "70",
        "base": "dec"
       }
      ],
      "explain": [
       "Lines 0x0f–0x14 multiply the local r = -0x4(%ebp) by 10 without `imul`: eax = r, `shl $2` → 4r, `add %edx` → 5r, `add %eax,%eax` → 10r. Lines 0x15–0x16 turn the digit character into its value (c − '0' = c − 0x30), and 0x17–0x18 store r = 10·r + digit.",
       "So f builds the number formed by the digits of the string, ignoring every other character (an `atoi` that skips non-digits): f(\"a1b2c3\") = **123**, f(\"x7-0\") = **70** (the '-' is skipped, it does not make the number negative).",
       "Checked in the simulator with the listing rebuilt as a program (%eax at et_exit):",
       "    .data",
       "    s: .asciz \"a1b2c3\"",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x0,-0x8(%ebp)",
       "        jmp L2",
       "    L4:",
       "        mov -0x8(%ebp),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        movzbl (%eax),%eax",
       "        mov %al,-0x9(%ebp)",
       "        cmpb $0x2f,-0x9(%ebp)",
       "        jle L3",
       "        cmpb $0x39,-0x9(%ebp)",
       "        jg L3",
       "        mov -0x4(%ebp),%edx",
       "        mov %edx,%eax",
       "        shl $0x2,%eax",
       "        add %edx,%eax",
       "        add %eax,%eax",
       "        mov %eax,%edx",
       "        movsbl -0x9(%ebp),%eax",
       "        sub $0x30,%eax",
       "        add %edx,%eax",
       "        mov %eax,-0x4(%ebp)",
       "    L3:",
       "        addl $0x1,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        movzbl (%eax),%eax",
       "        test %al,%al",
       "        jne L4",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    main:",
       "        push $s",
       "        call f",
       "        add $4, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "0x01",
      "points": 1.5,
      "type": "text",
      "q": [
       "**Exercise 0x01 (1.5p).** You want to compute and print √(x² + y²) for two given floats. The `.data` section is:",
       "    x: .float 6",
       "    y: .float 8",
       "    z: .space 4",
       "    formatPrintf: .asciz \"hypot = %f\\n\"",
       "Compute x² + y² with the SIMD instructions `mulss` and `addss`, then call `sqrtf` from libmath, which receives one float and returns its value **following the FPU conventions**. Write the instruction sequence in main that computes the value and prints it to stdout with a call to `printf`."
      ],
      "answer": [
       "    movss x, %xmm0",
       "    mulss %xmm0, %xmm0          # x*x",
       "    movss y, %xmm1",
       "    mulss %xmm1, %xmm1          # y*y",
       "    addss %xmm1, %xmm0          # x*x + y*y   (0.5p)",
       "    sub $4, %esp",
       "    movss %xmm0, 0(%esp)        # one float argument: 4 bytes",
       "    call sqrtf",
       "    add $4, %esp",
       "    fstps z                     # the result is in st(0)   (0.5p)",
       "    sub $12, %esp",
       "    movl $formatPrintf, 0(%esp)",
       "    movss z, %xmm0",
       "    cvtss2sd %xmm0, %xmm0       # %f takes a double",
       "    movsd %xmm0, 4(%esp)",
       "    call printf",
       "    add $12, %esp               # (0.5p)",
       "It prints `hypot = 10.000000`."
      ],
      "explain": [
       "The simulator has no libm, so this is self-graded. In the program below, sqrtf is replaced by a stand-in that does the same thing with the FPU instruction `fsqrt`; the sequence prints `hypot = 10.000000` (√(36 + 64)).",
       "    .data",
       "    x: .float 6",
       "    y: .float 8",
       "    z: .space 4",
       "    formatPrintf: .asciz \"hypot = %f\\n\"",
       "    .text",
       "    .global main",
       "    sqrtf:                  # stand-in for libm: fsqrt of the argument, result in st(0)",
       "        flds 4(%esp)",
       "        fsqrt",
       "        ret",
       "    main:",
       "        movss x, %xmm0",
       "        mulss %xmm0, %xmm0",
       "        movss y, %xmm1",
       "        mulss %xmm1, %xmm1",
       "        addss %xmm1, %xmm0",
       "        sub $4, %esp",
       "        movss %xmm0, 0(%esp)",
       "        call sqrtf",
       "        add $4, %esp",
       "        fstps z",
       "        sub $12, %esp",
       "        movl $formatPrintf, 0(%esp)",
       "        movss z, %xmm0",
       "        cvtss2sd %xmm0, %xmm0",
       "        movsd %xmm0, 4(%esp)",
       "        call printf",
       "        add $12, %esp",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     }
    ]
   },
   {
    "title": "Part 0x01: RISC-V (3 points)",
    "lab": "rv",
    "questions": [
     {
      "id": "0x00",
      "points": 0.75,
      "type": "code",
      "q": [
       "**Exercise 0x00 (1p).** Write a RISC-V procedure `reverseNumber` that receives a natural number and returns the number written with its digits in reverse order (1230 → 321, 7 → 7). In this procedure you will use **at least one register among s1–s11** for the extra values you need, not only t0–t6. Draw the stack at its maximum depth (next question).",
       "a0 = n (≥ 0); return the result in a0. The checker calls the procedure directly and checks that the s-registers are restored."
      ],
      "starter": ".data\nx: .long 1230\n.text\n.global main\nmain:\n    lw a0, x\n    call reverseNumber\n    li a7, 1             # print the result (expected 321)\n    ecall\n    li a7, 10\n    ecall\n\nreverseNumber:\n    # a0 = n (>= 0)  ->  a0 = n with its digits in reverse order\n    # use at least one register among s1-s11 for your values (save and restore it)\n\n    ret\n",
      "solution": ".data\nx: .long 1230\n.text\n.global main\nmain:\n    lw a0, x\n    call reverseNumber\n    li a7, 1             # print the result (expected 321)\n    ecall\n    li a7, 10\n    ecall\n\nreverseNumber:\n    addi sp, sp, -12\n    sw s0, 8(sp)\n    sw s1, 4(sp)\n    sw s2, 0(sp)\n    li s0, 0                 # s0 = reversed number\n    li s1, 10\nreverseLoop:\n    beqz a0, reverseDone\n    rem s2, a0, s1           # last digit\n    mul s0, s0, s1\n    add s0, s0, s2           # r = r*10 + digit\n    div a0, a0, s1           # drop the last digit\n    j reverseLoop\nreverseDone:\n    mv a0, s0\n    lw s2, 0(sp)\n    lw s1, 4(sp)\n    lw s0, 8(sp)\n    addi sp, sp, 12\n    ret\n",
      "tests": [
       {
        "name": "n = 1230",
        "call": "reverseNumber",
        "args": [
         1230
        ],
        "expect": {
         "regs": {
          "a0": 321
         }
        }
       },
       {
        "name": "n = 7",
        "call": "reverseNumber",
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
        "name": "n = 0",
        "call": "reverseNumber",
        "args": [
         0
        ],
        "expect": {
         "regs": {
          "a0": 0
         }
        }
       },
       {
        "name": "n = 1000",
        "call": "reverseNumber",
        "args": [
         1000
        ],
        "expect": {
         "regs": {
          "a0": 1
         }
        }
       },
       {
        "name": "n = 120034",
        "call": "reverseNumber",
        "args": [
         120034
        ],
        "expect": {
         "regs": {
          "a0": 430021
         }
        }
       }
      ],
      "explain": [
       "`rem` gives the last digit and `div` removes it (M extension). The result is built like in Horner's scheme: r = r·10 + digit. Leading zeros of the reversed number disappear by themselves (1230 → 0321 = 321).",
       "The procedure calls nothing, so ra does not have to be saved; the three s-registers it uses are saved and restored."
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
       "Model answer for the solution above (S = sp at entry, cells of 4 bytes):",
       "    address   content",
       "    S - 4     main's s0",
       "    S - 8     main's s1",
       "    S - 12    main's s2          <- sp at maximum depth",
       "The depth (12 bytes) is reached after `sw s2, 0(sp)` and stays the same for the whole loop. ra is not on the stack because reverseNumber calls no other procedure; if your version saves ra (the lab skeleton does), draw it too, at S − 4, above the s-registers."
      ]
     },
     {
      "id": "0x01",
      "points": 1,
      "type": "value",
      "q": [
       "Two processors run the same program at the same clock frequency. The program executes 50% arithmetic/logic instructions, 30% memory accesses and 20% branches. On processor 1 an arithmetic instruction takes 1 cycle, a memory access 4 cycles and a branch 3 cycles. On processor 2 they take 2, 3 and 2 cycles. Find the CPI and the IPC of each processor.",
       "Processor 2 is then redesigned to run at 2.5 GHz, while processor 1 stays at 2 GHz. Find the average time per instruction of each (in ns) and say which one is faster.",
       "*(Decimals: write e.g. 2.3, not 2.30. Round IPC to 3 decimals.)*"
      ],
      "fields": [
       {
        "label": "CPI processor 1",
        "answer": "2.3",
        "base": "any"
       },
       {
        "label": "CPI processor 2",
        "answer": "2.3",
        "base": "any"
       },
       {
        "label": "IPC (both, 3 decimals)",
        "answer": "0.435",
        "base": "any"
       },
       {
        "label": "time per instruction, processor 1 (ns)",
        "answer": "1.15",
        "base": "any"
       },
       {
        "label": "time per instruction, processor 2 (ns)",
        "answer": "0.92",
        "base": "any"
       },
       {
        "label": "faster processor (1 or 2)",
        "answer": "2",
        "base": "dec"
       }
      ],
      "explain": [
       "CPI = Σ frequency · cycles.",
       "CPI1 = 0.5·1 + 0.3·4 + 0.2·3 = 0.5 + 1.2 + 0.6 = **2.3**.",
       "CPI2 = 0.5·2 + 0.3·3 + 0.2·2 = 1.0 + 0.9 + 0.4 = **2.3**.",
       "IPC = 1 / CPI = 1 / 2.3 ≈ **0.435** for both: at the same clock they are equally fast.",
       "Time per instruction = CPI / f: processor 1: 2.3 / 2 GHz = **1.15 ns**; processor 2: 2.3 / 2.5 GHz = **0.92 ns** → **processor 2** is faster (by 1.15 / 0.92 = 1.25×, exactly the ratio of the clocks). CPI alone only compares designs at the same frequency."
      ]
     },
     {
      "id": "0x02",
      "points": 1,
      "type": "value",
      "q": [
       "A 32-bit computer has a main memory of 2^20 B and an 8 KiB cache, both divided into blocks of 256 B. Find the number of blocks in main memory and the number of blocks in the cache. Find where, in the cache, the byte at memory address **0x3A7C5** is mapped (direct mapping): the line, the offset in the line and the tag."
      ],
      "fields": [
       {
        "label": "blocks in main memory",
        "answer": "4096",
        "base": "dec"
       },
       {
        "label": "blocks (lines) in the cache",
        "answer": "32",
        "base": "dec"
       },
       {
        "label": "cache line (index)",
        "answer": "7",
        "base": "dec"
       },
       {
        "label": "offset in the line",
        "answer": "0xc5",
        "base": "hex"
       },
       {
        "label": "tag (binary, write 0b…)",
        "answer": "0b0011101",
        "base": "any"
       }
      ],
      "explain": [
       "Blocks in memory: 2^20 / 2^8 = 2^12 = **4096**. Cache lines: 8 KiB / 256 B = 2^13 / 2^8 = 2^5 = **32**.",
       "Address split (20 bits): offset = log2(256) = 8 bits, index = log2(32) = 5 bits, tag = 20 − 13 = 7 bits.",
       "    0x3A7C5 = 0011 1010 0111 1100 0101",
       "            = 0011101 | 00111 | 11000101",
       "               tag      index   offset",
       "Tag 0b0011101 (= 29), line 0b00111 = **7**, offset 0b11000101 = **0xC5** (byte 197 of the block). Every address whose bits 8–12 are 00111 competes for line 7."
      ]
     }
    ]
   },
   {
    "title": "Part 0x02: general questions (3 points)",
    "questions": [
     {
      "id": "II.0x00",
      "points": 0.25,
      "type": "mc",
      "q": [
       "After a procedure call (`call f`), the caller can rely on the registers t0–t6 still holding the values they had before the call."
      ],
      "options": [
       "True",
       "False"
      ],
      "answer": 1,
      "explain": [
       "**False.** t0–t6 are **caller-saved** (temporaries): f may overwrite them without restoring them. If the caller needs a value after the call, it keeps it in an s-register (callee-saved: f must restore it) or saves it on the stack itself."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x01",
      "points": 0.5,
      "type": "text",
      "q": [
       "Why does an R-type instruction have both a funct3 and a funct7 field? Give an example of two instructions whose encodings differ **only** in funct7."
      ],
      "answer": [
       "All R-type instructions share the same opcode (0x33, register–register operations); funct3 and funct7 together say **which** operation it is. 7 + 3 extra bits leave room for many operations (and for extensions: the M extension's mul/div use funct7 = 0x01).",
       "Examples: `add` (funct7 = 0x00) and `sub` (funct7 = 0x20), both with funct3 = 0; or `srl` / `sra` (funct3 = 5, funct7 0x00 vs 0x20)."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x02",
      "points": 0.5,
      "type": "text",
      "q": [
       "Where does a procedure return a 32-bit integer and where a float in **x86** (cdecl, 32-bit)? Where does a RISC-V procedure (RV32 calling convention) return a 32-bit integer, and where a 64-bit integer?"
      ],
      "answer": [
       "**x86:** a 32-bit integer in **%eax** (a 64-bit one in %edx:%eax); a float in **st(0)**, the top of the FPU stack (that is why the lab uses `fstps` after calling powf, sqrtf …).",
       "**RISC-V:** a 32-bit integer in **a0**; a 64-bit integer in the pair **a0 (low half) and a1 (high half)**: a0 and a1 are the two return-value registers."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x03",
      "points": 0.75,
      "type": "value",
      "q": [
       "Analysing an executable, you find the single-precision value x = `0xC1B40000`. What number is it in base 10?"
      ],
      "fields": [
       {
        "label": "value (base 10)",
        "answer": "-22.5",
        "base": "any"
       }
      ],
      "explain": [
       "0xC1B40000 = 1 | 10000011 | 01101000000000000000000. Negative; exponent 131 − 127 = 4.",
       "1.01101 × 2^4 = 10110.1 (binary) = 16 + 4 + 2 + 0.5 = 22.5 → **−22.5** (checked in the simulator: `flds` of the word, times 2, `fistpl` gives −45)."
      ],
      "lab": "asm"
     },
     {
      "id": "II.0x04",
      "points": 0.25,
      "type": "mc",
      "q": [
       "Which of the following instructions has **no** compressed (RV32C, 16-bit) equivalent?"
      ],
      "options": [
       "addi a0, a0, 1",
       "mv s0, a1",
       "lw a0, 8(sp)",
       "add t0, t1, t2",
       "li a0, 5"
      ],
      "answer": 3,
      "explain": [
       "`addi a0, a0, 1` → `c.addi`, `mv s0, a1` → `c.mv`, `lw a0, 8(sp)` → `c.lwsp`, `li a0, 5` → `c.li` (small immediate).",
       "`add t0, t1, t2` has **three different registers**; `c.add` only exists in the two-operand form rd = rd + rs2 (rd must equal rs1), because 16 bits leave room for only two register fields."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x05",
      "points": 0.75,
      "type": "text",
      "q": [
       "While inspecting the .text section of a RISC-V executable, you find the word **0x00B50533**. Decode it: which format is it, which instruction is it? Explain the fields."
      ],
      "answer": [
       "Binary: 0000000 | 01011 | 01010 | 000 | 01010 | 0110011.",
       "- opcode = 0b0110011 = 0x33 → **R-type** (register–register);",
       "- rd = 01010 = 10 = **a0**, funct3 = 000, rs1 = 01010 = **a0**, rs2 = 01011 = 11 = **a1**, funct7 = 0000000;",
       "- funct3 = 0 with funct7 = 0 is **add** (funct7 = 0x20 would be sub).",
       "So the word is `add a0, a0, a1`."
      ],
      "explain": [
       "Checked in the simulator: with a0 = 5 and a1 = 7, executing the raw word `.word 0x00B50533` leaves a0 = 12."
      ],
      "lab": "rv"
     }
    ]
   }
  ]
 },
 {
  "id": "p3",
  "title": "Practice colocviu 3 (2025 style)",
  "style": "2025",
  "minutes": 120,
  "total": 9,
  "intro": [
   "A new paper in the style of the January 2026 colocviu: three parts of 3 points (x86, RISC-V, general questions), 9 points in all. Not an official paper; every answer was checked in the site's simulators.",
   "Topics: a recursive x86 listing (counting the 1 bits), the stack of a recursion; SSE average of a float array with printf; RISC-V recursive digit sum and its stack, forwarding vs stalls, B-type encoding; general questions on j/jal, la/auipc, .asciz offsets, float encoding, pseudo-instructions, instruction sizes."
  ],
  "parts": [
   {
    "title": "Part 0x00: x86 (3 points)",
    "lab": "asm",
    "lead": [
     "**Exercise 0x00 (1.5p).** You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, give the instructions (line numbers) that helped you. Format: line number: address: instruction.",
     "    08049186 <f>:",
     "      0x00: 8049186:             push     %ebp",
     "      0x01: 8049187:             mov      %esp,%ebp",
     "      0x02: 8049189:             sub      $0x18,%esp",
     "      0x03: 804918c:             cmpl     $0x0,0x8(%ebp)",
     "      0x04: 8049190:             jne      8049199 <f+0x13>",
     "      0x05: 8049192:             mov      $0x0,%eax",
     "      0x06: 8049197:             jmp      80491b6 <f+0x30>",
     "      0x07: 8049199:             mov      0x8(%ebp),%eax",
     "      0x08: 804919c:             and      $0x1,%eax",
     "      0x09: 804919f:             mov      %eax,-0xc(%ebp)",
     "      0x0a: 80491a2:             mov      0x8(%ebp),%eax",
     "      0x0b: 80491a5:             shr      %eax",
     "      0x0c: 80491a7:             sub      $0xc,%esp",
     "      0x0d: 80491aa:             push     %eax",
     "      0x0e: 80491ab:             call     8049186 <f>",
     "      0x0f: 80491b0:             add      $0x10,%esp",
     "      0x10: 80491b3:             add      -0xc(%ebp),%eax",
     "      0x11: 80491b6:             leave",
     "      0x12: 80491b7:             ret"
    ],
    "questions": [
     {
      "id": "0x00a",
      "points": 0.5,
      "type": "text",
      "q": [
       "How many arguments does `f` receive? What is the role of the local variable -0xc(%ebp), and why does `f` need it?"
      ],
      "answer": [
       "**One argument**, 0x8(%ebp) (lines 0x03, 0x07, 0x0a); f also pushes one argument for itself at 0x0d (the `call f` at 0x0e is to its own address 8049186: f is **recursive**), and `add $0x10,%esp` (0x0f) removes that argument plus the 12 bytes of padding from 0x0c.",
       "-0xc(%ebp) holds `n & 1`, the lowest bit of the argument (0x08–0x09). It has to be kept in memory because the recursive call overwrites %eax (and every caller-saved register); after the call it is added to the result (0x10)."
      ]
     },
     {
      "id": "0x00b",
      "points": 0.5,
      "type": "value",
      "q": [
       "What does `f` compute? Give the value of f(13), f(255), and the number of calls of f (counting the first one) made by f(13)."
      ],
      "fields": [
       {
        "label": "f(13)",
        "answer": "3",
        "base": "dec"
       },
       {
        "label": "f(255)",
        "answer": "8",
        "base": "dec"
       },
       {
        "label": "calls made by f(13)",
        "answer": "5",
        "base": "dec"
       }
      ],
      "explain": [
       "Lines 0x03–0x06: if n == 0, return 0. Otherwise return (n & 1) + f(n >> 1) (`shr` at 0x0b is an unsigned shift by 1, i.e. n / 2). So f counts the **bits equal to 1** in the binary representation of n (population count):",
       "    unsigned f(unsigned n) { if (n == 0) return 0; return (n & 1) + f(n >> 1); }",
       "13 = 0b1101 → **3**; 255 = 0b11111111 → **8**. f(13) calls f(6), f(3), f(1), f(0): **5** calls in all (one per bit of 13, plus f(0)).",
       "Checked in the simulator (%eax at et_exit):",
       "    .data",
       "    ",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x18,%esp",
       "        cmpl $0x0,0x8(%ebp)",
       "        jne L2",
       "        mov $0x0,%eax",
       "        jmp L3",
       "    L2:",
       "        mov 0x8(%ebp),%eax",
       "        and $0x1,%eax",
       "        mov %eax,-0xc(%ebp)",
       "        mov 0x8(%ebp),%eax",
       "        shr %eax",
       "        sub $0xc,%esp",
       "        push %eax",
       "        call f",
       "        add $0x10,%esp",
       "        add -0xc(%ebp),%eax",
       "    L3:",
       "        leave",
       "        ret",
       "    main:",
       "        push $13",
       "        call f",
       "        add $4, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "0x00c",
      "points": 0.5,
      "type": "text",
      "q": [
       "main calls f(5) (`push $5; call f`). Draw the stack at the moment it reaches its maximum depth."
      ],
      "answer": [
       "f(5) → f(2) → f(1) → f(0): the deepest moment is inside f(0), right after its `sub $0x18,%esp` (f(0) then returns without another call). From high to low addresses:",
       "    5                               argument of f(5), pushed by main",
       "    return address into main",
       "    saved %ebp of main              <- %ebp of f(5)",
       "    24 bytes of locals of f(5)      (-0xc(%ebp) = 5 & 1 = 1)",
       "    12 bytes of padding             (sub $0xc at 0x0c)",
       "    2                               argument of f(2)",
       "    0x80491b0 (return into f)",
       "    saved %ebp of f(5)              <- %ebp of f(2)",
       "    24 bytes of locals of f(2)      (-0xc = 2 & 1 = 0)",
       "    12 bytes of padding",
       "    1                               argument of f(1)",
       "    0x80491b0",
       "    saved %ebp of f(2)              <- %ebp of f(1)",
       "    24 bytes of locals of f(1)      (-0xc = 1)",
       "    12 bytes of padding",
       "    0                               argument of f(0)",
       "    0x80491b0",
       "    saved %ebp of f(1)              <- %ebp of f(0)",
       "    24 bytes of locals of f(0)      <- %esp (nothing written there)",
       "Every level adds 48 bytes (arg 4 + return address 4 + %ebp 4 + locals 24 + padding 12). In total %esp is **180 bytes** below its value before `push $5` (checked in the simulator). The return address of the recursive calls is always 0x80491b0, the instruction after `call f` (line 0x0f)."
      ]
     },
     {
      "id": "0x01",
      "points": 1.5,
      "type": "code",
      "q": [
       "**Exercise 0x01 (1.5p).** You want to compute and print the average of an array of floats. The `.data` section is:",
       "    v: .float 1.5, 2.25, -1, 4.25",
       "    n: .long 4",
       "    avg: .space 4",
       "    formatPrintf: .asciz \"avg = %f\\n\"",
       "Using only SIMD (SSE) instructions for the floating-point work (`addss`, `cvtsi2ss`, `divss`, …), compute the average of the first n elements of v, store it in `avg` and print it to stdout with a call to `printf`.",
       "*(0.5p the loop that adds the elements, 0.5p the conversion of n and the division, 0.5p the printf call.)*"
      ],
      "starter": ".data\nv: .float 1.5, 2.25, -1, 4.25\nn: .long 4\navg: .space 4\nformatPrintf: .asciz \"avg = %f\\n\"\n.text\n.global main\nmain:\n    # avg = (v[0] + ... + v[n-1]) / n with SSE instructions, then print it with printf\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
      "solution": ".data\nv: .float 1.5, 2.25, -1, 4.25\nn: .long 4\navg: .space 4\nformatPrintf: .asciz \"avg = %f\\n\"\n.text\n.global main\nmain:\n    movl $0, %eax\n    cvtsi2ss %eax, %xmm0        # sum = 0.0\n    movl $v, %esi\n    xorl %ecx, %ecx\nsumLoop:\n    cmpl n, %ecx\n    jge sumDone\n    addss (%esi,%ecx,4), %xmm0  # sum += v[i]\n    incl %ecx\n    jmp sumLoop\nsumDone:\n    cvtsi2ss n, %xmm1           # n as a float\n    divss %xmm1, %xmm0\n    movss %xmm0, avg\n    sub $12, %esp\n    movl $formatPrintf, 0(%esp)\n    cvtss2sd %xmm0, %xmm0       # %f takes a double\n    movsd %xmm0, 4(%esp)\n    call printf\n    add $12, %esp\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
      "tests": [
       {
        "name": "the given data: 7 / 4",
        "expect": {
         "stdout": "avg = 1.750000"
        }
       },
       {
        "name": "v = {1, 2, 3, 4}",
        "vars": {
         "v": [
          1,
          2,
          3,
          4
         ]
        },
        "expect": {
         "stdout": "avg = 2.500000"
        }
       },
       {
        "name": "n = 3: only the first 3 count",
        "vars": {
         "v": [
          1,
          2,
          3,
          10
         ],
         "n": 3
        },
        "expect": {
         "stdout": "avg = 2.000000"
        }
       },
       {
        "name": "n = 1, negative",
        "vars": {
         "v": [
          -0.5,
          8,
          8,
          8
         ],
         "n": 1
        },
        "expect": {
         "stdout": "avg = -0.500000"
        }
       }
      ],
      "explain": [
       "The sum starts at 0.0 (an integer 0 converted with `cvtsi2ss`; `movss` of a `.float 0` works too). `addss (%esi,%ecx,4), %xmm0` adds a float straight from memory: the elements are 4 bytes, like longs.",
       "n is an integer: it must be converted with `cvtsi2ss` before `divss` (dividing by its raw bits would be wrong). printf `%f` needs a double, so `cvtss2sd` and 8 bytes on the stack after the format address."
      ]
     }
    ]
   },
   {
    "title": "Part 0x01: RISC-V (3 points)",
    "lab": "rv",
    "questions": [
     {
      "id": "0x00",
      "points": 0.75,
      "type": "code",
      "q": [
       "**Exercise 0x00 (1p).** Write a **recursive** RISC-V procedure `sumDigitsRec` that computes the sum of the digits of a natural number: sum(0) = 0, sum(n) = n % 10 + sum(n / 10). The values you still need after the recursive call must be kept in **s-registers** (not t-registers, which the call may destroy). Draw the stack at its maximum depth (next question).",
       "a0 = n (≥ 0); return the sum in a0. The checker calls the procedure directly and checks that s-registers and sp are restored; that it is recursive is for you to respect."
      ],
      "starter": ".data\nx: .long 345\n.text\n.global main\nmain:\n    lw a0, x\n    call sumDigitsRec\n    li a7, 1             # print the result (expected 12)\n    ecall\n    li a7, 10\n    ecall\n\nsumDigitsRec:\n    # a0 = n (>= 0)  ->  a0 = sum of the digits of n, computed RECURSIVELY:\n    #   sum(0) = 0,  sum(n) = n % 10 + sum(n / 10)\n    # keep the values you need after the recursive call in s-registers (save and restore them)\n\n    ret\n",
      "solution": ".data\nx: .long 345\n.text\n.global main\nmain:\n    lw a0, x\n    call sumDigitsRec\n    li a7, 1             # print the result (expected 12)\n    ecall\n    li a7, 10\n    ecall\n\nsumDigitsRec:\n    addi sp, sp, -12\n    sw ra, 8(sp)             # we call ourselves: ra must be saved\n    sw s0, 4(sp)\n    sw s1, 0(sp)\n    beqz a0, sumDigitsOut    # sum(0) = 0 (a0 is already 0)\n    li s1, 10\n    rem s0, a0, s1           # s0 = last digit, survives the call\n    div a0, a0, s1\n    call sumDigitsRec        # a0 = sum(n / 10)\n    add a0, a0, s0\nsumDigitsOut:\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n",
      "tests": [
       {
        "name": "n = 345",
        "call": "sumDigitsRec",
        "args": [
         345
        ],
        "expect": {
         "regs": {
          "a0": 12
         }
        }
       },
       {
        "name": "n = 0",
        "call": "sumDigitsRec",
        "args": [
         0
        ],
        "expect": {
         "regs": {
          "a0": 0
         }
        }
       },
       {
        "name": "n = 7",
        "call": "sumDigitsRec",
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
        "name": "n = 99999",
        "call": "sumDigitsRec",
        "args": [
         99999
        ],
        "expect": {
         "regs": {
          "a0": 45
         }
        }
       },
       {
        "name": "n = 1000000",
        "call": "sumDigitsRec",
        "args": [
         1000000
        ],
        "expect": {
         "regs": {
          "a0": 1
         }
        }
       }
      ],
      "explain": [
       "A recursive procedure is a procedure that calls another one (itself), so it **must save ra**: `call` overwrites it. The digit n % 10 is needed after the call, so it lives in s0, which every level saves on entry and restores on exit; a t-register would not survive (the inner calls use the same registers).",
       "Each level frees its frame before `ret`, so the frames are stacked only while the recursion goes down."
      ]
     },
     {
      "id": "0x00 stack",
      "points": 0.25,
      "type": "text",
      "q": [
       "main calls `sumDigitsRec(345)`. Draw the stack at the moment it reaches its maximum depth (for your program)."
      ],
      "answer": [
       "Calls: sum(345) → sum(34) → sum(3) → sum(0). The deepest moment is inside sum(0), after its three `sw`. With the solution above (S = sp when main calls; 12 bytes per level):",
       "    address   content",
       "    S - 4     ra (into main)               frame of sum(345)",
       "    S - 8     main's s0",
       "    S - 12    main's s1",
       "    S - 16    ra (after the call in sum)   frame of sum(34)",
       "    S - 20    s0 of sum(345) = 5",
       "    S - 24    s1 = 10",
       "    S - 28    ra (after the call in sum)   frame of sum(3)",
       "    S - 32    s0 of sum(34) = 4",
       "    S - 36    s1 = 10",
       "    S - 40    ra (after the call in sum)   frame of sum(0)",
       "    S - 44    s0 of sum(3) = 3",
       "    S - 48    s1 = 10                       <- sp at maximum depth",
       "4 frames × 12 bytes = 48 bytes. The saved s0 values are the digits still waiting to be added: 5, 4, 3 (sum(0) itself never computes a digit). The real-life convention would keep sp 16-byte aligned (16 bytes per frame); the lab does not require it."
      ]
     },
     {
      "id": "0x01",
      "points": 1,
      "type": "value",
      "q": [
       "The processor has a 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-Back) with **forwarding and hazard detection**: a value can be forwarded to the Execute stage as soon as it is computed, so only an instruction that uses the result of a load immediately can still need a stall (it may enter Execute only after the load has finished Memory). Find the number of stall cycles and the total number of cycles for:",
       "    lw a0, 0(gp)",
       "    lw a1, 4(gp)",
       "    add a2, a0, a1",
       "    lw a3, 0(a2)",
       "    sub a4, a3, a0",
       "    sw a4, 8(gp)",
       "How many cycles would the same code take with stalls only (no forwarding)?"
      ],
      "fields": [
       {
        "label": "stall cycles (forwarding)",
        "answer": "2",
        "base": "dec"
       },
       {
        "label": "total cycles (forwarding)",
        "answer": "12",
        "base": "dec"
       },
       {
        "label": "total cycles (stalls only)",
        "answer": "18",
        "base": "dec"
       }
      ],
      "explain": [
       "Load-use pairs: lw a1 → add (a1 is needed in the very next instruction) and lw a3 → sub. Each costs one bubble: the consumer's E comes after the load's M. add → lw a3 (a2) and sub → sw (a4) are forwarded from E without stalls; a0 is ready long before sub.",
       "    cycle               1  2  3  4  5  6  7  8  9  10 11 12",
       "    lw a0, 0(gp)        F  D  E  M  W",
       "    lw a1, 4(gp)           F  D  E  M  W",
       "    add a2, a0, a1            F  D  S  E  M  W",
       "    lw a3, 0(a2)                 F  D  S  E  M  W",
       "    sub a4, a3, a0                  F  D  S  S  E  M  W",
       "    sw a4, 8(gp)                       F  D  S  S  E  M  W",
       "6 instructions without hazards would take 6 + 4 = 10 cycles; 2 stalls → **12**. (The S marks of lw a3 and sw are the bubble passing behind the stalled instruction, not extra stalls.)",
       "With stalls only, every consumer waits for the producer's W:",
       "    cycle               1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18",
       "    lw a0, 0(gp)        F  D  E  M  W",
       "    lw a1, 4(gp)           F  D  E  M  W",
       "    add a2, a0, a1            F  D  S  S  E  M  W",
       "    lw a3, 0(a2)                 F  D  S  S  S  S  E  M  W",
       "    sub a4, a3, a0                  F  D  S  S  S  S  S  S  E  M  W",
       "    sw a4, 8(gp)                       F  D  S  S  S  S  S  S  S  S  E  M  W",
       "add waits for lw a1 (W 6) → E 7; lw a3 for add (W 9) → E 10; sub for lw a3 (W 12) → E 13; sw for sub (W 15) → E 16, W **18**."
      ]
     },
     {
      "id": "0x02",
      "points": 1,
      "type": "value",
      "q": [
       "Consider the code below:",
       "    main:",
       "    loop:",
       "        addi a0, a0, 1",
       "        addi a1, a1, -1",
       "        bne a0, a1, loop",
       "Write in hex the encoding of `bne a0, a1, loop`, knowing that the opcode is 0x63, funct3 is 0x1 and the instruction is B-type: `imm[12|10:5] rs2 rs1 funct3 imm[4:1|11] opcode`. The offset is relative to the address of the bne itself. (a0 = x10, a1 = x11.)"
      ],
      "fields": [
       {
        "label": "encoding (hex)",
        "answer": "0xfeb51ce3",
        "base": "hex"
       }
      ],
      "explain": [
       "bne is at 0x8 and loop at 0x0, so the offset is **−8**. On 13 bits: 8 = 0000000001000 → two's complement 1111111111000.",
       "imm[12] = 1, imm[10:5] = 111111 → first field 1111111; imm[4:1] = 1100, imm[11] = 1 → field 11001.",
       "rs2 = a1 = 01011, rs1 = a0 = 01010, funct3 = 001, opcode = 1100011:",
       "    1111111 | 01011 | 01010 | 001 | 11001 | 1100011",
       "    1111 1110 1011 0101 0001 1100 1110 0011 = 0xFEB51CE3",
       "Checked with the simulator's assembler. imm[0] is not stored: branch targets are always even."
      ]
     }
    ]
   },
   {
    "title": "Part 0x02: general questions (3 points)",
    "questions": [
     {
      "id": "II.0x00",
      "points": 0.25,
      "type": "mc",
      "q": [
       "In RISC-V, `j label` and `jal x0, label` are the same instruction."
      ],
      "options": [
       "True",
       "False"
      ],
      "answer": 0,
      "explain": [
       "**True.** `j` is a pseudo-instruction for `jal x0, label`: the return address is written to x0, which ignores writes, so nothing is saved. (`jal label` alone means `jal ra, label`.)"
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x01",
      "points": 0.5,
      "type": "text",
      "q": [
       "In x86 you can write `movl $msg, %eax` to put the address of a label in a register in one instruction. Why does `la a0, msg` in RISC-V become two instructions, and what does `auipc` contribute?"
      ],
      "answer": [
       "An x86 instruction can carry a full 32-bit immediate (`b8` + 4 bytes). A RISC-V instruction is only 32 bits in total, so at most 20 bits of a constant fit in one instruction (U-type) and 12 in an I-type.",
       "`la a0, msg` = `auipc a0, %pcrel_hi(msg)` + `addi a0, a0, %pcrel_lo(msg)`: **auipc** adds the upper 20 bits (shifted left by 12) to the **pc** of the auipc itself, and the addi adds the low 12 bits. The address is computed relative to the pc, so the code works wherever it is loaded (position-independent)."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x02",
      "points": 0.5,
      "type": "text",
      "q": [
       "Given the following .data section:",
       "    .data",
       "        .asciz \"hi\"",
       "        .half 7",
       "Write **one** instruction that loads the value 7 from .data into register a1."
      ],
      "answer": [
       "**`lh a1, 3(gp)`**. `.asciz` adds the null terminator, so \"hi\" takes 3 bytes (h, i, 0) at offsets 0–2 and the half-word 7 starts at offset **3** (the assembler does not pad it).",
       "Common mistakes: offset 2 (forgetting the terminator of .asciz) and `lw` (reads 4 bytes: 7 plus whatever follows)."
      ],
      "explain": [
       "Checked in the simulator: `lh a1, 3(gp)` gives a1 = 7. Offset 3 is not a multiple of 2, a misaligned access that the lab's simulator (and Ripes) allow."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x03",
      "points": 0.75,
      "type": "value",
      "q": [
       "You want to test a procedure with the float value **−6.75**. What is its single-precision (32-bit) representation? Write it in hex."
      ],
      "fields": [
       {
        "label": "representation (hex)",
        "answer": "0xc0d80000",
        "base": "hex"
       }
      ],
      "explain": [
       "6.75 = 110.11 (binary) = 1.1011 × 2^2. Sign 1, exponent 2 + 127 = 129 = 10000001, mantissa (after the hidden 1) 1011000…",
       "    1 | 10000001 | 10110000000000000000000",
       "    1100 0000 1101 1000 0000 0000 0000 0000 = 0xC0D80000",
       "Checked in the simulator (`.float -6.75` is stored as 0xC0D80000)."
      ],
      "lab": "asm"
     },
     {
      "id": "II.0x04",
      "points": 0.25,
      "type": "mc",
      "q": [
       "Which of the following is a real RISC-V instruction and **not** a pseudo-instruction?"
      ],
      "options": [
       "li",
       "mv",
       "ret",
       "auipc",
       "j"
      ],
      "answer": 3,
      "explain": [
       "`auipc` is a real U-type instruction (opcode 0x17). `li` → addi or lui + addi, `mv rd, rs` → `addi rd, rs, 0`, `ret` → `jalr x0, ra, 0`, `j` → `jal x0, label`."
      ],
      "lab": "rv"
     },
     {
      "id": "II.0x05",
      "points": 0.75,
      "type": "value",
      "q": [
       "Below are two code fragments, x86 on the left and RISC-V on the right. In both, `main` is at address 0x00400000. What is the address of the instruction at label `et`? (In x86, `mov $imm32, %eax` and `call rel32` are both encoded as one opcode byte followed by 4 bytes.)",
       "    (x86)                     (RISC-V)",
       "    main:                     main:",
       "        movl $msg, %eax           la a0, msg",
       "        call f                    call f",
       "    et:                       et:",
       "        ret                       ret"
      ],
      "fields": [
       {
        "label": "et in x86",
        "answer": "0x0040000a",
        "base": "hex"
       },
       {
        "label": "et in RISC-V",
        "answer": "0x00400010",
        "base": "hex"
       }
      ],
      "explain": [
       "**x86:** `b8` + 4-byte address = 5 bytes, `e8` + 4-byte displacement = 5 bytes → et = 0x400000 + 10 = **0x40000A**.",
       "**RISC-V:** `la` and `call` are pseudo-instructions of **2 instructions each** (auipc + addi, auipc + jalr): 4 × 4 bytes → et = 0x400000 + 16 = **0x400010**.",
       "Checked: the RISC-V simulator places et at 16 bytes after main; an i386 assembler gives `b8 00 00 00 00` and `e8 xx xx xx xx`."
      ],
      "lab": "rv"
     }
    ]
   }
  ]
 },
 {
  "id": "p4",
  "title": "Practice colocviu 4 (2024 style)",
  "style": "2024",
  "minutes": 120,
  "total": 10,
  "intro": [
   "A new paper in the style of the January 2025 colocviu: x86 (6 points), RISC-V (3 points), performance and cache (1 point). Not an official paper; every answer was checked in the site's simulators.",
   "Topics: x86 listing of two procedures (counting elements at odd positions, then a float mean of squared deviations with the FPU), ModRM/immediate encodings, the stack of a nested call; RISC-V flags vs compare-and-branch, executing code placed in .data, an auipc chain, a broken frame; a stalls-only pipeline and a direct-mapped cache."
  ],
  "parts": [
   {
    "title": "Part 0x00: x86 (6 points)",
    "lab": "asm",
    "lead": [
     "You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, say which instructions helped you.",
     "    000011ad <f>:",
     "      11ad: 55                   push     %ebp",
     "      11ae: 89 e5                mov      %esp,%ebp",
     "      11b0: 83 ec 10             sub      $0x10,%esp",
     "      11b3: c7 45 fc 00 00 00 00 movl     $0x0,-0x4(%ebp)",
     "      11ba: c7 45 f8 01 00 00 00 movl     $0x1,-0x8(%ebp)",
     "      11c1: eb 1e                jmp      11e1 <f+0x34>",
     "      11c3: 8b 45 f8             mov      -0x8(%ebp),%eax",
     "      11c6: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
     "      11cd: 8b 45 08             mov      0x8(%ebp),%eax",
     "      11d0: 01 d0                add      %edx,%eax",
     "      11d2: 8b 00                mov      (%eax),%eax",
     "      11d4: 39 45 10             cmp      %eax,0x10(%ebp)",
     "      11d7: 7d 04                jge      11dd <f+0x30>",
     "      11d9: 83 45 fc 01          addl     $0x1,-0x4(%ebp)",
     "      11dd: 83 45 f8 02          addl     $0x2,-0x8(%ebp)",
     "      11e1: 8b 45 f8             mov      -0x8(%ebp),%eax",
     "      11e4: 3b 45 0c             cmp      0xc(%ebp),%eax",
     "      11e7: 7c da                jl       11c3 <f+0x16>",
     "      11e9: 8b 45 fc             mov      -0x4(%ebp),%eax",
     "      11ec: c9                   leave",
     "      11ed: c3                   ret",
     "    000011ee <g>:",
     "      11ee: 55                   push     %ebp",
     "      11ef: 89 e5                mov      %esp,%ebp",
     "      11f1: 53                   push     %ebx",
     "      11f2: 83 ec 14             sub      $0x14,%esp",
     "      11f5: 6a 00                push     $0x0",
     "      11f7: ff 75 0c             pushl    0xc(%ebp)",
     "      11fa: ff 75 08             pushl    0x8(%ebp)",
     "      11fd: e8 ab ff ff ff       call     11ad <f>",
     "      1202: 83 c4 0c             add      $0xc,%esp",
     "      1205: 89 45 f8             mov      %eax,-0x8(%ebp)",
     "      1208: d9 ee                fldz",
     "      120a: d9 5d f4             fstps    -0xc(%ebp)",
     "      120d: c7 45 f0 00 00 00 00 movl     $0x0,-0x10(%ebp)",
     "      1214: eb 26                jmp      123c <g+0x4e>",
     "      1216: 8b 45 f0             mov      -0x10(%ebp),%eax",
     "      1219: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
     "      1220: 8b 45 08             mov      0x8(%ebp),%eax",
     "      1223: 01 d0                add      %edx,%eax",
     "      1225: 8b 00                mov      (%eax),%eax",
     "      1227: 89 45 e8             mov      %eax,-0x18(%ebp)",
     "      122a: db 45 e8             fildl    -0x18(%ebp)",
     "      122d: d8 65 10             fsubs    0x10(%ebp)",
     "      1230: d8 c8                fmul     %st(0),%st",
     "      1232: d8 45 f4             fadds    -0xc(%ebp)",
     "      1235: d9 5d f4             fstps    -0xc(%ebp)",
     "      1238: 83 45 f0 01          addl     $0x1,-0x10(%ebp)",
     "      123c: 8b 45 f0             mov      -0x10(%ebp),%eax",
     "      123f: 3b 45 0c             cmp      0xc(%ebp),%eax",
     "      1242: 7c d2                jl       1216 <g+0x28>",
     "      1244: d9 45 f4             flds     -0xc(%ebp)",
     "      1247: da 75 0c             fidivl   0xc(%ebp)",
     "      124a: 8b 5d fc             mov      -0x4(%ebp),%ebx",
     "      124d: c9                   leave",
     "      124e: c3                   ret"
    ],
    "questions": [
     {
      "id": "a",
      "points": 0.75,
      "type": "text",
      "q": [
       "How many arguments does procedure `f` receive, and how did you find that number?"
      ],
      "answer": [
       "**3 arguments.** The largest positive offset from %ebp used in f is `0x10(%ebp)` (at 11d4), so the arguments are at 0x8, 0xc and 0x10.",
       "Confirmed by the caller: g pushes three values before `call 11ad <f>` (11f5–11fa: `$0x0`, `0xc(%ebp)`, `0x8(%ebp)`) and cleans up `add $0xc,%esp` (1202) = 12 bytes = 3 arguments."
      ]
     },
     {
      "id": "b",
      "points": 0.75,
      "type": "text",
      "q": [
       "What data type does `f` return, and what is the type of its first argument? How did you find them?"
      ],
      "answer": [
       "**Return:** the last write to %eax is `mov -0x4(%ebp),%eax` at 11e9; -0x4(%ebp) is only used by 32-bit instructions (`movl $0x0` at 11b3, `addl $0x1` at 11d9), so f returns a 32-bit integer (`.long` / int).",
       "**Argument 1:** 0x8(%ebp) is added to `4·i` (11c6–11d0, `lea 0x0(,%eax,4)`) and a 32-bit value is read from the result (`mov (%eax),%eax`, 11d2): it is the **address of an array of longs** (int *)."
      ]
     },
     {
      "id": "c",
      "points": 0.75,
      "type": "value",
      "q": [
       "While analysing the executable you notice the value `0x41460000` in `.data`. It is a **single-precision (float)** representation of a rational number. What number is it?"
      ],
      "fields": [
       {
        "label": "value (base 10)",
        "answer": "12.375",
        "base": "any"
       }
      ],
      "explain": [
       "0x41460000 = 0 | 10000010 | 10001100000000000000000. Positive; exponent 130 − 127 = 3.",
       "1.100011 × 2^3 = 1100.011 (binary) = 12 + 0.25 + 0.125 = **12.375** (checked: it is how the simulator stores `.float 12.375`)."
      ]
     },
     {
      "id": "d",
      "points": 0.75,
      "type": "text",
      "q": [
       "Look at the encodings `c7 45 f8 01 00 00 00` (`movl $0x1,-0x8(%ebp)`, 11ba) and `83 45 f8 02` (`addl $0x2,-0x8(%ebp)`, 11dd). What do the bytes `45` and `f8` mean? Why does the movl need 4 bytes for its constant and the addl only 1?"
      ],
      "answer": [
       "- `45` is the **ModRM** byte: mod = 01 (memory operand with an 8-bit displacement), reg = 000 (here part of the opcode: /0 = mov for c7, add for 83), r/m = 101 = %ebp. So the operand is `disp8(%ebp)`.",
       "- `f8` is that **8-bit displacement**, in two's complement: 0xf8 = −8 → -0x8(%ebp). (The same byte appears in every instruction that uses -0x8(%ebp): `8b 45 f8` at 11c3 and 11e1.)",
       "- `c7` is \"mov imm32 to r/m32\": its immediate is always **4 bytes**, little endian (`01 00 00 00` = 1). `83` is the short form of the arithmetic group (add/sub/cmp/… with an **8-bit immediate, sign-extended** to 32 bits), so small constants such as 2 take one byte (`02`). mov has no such short form."
      ],
      "explain": [
       "The other offsets follow the same rule: fc = −4, f4 = −12, f0 = −16, e8 = −24, 0c = +12, 10 = +16."
      ]
     },
     {
      "id": "e",
      "points": 0.5,
      "type": "text",
      "q": [
       "Procedure `f` contains a loop. Identify all its parts: the initialisation of the counter, the condition to stay in the loop, and the step. What does f compute?"
      ],
      "answer": [
       "The backward jump `jl 11c3` at 11e7 closes the loop; the counter is -0x8(%ebp).",
       "- init: `movl $0x1,-0x8(%ebp)` at 11ba → **i = 1** (the result -0x4(%ebp) starts at 0, 11b3);",
       "- condition: 11e1–11e7 `cmp 0xc(%ebp),%eax; jl` → stay while i < arg2;",
       "- step: `addl $0x2,-0x8(%ebp)` at 11dd → **i += 2**.",
       "Body: 11d4–11d7 `cmp %eax,0x10(%ebp); jge` skips the increment when arg3 ≥ v[i], so the count grows when **v[i] > arg3**.",
       "f counts the elements at **odd positions** (1, 3, 5, …) that are greater than x: `int f(int *v, int n, int x) { int c = 0; for (int i = 1; i < n; i += 2) if (v[i] > x) c++; return c; }`"
      ],
      "explain": [
       "For v = {3, −2, 5, 8, 1, 0}: f(v, 6, 0) = 1 (odd positions hold −2, 8, 0; only 8 > 0), f(v, 6, −5) = 3. Rebuilt program (%eax at et_exit):",
       "    .data",
       "    v: .long 3, -2, 5, 8, 1, 0",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x1,-0x8(%ebp)",
       "        jmp L2",
       "    L4:",
       "        mov -0x8(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        cmp %eax,0x10(%ebp)",
       "        jge L3",
       "        addl $0x1,-0x4(%ebp)",
       "    L3:",
       "        addl $0x2,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L4",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    g:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        push %ebx",
       "        sub $0x14,%esp",
       "        push $0x0",
       "        pushl 0xc(%ebp)",
       "        pushl 0x8(%ebp)",
       "        call f",
       "        add $0xc,%esp",
       "        mov %eax,-0x8(%ebp)",
       "        fldz",
       "        fstps -0xc(%ebp)",
       "        movl $0x0,-0x10(%ebp)",
       "        jmp L6",
       "    L7:",
       "        mov -0x10(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        mov %eax,-0x18(%ebp)",
       "        fildl -0x18(%ebp)",
       "        fsubs 0x10(%ebp)",
       "        fmul %st(0),%st",
       "        fadds -0xc(%ebp)",
       "        fstps -0xc(%ebp)",
       "        addl $0x1,-0x10(%ebp)",
       "    L6:",
       "        mov -0x10(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L7",
       "        flds -0xc(%ebp)",
       "        fidivl 0xc(%ebp)",
       "        mov -0x4(%ebp),%ebx",
       "        leave",
       "        ret",
       "    main:",
       "        push $0",
       "        push $6",
       "        push $v",
       "        call f",
       "        add $12, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "f",
      "points": 1,
      "type": "text",
      "q": [
       "Now analyse procedure `g`. `fsubs op` does st(0) := st(0) − op, `fmul %st(0),%st` multiplies st(0) by itself, `fadds op` does st(0) := st(0) + op and `fidivl op` does st(0) := st(0) / op where op is an **integer** in memory. Identify the loop and what g computes. Is the result of the call to f used?"
      ],
      "answer": [
       "The loop is closed by `jl 1216` at 1242. Counter -0x10(%ebp): 0 at 120d, `addl $0x1` at 1238, stay while i < arg2 (123c–1242) → `for (i = 0; i < n; i++)`.",
       "1216–1225 load v[i] (arg1 is an array of longs); 1227 stores it in the temporary -0x18(%ebp) so that 122a `fildl` can convert it to float. 122d subtracts arg3 (a float, w), 1230 squares, 1232 adds the running sum -0xc(%ebp) (0.0 from `fldz; fstps` at 1208–120a), 1235 stores it back.",
       "After the loop, 1244–1247: sum / n (`fidivl 0xc(%ebp)` divides by the integer n). The result stays in st(0), where floats are returned.",
       "So g computes the **mean of the squared deviations from w**: g = ((v[0] − w)² + … + (v[n−1] − w)²) / n (the variance of v if w is the mean).",
       "The result of f(v, n, 0) is stored in -0x8(%ebp) (1205) but **never used** afterwards."
      ],
      "explain": [
       "Checked: for v = {3, −2, 5, 8, 1, 0}, w = 2.5 the squares are 0.25, 20.25, 6.25, 30.25, 2.25, 6.25 → 65.5 / 6 = 10.916667, and the rebuilt program prints `g = 10.916667`:",
       "    .data",
       "    v: .long 3, -2, 5, 8, 1, 0",
       "    w: .float 2.5",
       "    res: .space 4",
       "    fmt: .asciz \"g = %f\\n\"",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x1,-0x8(%ebp)",
       "        jmp L2",
       "    L4:",
       "        mov -0x8(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        cmp %eax,0x10(%ebp)",
       "        jge L3",
       "        addl $0x1,-0x4(%ebp)",
       "    L3:",
       "        addl $0x2,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L4",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    g:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        push %ebx",
       "        sub $0x14,%esp",
       "        push $0x0",
       "        pushl 0xc(%ebp)",
       "        pushl 0x8(%ebp)",
       "        call f",
       "        add $0xc,%esp",
       "        mov %eax,-0x8(%ebp)",
       "        fldz",
       "        fstps -0xc(%ebp)",
       "        movl $0x0,-0x10(%ebp)",
       "        jmp L6",
       "    L7:",
       "        mov -0x10(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        mov %eax,-0x18(%ebp)",
       "        fildl -0x18(%ebp)",
       "        fsubs 0x10(%ebp)",
       "        fmul %st(0),%st",
       "        fadds -0xc(%ebp)",
       "        fstps -0xc(%ebp)",
       "        addl $0x1,-0x10(%ebp)",
       "    L6:",
       "        mov -0x10(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L7",
       "        flds -0xc(%ebp)",
       "        fidivl 0xc(%ebp)",
       "        mov -0x4(%ebp),%ebx",
       "        leave",
       "        ret",
       "    main:",
       "        pushl w",
       "        push $6",
       "        push $v",
       "        call g",
       "        add $12, %esp",
       "        fstps res",
       "        sub $12, %esp",
       "        movl $fmt, 0(%esp)",
       "        flds res",
       "        fstpl 4(%esp)",
       "        call printf",
       "        add $12, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "g",
      "points": 0.5,
      "type": "text",
      "q": [
       "Rewrite the FPU-stack instructions of procedure `g` at addresses 122a–1235 with SIMD (SSE) instructions."
      ],
      "answer": [
       "    cvtsi2ss -0x18(%ebp), %xmm0    # 122a: int v[i] -> float",
       "    subss 0x10(%ebp), %xmm0        # 122d: - w",
       "    mulss %xmm0, %xmm0             # 1230: squared",
       "    addss -0xc(%ebp), %xmm0        # 1232: + running sum",
       "    movss %xmm0, -0xc(%ebp)        # 1235: store the sum",
       "Any equivalent sequence is accepted (e.g. loading the sum into %xmm1 first)."
      ],
      "explain": [
       "Checked in the simulator with sum = 3.0, v[i] = 7, w = 2.5: both versions give 3 + 4.5² = 23.25.",
       "    .data",
       "    fmt: .asciz \"fpu=%f sse=%f\\n\"",
       "    .text",
       "    .global main",
       "    main:",
       "        push %ebp",
       "        mov %esp, %ebp",
       "        sub $0x40, %esp",
       "        movl $0x40200000, 0x10(%ebp)   # w = 2.5",
       "        movl $0x40400000, -0xc(%ebp)   # running sum = 3.0",
       "        movl $7, -0x18(%ebp)           # v[i] = 7",
       "        # FPU original (122a-1235), result in -0x20",
       "        flds -0xc(%ebp)",
       "        fstps -0x20(%ebp)",
       "        fildl -0x18(%ebp)",
       "        fsubs 0x10(%ebp)",
       "        fmul %st(0),%st",
       "        fadds -0x20(%ebp)",
       "        fstps -0x20(%ebp)",
       "        # SSE version, result in -0xc",
       "        cvtsi2ss -0x18(%ebp), %xmm0",
       "        subss 0x10(%ebp), %xmm0",
       "        mulss %xmm0, %xmm0",
       "        addss -0xc(%ebp), %xmm0",
       "        movss %xmm0, -0xc(%ebp)",
       "        sub $20, %esp",
       "        movl $fmt, 0(%esp)",
       "        flds -0x20(%ebp)",
       "        fstpl 4(%esp)",
       "        flds -0xc(%ebp)",
       "        fstpl 12(%esp)",
       "        call printf",
       "        add $20, %esp",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "h",
      "points": 1,
      "type": "text",
      "q": [
       "At address 11fd, g makes a nested call to f. Draw the stack at the moment it is deepest, starting with the arguments received by g."
      ],
      "answer": [
       "From high addresses (top) to low addresses:",
       "    arg3 of g: w (float)             <- 0x10(%ebp_g)",
       "    arg2 of g: n                     <- 0xc(%ebp_g)",
       "    arg1 of g: v                     <- 0x8(%ebp_g)",
       "    return address of g (into its caller)",
       "    saved %ebp of g's caller         <- %ebp_g",
       "    saved %ebx                       <- -0x4(%ebp_g)",
       "    5 local slots of g (sub $0x14): -0x8 result of f, -0xc float sum, -0x10 i, -0x14 unused, -0x18 temp",
       "    0x0   (arg3 of f)",
       "    n     (arg2 of f)",
       "    v     (arg1 of f)",
       "    return address 0x1202 (back into g)",
       "    saved %ebp of g                  <- %ebp_f",
       "    4 local slots of f (sub $0x10): -0x4 count, -0x8 i, -0xc, -0x10   <- %esp",
       "The deepest point is inside f, after its `sub $0x10,%esp` (f calls nothing). The arguments of f are pushed right to left, so v is closest to the return address."
      ]
     }
    ]
   },
   {
    "title": "Part 0x01: RISC-V (3 points)",
    "lab": "rv",
    "questions": [
     {
      "id": "a",
      "points": 0.75,
      "type": "text",
      "q": [
       "x86 has a flags register (EFLAGS) set by `cmp`, `sub`, `test`… and read by `jl`, `je`, …; RISC-V has none. How does RISC-V make conditional jumps and comparisons without flags, and what is the advantage?"
      ],
      "answer": [
       "RISC-V **compares inside the branch**: `beq/bne/blt/bge/bltu/bgeu rs1, rs2, label` compare two registers and jump in one instruction. To keep a comparison result, `slt/sltu/slti` write 0 or 1 into an ordinary register.",
       "Advantages: no hidden state shared between instructions (an x86 `add` placed between `cmp` and `jl` would destroy the flags), fewer dependences for the pipeline and for out-of-order execution, and a simpler ISA (every instruction writes at most one register). x86 needs two instructions (cmp + jcc) and an implicit dependence through EFLAGS."
      ]
     },
     {
      "id": "b",
      "points": 0.75,
      "type": "text",
      "q": [
       "Consider a minimal RISC-V processor (RV32I) with no protection mechanism. What does the program below print? Describe every step (how the registers change).",
       "    .data",
       "    x: .long 0x00a50513, 0x00008067",
       "    .text",
       "    .global main",
       "    main:",
       "        li a0, 5",
       "        la t0, x",
       "        jalr ra, t0, 0",
       "        li a7, 1",
       "        ecall",
       "        li a7, 10",
       "        ecall"
      ],
      "answer": [
       "1. `li a0, 5`: a0 = 5.",
       "2. `la t0, x` (auipc + addi): t0 = 0x10000000, the address of x in .data.",
       "3. `jalr ra, t0, 0`: ra = pc + 4 = 0x10 (the address of `li a7, 1`), pc = 0x10000000: execution continues **in .data**; nothing forbids it.",
       "4. The word 0x00a50513 is decoded: opcode 0x13 (OP-IMM), rd = 10 (a0), funct3 = 0 (addi), rs1 = 10 (a0), imm = 0x00a = 10 → `addi a0, a0, 10`: a0 = 15.",
       "5. The next word 0x00008067: opcode 0x67 (JALR), rd = 0, rs1 = 1 (ra), imm = 0 → `jalr x0, ra, 0` = **`ret`**: pc = ra = 0x10, back in main.",
       "6. `li a7, 1; ecall` prints a0: the program prints **15**, then exits normally (`li a7, 10; ecall`)."
      ],
      "explain": [
       "Checked in the simulator: the output is `15`. Compare with the 2024 paper, where the code in .data had no `ret` and the processor crashed on the zero word after it."
      ],
      "code": ".data\nx: .long 0x00a50513, 0x00008067\n.text\n.global main\nmain:\n    li a0, 5\n    la t0, x\n    jalr ra, t0, 0\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall"
     },
     {
      "id": "c",
      "points": 0.75,
      "type": "value",
      "q": [
       "What values are in `a0` and `a1` after the following instructions, knowing that `pc` is initially 0? Show the effect of each instruction. Give the values in hex.",
       "    auipc a0, 0x1",
       "    addi a0, a0, -4",
       "    auipc a1, 0",
       "    sub a0, a0, a1",
       "    slli a0, a0, 4"
      ],
      "fields": [
       {
        "label": "a0 after line 1",
        "answer": "0x1000",
        "base": "hex"
       },
       {
        "label": "a0 after line 2",
        "answer": "0xffc",
        "base": "hex"
       },
       {
        "label": "a1 after line 3",
        "answer": "0x8",
        "base": "hex"
       },
       {
        "label": "a0 at the end",
        "answer": "0xff40",
        "base": "hex"
       }
      ],
      "explain": [
       "`auipc rd, imm` = pc + (imm << 12); the instructions are at pc 0, 4, 8, 12, 16.",
       "1. pc = 0: a0 = 0 + 0x1000 = 0x1000.",
       "2. a0 = 0x1000 − 4 = 0xFFC.",
       "3. pc = 8: a1 = 8 + 0 = 0x8 (`auipc a1, 0` reads the pc itself).",
       "4. a0 = 0xFFC − 8 = 0xFF4.",
       "5. a0 = 0xFF4 << 4 = **0xFF40**. (Checked in the simulator.)"
      ]
     },
     {
      "id": "d",
      "points": 0.75,
      "type": "text",
      "q": [
       "Here is a procedure, called from main with `call proc`. What happens when it returns? Fix it.",
       "    proc:",
       "        addi sp, sp, -8",
       "        sw ra, 0(sp)",
       "        sw s0, 4(sp)",
       "        li s0, 9",
       "        lw ra, 4(sp)",
       "        lw s0, 0(sp)",
       "        addi sp, sp, 8",
       "        ret"
      ],
      "answer": [
       "The registers are stored at one place and loaded from the other: ra was saved at 0(sp) and s0 at 4(sp), but the restore reads **ra from 4(sp)** (main's old s0) and **s0 from 0(sp)** (the return address).",
       "So `ret` (= `jalr x0, ra, 0`) jumps to the address held in main's s0, i.e. to some arbitrary value, and main's s0 is lost (it now holds the return address). The program crashes or runs garbage; in the simulator, with s0 = 0x1234 in main, ret jumps to 0x1234: illegal instruction.",
       "Fix: restore from the same offsets: `lw ra, 0(sp)` and `lw s0, 4(sp)` (the order of the two loads does not matter, only the offsets)."
      ],
      "explain": [
       "Program used to check it:",
       "    .text",
       "    .global main",
       "    main:",
       "        li s0, 0x1234",
       "        call proc",
       "        li a7, 10",
       "        ecall",
       "    proc:",
       "        addi sp, sp, -8",
       "        sw ra, 0(sp)",
       "        sw s0, 4(sp)",
       "        li s0, 9",
       "        lw ra, 4(sp)",
       "        lw s0, 0(sp)",
       "        addi sp, sp, 8",
       "        ret"
      ]
     }
    ]
   },
   {
    "title": "Part 0x02: performance and cache (1 point)",
    "lab": "rv",
    "questions": [
     {
      "id": "II.a",
      "points": 0.5,
      "type": "value",
      "q": [
       "A processor has a 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-back). Consider the sequence:",
       "    lw a1, 0(a0)",
       "    slli a2, a1, 2",
       "    add a3, a2, a0",
       "    sw a3, 4(a0)",
       "Identify the data hazards and their type. We use stalls to solve them (the instruction it depends on must finish write-back before the current instruction can enter execute). How many cycles does the whole sequence take?"
      ],
      "fields": [
       {
        "label": "number of data hazards",
        "answer": "3",
        "base": "dec"
       },
       {
        "label": "total cycles",
        "answer": "14",
        "base": "dec"
       }
      ],
      "explain": [
       "Three RAW (read after write) hazards, a chain: slli reads a1 (lw), add reads a2 (slli), sw reads a3 (add). a0 is never written, so it causes none.",
       "    cycle               1  2  3  4  5  6  7  8  9  10 11 12 13 14",
       "    lw a1, 0(a0)        F  D  E  M  W",
       "    slli a2, a1, 2         F  D  S  S  E  M  W",
       "    add a3, a2, a0            F  D  S  S  S  S  E  M  W",
       "    sw a3, 4(a0)                 F  D  S  S  S  S  S  S  E  M  W",
       "Each consumer's E comes right after its producer's W: slli E 6, add E 9, sw E 12, W **14**."
      ]
     },
     {
      "id": "II.b",
      "points": 0.5,
      "type": "value",
      "q": [
       "A system has a main memory of 2^24 bytes and a cache with a total capacity of 32 KB, with a block size of 32 bytes. Compute the number of blocks in main memory and the number of lines in the cache. With a direct-mapped scheme, where will address **0x5A3C7E** be placed in the cache?"
      ],
      "fields": [
       {
        "label": "blocks in main memory",
        "answer": "524288",
        "base": "dec"
       },
       {
        "label": "cache lines",
        "answer": "1024",
        "base": "dec"
       },
       {
        "label": "cache line (index)",
        "answer": "483",
        "base": "dec"
       },
       {
        "label": "offset in the line",
        "answer": "0x1e",
        "base": "hex"
       },
       {
        "label": "tag (decimal)",
        "answer": "180",
        "base": "dec"
       }
      ],
      "explain": [
       "Blocks: 2^24 / 2^5 = 2^19 = **524288**. Lines: 32 KB / 32 B = 2^15 / 2^5 = 2^10 = **1024**.",
       "Address (24 bits): offset 5 bits, index 10 bits, tag 24 − 15 = 9 bits.",
       "    0x5A3C7E = 0101 1010 0011 1100 0111 1110",
       "             = 010110100 | 0111100011 | 11110",
       "Tag 010110100 = **180**, index 0111100011 = **483**, offset 11110 = **0x1E** (byte 30 of the block)."
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "p5",
  "title": "Practice colocviu 5 (2024 style)",
  "style": "2024",
  "minutes": 120,
  "total": 10,
  "intro": [
   "A new paper in the style of the January 2025 colocviu: x86 (6 points), RISC-V (3 points), performance and cache (1 point). Not an official paper; every answer was checked in the site's simulators.",
   "Topics: x86 listing on a matrix (row sums with imul) and a float Horner evaluation that calls f in a loop, relative call encoding, float encoding, the stack of the nested call; RISC-V x0 and pseudo-instructions, decoding words, an auipc/branch chain, a return address kept in a temporary register; CPI with a new instruction and reverse cache mapping."
  ],
  "parts": [
   {
    "title": "Part 0x00: x86 (6 points)",
    "lab": "asm",
    "lead": [
     "You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, say which instructions helped you.",
     "    00001199 <f>:",
     "      1199: 55                   push     %ebp",
     "      119a: 89 e5                mov      %esp,%ebp",
     "      119c: 83 ec 10             sub      $0x10,%esp",
     "      119f: c7 45 fc 00 00 00 00 movl     $0x0,-0x4(%ebp)",
     "      11a6: c7 45 f8 00 00 00 00 movl     $0x0,-0x8(%ebp)",
     "      11ad: eb 23                jmp      11d2 <f+0x39>",
     "      11af: 8b 45 10             mov      0x10(%ebp),%eax",
     "      11b2: 0f af 45 0c          imul     0xc(%ebp),%eax",
     "      11b6: 89 c2                mov      %eax,%edx",
     "      11b8: 8b 45 f8             mov      -0x8(%ebp),%eax",
     "      11bb: 01 d0                add      %edx,%eax",
     "      11bd: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
     "      11c4: 8b 45 08             mov      0x8(%ebp),%eax",
     "      11c7: 01 d0                add      %edx,%eax",
     "      11c9: 8b 00                mov      (%eax),%eax",
     "      11cb: 01 45 fc             add      %eax,-0x4(%ebp)",
     "      11ce: 83 45 f8 01          addl     $0x1,-0x8(%ebp)",
     "      11d2: 8b 45 f8             mov      -0x8(%ebp),%eax",
     "      11d5: 3b 45 0c             cmp      0xc(%ebp),%eax",
     "      11d8: 7c d5                jl       11af <f+0x16>",
     "      11da: 8b 45 fc             mov      -0x4(%ebp),%eax",
     "      11dd: c9                   leave",
     "      11de: c3                   ret",
     "    000011df <g>:",
     "      11df: 55                   push     %ebp",
     "      11e0: 89 e5                mov      %esp,%ebp",
     "      11e2: 83 ec 18             sub      $0x18,%esp",
     "      11e5: d9 ee                fldz",
     "      11e7: d9 5d f4             fstps    -0xc(%ebp)",
     "      11ea: c7 45 f0 00 00 00 00 movl     $0x0,-0x10(%ebp)",
     "      11f1: eb 26                jmp      1219 <g+0x3a>",
     "      11f3: ff 75 f0             pushl    -0x10(%ebp)",
     "      11f6: ff 75 0c             pushl    0xc(%ebp)",
     "      11f9: ff 75 08             pushl    0x8(%ebp)",
     "      11fc: e8 98 ff ff ff       call     1199 <f>",
     "      1201: 83 c4 0c             add      $0xc,%esp",
     "      1204: 89 45 ec             mov      %eax,-0x14(%ebp)",
     "      1207: d9 45 f4             flds     -0xc(%ebp)",
     "      120a: d8 4d 10             fmuls    0x10(%ebp)",
     "      120d: db 45 ec             fildl    -0x14(%ebp)",
     "      1210: de c1                faddp    %st,%st(1)",
     "      1212: d9 5d f4             fstps    -0xc(%ebp)",
     "      1215: 83 45 f0 01          addl     $0x1,-0x10(%ebp)",
     "      1219: 8b 45 f0             mov      -0x10(%ebp),%eax",
     "      121c: 3b 45 0c             cmp      0xc(%ebp),%eax",
     "      121f: 7c d2                jl       11f3 <g+0x14>",
     "      1221: d9 45 f4             flds     -0xc(%ebp)",
     "      1224: c9                   leave",
     "      1225: c3                   ret"
    ],
    "questions": [
     {
      "id": "a",
      "points": 0.75,
      "type": "text",
      "q": [
       "How many arguments does procedure `f` receive, and how did you find that number?"
      ],
      "answer": [
       "**3 arguments**: 0x8(%ebp) (11c4), 0xc(%ebp) (11b2, 11d5) and 0x10(%ebp) (11af); 0x10 is the largest positive offset.",
       "Also from the caller: g pushes 3 values before `call 1199 <f>` (11f3–11f9) and removes them with `add $0xc,%esp` (1201) = 12 bytes."
      ]
     },
     {
      "id": "b",
      "points": 0.75,
      "type": "text",
      "q": [
       "What data type does `f` return, and how did you find it? What does `imul 0xc(%ebp),%eax` at 11b2 compute, given what is in %eax at that moment?"
      ],
      "answer": [
       "%eax is last written at 11da from -0x4(%ebp), a local used only by 32-bit instructions (`movl $0x0` at 119f, `add %eax,-0x4(%ebp)` at 11cb): f returns a **32-bit integer** (int / .long).",
       "At 11af %eax = arg3; `imul 0xc(%ebp),%eax` multiplies it by arg2 (signed, 32-bit result): eax = **arg3 · arg2**. Then 11b6–11bb add the counter -0x8(%ebp): eax = arg3·arg2 + j, the index of an element of a matrix with arg2 columns stored row by row."
      ]
     },
     {
      "id": "c",
      "points": 0.75,
      "type": "value",
      "q": [
       "You want to test g with the float value **−0.375** for its third argument. What is its single-precision (32-bit) representation? Write it in hex."
      ],
      "fields": [
       {
        "label": "representation (hex)",
        "answer": "0xbec00000",
        "base": "hex"
       }
      ],
      "explain": [
       "0.375 = 0.011 (binary) = 1.1 × 2^−2. Sign 1, exponent −2 + 127 = 125 = 01111101, mantissa 1000…",
       "    1 | 01111101 | 10000000000000000000000",
       "    1011 1110 1100 0000 0000 0000 0000 0000 = 0xBEC00000",
       "Checked: the simulator stores `.float -0.375` as 0xBEC00000."
      ]
     },
     {
      "id": "d",
      "points": 0.75,
      "type": "text",
      "q": [
       "The call at address 11fc is encoded `e8 98 ff ff ff`. Explain how the processor finds the address of f (1199) from these bytes. What would change in these bytes if the whole program were loaded at another address?"
      ],
      "answer": [
       "`e8` is the opcode of a **relative** call; the next 4 bytes are a signed 32-bit displacement in little endian: `98 ff ff ff` = 0xffffff98 = −104 = −0x68.",
       "The displacement is added to the address of the **next** instruction (the return address, the value of %eip after fetching the call): 0x1201 − 0x68 = **0x1199**, the start of f. The call also pushes 0x1201 as the return address.",
       "Nothing changes: the displacement only depends on the **distance** between the call and f, which stays the same when the program moves (position-independent code). That is why this executable (addresses like 0x1199) can be loaded anywhere."
      ]
     },
     {
      "id": "e",
      "points": 0.5,
      "type": "text",
      "q": [
       "Procedure `f` contains a loop. Identify all its parts: counter initialisation, the condition to stay in the loop, and the step. What does f compute?"
      ],
      "answer": [
       "Backward jump `jl 11af` at 11d8; counter -0x8(%ebp) = j.",
       "- init: `movl $0x0,-0x8(%ebp)` at 11a6 → j = 0 (the sum -0x4(%ebp) also starts at 0, 119f);",
       "- condition: 11d2–11d8 → stay while j < arg2;",
       "- step: `addl $0x1,-0x8(%ebp)` at 11ce → j++.",
       "Body: sum += arg1[arg3·arg2 + j] (11af–11cb, elements of 4 bytes). With arg1 = a matrix of n × n longs stored row by row, arg2 = n and arg3 = r, f returns the **sum of row r**:",
       "    int f(int *m, int n, int r) { int s = 0; for (int j = 0; j < n; j++) s += m[r * n + j]; return s; }"
      ],
      "explain": [
       "For m = {1, 2, 3; 4, 5, 6; 7, 8, 9}: f(m, 3, 1) = 4 + 5 + 6 = 15, f(m, 3, 2) = 24. Rebuilt program (%eax at et_exit):",
       "    .data",
       "    m: .long 1, 2, 3, 4, 5, 6, 7, 8, 9",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x0,-0x8(%ebp)",
       "        jmp L2",
       "    L3:",
       "        mov 0x10(%ebp),%eax",
       "        imul 0xc(%ebp),%eax",
       "        mov %eax,%edx",
       "        mov -0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        add %eax,-0x4(%ebp)",
       "        addl $0x1,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L3",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    g:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x18,%esp",
       "        fldz",
       "        fstps -0xc(%ebp)",
       "        movl $0x0,-0x10(%ebp)",
       "        jmp L5",
       "    L6:",
       "        pushl -0x10(%ebp)",
       "        pushl 0xc(%ebp)",
       "        pushl 0x8(%ebp)",
       "        call f",
       "        add $0xc,%esp",
       "        mov %eax,-0x14(%ebp)",
       "        flds -0xc(%ebp)",
       "        fmuls 0x10(%ebp)",
       "        fildl -0x14(%ebp)",
       "        faddp %st,%st(1)",
       "        fstps -0xc(%ebp)",
       "        addl $0x1,-0x10(%ebp)",
       "    L5:",
       "        mov -0x10(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L6",
       "        flds -0xc(%ebp)",
       "        leave",
       "        ret",
       "    main:",
       "        push $1",
       "        push $3",
       "        push $m",
       "        call f",
       "        add $12, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "f",
      "points": 1,
      "type": "text",
      "q": [
       "Now analyse procedure `g`. `fmuls op` does st(0) := st(0) · op (op a float in memory), `fildl op` pushes the integer op converted to float, `faddp %st, %st(1)` does st(1) := st(1) + st(0) and pops. Identify the loop and what g computes. Give g(m, 3, 10) for the matrix m = {1, 2, 3; 4, 5, 6; 7, 8, 9}."
      ],
      "answer": [
       "Loop closed by `jl 11f3` at 121f; counter i = -0x10(%ebp), 0 at 11ea, +1 at 1215, while i < arg2 → `for (i = 0; i < n; i++)`.",
       "Each iteration calls f(arg1, arg2, i) (11f3–11fc, pushed right to left), i.e. the sum of row i, and stores it in -0x14(%ebp). Then 1207–1212: s = s · w + rowsum(i), where s = -0xc(%ebp) starts at 0.0 (11e5–11e7) and w = arg3 is a float. The result is returned in st(0) (1221).",
       "So g evaluates, with **Horner's scheme**, the polynomial whose coefficients are the row sums: g = r0·w^(n−1) + r1·w^(n−2) + … + r(n−1).",
       "For the example the row sums are 6, 15, 24: g(m, 3, 10) = 6·100 + 15·10 + 24 = **774** (and g(m, 3, 0.5) = (6·0.5 + 15)·0.5 + 24 = 33)."
      ],
      "explain": [
       "Checked: the rebuilt program prints `g = 774.000000`:",
       "    .data",
       "    m: .long 1, 2, 3, 4, 5, 6, 7, 8, 9",
       "    w: .float 10",
       "    res: .space 4",
       "    fmt: .asciz \"g = %f\\n\"",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x0,-0x8(%ebp)",
       "        jmp L2",
       "    L3:",
       "        mov 0x10(%ebp),%eax",
       "        imul 0xc(%ebp),%eax",
       "        mov %eax,%edx",
       "        mov -0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        add %eax,-0x4(%ebp)",
       "        addl $0x1,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L3",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    g:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x18,%esp",
       "        fldz",
       "        fstps -0xc(%ebp)",
       "        movl $0x0,-0x10(%ebp)",
       "        jmp L5",
       "    L6:",
       "        pushl -0x10(%ebp)",
       "        pushl 0xc(%ebp)",
       "        pushl 0x8(%ebp)",
       "        call f",
       "        add $0xc,%esp",
       "        mov %eax,-0x14(%ebp)",
       "        flds -0xc(%ebp)",
       "        fmuls 0x10(%ebp)",
       "        fildl -0x14(%ebp)",
       "        faddp %st,%st(1)",
       "        fstps -0xc(%ebp)",
       "        addl $0x1,-0x10(%ebp)",
       "    L5:",
       "        mov -0x10(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L6",
       "        flds -0xc(%ebp)",
       "        leave",
       "        ret",
       "    main:",
       "        pushl w",
       "        push $3",
       "        push $m",
       "        call g",
       "        add $12, %esp",
       "        fstps res",
       "        sub $12, %esp",
       "        movl $fmt, 0(%esp)",
       "        flds res",
       "        fstpl 4(%esp)",
       "        call printf",
       "        add $12, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "g",
      "points": 0.5,
      "type": "text",
      "q": [
       "Rewrite the FPU-stack instructions of procedure `g` at addresses 1207–1212 with SIMD (SSE) instructions."
      ],
      "answer": [
       "    movss -0xc(%ebp), %xmm0        # 1207: s",
       "    mulss 0x10(%ebp), %xmm0        # 120a: s * w",
       "    cvtsi2ss -0x14(%ebp), %xmm1    # 120d: the row sum as a float",
       "    addss %xmm1, %xmm0             # 1210: s * w + rowsum",
       "    movss %xmm0, -0xc(%ebp)        # 1212: store s",
       "Any equivalent sequence is accepted."
      ],
      "explain": [
       "Checked with s = 5.0, w = 2.0, row sum 6: both versions give 16.0.",
       "    .data",
       "    fmt: .asciz \"fpu=%f sse=%f\\n\"",
       "    .text",
       "    .global main",
       "    main:",
       "        push %ebp",
       "        mov %esp, %ebp",
       "        sub $0x40, %esp",
       "        movl $0x40000000, 0x10(%ebp)   # w = 2.0",
       "        movl $0x40a00000, -0xc(%ebp)   # s = 5.0",
       "        movl $6, -0x14(%ebp)           # f(...) = 6",
       "        # FPU original (1207-1212), result in -0x20",
       "        flds -0xc(%ebp)",
       "        fmuls 0x10(%ebp)",
       "        fildl -0x14(%ebp)",
       "        faddp %st,%st(1)",
       "        fstps -0x20(%ebp)",
       "        # SSE version, result in -0xc",
       "        movss -0xc(%ebp), %xmm0",
       "        mulss 0x10(%ebp), %xmm0",
       "        cvtsi2ss -0x14(%ebp), %xmm1",
       "        addss %xmm1, %xmm0",
       "        movss %xmm0, -0xc(%ebp)",
       "        sub $20, %esp",
       "        movl $fmt, 0(%esp)",
       "        flds -0x20(%ebp)",
       "        fstpl 4(%esp)",
       "        flds -0xc(%ebp)",
       "        fstpl 12(%esp)",
       "        call printf",
       "        add $20, %esp",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "h",
      "points": 1,
      "type": "text",
      "q": [
       "At address 11fc, g calls f. Draw the stack at the moment it is deepest, starting with the arguments received by g."
      ],
      "answer": [
       "From high addresses (top) to low addresses:",
       "    arg3 of g: w (float)             <- 0x10(%ebp_g)",
       "    arg2 of g: n                     <- 0xc(%ebp_g)",
       "    arg1 of g: m                     <- 0x8(%ebp_g)",
       "    return address of g",
       "    saved %ebp of g's caller         <- %ebp_g",
       "    6 local slots of g (sub $0x18): -0x4, -0x8 unused, -0xc s (float), -0x10 i, -0x14 row sum, -0x18 unused",
       "    i     (arg3 of f)",
       "    n     (arg2 of f)",
       "    m     (arg1 of f)",
       "    return address 0x1201 (back into g)",
       "    saved %ebp of g                  <- %ebp_f",
       "    4 local slots of f (sub $0x10): -0x4 sum, -0x8 j, -0xc, -0x10   <- %esp",
       "The call is inside the loop, but every iteration pushes the same three arguments and removes them afterwards, so the maximum depth is the same in each iteration (only the value of the argument i differs)."
      ]
     }
    ]
   },
   {
    "title": "Part 0x01: RISC-V (3 points)",
    "lab": "rv",
    "questions": [
     {
      "id": "a",
      "points": 0.75,
      "type": "text",
      "q": [
       "Register x0 is hard-wired to 0 in RISC-V (writes to it are ignored). Why is that useful? Give at least 3 pseudo-instructions that are implemented with x0."
      ],
      "answer": [
       "A constant 0 is needed all the time (comparisons with 0, copies, clearing), and having it in a register means the ISA needs **fewer instructions**: many operations become special cases of existing ones. Writing to x0 is also a way to **discard** a result.",
       "Examples: `li rd, 5` = `addi rd, x0, 5` · `nop` = `addi x0, x0, 0` · `j label` = `jal x0, label` (the return address is thrown away) · `ret` = `jalr x0, ra, 0` · `beqz rs, l` = `beq rs, x0, l` · `neg rd, rs` = `sub rd, x0, rs` · `snez rd, rs` = `sltu rd, x0, rs`.",
       "Any 3 correct ones that really use x0 (li, nop, j, ret, beqz/bnez/bltz…, neg, snez…) get the points."
      ]
     },
     {
      "id": "b",
      "points": 0.75,
      "type": "value",
      "q": [
       "While inspecting the .text section of a RISC-V program, you find three consecutive words: `0xfff00513`, `0x00151593`, `0x0015d613`. Decode them (write each as an instruction) and give the value of a2 after they run. Each one is an I-type instruction with opcode 0x13 (funct3: 000 = addi, 001 = slli, 101 = srli)."
      ],
      "fields": [
       {
        "label": "word 1",
        "answer": "addi a0, zero, -1",
        "base": "any"
       },
       {
        "label": "word 2",
        "answer": "slli a1, a0, 1",
        "base": "any"
       },
       {
        "label": "word 3",
        "answer": "srli a2, a1, 1",
        "base": "any"
       },
       {
        "label": "a2 (hex)",
        "answer": "0x7fffffff",
        "base": "hex"
       }
      ],
      "explain": [
       "I-type: imm[11:0] | rs1 | funct3 | rd | opcode.",
       "- 0xfff00513: imm = 0xfff = −1, rs1 = 0 (x0), funct3 = 000, rd = 01010 = a0 → `addi a0, x0, -1` (= `li a0, -1`): a0 = 0xFFFFFFFF.",
       "- 0x00151593: imm = 1, rs1 = 01010 = a0, funct3 = 001, rd = 01011 = a1 → `slli a1, a0, 1`: a1 = 0xFFFFFFFE.",
       "- 0x0015d613: imm = 1, rs1 = 01011 = a1, funct3 = 101 (and the top bits 0000000 → logical), rd = 01100 = a2 → `srli a2, a1, 1`: a2 = **0x7FFFFFFF** (a zero enters from the left; `srai` would give 0xFFFFFFFF).",
       "Checked by running the three words in the simulator. Any spelling that assembles to the same word (e.g. `li a0, -1`, `addi a0, x0, -1`) is accepted."
      ]
     },
     {
      "id": "c",
      "points": 0.75,
      "type": "value",
      "q": [
       "What value is in `a0` at label `final`, knowing that `pc` is initially 0? Show the effect of each instruction executed. Give the value in hex.",
       "    main:",
       "        auipc a0, 0x2",
       "        auipc a1, 0x2",
       "        blt a0, a1, label",
       "        addi a0, a0, 1",
       "        j final",
       "    label:",
       "        sub a0, a1, a0",
       "        slli a0, a0, 8",
       "    final:",
       "        nop"
      ],
      "fields": [
       {
        "label": "a0 at final",
        "answer": "0x400",
        "base": "hex"
       }
      ],
      "explain": [
       "1. pc = 0: `auipc a0, 0x2` → a0 = 0x2000.",
       "2. pc = 4: `auipc a1, 0x2` → a1 = 0x2004 (not equal to a0: auipc adds its own pc).",
       "3. `blt a0, a1, label`: 0x2000 < 0x2004 → **taken**; the addi and the j are skipped.",
       "4. `sub a0, a1, a0` → a0 = 4.",
       "5. `slli a0, a0, 8` → a0 = 4 · 256 = **0x400**. (Checked in the simulator.)"
      ],
      "code": "main:\n    auipc a0, 0x2\n    auipc a1, 0x2\n    blt a0, a1, label\n    addi a0, a0, 1\n    j final\nlabel:\n    sub a0, a1, a0\n    slli a0, a0, 8\nfinal:\n    nop\n"
     },
     {
      "id": "d",
      "points": 0.75,
      "type": "text",
      "q": [
       "main calls f with `jal t0, f`, and f, before returning with `jr t0`, calls another procedure g with `call g`. Will execution always get back to main correctly? What must f do?"
      ],
      "answer": [
       "`call g` writes **ra**, not t0, so the call itself does not destroy f's return address. But **t0 is a caller-saved (temporary) register**: g is allowed to overwrite it without restoring it. If g uses t0, f's `jr t0` jumps to a wrong address.",
       "So it works only by luck. f must **save t0** before `call g` (e.g. `addi sp, sp, -4; sw t0, 0(sp)`) and restore it after the call, before `jr t0`, or copy it into an s-register that it saves. (Since f calls g, f must also save ra if its caller needs ra preserved, but here f returns through t0.)"
      ]
     }
    ]
   },
   {
    "title": "Part 0x02: performance and cache (1 point)",
    "lab": "rv",
    "questions": [
     {
      "id": "II.a",
      "points": 0.5,
      "type": "value",
      "q": [
       "A 32-bit computer can do: arithmetic/logic operations (1 cycle), memory reads/writes (2 cycles) and branches/jumps (2 cycles). An arithmetic/logic operation is done by a pseudo-instruction made of the operation itself, two reads (the operands) and one write (the result). A program has 25% arithmetic/logic pseudo-instructions, 50% other memory accesses (30% reads, 20% writes) and 25% branches/jumps.",
       "We add a new instruction that replaces the pseudo-instruction (including the two reads and the write); it needs 3 cycles. By how much (in percent) is the system improved?",
       "*(Write decimals like 3.25, not 3.250.)*"
      ],
      "fields": [
       {
        "label": "CPI before",
        "answer": "3.25",
        "base": "any"
       },
       {
        "label": "CPI after",
        "answer": "2.25",
        "base": "any"
       },
       {
        "label": "improvement in % (2 decimals, no % sign)",
        "answer": "30.77",
        "base": "any"
       }
      ],
      "explain": [
       "Pseudo-instruction: 1 + 2·2 (two reads) + 2 (one write) = 7 cycles.",
       "CPI before = 0.25·7 + 0.3·2 + 0.2·2 + 0.25·2 = 1.75 + 0.6 + 0.4 + 0.5 = **3.25**.",
       "CPI after = 0.25·3 + 0.6 + 0.4 + 0.5 = **2.25**.",
       "Improvement = (3.25 − 2.25) / 3.25 = 30.769…% ≈ **30.77%** (as in the course: the reduction of the CPI; as a speedup it is 3.25 / 2.25 ≈ 1.44×)."
      ]
     },
     {
      "id": "II.b",
      "points": 0.5,
      "type": "value",
      "q": [
       "A system has a main memory of 2^22 bytes and an 8 KB cache with 16-byte blocks. Compute the number of blocks in main memory and the number of cache lines. With direct mapping, line 300 holds the tag 0b100101101. Which main-memory address does the byte at offset 12 of this line correspond to?"
      ],
      "fields": [
       {
        "label": "blocks in main memory",
        "answer": "262144",
        "base": "dec"
       },
       {
        "label": "cache lines",
        "answer": "512",
        "base": "dec"
       },
       {
        "label": "address",
        "answer": "0x25b2cc",
        "base": "hex"
       }
      ],
      "explain": [
       "Blocks: 2^22 / 2^4 = 2^18 = **262144**. Lines: 8 KB / 16 B = 2^13 / 2^4 = 2^9 = **512**.",
       "Address (22 bits) = tag (22 − 9 − 4 = 9 bits) | index (9 bits) | offset (4 bits).",
       "tag 100101101 | index 300 = 100101100 | offset 12 = 1100:",
       "    10 0101 1011 0010 1100 1100 = 0x25B2CC",
       "(Check: 301·2^13 + 300·16 + 12 = 2465792 + 4800 + 12 = 2470604 = **0x25B2CC**.)"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "p6",
  "title": "Practice colocviu 6 (2024 style)",
  "style": "2024",
  "minutes": 120,
  "total": 10,
  "intro": [
   "A new paper in the style of the January 2025 colocviu: x86 (6 points), RISC-V (3 points), performance and cache (1 point). Not an official paper; every answer was checked in the site's simulators.",
   "Topics: x86 listing with a bit trick (counting powers of two with x & (x − 1)) and an FPU polynomial with fld1/fidivl, short and near jumps, a float below 1, the stack of the nested call; RISC-V compressed-instruction length, a frame with s0 as frame pointer, jalr with an offset, tail calls; forwarding and a 2-way set-associative cache."
  ],
  "parts": [
   {
    "title": "Part 0x00: x86 (6 points)",
    "lab": "asm",
    "lead": [
     "You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, say which instructions helped you.",
     "    000011a9 <f>:",
     "      11a9: 55                   push     %ebp",
     "      11aa: 89 e5                mov      %esp,%ebp",
     "      11ac: 83 ec 10             sub      $0x10,%esp",
     "      11af: c7 45 fc 00 00 00 00 movl     $0x0,-0x4(%ebp)",
     "      11b6: c7 45 f8 00 00 00 00 movl     $0x0,-0x8(%ebp)",
     "      11bd: eb 2f                jmp      11ee <f+0x45>",
     "      11bf: 8b 45 f8             mov      -0x8(%ebp),%eax",
     "      11c2: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
     "      11c9: 8b 45 08             mov      0x8(%ebp),%eax",
     "      11cc: 01 d0                add      %edx,%eax",
     "      11ce: 8b 00                mov      (%eax),%eax",
     "      11d0: 89 45 f4             mov      %eax,-0xc(%ebp)",
     "      11d3: 83 7d f4 00          cmpl     $0x0,-0xc(%ebp)",
     "      11d7: 7e 11                jle      11ea <f+0x41>",
     "      11d9: 8b 45 f4             mov      -0xc(%ebp),%eax",
     "      11dc: 83 e8 01             sub      $0x1,%eax",
     "      11df: 23 45 f4             and      -0xc(%ebp),%eax",
     "      11e2: 85 c0                test     %eax,%eax",
     "      11e4: 75 04                jne      11ea <f+0x41>",
     "      11e6: 83 45 fc 01          addl     $0x1,-0x4(%ebp)",
     "      11ea: 83 45 f8 01          addl     $0x1,-0x8(%ebp)",
     "      11ee: 8b 45 f8             mov      -0x8(%ebp),%eax",
     "      11f1: 3b 45 0c             cmp      0xc(%ebp),%eax",
     "      11f4: 7c c9                jl       11bf <f+0x16>",
     "      11f6: 8b 45 fc             mov      -0x4(%ebp),%eax",
     "      11f9: c9                   leave",
     "      11fa: c3                   ret",
     "    000011fb <g>:",
     "      11fb: 55                   push     %ebp",
     "      11fc: 89 e5                mov      %esp,%ebp",
     "      11fe: 53                   push     %ebx",
     "      11ff: 83 ec 24             sub      $0x24,%esp",
     "      1202: ff 75 0c             pushl    0xc(%ebp)",
     "      1205: ff 75 08             pushl    0x8(%ebp)",
     "      1208: e8 9c ff ff ff       call     11a9 <f>",
     "      120d: 83 c4 08             add      $0x8,%esp",
     "      1210: 89 45 f8             mov      %eax,-0x8(%ebp)",
     "      1213: d9 ee                fldz",
     "      1215: d9 5d f4             fstps    -0xc(%ebp)",
     "      1218: d9 e8                fld1",
     "      121a: d9 5d f0             fstps    -0x10(%ebp)",
     "      121d: c7 45 ec 00 00 00 00 movl     $0x0,-0x14(%ebp)",
     "      1224: eb 2d                jmp      1253 <g+0x58>",
     "      1226: 8b 45 ec             mov      -0x14(%ebp),%eax",
     "      1229: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
     "      1230: 8b 45 08             mov      0x8(%ebp),%eax",
     "      1233: 01 d0                add      %edx,%eax",
     "      1235: 8b 00                mov      (%eax),%eax",
     "      1237: 89 45 e4             mov      %eax,-0x1c(%ebp)",
     "      123a: db 45 e4             fildl    -0x1c(%ebp)",
     "      123d: d8 4d f0             fmuls    -0x10(%ebp)",
     "      1240: d8 45 f4             fadds    -0xc(%ebp)",
     "      1243: d9 5d f4             fstps    -0xc(%ebp)",
     "      1246: d9 45 f0             flds     -0x10(%ebp)",
     "      1249: d8 4d 10             fmuls    0x10(%ebp)",
     "      124c: d9 5d f0             fstps    -0x10(%ebp)",
     "      124f: 83 45 ec 01          addl     $0x1,-0x14(%ebp)",
     "      1253: 8b 45 ec             mov      -0x14(%ebp),%eax",
     "      1256: 3b 45 0c             cmp      0xc(%ebp),%eax",
     "      1259: 7c cb                jl       1226 <g+0x2b>",
     "      125b: d9 45 f4             flds     -0xc(%ebp)",
     "      125e: da 75 f8             fidivl   -0x8(%ebp)",
     "      1261: 8b 5d fc             mov      -0x4(%ebp),%ebx",
     "      1264: c9                   leave",
     "      1265: c3                   ret"
    ],
    "questions": [
     {
      "id": "a",
      "points": 0.75,
      "type": "text",
      "q": [
       "How many arguments does procedure `f` receive, and how did you find that number?"
      ],
      "answer": [
       "**2 arguments**: f only uses 0x8(%ebp) (11c9) and 0xc(%ebp) (11f1); there is no 0x10(%ebp).",
       "Confirmed by g: it pushes two values (1202–1205) before `call 11a9 <f>` and removes them with `add $0x8,%esp` (120d) = 8 bytes = 2 arguments. (g itself has 3 arguments: it uses 0x10(%ebp) at 1249.)"
      ]
     },
     {
      "id": "b",
      "points": 0.75,
      "type": "text",
      "q": [
       "What data type does `f` return? What is the type of g's result, and how did you find it?"
      ],
      "answer": [
       "**f:** the last write to %eax is `mov -0x4(%ebp),%eax` (11f6); -0x4(%ebp) is a 32-bit counter (`movl $0x0` at 11af, `addl $0x1` at 11e6) → f returns an **int** (.long), in %eax.",
       "**g:** g does not set %eax before `ret`; its last instructions leave a value on the FPU stack: `flds -0xc(%ebp); fidivl -0x8(%ebp)` (125b–125e). So g returns a **float**, in st(0) (the cdecl convention for floating-point results). The value is single precision: -0xc(%ebp) is written and read with the `s` (single) forms `fstps`/`flds`/`fadds`."
      ]
     },
     {
      "id": "c",
      "points": 0.75,
      "type": "value",
      "q": [
       "While analysing the executable you notice the value `0x3E200000` in `.data`. It is a **single-precision (float)** representation of a rational number. What number is it?"
      ],
      "fields": [
       {
        "label": "value (base 10)",
        "answer": "0.15625",
        "base": "any"
       }
      ],
      "explain": [
       "0x3E200000 = 0 | 01111100 | 01000000000000000000000. Positive; exponent 124 − 127 = **−3**.",
       "1.01 (binary) × 2^−3 = 0.00101 (binary) = 1/8 + 1/32 = **0.15625** (= 5/32; checked in the simulator).",
       "An exponent field below 127 means a negative power of two: the number is less than 1."
      ]
     },
     {
      "id": "d",
      "points": 0.75,
      "type": "text",
      "q": [
       "Look at the conditional jumps `jle` at 11d7 (`7e 11`) and `jl` at 11f4 (`7c c9`). Show how the targets 11ea and 11bf are obtained from the second byte. What would the compiler have to emit if the loop body were 300 bytes long?"
      ],
      "answer": [
       "The second byte is a signed 8-bit displacement (two's complement), added to the address of the **next** instruction:",
       "- `7e 11` at 11d7 (2 bytes): next = 11d9, 0x11 = +17 → 11d9 + 0x11 = **11ea**.",
       "- `7c c9` at 11f4: next = 11f6, 0xc9 = 201 − 256 = −55 = −0x37 → 11f6 − 0x37 = **11bf** (a backward jump: the loop).",
       "One byte only reaches −128 … +127 (a *short* jump). For a 300-byte body the backward jump is too far, so the assembler uses the **near** form: `0f 8c` + a 4-byte displacement (6 bytes) for jl, `0f 8e` + rel32 for jle."
      ]
     },
     {
      "id": "e",
      "points": 0.5,
      "type": "text",
      "q": [
       "Procedure `f` contains a loop. Identify all its parts and explain what lines 11d3–11e4 test. What does f compute?"
      ],
      "answer": [
       "Loop: backward jump `jl 11bf` at 11f4; counter -0x8(%ebp): init 0 at 11b6, condition i < arg2 (11ee–11f4), step +1 at 11ea.",
       "Body: x = v[i] is copied to -0xc(%ebp) (11bf–11d0). 11d3–11d7: if x ≤ 0, skip. 11d9–11e4: eax = (x − 1) & x; if it is not 0, skip. Otherwise the counter -0x4(%ebp) is incremented (11e6).",
       "x & (x − 1) clears the **lowest 1 bit** of x; it is 0 exactly when x has a single 1 bit, i.e. x is a **power of two**. So f counts the elements that are powers of two (1, 2, 4, 8, …):",
       "    int f(int *v, int n) { int c = 0; for (int i = 0; i < n; i++) if (v[i] > 0 && (v[i] & (v[i] - 1)) == 0) c++; return c; }"
      ],
      "explain": [
       "For v = {4, 6, 1, 8, −2, 16}: 4, 1, 8, 16 are powers of two → f(v, 6) = 4 (6 = 110 has two 1 bits; −2 is excluded by the x > 0 test). Rebuilt program (%eax at et_exit):",
       "    .data",
       "    v: .long 4, 6, 1, 8, -2, 16",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x0,-0x8(%ebp)",
       "        jmp L2",
       "    L4:",
       "        mov -0x8(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        mov %eax,-0xc(%ebp)",
       "        cmpl $0x0,-0xc(%ebp)",
       "        jle L3",
       "        mov -0xc(%ebp),%eax",
       "        sub $0x1,%eax",
       "        and -0xc(%ebp),%eax",
       "        test %eax,%eax",
       "        jne L3",
       "        addl $0x1,-0x4(%ebp)",
       "    L3:",
       "        addl $0x1,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L4",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    g:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        push %ebx",
       "        sub $0x24,%esp",
       "        pushl 0xc(%ebp)",
       "        pushl 0x8(%ebp)",
       "        call f",
       "        add $0x8,%esp",
       "        mov %eax,-0x8(%ebp)",
       "        fldz",
       "        fstps -0xc(%ebp)",
       "        fld1",
       "        fstps -0x10(%ebp)",
       "        movl $0x0,-0x14(%ebp)",
       "        jmp L6",
       "    L7:",
       "        mov -0x14(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        mov %eax,-0x1c(%ebp)",
       "        fildl -0x1c(%ebp)",
       "        fmuls -0x10(%ebp)",
       "        fadds -0xc(%ebp)",
       "        fstps -0xc(%ebp)",
       "        flds -0x10(%ebp)",
       "        fmuls 0x10(%ebp)",
       "        fstps -0x10(%ebp)",
       "        addl $0x1,-0x14(%ebp)",
       "    L6:",
       "        mov -0x14(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L7",
       "        flds -0xc(%ebp)",
       "        fidivl -0x8(%ebp)",
       "        mov -0x4(%ebp),%ebx",
       "        leave",
       "        ret",
       "    main:",
       "        push $6",
       "        push $v",
       "        call f",
       "        add $8, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "f",
      "points": 1,
      "type": "text",
      "q": [
       "Now analyse procedure `g`. `fld1` pushes 1.0, `fldz` pushes 0.0, `fmuls op` does st(0) := st(0) · op, `fadds op` does st(0) := st(0) + op, `fidivl op` divides st(0) by the **integer** op. Identify the loop and what g computes. Give g(v, 6, 0.5) for v = {4, 6, 1, 8, −2, 16}."
      ],
      "answer": [
       "First, g calls f(v, n) (1202–1208) and keeps the result c in -0x8(%ebp) (1210). Then s = -0xc(%ebp) = 0.0 (1213–1215) and t = -0x10(%ebp) = 1.0 (1218–121a).",
       "Loop: counter -0x14(%ebp), 0 at 121d, +1 at 124f, while i < n (1253–1259). In the body: v[i] goes through the temporary -0x1c(%ebp) to `fildl` (123a), is multiplied by t (123d) and added to s (1240–1243): **s += v[i] · t**. Then 1246–124c: **t = t · w** (w = arg3, a float).",
       "So t = w^i and s = v[0] + v[1]·w + v[2]·w² + … + v[n−1]·w^(n−1) (a polynomial with coefficients v evaluated at w). At the end (125b–125e) g returns **s / c**, the sum divided by the number of powers of two in v, in st(0).",
       "Example: s = 4 + 6·0.5 + 1·0.25 + 8·0.125 − 2·0.0625 + 16·0.03125 = 8.625; c = 4 → g = **2.15625**. (If v contains no power of two, c = 0 and g returns ±inf or NaN.)"
      ],
      "explain": [
       "Checked: the rebuilt program prints `g = 2.156250`:",
       "    .data",
       "    v: .long 4, 6, 1, 8, -2, 16",
       "    w: .float 0.5",
       "    res: .space 4",
       "    fmt: .asciz \"g = %f\\n\"",
       "    .text",
       "    .global main",
       "    f:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        sub $0x10,%esp",
       "        movl $0x0,-0x4(%ebp)",
       "        movl $0x0,-0x8(%ebp)",
       "        jmp L2",
       "    L4:",
       "        mov -0x8(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        mov %eax,-0xc(%ebp)",
       "        cmpl $0x0,-0xc(%ebp)",
       "        jle L3",
       "        mov -0xc(%ebp),%eax",
       "        sub $0x1,%eax",
       "        and -0xc(%ebp),%eax",
       "        test %eax,%eax",
       "        jne L3",
       "        addl $0x1,-0x4(%ebp)",
       "    L3:",
       "        addl $0x1,-0x8(%ebp)",
       "    L2:",
       "        mov -0x8(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L4",
       "        mov -0x4(%ebp),%eax",
       "        leave",
       "        ret",
       "    g:",
       "        push %ebp",
       "        mov %esp,%ebp",
       "        push %ebx",
       "        sub $0x24,%esp",
       "        pushl 0xc(%ebp)",
       "        pushl 0x8(%ebp)",
       "        call f",
       "        add $0x8,%esp",
       "        mov %eax,-0x8(%ebp)",
       "        fldz",
       "        fstps -0xc(%ebp)",
       "        fld1",
       "        fstps -0x10(%ebp)",
       "        movl $0x0,-0x14(%ebp)",
       "        jmp L6",
       "    L7:",
       "        mov -0x14(%ebp),%eax",
       "        lea 0x0(,%eax,4),%edx",
       "        mov 0x8(%ebp),%eax",
       "        add %edx,%eax",
       "        mov (%eax),%eax",
       "        mov %eax,-0x1c(%ebp)",
       "        fildl -0x1c(%ebp)",
       "        fmuls -0x10(%ebp)",
       "        fadds -0xc(%ebp)",
       "        fstps -0xc(%ebp)",
       "        flds -0x10(%ebp)",
       "        fmuls 0x10(%ebp)",
       "        fstps -0x10(%ebp)",
       "        addl $0x1,-0x14(%ebp)",
       "    L6:",
       "        mov -0x14(%ebp),%eax",
       "        cmp 0xc(%ebp),%eax",
       "        jl L7",
       "        flds -0xc(%ebp)",
       "        fidivl -0x8(%ebp)",
       "        mov -0x4(%ebp),%ebx",
       "        leave",
       "        ret",
       "    main:",
       "        pushl w",
       "        push $6",
       "        push $v",
       "        call g",
       "        add $12, %esp",
       "        fstps res",
       "        sub $12, %esp",
       "        movl $fmt, 0(%esp)",
       "        flds res",
       "        fstpl 4(%esp)",
       "        call printf",
       "        add $12, %esp",
       "    et_exit:",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "g",
      "points": 0.5,
      "type": "text",
      "q": [
       "Rewrite the FPU-stack instructions of procedure `g` at addresses 123a–124c with SIMD (SSE) instructions."
      ],
      "answer": [
       "    cvtsi2ss -0x1c(%ebp), %xmm0    # 123a: v[i] as a float",
       "    mulss -0x10(%ebp), %xmm0       # 123d: * t",
       "    addss -0xc(%ebp), %xmm0        # 1240: + s",
       "    movss %xmm0, -0xc(%ebp)        # 1243: s = ...",
       "    movss -0x10(%ebp), %xmm1       # 1246: t",
       "    mulss 0x10(%ebp), %xmm1        # 1249: t * w",
       "    movss %xmm1, -0x10(%ebp)       # 124c: t = ..."
      ],
      "explain": [
       "Checked with s = 3, t = 0.25, w = 0.5, v[i] = 8: both versions give s = 5 and t = 0.125.",
       "    .data",
       "    fmt: .asciz \"fpu: s=%f t=%f  sse: s=%f t=%f\\n\"",
       "    .text",
       "    .global main",
       "    main:",
       "        push %ebp",
       "        mov %esp, %ebp",
       "        sub $0x60, %esp",
       "        movl $0x3f000000, 0x10(%ebp)   # w = 0.5",
       "        movl $0x40400000, -0xc(%ebp)   # s = 3.0",
       "        movl $0x3e800000, -0x10(%ebp)  # t = 0.25",
       "        movl $8, -0x1c(%ebp)           # v[i] = 8",
       "        # FPU original (123a-124c) on copies at -0x30 (s) and -0x34 (t)",
       "        flds -0xc(%ebp)",
       "        fstps -0x30(%ebp)",
       "        flds -0x10(%ebp)",
       "        fstps -0x34(%ebp)",
       "        fildl -0x1c(%ebp)",
       "        fmuls -0x34(%ebp)",
       "        fadds -0x30(%ebp)",
       "        fstps -0x30(%ebp)",
       "        flds -0x34(%ebp)",
       "        fmuls 0x10(%ebp)",
       "        fstps -0x34(%ebp)",
       "        # SSE version on -0xc (s) and -0x10 (t)",
       "        cvtsi2ss -0x1c(%ebp), %xmm0",
       "        mulss -0x10(%ebp), %xmm0",
       "        addss -0xc(%ebp), %xmm0",
       "        movss %xmm0, -0xc(%ebp)",
       "        movss -0x10(%ebp), %xmm1",
       "        mulss 0x10(%ebp), %xmm1",
       "        movss %xmm1, -0x10(%ebp)",
       "        sub $36, %esp",
       "        movl $fmt, 0(%esp)",
       "        flds -0x30(%ebp)",
       "        fstpl 4(%esp)",
       "        flds -0x34(%ebp)",
       "        fstpl 12(%esp)",
       "        flds -0xc(%ebp)",
       "        fstpl 20(%esp)",
       "        flds -0x10(%ebp)",
       "        fstpl 28(%esp)",
       "        call printf",
       "        add $36, %esp",
       "        movl $1, %eax",
       "        xorl %ebx, %ebx",
       "        int $0x80"
      ]
     },
     {
      "id": "h",
      "points": 1,
      "type": "text",
      "q": [
       "At address 1208, g calls f. Draw the stack at the moment it is deepest, starting with the arguments received by g."
      ],
      "answer": [
       "From high addresses (top) to low addresses:",
       "    arg3 of g: w (float)             <- 0x10(%ebp_g)",
       "    arg2 of g: n                     <- 0xc(%ebp_g)",
       "    arg1 of g: v                     <- 0x8(%ebp_g)",
       "    return address of g",
       "    saved %ebp of g's caller         <- %ebp_g",
       "    saved %ebx                       <- -0x4(%ebp_g)",
       "    9 local slots of g (sub $0x24 = 36 bytes): -0x8 c, -0xc s, -0x10 t, -0x14 i, -0x18 unused, -0x1c temp, -0x20 … -0x28 unused",
       "    n     (arg2 of f)",
       "    v     (arg1 of f)",
       "    return address 0x120d (back into g)",
       "    saved %ebp of g                  <- %ebp_f",
       "    4 local slots of f (sub $0x10): -0x4 count, -0x8 i, -0xc x, -0x10 unused   <- %esp",
       "f calls nothing, so the deepest moment is inside f after its `sub $0x10,%esp`. Note that this happens **before** g's loop: the locals s, t, i of g are not initialised yet at that moment."
      ]
     }
    ]
   },
   {
    "title": "Part 0x01: RISC-V (3 points)",
    "lab": "rv",
    "questions": [
     {
      "id": "a",
      "points": 0.75,
      "type": "text",
      "q": [
       "With the C extension, RISC-V code mixes 16-bit and 32-bit instructions. How does the processor know, when it fetches an instruction, whether it is 16 or 32 bits long? Why does it still not need a complicated decoder like x86?"
      ],
      "answer": [
       "The **two lowest bits** of the first half-word say it: `11` → a 32-bit instruction, `00`, `01` or `10` → a 16-bit compressed instruction (that is why every 32-bit opcode ends in 11, e.g. 0x13, 0x33, 0x63).",
       "So the length is known from 2 bits of the first 16 bits, and only two lengths exist; instructions start on 2-byte boundaries. In x86 the length (1–15 bytes) depends on prefixes, the opcode, the ModRM/SIB bytes, the displacement and the immediate, so you must decode most of an instruction to know where the next one starts. RISC-V can still find several instruction boundaries in parallel."
      ]
     },
     {
      "id": "b",
      "points": 0.75,
      "type": "text",
      "q": [
       "Here is a procedure, called from main with a0 = 42. Draw its frame (addresses relative to S, the value of sp at entry) and say what value ends up in t0. Is s0 used as a frame pointer?",
       "    proc:",
       "        addi sp, sp, -16",
       "        sw ra, 12(sp)",
       "        sw s0, 8(sp)",
       "        addi s0, sp, 16",
       "        sw a0, -12(s0)",
       "        lw t0, 4(sp)",
       "        lw s0, 8(sp)",
       "        lw ra, 12(sp)",
       "        addi sp, sp, 16",
       "        ret"
      ],
      "answer": [
       "    address   content          as 0(sp)+   as s0-",
       "    S - 4     ra               12(sp)      -4(s0)",
       "    S - 8     main's s0        8(sp)       -8(s0)",
       "    S - 12    a0 = 42          4(sp)       -12(s0)",
       "    S - 16    (unused)         0(sp)       <- sp",
       "`addi s0, sp, 16` makes **s0 = S**, the value of sp at entry: s0 is a **frame pointer** (like %ebp in x86, but pointing to the top of the frame, so locals are at negative offsets from it). `sw a0, -12(s0)` stores 42 at S − 12, which is also 4(sp); so `lw t0, 4(sp)` loads **t0 = 42**.",
       "Then s0 and ra are restored from the slots where they were saved, sp goes back to S and `ret` returns to main correctly. The frame is 16 bytes, keeping sp a multiple of 16 as the RISC-V ABI asks."
      ],
      "explain": [
       "Checked in the simulator: t0 = 42 at the end and the program returns normally."
      ],
      "code": ".text\n.global main\nmain:\n    li a0, 42\n    call proc\n    li a7, 10\n    ecall\nproc:\n    addi sp, sp, -16\n    sw ra, 12(sp)\n    sw s0, 8(sp)\n    addi s0, sp, 16\n    sw a0, -12(s0)\n    lw t0, 4(sp)\n    lw s0, 8(sp)\n    lw ra, 12(sp)\n    addi sp, sp, 16\n    ret"
     },
     {
      "id": "c",
      "points": 0.75,
      "type": "value",
      "q": [
       "What values are in `t0`, `ra` and `a0` after the following instructions run, knowing that `pc` is initially 0 and all registers start at 0? Show what each executed instruction does.",
       "    main:",
       "        auipc t0, 0",
       "        jalr ra, t0, 12",
       "        addi a0, a0, 100",
       "        addi a0, ra, 1"
      ],
      "fields": [
       {
        "label": "t0",
        "answer": "0",
        "base": "dec"
       },
       {
        "label": "ra",
        "answer": "8",
        "base": "dec"
       },
       {
        "label": "a0",
        "answer": "9",
        "base": "dec"
       }
      ],
      "explain": [
       "1. pc = 0: `auipc t0, 0` → t0 = pc + 0 = **0**.",
       "2. pc = 4: `jalr ra, t0, 12` → ra = pc + 4 = **8**, pc = t0 + 12 = 12. The instruction at 8 (`addi a0, a0, 100`) is **skipped**.",
       "3. pc = 12: `addi a0, ra, 1` → a0 = 8 + 1 = **9**.",
       "Checked in the simulator. jalr's target is a register **plus an offset**: the offset lets one jump into a table or skip instructions; `ret` is just the case `jalr x0, ra, 0`."
      ],
      "code": "main:\n    auipc t0, 0\n    jalr ra, t0, 12\n    addi a0, a0, 100\n    addi a0, ra, 1\n"
     },
     {
      "id": "d",
      "points": 0.75,
      "type": "text",
      "q": [
       "main calls f with `call f`. f does some work and ends with `tail g` instead of `call g` followed by `ret`. Where does execution go when g executes its `ret`? What is the advantage, and what does f have to do before the `tail`?"
      ],
      "answer": [
       "`tail g` is a jump that **does not write ra** (it expands to `auipc t1, …` + `jalr x0, t1, …`). So when g runs `ret`, ra still holds the return address that main's `call f` put there: g returns **directly into main**, skipping f.",
       "Advantage (tail-call optimisation): one jump fewer, and f's frame is not kept on the stack during g (a recursion written this way does not grow the stack).",
       "Before the `tail`, f must have **restored everything as if it were returning**: ra (if it saved and changed it), the s-registers it used, and sp (its frame freed). The arguments for g go in a0–a7 as usual."
      ]
     }
    ]
   },
   {
    "title": "Part 0x02: performance and cache (1 point)",
    "lab": "rv",
    "questions": [
     {
      "id": "II.a",
      "points": 0.5,
      "type": "value",
      "q": [
       "A processor has a 5-stage pipeline (Fetch, Decode, Execute, Memory, Write-back). Consider:",
       "    lw a0, 8(gp)",
       "    addi a0, a0, 1",
       "    sw a0, 8(gp)",
       "    lw a1, 12(gp)",
       "    add a2, a1, a0",
       "Identify the data hazards. We use forwarding: for an instruction in a hazard to enter execute, the instruction it depends on must have finished the memory stage if it is a load, or the execute stage otherwise. How many cycles does the whole sequence take?"
      ],
      "fields": [
       {
        "label": "stall cycles",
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
       "RAW hazards: lw a0 → addi (a0), addi → sw (a0), addi → add (a0, harmless by then), lw a1 → add (a1). Only the two **load-use** pairs (lw → next instruction) cost a stall each.",
       "    cycle               1  2  3  4  5  6  7  8  9  10 11",
       "    lw a0, 8(gp)        F  D  E  M  W",
       "    addi a0, a0, 1         F  D  S  E  M  W",
       "    sw a0, 8(gp)              F  D  S  E  M  W",
       "    lw a1, 12(gp)                F  D  S  E  M  W",
       "    add a2, a1, a0                  F  D  S  S  E  M  W",
       "5 instructions → 5 + 4 = 9 cycles without hazards, + 2 stalls = **11**. The sw gets a0 forwarded from addi's EX; it is only delayed by the bubble in front of it."
      ]
     },
     {
      "id": "II.b",
      "points": 0.5,
      "type": "value",
      "q": [
       "A system has a main memory of 2^16 bytes and a **2-way set-associative** cache of 2 KB with 32-byte blocks. Compute the number of lines in the cache and the number of sets. Where can the byte at address **0xBEEF** be placed: which set, which offset, which tag?"
      ],
      "fields": [
       {
        "label": "cache lines",
        "answer": "64",
        "base": "dec"
       },
       {
        "label": "sets",
        "answer": "32",
        "base": "dec"
       },
       {
        "label": "set index",
        "answer": "23",
        "base": "dec"
       },
       {
        "label": "offset in the line",
        "answer": "15",
        "base": "dec"
       },
       {
        "label": "tag (decimal)",
        "answer": "47",
        "base": "dec"
       }
      ],
      "explain": [
       "Lines: 2 KB / 32 B = 2^11 / 2^5 = **64**. 2-way: each set has 2 lines → 64 / 2 = **32** sets.",
       "Address (16 bits) = tag (16 − 5 − 5 = 6 bits) | set (5 bits) | offset (5 bits).",
       "    0xBEEF = 1011 1110 1110 1111 = 101111 | 10111 | 01111",
       "Tag 101111 = **47**, set 10111 = **23**, offset 01111 = **15**. The block can go in **either of the 2 lines of set 23** (the replacement policy, e.g. LRU, picks one); with direct mapping it would have only one possible line."
      ]
     }
    ]
   }
  ]
 }
];
