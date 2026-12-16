// Lab-test practice bank for the Assembly section (format: tools/LAB-GUIDE.md).
// Past tests translated from the official PDFs + original practice tests. Every register value was
// computed with assets/x86.js; value fields with `reg` are re-checked by running the program to `at` (+ `step` stepi).

window.ASM_TESTS = [
 {
  "id": "model",
  "title": "Lab test model (official, English)",
  "kind": "past",
  "source": "Computer Systems Architecture (CSA) - Laboratory Test Model.pdf",
  "minutes": 60,
  "total": 10,
  "intro": [
   "The official English model of the lab midterm (10% of the final grade). Eight exercises, 10 points.",
   "Work on paper first, then check yourself. Register answers are computed by running the programs in the simulator."
  ],
  "questions": [
   {
    "id": "1a",
    "points": 1,
    "type": "value",
    "q": [
     "Write the amount of RAM allocated, both in **bits** and in **Bytes**, for each of the following variables declared in the `.data` section:",
     "    str1:    .asciz \"String of\\n\"",
     "    str2:    .ascii \"characters\\n\"",
     "    myWord:  .long 242, 8, 35, 17",
     "    myLong:  .long 0x8fde2025",
     "    myBytes: .byte 's', 't', 'r', '\\0'",
     "*(Exercise 1 is worth 1.5p in total; the split between the table and the system call is ours.)*"
    ],
    "fields": [
     {
      "label": "str1 bits",
      "answer": "88",
      "base": "dec"
     },
     {
      "label": "str1 Bytes",
      "answer": "11",
      "base": "dec"
     },
     {
      "label": "str2 bits",
      "answer": "88",
      "base": "dec"
     },
     {
      "label": "str2 Bytes",
      "answer": "11",
      "base": "dec"
     },
     {
      "label": "myWord bits",
      "answer": "128",
      "base": "dec"
     },
     {
      "label": "myWord Bytes",
      "answer": "16",
      "base": "dec"
     },
     {
      "label": "myLong bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "myLong Bytes",
      "answer": "4",
      "base": "dec"
     },
     {
      "label": "myBytes bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "myBytes Bytes",
      "answer": "4",
      "base": "dec"
     }
    ],
    "explain": [
     "`\\n` is ONE character. `.asciz` adds a null byte, `.ascii` does not: \"String of\\n\" is 10 characters + 1 = 11 bytes; \"characters\\n\" is 11 characters, no terminator = 11 bytes.",
     "`.long` is 4 bytes per value: 4 values = 16 bytes = 128 bits. `.byte` is 1 byte each: `'\\0'` is still a byte, so 4 bytes.",
     "The name `myWord` is a trap: the directive (`.long`) decides the size, not the name."
    ]
   },
   {
    "id": "1b",
    "points": 0.5,
    "type": "code",
    "q": [
     "Write a WRITE system call (system call number 4) for the character string `str1`, so that its entire contents, excluding the terminating null byte, and nothing else are written to standard output."
    ],
    "starter": ".data\n    str1: .asciz \"String of\\n\"\n.text\n.global main\nmain:\n    # your WRITE system call here\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    str1: .asciz \"String of\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax          # write\n    movl $1, %ebx          # fd 1 = stdout\n    movl $str1, %ecx       # address of the string ($!)\n    movl $10, %edx         # 10 bytes: \"String of\" + newline, no null byte\n    int $0x80\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "prints str1",
      "expect": {
       "stdout": "String of\n",
       "exit": 0
      }
     }
    ],
    "explain": [
     "write(fd, buf, count): %eax = 4, %ebx = 1 (stdout), %ecx = address of the string (`$str1`), %edx = 10 (the newline counts, the null byte does not)."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "value",
    "q": [
     "Complete the table with the correct values in bases 2 and 16.",
     "- base 16 `04 00 00 02` → base 2 ?",
     "- base 2 `1111 0101 1010 1100 0101 0011 1010 1010` → base 16 ?"
    ],
    "fields": [
     {
      "label": "0x04000002 in base 2",
      "answer": "0b00000100000000000000000000000010",
      "base": "any"
     },
     {
      "label": "1111 0101 1010 1100 0101 0011 1010 1010 in base 16",
      "answer": "0xf5ac53aa",
      "base": "hex"
     }
    ],
    "explain": [
     "Each hex digit is exactly 4 bits: 0→0000, 4→0100, 2→0010, so 04 00 00 02 = 0000 0100 0000 0000 0000 0000 0000 0010.",
     "Group the bits by 4: 1111=F, 0101=5, 1010=A, 1100=C, 0101=5, 0011=3, 1010=A, 1010=A → 0xF5AC53AA."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "value",
    "q": [
     "Consider the following program. We execute in the debugger:",
     "    b main; b et_exit; run; stepi; stepi; i r eax; i r edx; c; i r eax; i r edx;",
     "Write the four values, in order, **exclusively in base 16**."
    ],
    "code": ".data\n    x: .long 0x4000002\n    z: .long 0x2000\n    t: .long 0b1000000000000000\n.text\n.global main\nmain:\n    movl x, %eax\n    mull z\net1:\n    divl t\n    decl %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b main; b et_exit; run; stepi; stepi; i r eax; i r edx; c; i r eax; i r edx",
    "fields": [
     {
      "label": "EAX (1)",
      "answer": "0x4000",
      "base": "hex",
      "reg": "eax",
      "at": "main",
      "step": 2
     },
     {
      "label": "EDX (1)",
      "answer": "0x80",
      "base": "hex",
      "reg": "edx",
      "at": "main",
      "step": 2
     },
     {
      "label": "EAX (2)",
      "answer": "0xffffff",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX (2)",
      "answer": "0x4000",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`run` stops at main; two `stepi` execute `movl x, %eax` and `mull z`. 0x4000002 × 0x2000 = 0x4000002 shifted left by 13 = 0x80_0000_4000: EDX = 0x80 (high half), EAX = 0x4000 (low half).",
     "`c` runs to et_exit: `divl t` divides EDX:EAX = 0x8000004000 by t = 0b1 followed by 15 zeros = 0x8000: quotient 0x1000000 in EAX, remainder 0x4000 in EDX. `decl %eax` → 0xFFFFFF."
    ]
   },
   {
    "id": "4",
    "points": 1.5,
    "type": "text",
    "q": [
     "Consider the following instructions in main:",
     "    movl $0x8000000, %eax",
     "    movl $0x200000, %ebx",
     "    mul %ebx",
     "    divl p",
     "Describe what happens if p = 2^14. What happens if p = 2^20?"
    ],
    "code": ".data\n    p: .long 16384          # 2^14; try 1048576 (2^20) too\n.text\n.global main\nmain:\n    movl $0x8000000, %eax\n    movl $0x200000, %ebx\n    mul %ebx\n    divl p\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`mul %ebx` computes 2^27 × 2^21 = 2^48 in EDX:EAX: EDX = 0x10000 (2^16), EAX = 0.",
     "p = 2^14: the quotient would be 2^48 / 2^14 = 2^34, which does not fit in 32 bits (EAX). The CPU raises a divide error: the program is killed with **SIGFPE** (Floating point exception), even though nothing is divided by zero.",
     "p = 2^20: the quotient 2^28 = 0x10000000 fits: EAX = 0x10000000, EDX = 0 (remainder), and the program continues normally.",
     "Rule: `div` faults whenever EDX ≥ divisor (quotient too big), not only on division by zero."
    ],
    "explain": [
     "Checked in the simulator: with p = 16384 the program stops with SIGFPE at `divl p`; with p = 1048576 it reaches et_exit with EAX = 0x10000000, EDX = 0."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "value",
    "q": [
     "Fill in the register values (**in base 10**) when the program reaches the `et_exit` label (after `b et_exit; run; i r` in the debugger)."
    ],
    "code": ".data\n    x: .long 5\n    y: .long 20\n.text\n.global main\nmain:\n    movl x, %ebx\n    movl y, %eax\n    movl $15, %edx\n    mul %ebx\n    add %edx, %eax\n    movl $2, %esi\n    divl %esi\n    movl %edx, %ecx\n    addl $20, %ecx\net_loop:\n    inc %ebx\n    inc %edx\n    dec %eax\n    loop et_loop\n    add %edx, %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "50",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "25",
      "base": "dec",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "20",
      "base": "dec",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`mul %ebx`: EDX:EAX = 20 × 5 = 100, so EDX becomes 0 (the 15 is overwritten!), EAX = 100. add → EAX = 100.",
     "divl %esi (2): EAX = 50, EDX = 0. ECX = 0 + 20 = 20.",
     "The loop runs 20 times: EBX = 5 + 20 = 25, EDX = 0 + 20 = 20, EAX = 50 − 20 = 30. After the loop, add → EAX = 30 + 20 = 50."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values at the `et_exit` label (**in base 16**)."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $0xd8eb6d7f, %ecx\n    sub %eax, %eax\n    sub %ebx, %ebx\n    movl $0, %edx\n    movw %cx, %dx\n    movb %dh, %al\n    movb %dl, %bh\n    addw %ax, %bx\n    cmp %ebx, %edx\n    jg et\net_loop:\n    cmp $0, %eax\n    je et_exit\n    dec %ebx\n    dec %eax\n    jmp et_loop\net:\n    cmp $0, %eax\n    je et_exit\n    inc %ebx\n    dec %eax\n    jmp et_loop\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x0",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0x7f00",
      "base": "hex",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "0xd8eb6d7f",
      "base": "hex",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x6d7f",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "EDX = 0x6D7F (low word of ECX). AL = DH = 0x6D → EAX = 0x6D. BH = DL = 0x7F → EBX = 0x7F00; addw → BX = 0x7F6D.",
     "cmp %ebx, %edx: 0x6D7F > 0x7F6D is false (signed), so no jump to et. The loop at et_loop runs 0x6D = 109 times: EAX 0x6D → 0, EBX 0x7F6D → 0x7F00. ECX is never changed."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Write two **distinct** ways to access the third element (index 2) of an array of `.word` values named `w`, declared in `.data`."
    ],
    "answer": [
     "Elements are 2 bytes, so index 2 is at byte offset 4.",
     "1) direct, with an offset: `movw w+4, %ax`",
     "2) indexed addressing: `movl $2, %ecx` then `movw w(,%ecx,2), %ax`",
     "3) through a base register: `lea w, %edi` (or `movl $w, %edi`) then `movw 4(%edi), %ax`",
     "Use a 16-bit register / `w` suffix: `movl w+4, %eax` would read 4 bytes (two elements)."
    ],
    "explain": [
     "Any two of the three forms get full points; the scale factor must be 2 for .word."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "code",
    "q": [
     "Write a code sequence in `main` that computes the product of the remainders obtained when the squares of the elements of an array are divided by 5 (∏ (v[i]² mod 5), i = 0..n−1). The array length is `n` and its name is `v`; both are already in `.data`.",
     "*(For the simulator: store the result in the variable `prod`.)*"
    ],
    "starter": ".data\n    n: .long 4\n    v: .long 1, 2, 3, 4\n    prod: .long 0\n.text\n.global main\nmain:\n    # compute the product of (v[i]*v[i]) mod 5 and store it in prod\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 4\n    v: .long 1, 2, 3, 4\n    prod: .long 0\n.text\n.global main\nmain:\n    movl $1, %ebx          # product so far\n    xorl %ecx, %ecx        # i = 0\n    movl $5, %esi\net_loop:\n    cmpl n, %ecx\n    je et_done\n    movl v(,%ecx,4), %eax\n    mull %eax              # edx:eax = v[i]^2\n    xorl %edx, %edx        # the square fits in eax; clear edx before div\n    divl %esi              # edx = v[i]^2 mod 5\n    movl %ebx, %eax\n    mull %edx              # eax = product * remainder\n    movl %eax, %ebx\n    incl %ecx\n    jmp et_loop\net_done:\n    movl %ebx, prod\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "1 2 3 4",
      "vars": {
       "n": 4,
       "v": [
        1,
        2,
        3,
        4
       ]
      },
      "expect": {
       "mem": {
        "prod": 16
       }
      }
     },
     {
      "name": "one element divisible by 5",
      "vars": {
       "n": 1,
       "v": [
        5
       ]
      },
      "expect": {
       "mem": {
        "prod": 0
       }
      }
     },
     {
      "name": "7 8 9",
      "vars": {
       "n": 3,
       "v": [
        7,
        8,
        9
       ]
      },
      "expect": {
       "mem": {
        "prod": 16
       }
      }
     },
     {
      "name": "n = 0 (empty product)",
      "vars": {
       "n": 0,
       "v": [
        3
       ]
      },
      "expect": {
       "mem": {
        "prod": 1
       }
      }
     }
    ],
    "explain": [
     "Keep the product in a register that `div` does not touch (EBX), clear EDX before every `divl`, and remember that `mull` overwrites EDX."
    ]
   }
  ]
 },
 {
  "id": "past-2025-1",
  "title": "Lab test 1, 2025",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 1 Laborator 2025.pdf",
  "minutes": 60,
  "total": 3.75,
  "intro": [
   "Final lab test, 17 January 2026 (groups 131–134, 151, variant A). Part 0x00: x86, plus the float-decoding question from the general part.",
   "*Partial: the original paper is out of 10 points; Part 0x01 (RISC-V, 3p) and the RISC-V/comparison questions 0x00, 0x01, 0x02, 0x04, 0x05 of Part 0x02 (2.25p) were left out because they are not about the x86 lab. The total here is the x86 part only.*",
   "**Exercise 0x00 (1.5p).** You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer; for every answer, give the instructions (line numbers) that helped you. Format: line number: address: instruction.",
   "    08049166 <f>:",
   "      0x00: 8049166:             push     %ebp",
   "      0x01: 8049167:             mov      %esp,%ebp",
   "      0x02: 8049169:             sub      $0x10,%esp",
   "      0x03: 8049176:             movl     $0x0,-0x8(%ebp)",
   "      0x04: 804917d:             movl     $0x0,-0x4(%ebp)",
   "      0x05: 8049184:             jmp      80491a6 <f+0x40>",
   "      0x06: 8049186:             mov      -0x8(%ebp),%eax",
   "      0x07: 8049189:             lea      0x0(,%eax,4),%edx",
   "      0x08: 8049190:             mov      0x8(%ebp),%eax",
   "      0x09: 8049193:             add      %edx,%eax",
   "      0x0a: 8049195:             mov      (%eax),%eax",
   "      0x0b: 8049197:             cmp      %eax,0x10(%ebp)",
   "      0x0c: 804919a:             jge      80491a2 <f+0x3c>",
   "      0x0d: 804919c:             mov      -0x8(%ebp),%eax",
   "      0x0e: 804919f:             add      %eax,-0x4(%ebp)",
   "      0x0f: 80491a2:             addl     $0x1,-0x8(%ebp)",
   "      0x10: 80491a6:             mov      -0x8(%ebp),%eax",
   "      0x11: 80491a9:             cmp      0xc(%ebp),%eax",
   "      0x12: 80491ac:             jl       8049186 <f+0x20>",
   "      0x13: 80491ae:             mov      -0x4(%ebp),%eax",
   "      0x14: 80491b2:             ret"
  ],
  "questions": [
   {
    "id": "0x00a",
    "points": 0.5,
    "type": "text",
    "q": [
     "How many arguments does procedure `f` receive, and how did you find that number?"
    ],
    "answer": [
     "**3 arguments**, at 0x8, 0xc and 0x10 relative to %ebp (the largest offset, 0x10(%ebp), is used at line 0x0b)."
    ],
    "explain": [
     "Grading in the key: 0.3p for 1 or 2 arguments if the lines are given correctly."
    ]
   },
   {
    "id": "0x00b",
    "points": 0.5,
    "type": "text",
    "q": [
     "What data type does procedure `f` return, and how did you find it?"
    ],
    "answer": [
     "Follow the last write to %eax: line 0x13 `mov -0x4(%ebp),%eax` [0.2p]. -0x4(%ebp) is used in 32-bit instructions (0x04 `movl $0x0`, 0x0e `add %eax,-0x4(%ebp)`), so f returns a `.long` [0.3p]."
    ]
   },
   {
    "id": "0x00c",
    "points": 0.5,
    "type": "text",
    "q": [
     "Procedure `f` contains a loop. Identify all its parts: counter initialisation, the condition to stay in the loop, and the step."
    ],
    "answer": [
     "Backward jump at 0x12 (`jl` to 0x06) [0.2p], conditioned by the `cmp` at 0x11: stay while %eax < 0xc(%ebp) = arg2 [0.1p].",
     "%eax there is the local -0x8(%ebp) (line 0x10), set to 0 at 0x03 and incremented at 0x0f. So the loop is `for (i = 0; i < arg2; i++)` [0.2p]; arg2 is the size of an array.",
     "Body: if v[i] > arg3 (0x0b–0x0c: `cmp %eax,0x10(%ebp); jge` skips when arg3 ≥ v[i]) then sum += i. f returns the sum of the indices of the elements greater than arg3."
    ],
    "explain": [
     "Run the reconstruction: v = {5, 1, 9, 2, 8}, n = 5, x = 4: elements > 4 are at indices 0, 2, 4, so f returns 6.",
     "    # f rebuilt from the objdump listing (endbr32/GOT lines left out, leave added before ret)",
     "    # main calls f with sample arguments; the result is in %eax at et_exit",
     "    .data",
     "    v: .long 5, 1, 9, 2, 8",
     "    .text",
     "    .global main",
     "    f:",
     "    push %ebp",
     "    mov %esp,%ebp",
     "    sub $0x10,%esp",
     "    movl $0x0,-0x8(%ebp)",
     "    movl $0x0,-0x4(%ebp)",
     "    jmp L1a6",
     "    L186:",
     "    mov -0x8(%ebp),%eax",
     "    lea 0x0(,%eax,4),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    mov (%eax),%eax",
     "    cmp %eax,0x10(%ebp)",
     "    jge L1a2",
     "    mov -0x8(%ebp),%eax",
     "    add %eax,-0x4(%ebp)",
     "    L1a2:",
     "    addl $0x1,-0x8(%ebp)",
     "    L1a6:",
     "    mov -0x8(%ebp),%eax",
     "    cmp 0xc(%ebp),%eax",
     "    jl L186",
     "    mov -0x4(%ebp),%eax",
     "    leave",
     "    ret",
     "    main:",
     "    push $4",
     "    push $5",
     "    push $v",
     "    call f",
     "    add $12, %esp",
     "    et_exit:",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "0x01",
    "points": 1.5,
    "type": "text",
    "q": [
     "**Exercise 0x01.** You want to compute and print the square of the cube root of a given float. The `.data` section is:",
     "    x: .float 27",
     "    y: .space 4",
     "    p: .float 0.333333333333",
     "    formatPrintf: .asciz \"sqrt3(x)*sqrt3(x) := %f\\n\"",
     "To compute the cube root, call `powf(x, p)` from libmath, which returns its value following the FPU conventions. To square it, use the SIMD instruction `mulss`. Write the instruction sequence in main that computes the cube root, squares it and prints the result to stdout with a call to `printf`."
    ],
    "answer": [
     "    movss x, %xmm0",
     "    movss p, %xmm1",
     "    sub $8, %esp",
     "    movss %xmm0, 0(%esp)        # arg1 = x (a float: 4 bytes)",
     "    movss %xmm1, 4(%esp)        # arg2 = p",
     "    call powf",
     "    add $8, %esp                # 0.5p",
     "    fstps y                     # the float result comes back in st(0)",
     "    movss y, %xmm0",
     "    mulss %xmm0, %xmm0          # 0.5p",
     "    sub $12, %esp",
     "    movl $formatPrintf, 0(%esp)",
     "    cvtss2sd %xmm0, %xmm0       # printf %f needs a double (8 bytes)",
     "    movsd %xmm0, 4(%esp)",
     "    call printf",
     "    add $12, %esp               # 0.5p",
     "On Linux (gcc -m32 … -lm) it prints `sqrt3(x)*sqrt3(x) := 9.000000` (up to float rounding)."
    ],
    "explain": [
     "The simulator has no libm, so this is self-graded. To check the calling convention, the program below replaces powf with a stand-in that just returns x; then the official sequence prints 27·27 = 729.000000, which shows the arguments, the FPU return, `mulss` and the double passed to printf are all wired correctly.",
     "    .data",
     "    x: .float 27",
     "    y: .space 4",
     "    p: .float 0.333333333333",
     "    formatPrintf: .asciz \"sqrt3(x)*sqrt3(x) := %f\\n\"",
     "    .text",
     "    .global main",
     "    powf:                   # stand-in for libm (not in the simulator): returns x in st(0)",
     "    flds 4(%esp)",
     "    ret",
     "    main:",
     "    movss x, %xmm0",
     "    movss p, %xmm1",
     "    sub $8, %esp",
     "    movss %xmm0, 0(%esp)",
     "    movss %xmm1, 4(%esp)",
     "    call powf",
     "    add $8, %esp",
     "    fstps y",
     "    movss y, %xmm0",
     "    mulss %xmm0, %xmm0",
     "    sub $12, %esp",
     "    movl $formatPrintf, 0(%esp)",
     "    cvtss2sd %xmm0, %xmm0",
     "    movsd %xmm0, 4(%esp)",
     "    call printf",
     "    add $12, %esp",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "G0x03",
    "points": 0.75,
    "type": "value",
    "q": [
     "(General questions, 0x03.) Analysing an executable, you find the single-precision value x = `0xC47A2500`. What number is it in base 10?"
    ],
    "fields": [
     {
      "label": "value (base 10)",
      "answer": "-1000.578125",
      "base": "any"
     }
    ],
    "explain": [
     "0xC47A2500 = 1 | 10001000 | 11110100010010100000000. Negative; exponent 136 − 127 = 9.",
     "1.11110100010010100000000 × 2^9 = 1111101000.10010100000000 (binary).",
     "Integer part 1111101000 = 1000; fraction .100101 = 1/2 + 1/16 + 1/64 = 37/64 = 0.578125 → **−1000.578125** (checked in the simulator with flds/fmuls/fistpl)."
    ]
   }
  ]
 },
 {
  "id": "past-2025-3",
  "title": "Lab test 3, 2025",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 3 Laborator 2025.pdf",
  "minutes": 60,
  "total": 3.75,
  "intro": [
   "Final lab test, 17 January 2026 (groups 141–144, 152, variant A). Part 0x00: x86, plus the float-decoding question from the general part.",
   "*Partial: the original paper is out of 10 points; Part 0x01 (RISC-V, 3p) and the RISC-V questions 0x00, 0x01, 0x02, 0x04, 0x05 of Part 0x02 (2.25p) were left out because they are not about the x86 lab. The total here is the x86 part only.*",
   "**Exercise 0x00 (1.5p).** You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer; for every answer, give the instructions (line numbers) that helped you. Format: line number: address: instruction.",
   "    08049166 <f>:",
   "      0x00: 8049166:             push     %ebp",
   "      0x01: 8049167:             mov      %esp,%ebp",
   "      0x02: 8049169:             sub      $0x14,%esp",
   "      0x03: 8049176:             mov      0xc(%ebp),%eax",
   "      0x04: 8049179:             mov      %al,-0x14(%ebp)",
   "      0x05: 804917c:             movl     $0x0,-0x8(%ebp)",
   "      0x06: 8049183:             movl     $0x0,-0x4(%ebp)",
   "      0x07: 804918a:             jmp      80491a4 <f+0x3e>",
   "      0x08: 804918c:             mov      -0x8(%ebp),%edx",
   "      0x09: 804918f:             mov      0x8(%ebp),%eax",
   "      0x0a: 8049192:             add      %edx,%eax",
   "      0x0b: 8049194:             movzbl   (%eax),%eax",
   "      0x0c: 8049197:             cmp      %al,-0x14(%ebp)",
   "      0x0d: 804919a:             jne      80491a0 <f+0x3a>",
   "      0x0e: 804919c:             addl     $0x1,-0x4(%ebp)",
   "      0x0f: 80491a0:             addl     $0x1,-0x8(%ebp)",
   "      0x10: 80491a4:             mov      -0x8(%ebp),%edx",
   "      0x11: 80491a7:             mov      0x8(%ebp),%eax",
   "      0x12: 80491aa:             add      %edx,%eax",
   "      0x13: 80491ac:             movzbl   (%eax),%eax",
   "      0x14: 80491af:             cmpb     $0,%al",
   "      0x15: 80491b1:             jne      804918c <f+0x26>",
   "      0x16: 80491b3:             mov      -0x4(%ebp),%eax",
   "      0x17: 80491b7:             ret"
  ],
  "questions": [
   {
    "id": "0x00a",
    "points": 0.5,
    "type": "text",
    "q": [
     "How many arguments does procedure `f` receive?"
    ],
    "answer": [
     "**2 arguments**, at 0x8(%ebp) and 0xc(%ebp)."
    ]
   },
   {
    "id": "0x00b",
    "points": 0.5,
    "type": "text",
    "q": [
     "What is the type of the arguments, and how did you find it? (`movzbl` is a mov that converts a byte to a long, filling with zeros.)"
    ],
    "answer": [
     "arg1 (0x8(%ebp)): at 0x09 it is copied to %eax, then the index edx (the local -0x8(%ebp): 0 at 0x05, +1 at 0x0f) is added and one **byte** is read from that address (`movzbl (%eax)`). So arg1 is the address of a character string (char *) [0.25p].",
     "arg2 (0xc(%ebp)): at 0x03 it goes to %eax and at 0x04 only %al is saved in the local -0x14(%ebp); at 0x0c that byte is compared with the current character. So arg2 is a character (one byte) [0.25p]."
    ]
   },
   {
    "id": "0x00c",
    "points": 0.5,
    "type": "text",
    "q": [
     "Procedure `f` contains a loop. Identify the condition for leaving it (explain it; just quoting the assembly instructions is not enough)."
    ],
    "answer": [
     "The backward jump is `jne` at 0x15, after `cmpb $0,%al` at 0x14. %al is the current character s[i] (0x10–0x13), so the loop continues while s[i] ≠ 0 and **ends at the null terminator** of the string.",
     "f counts how many times the character arg2 appears in the string arg1 (0x0c–0x0e)."
    ],
    "explain": [
     "Run the reconstruction: f(\"banana\", 'a') returns 3.",
     "    # f rebuilt from the objdump listing (endbr32/GOT lines left out, leave added before ret)",
     "    # main calls f with sample arguments; the result is in %eax at et_exit",
     "    .data",
     "    s: .asciz \"banana\"",
     "    .text",
     "    .global main",
     "    f:",
     "    push %ebp",
     "    mov %esp,%ebp",
     "    sub $0x14,%esp",
     "    mov 0xc(%ebp),%eax",
     "    mov %al,-0x14(%ebp)",
     "    movl $0x0,-0x8(%ebp)",
     "    movl $0x0,-0x4(%ebp)",
     "    jmp L1a4",
     "    L18c:",
     "    mov -0x8(%ebp),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    movzbl (%eax),%eax",
     "    cmp %al,-0x14(%ebp)",
     "    jne L1a0",
     "    addl $0x1,-0x4(%ebp)",
     "    L1a0:",
     "    addl $0x1,-0x8(%ebp)",
     "    L1a4:",
     "    mov -0x8(%ebp),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    movzbl (%eax),%eax",
     "    cmpb $0,%al",
     "    jne L18c",
     "    mov -0x4(%ebp),%eax",
     "    leave",
     "    ret",
     "    main:",
     "    push $'a'",
     "    push $s",
     "    call f",
     "    add $8, %esp",
     "    et_exit:",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "0x01",
    "points": 1.5,
    "type": "text",
    "q": [
     "**Exercise 0x01.** You want to compute and print Γ(x/2) (the extension of the factorial, Γ(z) = ∫₀^∞ t^(z−1) e^(−t) dt). The `.data` section is:",
     "    x: .float 3",
     "    y: .space 4",
     "    formatPrintf: .asciz \"tgammaf(x/2) = %f\\n\"",
     "To compute Γ(x/2), call `tgammaf(x/2)` from libmath, which returns its value following the FPU conventions. For x/2 use the SIMD instruction `divss`. Write the instruction sequence in main that computes x/2, applies Γ and prints the result to stdout with `printf`."
    ],
    "answer": [
     "    movl $2, %eax",
     "    cvtsi2ss %eax, %xmm1",
     "    movss x, %xmm0",
     "    divss %xmm1, %xmm0          # x / 2   (0.5p)",
     "    sub $4, %esp",
     "    movss %xmm0, 0(%esp)",
     "    call tgammaf",
     "    add $4, %esp",
     "    fstps y                     # result from st(0)   (0.5p)",
     "    sub $12, %esp",
     "    movl $formatPrintf, 0(%esp)",
     "    movss y, %xmm0",
     "    cvtss2sd %xmm0, %xmm0       # %f takes a double",
     "    movsd %xmm0, 4(%esp)",
     "    call printf",
     "    add $12, %esp               # (0.5p)",
     "On Linux (linked with -lm) it prints `tgammaf(x/2) = 0.886227` (Γ(1.5) = √π / 2)."
    ],
    "explain": [
     "The simulator has no libm. With a stand-in tgammaf that returns its argument, the official sequence prints `tgammaf(x/2) = 1.500000`, confirming x/2 = 1.5 is passed and the printf call is correct.",
     "    .data",
     "    x: .float 3",
     "    y: .space 4",
     "    formatPrintf: .asciz \"tgammaf(x/2) = %f\\n\"",
     "    .text",
     "    .global main",
     "    tgammaf:                # stand-in for libm (not in the simulator): returns its argument",
     "    flds 4(%esp)",
     "    ret",
     "    main:",
     "    movl $2, %eax",
     "    cvtsi2ss %eax, %xmm1",
     "    movss x, %xmm0",
     "    divss %xmm1, %xmm0",
     "    sub $4, %esp",
     "    movss %xmm0, 0(%esp)",
     "    call tgammaf",
     "    add $4, %esp",
     "    fstps y",
     "    sub $12, %esp",
     "    movl $formatPrintf, 0(%esp)",
     "    movss y, %xmm0",
     "    cvtss2sd %xmm0, %xmm0",
     "    movsd %xmm0, 4(%esp)",
     "    call printf",
     "    add $12, %esp",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "G0x03",
    "points": 0.75,
    "type": "value",
    "q": [
     "(General questions, 0x03.) Analysing an executable, you find the single-precision value x = `0xC4801D00`. What number is it in base 10?"
    ],
    "fields": [
     {
      "label": "value (base 10)",
      "answer": "-1024.90625",
      "base": "any"
     }
    ],
    "explain": [
     "0xC4801D00 = 1 | 10001001 | 00000000001110100000000. Negative; exponent 137 − 127 = 10.",
     "1.00000000001110100000000 × 2^10 = 10000000000.11101 (binary).",
     "2^10 = 1024; .11101 = 1/2 + 1/4 + 1/8 + 1/32 = 29/32 = 0.90625 → **−1024.90625** (checked in the simulator)."
    ]
   }
  ]
 },
 {
  "id": "past-2025-4",
  "title": "Lab test 4, 2025",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 4 Laborator 2025.pdf",
  "minutes": 60,
  "total": 3.75,
  "intro": [
   "Final lab test, 17 January 2026 (groups 141–144, 152, variant B). Part 0x00: x86, plus the float-decoding question from the general part.",
   "*Partial: the original paper is out of 10 points; Part 0x01 (RISC-V, performance, cache: 3p) and the RISC-V questions 0x00, 0x01, 0x02, 0x04, 0x05 of Part 0x02 (2.25p) were left out because they are not about the x86 lab. The total here is the x86 part only.*",
   "**Exercise 0x00 (1.5p).** You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer; for every answer, give the instructions (line numbers) that helped you. Format: line number: address: instruction.",
   "    08049166 <f>:",
   "      0x00: 8049166:             push     %ebp",
   "      0x01: 8049167:             mov      %esp,%ebp",
   "      0x02: 8049169:             sub      $0x14,%esp",
   "      0x03: 8049176:             mov      0x8(%ebp),%eax",
   "      0x04: 8049179:             mov      %al,-0x14(%ebp)",
   "      0x05: 804917c:             movl     $0x0,-0x8(%ebp)",
   "      0x06: 8049183:             movl     $0x0,-0x4(%ebp)",
   "      0x07: 804918a:             jmp      80491a4 <f+0x3e>",
   "      0x08: 804918c:             mov      -0x8(%ebp),%edx",
   "      0x09: 804918f:             mov      0xc(%ebp),%eax",
   "      0x0a: 8049192:             add      %edx,%eax",
   "      0x0b: 8049194:             movzbl   (%eax),%eax",
   "      0x0c: 8049197:             cmp      %al,-0x14(%ebp)",
   "      0x0d: 804919a:             jl       80491a0 <f+0x3a>",
   "      0x0e: 804919c:             addl     $0x1,-0x4(%ebp)",
   "      0x0f: 80491a0:             addl     $0x1,-0x8(%ebp)",
   "      0x10: 80491a4:             mov      -0x8(%ebp),%edx",
   "      0x11: 80491a7:             mov      0xc(%ebp),%eax",
   "      0x12: 80491aa:             add      %edx,%eax",
   "      0x13: 80491ac:             movzbl   (%eax),%eax",
   "      0x14: 80491af:             cmpb     $0,%al",
   "      0x15: 80491b1:             jne      804918c <f+0x26>",
   "      0x16: 80491b3:             mov      -0x4(%ebp),%edx",
   "      0x17: 80491b6:             mov      0x10(%ebp),%eax",
   "      0x18: 80491b9:             add      %edx,%eax",
   "      0x19: 80491bc:             ret"
  ],
  "questions": [
   {
    "id": "0x00a",
    "points": 0.5,
    "type": "text",
    "q": [
     "How many arguments does procedure `f` receive?"
    ],
    "answer": [
     "**3 arguments**, at 0x8(%ebp), 0xc(%ebp) and 0x10(%ebp) (the largest offset is at line 0x17)."
    ]
   },
   {
    "id": "0x00b",
    "points": 0.5,
    "type": "text",
    "q": [
     "What is the type of the arguments, and how did you find it? (`movzbl` is a mov that converts a byte to a long.)"
    ],
    "answer": [
     "arg1 (0x8(%ebp)): copied to %eax at 0x03, and only %al is saved in a local (0x04) → a **char** (one byte).",
     "arg2 (0xc(%ebp)): 0x09–0x0b add the index (local -0x8(%ebp), 0 at 0x05, +1 at 0x0f) and read one byte with `movzbl` → the address of a **character string**.",
     "arg3 (0x10(%ebp)): only used in long instructions and added to the return value (0x17–0x18) → a **long**.",
     "Grading in the key: 0.15p per correct type, plus 0.05p if at least one is correct."
    ]
   },
   {
    "id": "0x00c",
    "points": 0.5,
    "type": "text",
    "q": [
     "Procedure `f` contains a loop. Identify the condition for leaving it (explain it; just quoting the assembly instructions is not enough)."
    ],
    "answer": [
     "The backward jump is `jne` at 0x15, after `cmpb $0,%al` (0x14); %al is the current character of the string (0x10–0x13). The loop goes through the string and **stops at its null terminator** (s[i] == 0).",
     "In the body, `cmp %al,-0x14(%ebp); jl` skips the count when c < s[i], so f returns (number of characters s[i] ≤ c) + arg3."
    ],
    "explain": [
     "Run the reconstruction: f('b', \"banana\", 100): the characters ≤ 'b' are b, a, a, a → 4, plus 100 = 104.",
     "    # f rebuilt from the objdump listing (endbr32/GOT lines left out, leave added before ret)",
     "    # main calls f with sample arguments; the result is in %eax at et_exit",
     "    .data",
     "    s: .asciz \"banana\"",
     "    .text",
     "    .global main",
     "    f:",
     "    push %ebp",
     "    mov %esp,%ebp",
     "    sub $0x14,%esp",
     "    mov 0x8(%ebp),%eax",
     "    mov %al,-0x14(%ebp)",
     "    movl $0x0,-0x8(%ebp)",
     "    movl $0x0,-0x4(%ebp)",
     "    jmp L1a4",
     "    L18c:",
     "    mov -0x8(%ebp),%edx",
     "    mov 0xc(%ebp),%eax",
     "    add %edx,%eax",
     "    movzbl (%eax),%eax",
     "    cmp %al,-0x14(%ebp)",
     "    jl L1a0",
     "    addl $0x1,-0x4(%ebp)",
     "    L1a0:",
     "    addl $0x1,-0x8(%ebp)",
     "    L1a4:",
     "    mov -0x8(%ebp),%edx",
     "    mov 0xc(%ebp),%eax",
     "    add %edx,%eax",
     "    movzbl (%eax),%eax",
     "    cmpb $0,%al",
     "    jne L18c",
     "    mov -0x4(%ebp),%edx",
     "    mov 0x10(%ebp),%eax",
     "    add %edx,%eax",
     "    leave",
     "    ret",
     "    main:",
     "    push $100",
     "    push $s",
     "    push $'b'",
     "    call f",
     "    add $12, %esp",
     "    et_exit:",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "0x01",
    "points": 1.5,
    "type": "text",
    "q": [
     "**Exercise 0x01.** You want to compute and print erf(x/4) (erf(z) = 2/√π ∫₀^z e^(−t²) dt). The `.data` section is:",
     "    x: .float 5",
     "    y: .space 4",
     "    formatPrintf: .asciz \"erf(5/4) = %f\\n\"",
     "To compute erf(x/4), call the libmath procedure `erf(x/4)`, which returns its value following the FPU conventions. For x/4 use the SIMD instruction `divss`. Write the instruction sequence in main that computes x/4, applies erf and prints the result with `printf`."
    ],
    "answer": [
     "    movl $4, %eax",
     "    cvtsi2ss %eax, %xmm1",
     "    movss x, %xmm0",
     "    divss %xmm1, %xmm0          # x / 4   (0.5p)",
     "    sub $4, %esp",
     "    movss %xmm0, 0(%esp)",
     "    call erff                   # float version of erf",
     "    add $4, %esp",
     "    fstps y                     # (0.5p)",
     "    sub $12, %esp",
     "    movl $formatPrintf, 0(%esp)",
     "    movss y, %xmm0",
     "    cvtss2sd %xmm0, %xmm0",
     "    movsd %xmm0, 4(%esp)",
     "    call printf",
     "    add $12, %esp               # (0.5p)",
     "On Linux (linked with -lm) it prints `erf(5/4) = 0.922900`."
    ],
    "explain": [
     "The key calls `erff`, the float version, because the argument is pushed as a 4-byte float; `erf` itself takes a double (8 bytes) and would need `cvtss2sd` + 8 bytes of stack.",
     "The simulator has no libm; with a stand-in erff that returns its argument, the official sequence prints `erf(5/4) = 1.250000` (= 5/4), which confirms the argument passing and the printf call.",
     "    .data",
     "    x: .float 5",
     "    y: .space 4",
     "    formatPrintf: .asciz \"erf(5/4) = %f\\n\"",
     "    .text",
     "    .global main",
     "    erff:                   # stand-in for libm (not in the simulator): returns its argument",
     "    flds 4(%esp)",
     "    ret",
     "    main:",
     "    movl $4, %eax",
     "    cvtsi2ss %eax, %xmm1",
     "    movss x, %xmm0",
     "    divss %xmm1, %xmm0",
     "    sub $4, %esp",
     "    movss %xmm0, 0(%esp)",
     "    call erff",
     "    add $4, %esp",
     "    fstps y",
     "    sub $12, %esp",
     "    movl $formatPrintf, 0(%esp)",
     "    movss y, %xmm0",
     "    cvtss2sd %xmm0, %xmm0",
     "    movsd %xmm0, 4(%esp)",
     "    call printf",
     "    add $12, %esp",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "G0x03",
    "points": 0.75,
    "type": "value",
    "q": [
     "(General questions, 0x03.) Analysing an executable, you find the single-precision value x = `0xC5000C80`. What number is it in base 10?"
    ],
    "fields": [
     {
      "label": "value (base 10)",
      "answer": "-2048.78125",
      "base": "any"
     }
    ],
    "explain": [
     "0xC5000C80 = 1 | 10001010 | 00000000000110010000000. Negative; exponent 138 − 127 = 11.",
     "1.00000000000110010000000 × 2^11 = 100000000000.11001 (binary).",
     "2^11 = 2048; .11001 = 1/2 + 1/4 + 1/32 = 25/32 = 0.78125 → **−2048.78125** (checked in the simulator)."
    ]
   }
  ]
 },
 {
  "id": "past-2024-1",
  "title": "Lab test 1, 2024",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 1 Laborator 2024.pdf",
  "minutes": 60,
  "total": 6,
  "intro": [
   "Final lab test, January 2025 (series 13). Part 0x00: x86, reading a disassembled executable.",
   "*Partial: the original paper is out of 10 points; Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) were left out because they are not about the x86 lab. The total here is the x86 part only.*",
   "You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, say which instructions helped you.",
   "    000011ad <f>:",
   "      11b1: 55                   push     %ebp",
   "      11b2: 89 e5                mov      %esp,%ebp",
   "      11b4: 83 ec 10             sub      $0x10,%esp",
   "      11c1: c7 45 fc 00 00 00 00 movl     $0x0,-0x4(%ebp)",
   "      11c8: c7 45 f8 00 00 00 00 movl     $0x0,-0x8(%ebp)",
   "      11cf: eb 4b                jmp      121c <f+0x6f>",
   "      11d1: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      11d4: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      11db: 8b 45 08             mov      0x8(%ebp),%eax",
   "      11de: 01 d0                add      %edx,%eax",
   "      11e0: 8b 00                mov      (%eax),%eax",
   "      11e2: 39 45 10             cmp      %eax,0x10(%ebp)",
   "      11e5: 7f 31                jg       1218 <f+0x6b>",
   "      11e7: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      11ea: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      11f1: 8b 45 08             mov      0x8(%ebp),%eax",
   "      11f4: 01 d0                add      %edx,%eax",
   "      11f6: 8b 00                mov      (%eax),%eax",
   "      11f8: 39 45 14             cmp      %eax,0x14(%ebp)",
   "      11fb: 7c 1b                jl       1218 <f+0x6b>",
   "      11fd: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      1200: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      1207: 8b 45 08             mov      0x8(%ebp),%eax",
   "      120a: 01 d0                add      %edx,%eax",
   "      120c: 8b 10                mov      (%eax),%edx",
   "      120e: 89 d0                mov      %edx,%eax",
   "      1210: c1 e0 02             shl      $0x2,%eax",
   "      1213: 01 d0                add      %edx,%eax",
   "      1215: 01 45 fc             add      %eax,-0x4(%ebp)",
   "      1218: 83 45 f8 02          addl     $0x2,-0x8(%ebp)",
   "      121c: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      121f: 3b 45 0c             cmp      0xc(%ebp),%eax",
   "      1222: 7c ad                jl       11d1 <f+0x24>",
   "      1224: 8b 45 fc             mov      -0x4(%ebp),%eax",
   "      1228: c3                   ret",
   "    00001229 <g>:",
   "      122d: 55                   push     %ebp",
   "      122e: 89 e5                mov      %esp,%ebp",
   "      1230: 53                   push     %ebx",
   "      1231: 83 ec 14             sub      $0x14,%esp",
   "      123f: 6a 0a                push     $0xa",
   "      1241: 6a 00                push     $0x0",
   "      1243: ff 75 0c             pushl    0xc(%ebp)",
   "      1246: ff 75 08             pushl    0x8(%ebp)",
   "      1249: e8 5f ff ff ff       call     11ad <f>",
   "      124e: 83 c4 10             add      $0x10,%esp",
   "      1251: 89 45 f8             mov      %eax,-0x8(%ebp)",
   "      1254: d9 ee                fldz",
   "      1256: d9 5d f4             fstps    -0xc(%ebp)",
   "      1259: c7 45 f0 00 00 00 00 movl     $0x0,-0x10(%ebp)",
   "      1260: eb 26                jmp      1288 <g+0x5f>",
   "      1262: 8b 45 f0             mov      -0x10(%ebp),%eax",
   "      1265: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      126c: 8b 45 08             mov      0x8(%ebp),%eax",
   "      126f: 01 d0                add      %edx,%eax",
   "      1271: 8b 00                mov      (%eax),%eax",
   "      1273: 89 45 e8             mov      %eax,-0x18(%ebp)",
   "      1276: db 45 e8             fildl    -0x18(%ebp)",
   "      1279: d8 4d 10             fmuls    0x10(%ebp)",
   "      127c: d9 45 f4             flds     -0xc(%ebp)",
   "      127f: de c1                faddp    %st,%st(1)",
   "      1281: d9 5d f4             fstps    -0xc(%ebp)",
   "      1284: 83 45 f0 01          addl     $0x1,-0x10(%ebp)",
   "      1288: 8b 45 f0             mov      -0x10(%ebp),%eax",
   "      128b: 3b 45 0c             cmp      0xc(%ebp),%eax",
   "      128e: 7c d2                jl       1262 <g+0x39>",
   "      1290: d9 45 f4             flds     -0xc(%ebp)",
   "      1293: 8b 5d fc             mov      -0x4(%ebp),%ebx",
   "      1297: c3                   ret"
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
     "**4 arguments.** The largest positive offset from %ebp used in f is `0x14(%ebp)` (at 11f8), so the arguments are at 0x8, 0xc, 0x10 and 0x14 relative to %ebp.",
     "Alternative: in g, f is called after four pushes (123f–1246: `$0xa`, `$0x0`, `0xc(%ebp)`, `0x8(%ebp)`) and the caller cleans up `add $0x10, %esp` = 16 bytes = 4 arguments."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "What data type does procedure `f` return, and how did you find it?"
    ],
    "answer": [
     "Follow %eax: the last write is at 1224, `mov -0x4(%ebp), %eax`. The local -0x4(%ebp) is only used with 32-bit instructions (`movl $0x0,-0x4(%ebp)` at 11c1, `add %eax,-0x4(%ebp)` at 1215).",
     "So f returns a 32-bit integer (a `.long` / int)."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "While analysing the executable you notice the value `0x40200000` in `.data`. Reading the code, you realise it is actually a **single-precision (float)** representation of a rational number. What number is it?"
    ],
    "fields": [
     {
      "label": "value (base 10)",
      "answer": "2.5",
      "base": "any"
     }
    ],
    "explain": [
     "0x40200000 = 0 | 10000000 | 01000000000000000000000.",
     "Sign 0 (positive), exponent 0b10000000 = 128, 128 − 127 = 1, mantissa 1.01 (binary) = 1.25.",
     "Value = 1.25 × 2^1 = **2.5**. (Checked in the simulator: `flds` of 0x40200000 times 64 stored with `fistpl` gives 160 = 2.5 × 64.)"
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "The hex encoding of the instructions catches your eye and you want to understand it. Look at the `jl` instructions. Knowing that 0x1b = 27 and 0xad = −83, work out the rule of this encoding. Why is this called a **short** jump?"
    ],
    "answer": [
     "`jl label` is encoded `7c zz`: 7c is the opcode, zz is a signed 8-bit displacement (two's complement).",
     "At 11fb, `7c 1b` jumps to 1218; at 1222, `7c ad` jumps to 11d1. The displacement is added to the address of the **next** instruction (the value of %eip after the jump has been fetched): 11fd + 0x1b = 1218, and 1224 − 83 = 1224 − 0x53 = 11d1.",
     "One signed byte only reaches −128 … +127 bytes from there, hence a *short* jump (far targets need the long form `0f 8c` + 4-byte displacement)."
    ],
    "explain": [
     "The official key says the offset is measured \"from the current instruction\"; the arithmetic only works from the next instruction (11fb + 27 = 1216, not 1218). Both are accepted in grading, but the correct base is the next instruction's address."
    ]
   },
   {
    "id": "e",
    "points": 0.5,
    "type": "text",
    "q": [
     "Procedure `f` contains a loop. Identify all its parts: the initialisation of the counter, the condition to stay in the loop, and the step (the operation applied to the counter)."
    ],
    "answer": [
     "The backward jump `jl 11d1` at 1222 closes the loop; the counter is the local -0x8(%ebp).",
     "- init: `movl $0x0,-0x8(%ebp)` at 11c8 → i = 0 (the sum -0x4(%ebp) is also set to 0 at 11c1);",
     "- condition: 121c–1222 `cmp 0xc(%ebp),%eax; jl` → stay while i < arg2 (signed);",
     "- step: `addl $0x2,-0x8(%ebp)` at 1218 → i += 2.",
     "So: `for (i = 0; i < n; i += 2)`. In the body, v[i] (arg1 is an array of longs: `lea 0(,%eax,4)` + arg1) is compared with arg3 and arg4: if arg3 ≤ v[i] ≤ arg4 then sum += 5·v[i] (`shl $2` + add = ×5).",
     "In C: `int f(int *v, int n, int lo, int hi) { int s = 0; for (int i = 0; i < n; i += 2) if (lo <= v[i] && v[i] <= hi) s += 5 * v[i]; return s; }`"
    ],
    "explain": [
     "Run the reconstruction below: with v = {3, 7, 12, 1, 5, 9}, n = 6, lo = 0, hi = 10 it returns 40 (elements at even indices: 3, 12, 5; only 3 and 5 are in [0, 10]; 5·(3+5) = 40).",
     "    # f rebuilt from the objdump listing (endbr32/GOT lines left out, leave added before ret)",
     "    # main calls f with sample arguments; the result is in %eax at et_exit",
     "    .data",
     "    v: .long 3, 7, 12, 1, 5, 9",
     "    .text",
     "    .global main",
     "    f:",
     "    push %ebp",
     "    mov %esp,%ebp",
     "    sub $0x10,%esp",
     "    movl $0x0,-0x4(%ebp)",
     "    movl $0x0,-0x8(%ebp)",
     "    jmp L121c",
     "    L11d1:",
     "    mov -0x8(%ebp),%eax",
     "    lea 0x0(,%eax,4),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    mov (%eax),%eax",
     "    cmp %eax,0x10(%ebp)",
     "    jg L1218",
     "    mov -0x8(%ebp),%eax",
     "    lea 0x0(,%eax,4),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    mov (%eax),%eax",
     "    cmp %eax,0x14(%ebp)",
     "    jl L1218",
     "    mov -0x8(%ebp),%eax",
     "    lea 0x0(,%eax,4),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    mov (%eax),%edx",
     "    mov %edx,%eax",
     "    shl $0x2,%eax",
     "    add %edx,%eax",
     "    add %eax,-0x4(%ebp)",
     "    L1218:",
     "    addl $0x2,-0x8(%ebp)",
     "    L121c:",
     "    mov -0x8(%ebp),%eax",
     "    cmp 0xc(%ebp),%eax",
     "    jl L11d1",
     "    mov -0x4(%ebp),%eax",
     "    leave",
     "    ret",
     "    main:",
     "    push $10",
     "    push $0",
     "    push $6",
     "    push $v",
     "    call f",
     "    add $16, %esp",
     "    et_exit:",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "f",
    "points": 1,
    "type": "text",
    "q": [
     "Now analyse procedure `g`. You notice floating-point instructions: `fldz` pushes 0 on the FPU stack (into %st(0)), `fildl op` pushes the integer op converted to float, `fmuls op` does %st(0) := %st(0) · op (op a float in memory), `faddp op1, op2` does op2 := op2 + op1 and pops (for `faddp %st, %st(1)`: %st(1) += %st(0), then pop). With this, identify the loop and what it computes."
    ],
    "answer": [
     "The backward jump `jl 1262` at 128e closes the loop. Counter -0x10(%ebp): set to 0 at 1259, `addl $1` at 1284, stay while counter < arg2 (1288–128e) → `for (i = 0; i < n; i++)`.",
     "1262–1271 load v[i] (arg1 is an array of longs) into %eax; 1273 stores it in the temporary -0x18(%ebp); 1276 `fildl` converts v[i] to float; 1279 multiplies by arg3 (a float); 127c loads -0xc(%ebp), which was set to 0.0 by `fldz; fstps -0xc(%ebp)` at 1254–1256; 127f adds and pops; 1281 stores back.",
     "So g computes `sum += v[i] * x` for every i: sum = x · (v[0] + … + v[n−1]), returned in %st(0) (`flds -0xc(%ebp)` at 1290 – floats are returned on the FPU stack).",
     "Before the loop, g also calls f(v, n, 0, 10) and keeps the result in -0x8(%ebp), but never uses it."
    ]
   },
   {
    "id": "g",
    "points": 0.5,
    "type": "text",
    "q": [
     "Rewrite the FPU-stack instructions of procedure `g` (addresses 1276–1281) with SIMD (SSE) instructions. What is the equivalent?"
    ],
    "answer": [
     "    cvtsi2ss -0x18(%ebp), %xmm1    # 1276: int v[i] -> float",
     "    mulss 0x10(%ebp), %xmm1        # 1279: * x (arg3 is already a float)",
     "    movss -0xc(%ebp), %xmm0        # 127c: running sum",
     "    addss %xmm1, %xmm0             # 127f: sum + v[i]*x",
     "    movss %xmm0, -0xc(%ebp)        # 1281: store the sum",
     "Any equivalent sequence is accepted."
    ],
    "explain": [
     "**Disagreement with the official key.** The key gives `mov $0,%eax; cvtsi2ss %eax,%xmm0; cvtsi2ss -0x18(%ebp),%xmm1; mov 0x10(%ebp),%eax; cvtsi2ss %eax,%xmm2; mulss %xmm2,%xmm1; addss %xmm1,%xmm0`. That is wrong in two ways: arg3 is a float (it is used by `fmuls`), so `cvtsi2ss` of its bits converts the integer 0x40200000 instead of using 2.5; and it starts from 0 instead of the running sum -0xc(%ebp) and never stores it back.",
     "Checked in the simulator with sum = 1.0, v[i] = 3, x = 2.5: the FPU code gives 8.5, the corrected SSE code 8.5, the key's code 3227516928.0.",
     "    .data",
     "    fmt: .asciz \"fpu=%f official=%f corrected=%f\\n\"",
     "    .text",
     "    .global main",
     "    main:",
     "    push %ebp",
     "    mov %esp, %ebp",
     "    sub $0x40, %esp",
     "    movl $0x40200000, 0x10(%ebp)   # arg3 = 2.5f (pretend)",
     "    movl $0x3f800000, -0xc(%ebp)   # running sum = 1.0f",
     "    movl $3, -0x18(%ebp)           # v[i] = 3",
     "    # FPU original (1276-1281)",
     "    fildl -0x18(%ebp)",
     "    fmuls 0x10(%ebp)",
     "    flds -0xc(%ebp)",
     "    faddp %st, %st(1)",
     "    fstps -0x20(%ebp)",
     "    # official SIMD",
     "    mov $0, %eax",
     "    cvtsi2ss %eax, %xmm0",
     "    cvtsi2ss -0x18(%ebp), %xmm1",
     "    mov 0x10(%ebp), %eax",
     "    cvtsi2ss %eax, %xmm2",
     "    mulss %xmm2, %xmm1",
     "    addss %xmm1, %xmm0",
     "    movss %xmm0, -0x24(%ebp)",
     "    # corrected SIMD",
     "    cvtsi2ss -0x18(%ebp), %xmm1",
     "    mulss 0x10(%ebp), %xmm1",
     "    movss -0xc(%ebp), %xmm0",
     "    addss %xmm1, %xmm0",
     "    movss %xmm0, -0x28(%ebp)",
     "    sub $32, %esp",
     "    movl $fmt, 0(%esp)",
     "    cvtss2sd -0x20(%ebp), %xmm0",
     "    movsd %xmm0, 4(%esp)",
     "    cvtss2sd -0x24(%ebp), %xmm0",
     "    movsd %xmm0, 12(%esp)",
     "    cvtss2sd -0x28(%ebp), %xmm0",
     "    movsd %xmm0, 20(%esp)",
     "    call printf",
     "    add $32, %esp",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "h",
    "points": 1,
    "type": "text",
    "q": [
     "At address 1249, g makes a nested call to f. Draw the stack at the moment it is deepest, starting with the arguments received by g."
    ],
    "answer": [
     "From high addresses (top of the picture) to low addresses:",
     "    arg3 of g: x (float)          <- 0x10(%ebp_g)",
     "    arg2 of g: n                  <- 0xc(%ebp_g)",
     "    arg1 of g: v                  <- 0x8(%ebp_g)",
     "    return address of g",
     "    saved %ebp (of g's caller)    <- %ebp_g",
     "    saved %ebx                    <- -0x4(%ebp_g)",
     "    5 local slots of g (sub $0x14): -0x8 result of f, -0xc float sum, -0x10 i, -0x14, -0x18 temp",
     "    0xa  (arg4 of f)",
     "    0x0  (arg3 of f)",
     "    n    (arg2 of f)",
     "    v    (arg1 of f)",
     "    return address 0x124e (back into g)",
     "    saved %ebp of g               <- %ebp_f",
     "    4 local slots of f (sub $0x10): -0x4 sum, -0x8 i, -0xc, -0x10   <- %esp",
     "The arguments of f are pushed right to left, so the first argument (v) ends up closest to the return address."
    ]
   }
  ]
 },
 {
  "id": "past-2024-2",
  "title": "Lab test 2, 2024",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 2 Laborator 2024.pdf",
  "minutes": 60,
  "total": 6,
  "intro": [
   "Final lab test, 16 January 2025 (series 14, variant 1). Part 0x00: x86, reading a disassembled executable.",
   "*Partial: the original paper is out of 10 points; Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) were left out because they are not about the x86 lab. The total here is the x86 part only.*",
   "You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code (g is shown as compiler output). Analyse it and answer the questions; for every answer, say which instructions helped you.",
   "    000011ad <f>:",
   "      11b1: 55                   push     %ebp",
   "      11b2: 89 e5                mov      %esp,%ebp",
   "      11b4: 83 ec 10             sub      $0x10,%esp",
   "      11bc: 05 20 2e 00 00       add      $0x2e20,%eax",
   "      11c1: c7 45 f8 00 00 00 00 movl     $0x0,-0x8(%ebp)",
   "      11c8: c7 45 fc 00 00 00 00 movl     $0x0,-0x4(%ebp)",
   "      11cf: eb 2e                jmp      11ff <f+0x52>",
   "      11d1: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      11d4: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      11db: 8b 45 08             mov      0x8(%ebp),%eax",
   "      11de: 01 d0                add      %edx,%eax",
   "      11e0: 8b 10                mov      (%eax),%edx",
   "      11e2: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      11e5: 8d 0c 85 00 00 00 00 lea      0x0(,%eax,4),%ecx",
   "      11ec: 8b 45 08             mov      0x8(%ebp),%eax",
   "      11ef: 01 c8                add      %ecx,%eax",
   "      11f1: 8b 00                mov      (%eax),%eax",
   "      11f3: 0f af c2             imul     %edx,%eax",
   "      11f6: 2b 45 10             sub      0x10(%ebp),%eax",
   "      11f9: 01 45 fc             add      %eax,-0x4(%ebp)",
   "      11fc: d1 65 f8             shll     -0x8(%ebp)",
   "      11ff: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      1202: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      1209: 8b 45 08             mov      0x8(%ebp),%eax",
   "      120c: 01 d0                add      %edx,%eax",
   "      120e: 8b 00                mov      (%eax),%eax",
   "      1210: 85 c0                test     %eax,%eax",
   "      1212: 75 bd                jne      11d1 <f+0x24>",
   "      1214: 8b 45 fc             mov      -0x4(%ebp),%eax",
   "      1218: c3                   ret",
   "    g00 <g>:",
   "      g01:                       pushl    %ebp",
   "      g02:                       movl     %esp, %ebp",
   "      g03:                       subl     $20, %esp",
   "      g04:                       movl     $0, -8(%ebp)",
   "      g05:                       movl     $0, -4(%ebp)",
   "      g06:                       jmp      .L9",
   "          .L10:",
   "      g07:                       movl     12(%ebp), %eax",
   "      g08:                       subl     -4(%ebp), %eax",
   "      g09:                       movl     -4(%ebp), %edx",
   "      g0A:                       leal     0(,%edx,4), %ecx",
   "      g0B:                       movl     8(%ebp), %edx",
   "      g0C:                       addl     %ecx, %edx",
   "      g0D:                       pushl    $2",
   "      g0E:                       pushl    %eax",
   "      g0F:                       pushl    %edx",
   "      g10:                       call     f",
   "      g11:                       addl     $12, %esp",
   "      g12:                       movl     %eax, -20(%ebp)",
   "      g13:                       fildl    -20(%ebp)",
   "      g14:                       fdivs    16(%ebp)",
   "      g15:                       fstps    -20(%ebp)",
   "      g16:                       cvttss2sil -20(%ebp), %eax",
   "      g17:                       movl     %eax, -12(%ebp)",
   "      g18:                       movl     -12(%ebp), %eax",
   "      g19:                       addl     %eax, -8(%ebp)",
   "      g1A:                       addl     $1, -4(%ebp)",
   "          .L9:",
   "      g1B:                       movl     -4(%ebp), %eax",
   "      g1C:                       cmpl     12(%ebp), %eax",
   "      g1D:                       jl       .L10",
   "      g1E:                       fildl    -8(%ebp)",
   "      g1F:                       ret"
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
     "**3 arguments**: the positive offsets 0x8(%ebp), 0xc(%ebp) (implied) and 0x10(%ebp) (at 11f6 `sub 0x10(%ebp),%eax`).",
     "Confirmed by the call in g: three pushes before `call f` (g0D–g0F) and `addl $12, %esp` after it (g11)."
    ],
    "explain": [
     "Note: arg2 (0xc(%ebp)) is never read inside f – the loop stops on a 0 element, not on n – but it is still passed, as g shows."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "What data type does procedure `f` return, and how did you find it?"
    ],
    "answer": [
     "At 1214 the return value is copied from -0x4(%ebp) into %eax; -0x4(%ebp) is used at 11c8 (`movl $0`) and 11f9 (`add %eax,-0x4(%ebp)`), 32-bit instructions. So f returns a `.long` (32-bit int)."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "You want to test with a float value and choose **−32.5**. What is its single-precision (32-bit) representation? Write it in hex."
    ],
    "fields": [
     {
      "label": "-32.5 as float (hex)",
      "answer": "0xC2020000",
      "base": "hex"
     }
    ],
    "explain": [
     "Sign 1. 32.5 = 100000.1 (binary) = 1.000001 × 2^5.",
     "Exponent 5 + 127 = 132 = 10000100; mantissa 00000100000000000000000.",
     "1 10000100 00000100000000000000000 = 1100 0010 0000 0010 0000 … = **0xC2020000** (checked: `.float -32.5` loaded with `movl` gives EAX = 0xc2020000 in the simulator)."
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "You want to see how `-0x8(%ebp)` is represented in the machine code. Analyse f and explain how you deduce the representation."
    ],
    "answer": [
     "Compare the instructions that use -0x8(%ebp): 11d1 `8b 45 f8`, 11e2 `8b 45 f8`, 11fc `d1 65 f8`, 11ff `8b 45 f8` (and 11c1 `c7 45 f8 …`).",
     "The common part is the last byte **f8**: the 8-bit signed displacement −8 in two's complement (0x100 − 8 = 0xf8). The byte before it (45 / 65) is the ModR/M byte that says \"[%ebp + disp8]\" (and, for 65, the extension of the shl opcode)."
    ]
   },
   {
    "id": "e",
    "points": 0.5,
    "type": "text",
    "q": [
     "Procedure `f` contains a loop. Identify all its parts: counter initialisation, the condition to stay in the loop, and the step."
    ],
    "answer": [
     "Counter -0x8(%ebp), set to 0 at 11c1. The loop starts at 11d1 (target of the backward jump `jne 11d1` at 1212).",
     "- step: `shll -0x8(%ebp)` at 11fc → i = i · 2;",
     "- condition: 11ff–120e load v[i] (arg1 is an array of longs), 1210 `test %eax,%eax`, 1212 `jne` → stay while v[i] ≠ 0.",
     "Body: sum += v[i]·v[i] − arg3. In C: `for (i = 0; v[i] != 0; i *= 2) s += v[i]*v[i] - c;`"
    ],
    "explain": [
     "**Remark not in the official key:** since i starts at 0, `i *= 2` keeps it 0 forever. If v[0] ≠ 0 the loop never ends (in the simulator, the reconstructed f stops at the 2,000,000-instruction limit); if v[0] = 0 it returns 0 at once. The question only asks for the loop's parts, so the key's answer (init 0, ×2, v[i] ≠ 0) is what is graded."
    ]
   },
   {
    "id": "f",
    "points": 1,
    "type": "text",
    "q": [
     "Now analyse procedure `g`. `fildl op` pushes the integer op as a float on the FPU stack, and `fdivs op` does %st(0) := %st(0) / op (op a float in memory). Identify the loop and what it computes."
    ],
    "answer": [
     "Backward jump `jl .L10` at g1D. Counter -4(%ebp): set to 0 at g05, `addl $1` at g1A, stay while counter < 12(%ebp) = arg2 → `for (i = 0; i < n; i++)`.",
     "g07–g08: %eax = n − i. g09–g0C: %edx = arg1 + 4i = &v[i] (v + i). g0D–g10: call f(v + i, n − i, 2).",
     "g12–g16: the result goes to -20(%ebp), is loaded as a float (`fildl`), divided by arg3 (`fdivs 16(%ebp)`), stored, and truncated back to an integer (`cvttss2sil`).",
     "g17–g19: that integer is added to the sum -8(%ebp) (0 at g04).",
     "So g computes sum = Σ (int)( f(v + i, n − i, 2) / x ) and returns it as a float (`fildl -8(%ebp)` at g1E)."
    ]
   },
   {
    "id": "g",
    "points": 0.5,
    "type": "text",
    "q": [
     "Rewrite the FPU-stack instructions of procedure `g` (g13–g15) with SIMD (SSE). What is the equivalent?"
    ],
    "answer": [
     "    cvtsi2ss -20(%ebp), %xmm0      # g13 fildl: the int result of f -> float",
     "    divss 16(%ebp), %xmm0          # g14 fdivs: / x",
     "    movss %xmm0, -20(%ebp)         # g15 fstps",
     "(or load x first with `movss 16(%ebp), %xmm1` and use `divss %xmm1, %xmm0`)."
    ],
    "explain": [
     "**Disagreement with the official key**: it translates g13 `fildl -20(%ebp)` as `movss -20(%ebp), %xmm0`. `fildl` converts an *integer*; `movss` would reinterpret the integer's bits as a float (e.g. 7 becomes 9.8e-45). The correct translation is `cvtsi2ss`."
    ]
   },
   {
    "id": "h",
    "points": 1,
    "type": "text",
    "q": [
     "At line g10, g makes a nested call to f. Draw the stack at the moment it is deepest."
    ],
    "answer": [
     "From high to low addresses:",
     "    arg3 of g: x (float)       <- 16(%ebp_g)",
     "    arg2 of g: n               <- 12(%ebp_g)",
     "    arg1 of g: v               <- 8(%ebp_g)",
     "    return address of g",
     "    saved %ebp                 <- %ebp_g",
     "    5 local slots of g (subl $20): -4 i, -8 sum, -12, -16, -20 temp",
     "    2       (arg3 of f)",
     "    n - i   (arg2 of f)",
     "    v + i   (arg1 of f)",
     "    return address (g11)",
     "    saved %ebp of g            <- %ebp_f",
     "    4 local slots of f (sub $0x10): -0x4 sum, -0x8 i, -0xc, -0x10   <- %esp"
    ]
   }
  ]
 },
 {
  "id": "past-2024-3",
  "title": "Lab test 3, 2024",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 3 Laborator 2024.pdf",
  "minutes": 60,
  "total": 6,
  "intro": [
   "Final lab test, 16 January 2025 (series 14, variant 2). Part 0x00: x86, reading a disassembled executable.",
   "*Partial: the original paper is out of 10 points; Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) were left out because they are not about the x86 lab. The total here is the x86 part only.*",
   "You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, say which instructions helped you.",
   "    000011ad <f>:",
   "      11b1: 55                   push     %ebp",
   "      11b2: 89 e5                mov      %esp,%ebp",
   "      11b4: 83 ec 10             sub      $0x10,%esp",
   "      11bc: 05 20 2e 00 00       add      $0x2e20,%eax",
   "      11c1: c7 45 f8 00 00 00 00 movl     $0x0,-0x8(%ebp)",
   "      11c8: c7 45 fc 00 00 00 00 movl     $0x0,-0x4(%ebp)",
   "      11cf: eb 28                jmp      11f9 <f+0x4c>",
   "      11d1: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      11d4: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      11db: 8b 45 08             mov      0x8(%ebp),%eax",
   "      11de: 01 d0                add      %edx,%eax",
   "      11e0: 8b 00                mov      (%eax),%eax",
   "      11e2: 8b 55 10             mov      0x10(%ebp),%edx",
   "      11e5: 89 d1                mov      %edx,%ecx",
   "      11e7: 2b 4d 14             sub      0x14(%ebp),%ecx",
   "      11ea: 8b 55 f8             mov      -0x8(%ebp),%edx",
   "      11ed: 01 d1                add      %edx,%ecx",
   "      11ef: 99                   cltd",
   "      11f0: f7 f9                idiv     %ecx",
   "      11f2: 01 45 fc             add      %eax,-0x4(%ebp)",
   "      11f5: c1 65 f8 02          shll     $0x2,-0x8(%ebp)",
   "      11f9: 8b 45 f8             mov      -0x8(%ebp),%eax",
   "      11fc: 8d 14 85 00 00 00 00 lea      0x0(,%eax,4),%edx",
   "      1203: 8b 45 08             mov      0x8(%ebp),%eax",
   "      1206: 01 d0                add      %edx,%eax",
   "      1208: 8b 00                mov      (%eax),%eax",
   "      120a: 85 c0                test     %eax,%eax",
   "      120c: 7f c3                jg       11d1 <f+0x24>",
   "      120e: 8b 45 fc             mov      -0x4(%ebp),%eax",
   "      1212: c3                   ret",
   "    g00 <g>:",
   "      g01:                       pushl    %ebp",
   "      g02:                       movl     %esp, %ebp",
   "      g03:                       subl     $20, %esp",
   "      g04:                       movl     $1, -8(%ebp)",
   "      g05:                       movl     $0, -4(%ebp)",
   "      g06:                       jmp      .L6",
   "          .L7:",
   "      g07:                       movl     12(%ebp), %eax",
   "      g08:                       subl     -4(%ebp), %eax",
   "      g09:                       movl     -4(%ebp), %edx",
   "      g0A:                       leal     0(,%edx,4), %ecx",
   "      g0B:                       movl     8(%ebp), %edx",
   "      g0C:                       addl     %ecx, %edx",
   "      g0D:                       pushl    $3",
   "      g0E:                       pushl    $2",
   "      g0F:                       pushl    %eax",
   "      g10:                       pushl    %edx",
   "      g11:                       call     f",
   "      g12:                       addl     $16, %esp",
   "      g13:                       movl     %eax, -20(%ebp)",
   "      g14:                       fildl    -20(%ebp)",
   "      g15:                       fmuls    16(%ebp)",
   "      g16:                       fstps    -20(%ebp)",
   "      g17:                       cvttss2sil -20(%ebp), %eax",
   "      g18:                       movl     %eax, -12(%ebp)",
   "      g19:                       movl     -8(%ebp), %eax",
   "      g1A:                       imull    -12(%ebp), %eax",
   "      g1B:                       movl     %eax, -8(%ebp)",
   "      g1C:                       addl     $1, -4(%ebp)",
   "          .L6:",
   "      g1D:                       movl     -4(%ebp), %eax",
   "      g1E:                       cmpl     12(%ebp), %eax",
   "      g1F:                       jl       .L7",
   "      g20:                       fildl    -8(%ebp)",
   "      g21:                       ret"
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
     "**4 arguments**: offsets 0x8, 0xc, 0x10 and 0x14 relative to %ebp (0x14 appears at 11e7). Or from the call in g: four pushes g0D–g10 and `addl $16, %esp` at g12."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "What data type does procedure `f` return, and how did you find it?"
    ],
    "answer": [
     "%eax is filled from -0x4(%ebp) at 120e; -0x4(%ebp) is only used in 32-bit instructions (`movl $0` at 11c8, `add %eax,-0x4(%ebp)` at 11f2). f returns a `.long`."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "You want to test with a float value and choose **−64.5**. What is its single-precision (32-bit) representation? Write it in hex."
    ],
    "fields": [
     {
      "label": "-64.5 as float (hex)",
      "answer": "0xC2810000",
      "base": "hex"
     }
    ],
    "explain": [
     "Sign 1. 64.5 = 1000000.1 (binary) = 1.0000001 × 2^6.",
     "Exponent 6 + 127 = 133 = 10000101; mantissa 00000010000000000000000.",
     "1 10000101 0000001000… = 1100 0010 1000 0001 0000 … = **0xC2810000** (checked in the simulator: `.float -64.5` read with `movl` gives 0xc2810000)."
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "You want to see how `-0x4(%ebp)` is represented in the object code. It appears rarely, so you rely on other instructions. Analyse lines 11d1, 11db, 120e. What can you conclude?"
    ],
    "answer": [
     "11d1 `8b 45 f8` = mov -0x8(%ebp),%eax; 11db `8b 45 08` = mov 0x8(%ebp),%eax; 120e `8b 45 fc` = mov -0x4(%ebp),%eax.",
     "Same opcode (8b) and ModR/M (45 = [%ebp + disp8] → %eax); only the last byte changes and it is exactly the offset: 08 = +8, f8 = −8, so −4 is **fc** (two's complement of 4 on 8 bits)."
    ]
   },
   {
    "id": "e",
    "points": 0.5,
    "type": "text",
    "q": [
     "Procedure `f` contains a loop. Identify all its parts: counter initialisation, the condition to stay in the loop, and the step."
    ],
    "answer": [
     "Counter -0x8(%ebp), set to 0 at 11c1; loop body from 11d1 (backward `jg 11d1` at 120c).",
     "- step: `shll $0x2,-0x8(%ebp)` at 11f5 → i = i · 4;",
     "- condition: 11f9–1208 load v[i], 120a `test`, 120c `jg` → stay while v[i] > 0.",
     "Body: `cltd; idiv %ecx` with %ecx = arg3 − arg4 + i → sum += v[i] / (arg3 − arg4 + i) (signed division)."
    ],
    "explain": [
     "**Remark not in the official key:** i starts at 0 and `i *= 4` keeps it 0, so if v[0] > 0 the loop never ends (it keeps dividing v[0]); it only stops at once when v[0] ≤ 0. The key's answer (init 0, ×4, v[i] > 0) is what is graded."
    ]
   },
   {
    "id": "f",
    "points": 1,
    "type": "text",
    "q": [
     "Now analyse procedure `g`. `fildl op` pushes the integer op as a float, `fmuls op` does %st(0) := %st(0) · op. Identify the loop and what it computes."
    ],
    "answer": [
     "Backward jump `jl .L7` at g1F. Counter -4(%ebp): 0 at g05, +1 at g1C, stay while < 12(%ebp) = arg2 → `for (i = 0; i < n; i++)`.",
     "g07–g08: %eax = n − i; g09–g0C: %edx = arg1 + 4i = v + i; g0D–g11: call f(v + i, n − i, 2, 3).",
     "g13–g17: result → float (`fildl`), × arg3 (`fmuls 16(%ebp)`), stored, truncated to int (`cvttss2sil`).",
     "g19–g1B: prod = prod · that value, where prod = -8(%ebp) starts at **1** (g04).",
     "So g computes prod = Π (int)( f(v + i, n − i, 2, 3) · x ) and returns it as a float (`fildl -8(%ebp)`, g20)."
    ]
   },
   {
    "id": "g",
    "points": 0.5,
    "type": "text",
    "q": [
     "Rewrite the FPU-stack instructions of procedure `g` (g14–g16) with SIMD (SSE). What is the equivalent?"
    ],
    "answer": [
     "    cvtsi2ss -20(%ebp), %xmm0      # g14 fildl: int -> float",
     "    mulss 16(%ebp), %xmm0          # g15 fmuls: * x",
     "    movss %xmm0, -20(%ebp)         # g16 fstps"
    ],
    "explain": [
     "**Disagreement with the official key**: it uses `movss -20(%ebp), %xmm0` for g14. `fildl` converts an integer, so the SSE equivalent is `cvtsi2ss`; `movss` would reinterpret the integer bits as a float."
    ]
   },
   {
    "id": "h",
    "points": 1,
    "type": "text",
    "q": [
     "At line g11, g makes a nested call to f. Draw the stack at the moment it is deepest."
    ],
    "answer": [
     "From high to low addresses:",
     "    arg3 of g: x (float), arg2: n, arg1: v     <- 16, 12, 8(%ebp_g)",
     "    return address of g",
     "    saved %ebp                 <- %ebp_g",
     "    5 local slots of g (subl $20): -4 i, -8 prod, -12, -16, -20 temp",
     "    3       (arg4 of f)",
     "    2       (arg3 of f)",
     "    n - i   (arg2 of f)",
     "    v + i   (arg1 of f)",
     "    return address (g12)",
     "    saved %ebp of g            <- %ebp_f",
     "    4 local slots of f (sub $0x10): -0x4 sum, -0x8 i, -0xc, -0x10   <- %esp"
    ]
   }
  ]
 },
 {
  "id": "past-2024-4",
  "title": "Lab test 4, 2024",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 4 Laborator 2024.pdf",
  "minutes": 60,
  "total": 6,
  "intro": [
   "Final lab test, January 2025 (series 15). Part 0x00: x86, reading a disassembled executable.",
   "*Partial: the original paper is out of 10 points; Part 0x01 (RISC-V, 3p) and Part 0x02 (performance and cache, 1p) were left out because they are not about the x86 lab. The total here is the x86 part only.*",
   "You have an executable `exec` and inspect it with `objdump -d exec`. You stop at the following code. Analyse it and answer the questions; for every answer, say which instructions helped you.",
   "    08049176 <f>:",
   "      17a: 55                    push     %ebp",
   "      17b: 89 e5                 mov      %esp,%ebp",
   "      17d: 83 ec 10              sub      $0x10,%esp",
   "      185: 05 7b 2e 00 00        add      $0x2e7b,%eax",
   "      18a: c7 45 fc 01 00 00 00  movl     $0x1,-0x4(%ebp)",
   "      191: c7 45 f8 00 00 00 00  movl     $0x0,-0x8(%ebp)",
   "      198: eb 40                 jmp      1da <f+0x64>",
   "      19a: 8b 45 f8              mov      -0x8(%ebp),%eax",
   "      19d: 8d 14 85 00 00 00 00  lea      0x0(,%eax,4),%edx",
   "      1a4: 8b 45 08              mov      0x8(%ebp),%eax",
   "      1a7: 01 d0                 add      %edx,%eax",
   "      1a9: 8b 00                 mov      (%eax),%eax",
   "      1ab: 0f af 45 10           imul     0x10(%ebp),%eax",
   "      1af: 89 c2                 mov      %eax,%edx",
   "      1b1: 8b 45 14              mov      0x14(%ebp),%eax",
   "      1b4: 0f af 45 18           imul     0x18(%ebp),%eax",
   "      1b8: 39 c2                 cmp      %eax,%edx",
   "      1ba: 7e 1a                 jle      1d6 <f+0x60>",
   "      1bc: 8b 45 f8              mov      -0x8(%ebp),%eax",
   "      1bf: 8d 14 85 00 00 00 00  lea      0x0(,%eax,4),%edx",
   "      1c6: 8b 45 08              mov      0x8(%ebp),%eax",
   "      1c9: 01 d0                 add      %edx,%eax",
   "      1cb: 8b 00                 mov      (%eax),%eax",
   "      1cd: 8b 55 fc              mov      -0x4(%ebp),%edx",
   "      1d0: 0f af c2              imul     %edx,%eax",
   "      1d3: 89 45 fc              mov      %eax,-0x4(%ebp)",
   "      1d6: 83 45 f8 01           addl     $0x1,-0x8(%ebp)",
   "      1da: 8b 45 f8              mov      -0x8(%ebp),%eax",
   "      1dd: 3b 45 0c              cmp      0xc(%ebp),%eax",
   "      1e0: 7c b8                 jl       19a <f+0x24>",
   "      1e2: 8b 45 fc              mov      -0x4(%ebp),%eax",
   "      1e6: c3                    ret",
   "    g00 <g>:",
   "      g01:                       pushl    %ebp",
   "      g02:                       movl     %esp, %ebp",
   "      g03:                       subl     $16, %esp",
   "      g04:                       movl     8(%ebp), %eax",
   "      g05:                       movss    (%eax), %xmm0",
   "      g06:                       cvttss2sil %xmm0, %eax",
   "      g07:                       pushl    %eax",
   "      g08:                       pushl    $5",
   "      g09:                       pushl    $5",
   "      g0A:                       pushl    12(%ebp)",
   "      g0B:                       pushl    8(%ebp)",
   "      g0C:                       call     f",
   "      g0D:                       addl     $20, %esp",
   "      g0E:                       movl     %eax, -12(%ebp)",
   "      g0F:                       fldz",
   "      g10:                       fstps    -8(%ebp)",
   "      g11:                       movl     $0, -4(%ebp)",
   "      g12:                       jmp      .L9",
   "      g13:                       .L10:",
   "      g14:                       flds     -8(%ebp)",
   "      g15:                       movl     -4(%ebp), %eax",
   "      g16:                       leal     0(,%eax,4), %edx",
   "      g17:                       movl     8(%ebp), %eax",
   "      g18:                       addl     %edx, %eax",
   "      g19:                       flds     (%eax)",
   "      g1A:                       fldl     .LC2",
   "      g1B:                       fmulp    %st, %st(1)",
   "      g1C:                       faddp    %st, %st(1)",
   "      g1D:                       fstps    -8(%ebp)",
   "      g1E:                       addl     $1, -4(%ebp)",
   "      g1F:                       .L9:",
   "      g20:                       movl     -4(%ebp), %eax",
   "      g21:                       cmpl     12(%ebp), %eax",
   "      g22:                       jl       .L10",
   "      g23:                       flds     -8(%ebp)",
   "      g24:                       ret"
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
     "**5 arguments**: the largest offset is 0x18(%ebp) at 1b4 (arguments at 0x8, 0xc, 0x10, 0x14, 0x18). Also g pushes 5 values before `call f` (g07–g0B) and removes 20 bytes after it."
    ]
   },
   {
    "id": "b",
    "points": 0.75,
    "type": "text",
    "q": [
     "What data type does procedure `f` return, and how did you find it?"
    ],
    "answer": [
     "The last write to %eax is at 1e2 from -0x4(%ebp). At 1d3 -0x4(%ebp) receives %eax, a 32-bit value which at 1cb came from a 32-bit memory read (an array element). So f returns a 32-bit integer (`.long`)."
    ]
   },
   {
    "id": "c",
    "points": 0.75,
    "type": "value",
    "q": [
     "While analysing the executable you notice the value `0x40B00000` in `.data`. It is a **single-precision (float)** representation of a rational number. What number is it?"
    ],
    "fields": [
     {
      "label": "value (base 10)",
      "answer": "5.5",
      "base": "any"
     }
    ],
    "explain": [
     "0x40B00000 = 0 | 10000001 | 01100000000000000000000.",
     "Sign +, exponent 129 − 127 = 2, mantissa 1.011 (binary) = 1.375.",
     "1.375 × 2^2 = **5.5** (checked in the simulator: `flds` of 0x40B00000 × 64 → 352)."
    ]
   },
   {
    "id": "d",
    "points": 0.75,
    "type": "text",
    "q": [
     "Look at the `mov` instructions: their opcodes differ (89, c7 and 8b). Find out when each one is used. For the c7 encodings, look at the last 4 bytes: what do they mean?"
    ],
    "answer": [
     "- **89**: register → register or memory (17b `mov %esp,%ebp`, 1af `mov %eax,%edx`, 1d3 `mov %eax,-0x4(%ebp)`): the source is a register.",
     "- **8b**: memory (or register) → register (19a, 1a4, 1a9, 1b1, 1bc, 1c6, 1cb, 1cd, 1da): the destination is a register.",
     "- **c7**: immediate → register/memory (18a `movl $0x1,-0x4(%ebp)`, 191 `movl $0x0,-0x8(%ebp)`). The last 4 bytes are the immediate value in **little endian**: `01 00 00 00` = 1, `00 00 00 00` = 0."
    ],
    "explain": [
     "The official key says c7 is \"mov of an immediate into a register\"; in this listing both c7 instructions write to memory (-0x4(%ebp), -0x8(%ebp)). c7 is the immediate → r/m form (register or memory)."
    ]
   },
   {
    "id": "e",
    "points": 0.5,
    "type": "text",
    "q": [
     "Procedure `f` contains a loop. Identify all its parts: counter initialisation, the condition to stay in the loop, and the step."
    ],
    "answer": [
     "Backward jump `jl 19a` at 1e0; counter -0x8(%ebp): set to 0 at 191, `addl $0x1` at 1d6, condition `cmp 0xc(%ebp),%eax; jl` (1da–1e0) → `for (i = 0; i < arg2; i++)`.",
     "19a–1a9 read v[i] (arg1 is an array of longs). Body: if v[i]·arg3 > arg4·arg5 (1ab–1ba, `jle` skips otherwise) then prod = prod · v[i], with prod = -0x4(%ebp) starting at 1 (18a).",
     "In C: `int f(int *v, int n, int a, int b, int c) { int p = 1; for (int i = 0; i < n; i++) if (v[i]*a > b*c) p *= v[i]; return p; }`"
    ],
    "explain": [
     "Run the reconstruction: v = {3, 7, 2, 6}, n = 4, a = 5, b = 2, c = 4: every v[i]·5 > 8, so it returns 3·7·2·6 = 252.",
     "    # f rebuilt from the objdump listing (endbr32/GOT lines left out, leave added before ret)",
     "    # main calls f with sample arguments; the result is in %eax at et_exit",
     "    .data",
     "    v: .long 3, 7, 2, 6",
     "    .text",
     "    .global main",
     "    f:",
     "    push %ebp",
     "    mov %esp,%ebp",
     "    sub $0x10,%esp",
     "    movl $0x1,-0x4(%ebp)",
     "    movl $0x0,-0x8(%ebp)",
     "    jmp L1da",
     "    L19a:",
     "    mov -0x8(%ebp),%eax",
     "    lea 0x0(,%eax,4),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    mov (%eax),%eax",
     "    imul 0x10(%ebp),%eax",
     "    mov %eax,%edx",
     "    mov 0x14(%ebp),%eax",
     "    imul 0x18(%ebp),%eax",
     "    cmp %eax,%edx",
     "    jle L1d6",
     "    mov -0x8(%ebp),%eax",
     "    lea 0x0(,%eax,4),%edx",
     "    mov 0x8(%ebp),%eax",
     "    add %edx,%eax",
     "    mov (%eax),%eax",
     "    mov -0x4(%ebp),%edx",
     "    imul %edx,%eax",
     "    mov %eax,-0x4(%ebp)",
     "    L1d6:",
     "    addl $0x1,-0x8(%ebp)",
     "    L1da:",
     "    mov -0x8(%ebp),%eax",
     "    cmp 0xc(%ebp),%eax",
     "    jl L19a",
     "    mov -0x4(%ebp),%eax",
     "    leave",
     "    ret",
     "    main:",
     "    push $4",
     "    push $2",
     "    push $5",
     "    push $4",
     "    push $v",
     "    call f",
     "    add $20, %esp",
     "    et_exit:",
     "    movl $1, %eax",
     "    xorl %ebx, %ebx",
     "    int $0x80"
    ]
   },
   {
    "id": "f",
    "points": 1,
    "type": "text",
    "q": [
     "Now analyse procedure `g`. `fldz` pushes 0, `fildl op` pushes an integer as float, `fmulp op1, op2` does op2 := op2 · op1 and pops, `faddp op1, op2` does op2 := op2 + op1 and pops. Identify the loop and what it computes."
    ],
    "answer": [
     "Backward jump `jl .L10` at g22. Counter -4(%ebp): 0 at g11, +1 at g1E, stay while < 12(%ebp) = arg2 → `for (i = 0; i < n; i++)`.",
     "-8(%ebp) is a float set to 0.0 at g0F–g10. In the loop: g14 pushes it; g15–g19 push v[i] (arg1 is an array of **floats**, `flds (%eax)`); g1A pushes the double constant .LC2; g1B multiplies v[i]·.LC2 and pops; g1C adds to the sum and pops; g1D stores the sum.",
     "So g computes sum += v[i] · C for all i (C = the constant at .LC2) and returns the float sum in %st(0) (g23).",
     "Before the loop, g calls f(v, n, 5, 5, (int)v[0]) (g04–g0C, with `cvttss2sil` truncating v[0]) and stores the result in -12(%ebp), which is not used afterwards."
    ]
   },
   {
    "id": "g",
    "points": 0.5,
    "type": "text",
    "q": [
     "Rewrite the FPU-stack instructions of procedure `g` with SIMD (lines g14–g1E). What is the equivalent?"
    ],
    "answer": [
     "    movss -8(%ebp), %xmm0          # g14 sum",
     "    movl -4(%ebp), %eax            # g15",
     "    leal 0(,%eax,4), %edx          # g16",
     "    movl 8(%ebp), %eax             # g17",
     "    addl %edx, %eax                # g18",
     "    movss (%eax), %xmm1            # g19 v[i]",
     "    cvtsd2ss .LC2, %xmm2           # g1A .LC2 is a double (fldl)",
     "    mulss %xmm2, %xmm1             # g1B",
     "    addss %xmm1, %xmm0             # g1C",
     "    movss %xmm0, -8(%ebp)          # g1D",
     "    addl $1, -4(%ebp)              # g1E"
    ],
    "explain": [
     "The official key uses `movss .LC2, %xmm2` for g1A. Since g1A is `fldl` (a 64-bit double), `movss` would read only the low 4 bytes of the double. Use `cvtsd2ss .LC2, %xmm2` (or `movsd .LC2, %xmm2` + `cvtsd2ss %xmm2, %xmm2`). The rest of the key is correct."
    ]
   },
   {
    "id": "h",
    "points": 1,
    "type": "text",
    "q": [
     "At line g0C, g makes a nested call to f. Draw the stack at the moment it is deepest, starting with the arguments received by g."
    ],
    "answer": [
     "From high to low addresses:",
     "    arg2 of g: n               <- 12(%ebp_g)",
     "    arg1 of g: v               <- 8(%ebp_g)",
     "    return address of g",
     "    saved %ebp                 <- %ebp_g",
     "    4 local slots of g (subl $16): -4 i, -8 sum, -12 result of f, -16",
     "    (int)v[0]  (arg5 of f)",
     "    5          (arg4)",
     "    5          (arg3)",
     "    n          (arg2)",
     "    v          (arg1)",
     "    return address (g0D)",
     "    saved %ebp of g            <- %ebp_f",
     "    4 local slots of f (sub $0x10): -0x4 prod, -0x8 i, -0xc, -0x10   <- %esp"
    ]
   }
  ]
 },
 {
  "id": "past-2023-1",
  "title": "Lab test 2023, variant 1",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 1 Laborator 2023.pdf",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Lab test, 17 January 2023, variant 1. Maximum grade 10; at least 5 to pass, no rounding up.",
   "Part 0x00 (4p): a procedure that calls Kruskal, and the stack. Part 0x01 (3.5p): short questions. Part 0x02 (2.5p): read compiled code."
  ],
  "questions": [
   {
    "id": "0.1",
    "points": 3,
    "type": "code",
    "q": [
     "We want to run a clustering algorithm on a weighted graph (edges have costs). The algorithm groups into a cluster (connected component) the vertices that are closest in terms of edge costs, without exceeding a preset value. E.g. if the maximum distance for two vertices to be in the same component is 10 and the edge between vertices 0 and 2 costs 15, vertices 0 and 2 cannot be in the same component. A modified Kruskal algorithm is used, which produces several minimum spanning trees.",
     "A procedure `(long*, long) Kruskal(long *matrix)` is already implemented: it takes the cost matrix and returns 1. an array of `.long` whose position i holds the cluster of node i, and 2. the length of this array. E.g. it may return ([0 1 0 2 0 3 1 2], 8): node 0 is in component 0, node 1 in component 1, node 2 in component 0 etc.",
     "*(For the simulator: Kruskal is a stub that returns the array address in %eax and the length in %ecx, as the official solution assumes; `main` stores your return value in `res`.)*",
     "Implement a procedure `long countClusters(long *matrix)` that takes the cost matrix and returns the number of clusters produced by the modified Kruskal algorithm. countClusters must call Kruskal. The components are numbered in order, starting from 0 (in the example above there are 4 clusters)."
    ],
    "starter": ".data\n    matrix: .long 0         # the cost matrix (not used by the stub below)\n    clusters: .long 0, 1, 0, 2, 0, 3, 1, 2\n    nc: .long 8\n    res: .long -1\n.text\n.global main\n# Kruskal(&matrix): STUB for testing. Returns %eax = address of the cluster array\n# and %ecx = its length. Like a real procedure, it may destroy %edx.\nKruskal:\n    pushl %ebp\n    movl %esp, %ebp\n    movl $clusters, %eax\n    movl nc, %ecx\n    movl $0xdead, %edx\n    popl %ebp\n    ret\n\ncountClusters:\n    # your code here\n    ret\n\nmain:\n    pushl $matrix\n    call countClusters\n    addl $4, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    matrix: .long 0         # the cost matrix (not used by the stub below)\n    clusters: .long 0, 1, 0, 2, 0, 3, 1, 2\n    nc: .long 8\n    res: .long -1\n.text\n.global main\n# Kruskal(&matrix): STUB for testing. Returns %eax = address of the cluster array\n# and %ecx = its length. Like a real procedure, it may destroy %edx.\nKruskal:\n    pushl %ebp\n    movl %esp, %ebp\n    movl $clusters, %eax\n    movl nc, %ecx\n    movl $0xdead, %edx\n    popl %ebp\n    ret\n\ncountClusters:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    pushl %esi\n    pushl 8(%ebp)           # the matrix (first argument: 8(%ebp), not -8!)\n    call Kruskal            # eax = array, ecx = length\n    addl $4, %esp\n    xorl %edx, %edx         # i = 0\n    movl (%eax), %esi       # max = v[0]\ncc_for:\n    cmpl %edx, %ecx\n    je cc_exit\n    movl (%eax,%edx,4), %ebx\n    cmpl %esi, %ebx\n    jle cc_next\n    movl %ebx, %esi         # new maximum\ncc_next:\n    incl %edx\n    jmp cc_for\ncc_exit:\n    movl %esi, %eax\n    incl %eax               # clusters are numbered 0..max\n    popl %esi\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl $matrix\n    call countClusters\n    addl $4, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "example: 4 clusters",
      "vars": {
       "clusters": [
        0,
        1,
        0,
        2,
        0,
        3,
        1,
        2
       ],
       "nc": 8
      },
      "expect": {
       "mem": {
        "res": 4
       }
      }
     },
     {
      "name": "one node",
      "vars": {
       "clusters": [
        0
       ],
       "nc": 1
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "all in cluster 0",
      "vars": {
       "clusters": [
        0,
        0,
        0
       ],
       "nc": 3
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "every node alone",
      "vars": {
       "clusters": [
        0,
        1,
        2,
        3,
        4
       ],
       "nc": 5
      },
      "expect": {
       "mem": {
        "res": 5
       }
      }
     }
    ],
    "explain": [
     "Since clusters are numbered 0, 1, 2, … in order, the answer is max + 1.",
     "**Note:** the official solution reads the argument with `movl -8(%ebp), %eax`; the first argument is at **8(%ebp)** (-8(%ebp) would be a local variable). It also assumes Kruskal returns the length in %ecx, as this stub does."
    ]
   },
   {
    "id": "0.2",
    "points": 1,
    "type": "text",
    "q": [
     "Draw the stack configuration when it has maximum depth, for `countClusters`. Kruskal respects all the calling conventions, uses all the registers internally and 3 local variables."
    ],
    "answer": [
     "Maximum depth is inside Kruskal. From high to low addresses (for the model solution):",
     "    matrix (argument of countClusters)",
     "    return address into main",
     "    old %ebp of main            <- %ebp of countClusters",
     "    saved %ebx, %esi (countClusters; may come after the call, depending on the code)",
     "    matrix (argument of Kruskal)",
     "    return address into countClusters",
     "    old %ebp (countClusters)    <- %ebp of Kruskal",
     "    saved %ebx, %esi, %edi (Kruskal: callee-saved registers it uses)",
     "    local variable 1, 2, 3 of Kruskal   <- %esp",
     "The exact picture depends on your implementation; both pointers must be marked."
    ]
   },
   {
    "id": "1.1",
    "points": 0.7,
    "type": "value",
    "q": [
     "Consider the code below. In the debugger we run, one after another, these command sets:",
     "    a. b et0; run; stepi; stepi; i r eax",
     "    b. b et0; b et3; run; stepi; c; i r ebx",
     "Write the value shown at the end of each command set."
    ],
    "code": ".text\n.global main\nmain:\net0:\n    movl $14, %eax\n    shr $4, %eax\n    decl %eax\n    xorl %edx, %edx\n    cmpl %edx, %eax\n    jb et1\n    jmp et2\net1:\n    movl $1, %ebx\n    jmp et3\net2:\n    movl $2, %ebx\net3:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et0; b et3; run; stepi; c; i r ebx",
    "fields": [
     {
      "label": "a. EAX",
      "answer": "0",
      "base": "any",
      "reg": "eax",
      "at": "et0",
      "step": 2
     },
     {
      "label": "b. EBX",
      "answer": "2",
      "base": "any",
      "reg": "ebx",
      "at": "et3"
     }
    ],
    "explain": [
     "a. The two stepi execute `movl $14, %eax` and `shr $4, %eax`: 14 >> 4 = 14 / 16 = 0.",
     "b. Then EAX = 0 − 1 = 0xFFFFFFFF; `cmpl %edx, %eax; jb` is an **unsigned** comparison: 0xFFFFFFFF is not below 0, so no jump to et1; `jmp et2` sets EBX = 2."
    ]
   },
   {
    "id": "1.2a",
    "points": 0.4,
    "type": "value",
    "q": [
     "Consider the instructions below. What values will %eax and %edx hold after executing the 5 instructions?",
     "*(Subject 2 is worth 0.7p in total; the split is ours.)*"
    ],
    "code": ".text\n.global main\nmain:\n    mov $0x30000000, %eax\n    mov $0x20, %ebx\n    mul %ebx\n    mov $0x8, %ecx\n    div %ecx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax edx",
    "fields": [
     {
      "label": "EAX",
      "answer": "0xc0000000",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x0",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "0x30000000 = 3·2^28; × 0x20 = 2^5 → 3·2^33 = 6·2^32: EDX = 6, EAX = 0.",
     "div by 8: 3·2^33 / 2^3 = 3·2^30 = 0xC0000000, remainder 0."
    ]
   },
   {
    "id": "1.2b",
    "points": 0.3,
    "type": "text",
    "q": [
     "In the same code, what would happen if we replaced `mov $0x8, %ecx` with `mov $0x2, %ecx`?"
    ],
    "code": ".text\n.global main\nmain:\n    mov $0x30000000, %eax\n    mov $0x20, %ebx\n    mul %ebx\n    mov $0x2, %ecx\n    div %ecx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "The quotient would be 3·2^33 / 2 = 3·2^32, which does not fit in 32 bits: divide error, the program is killed with **SIGFPE** (Floating point exception)."
    ],
    "explain": [
     "Checked in the simulator: `div %ecx` faults with SIGFPE (quotient 12884901888 does not fit in 32 bits)."
    ]
   },
   {
    "id": "1.3",
    "points": 0.7,
    "type": "text",
    "q": [
     "Explain why a **Segmentation fault** occurs when you call printf but omit the `$` in front of the format string."
    ],
    "answer": [
     "printf expects the **address** of the format string. Without `$`, `pushl fmt` pushes the first 4 bytes of the string (its characters read as a number). printf then reads memory at that \"address\", which is not memory the program owns → segmentation fault."
    ]
   },
   {
    "id": "1.4",
    "points": 0.7,
    "type": "value",
    "q": [
     "A function f with two `.long` arguments uses the registers %eax, %ebx, %ecx, %esi and %edi and 7 local `.long` variables. It is recursive and respects all the call-frame conventions from the lab. The stack space of your program goes from 0xffdf4000 (lower) to 0xffdf2000 (upper). At which self-call will the stack space be exceeded?"
    ],
    "fields": [
     {
      "label": "self-call number",
      "answer": "147",
      "base": "dec"
     }
    ],
    "explain": [
     "Available: 0xffdf4000 − 0xffdf2000 = 0x2000 = 8192 bytes.",
     "One frame: 2 arguments + return address + old %ebp + saved %ebx, %esi, %edi (callee-saved; %eax and %ecx are not saved by the callee) + 7 locals = 14 longs = 56 bytes.",
     "8192 / 56 = 146 remainder 16, so the 147th self-call exceeds the space."
    ]
   },
   {
    "id": "1.5",
    "points": 0.7,
    "type": "text",
    "q": [
     "Consider the following C code. Using what you learned about assembly this semester, describe the effect of running main.",
     "    void f() { long x = 5; }",
     "    void g() { long y; printf(\"%d\", y); }",
     "    int main() { f(); g(); return 0; }"
    ],
    "code": ".data\n    fmt: .asciz \"%d\\n\"\n.text\n.global main\nf:                          # void f() { long x = 5; }\n    pushl %ebp\n    movl %esp, %ebp\n    subl $4, %esp           # room for x at -4(%ebp)\n    movl $5, -4(%ebp)       # x = 5\n    leave\n    ret\ng:                          # void g() { long y; printf(\"%d\", y); }\n    pushl %ebp\n    movl %esp, %ebp\n    subl $4, %esp           # room for y at -4(%ebp), never initialised\n    pushl -4(%ebp)          # y: whatever is already there\n    pushl $fmt\n    call printf\n    addl $8, %esp\n    leave\n    ret\nmain:\n    call f\n    call g\n    pushl $0\n    call fflush\n    addl $4, %esp\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "It prints **5**. f and g are called from the same place, so their frames start at the same %ebp and x and y occupy the same stack slot (-4(%ebp)).",
     "y is never initialised, so g reads what f left there: 5."
    ],
    "explain": [
     "The program in the code box is the assembly version (same slot for x and y); in the simulator it prints 5."
    ]
   },
   {
    "id": "2.a",
    "points": 0.5,
    "type": "text",
    "q": [
     "Suppose you have an executable `exec` that you inspect with `objdump -d exec`. You stop at the following code fragment. For every answer, also give the lines / instructions that helped you.",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $20, %esp",
     "     4. movl   24(%ebp), %eax",
     "     5. movb   %al, -20(%ebp)",
     "     6. movb   $0, -1(%ebp)",
     "     7. movl   $0, -8(%ebp)",
     "    .L4:",
     "     8. movl   -8(%ebp), %eax",
     "     9. cmpl   12(%ebp), %eax",
     "    10. jge    .L2",
     "    11. movl   -8(%ebp), %eax",
     "    12. cmpl   16(%ebp), %eax",
     "    13. jle    .L3",
     "    14. movl   -8(%ebp), %eax",
     "    15. cmpl   20(%ebp), %eax",
     "    16. jge    .L3",
     "    17. movl   -8(%ebp), %edx",
     "    18. movl   8(%ebp), %eax",
     "    19. addl   %edx, %eax",
     "    20. movzbl (%eax), %eax",
     "    21. cmpb   %al, -20(%ebp)",
     "    22. jle    .L3",
     "    23. movl   -8(%ebp), %edx",
     "    24. movl   8(%ebp), %eax",
     "    25. addl   %edx, %eax",
     "    26. movzbl (%eax), %eax",
     "    27. movb   %al, -1(%ebp)",
     "    .L3:",
     "    28. addl   $1, -8(%ebp)",
     "    29. jmp    .L4",
     "    .L2:",
     "    30. movzbl -1(%ebp), %eax",
     "    31. ret",
     "How many arguments does the procedure take?"
    ],
    "answer": [
     "5 arguments: line 4 uses 24(%ebp), so the arguments are at 8, 12, 16, 20 and 24(%ebp)."
    ]
   },
   {
    "id": "2.b",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $20, %esp",
     "     4. movl   24(%ebp), %eax",
     "     5. movb   %al, -20(%ebp)",
     "     6. movb   $0, -1(%ebp)",
     "     7. movl   $0, -8(%ebp)",
     "    .L4:",
     "     8. movl   -8(%ebp), %eax",
     "     9. cmpl   12(%ebp), %eax",
     "    10. jge    .L2",
     "    11. movl   -8(%ebp), %eax",
     "    12. cmpl   16(%ebp), %eax",
     "    13. jle    .L3",
     "    14. movl   -8(%ebp), %eax",
     "    15. cmpl   20(%ebp), %eax",
     "    16. jge    .L3",
     "    17. movl   -8(%ebp), %edx",
     "    18. movl   8(%ebp), %eax",
     "    19. addl   %edx, %eax",
     "    20. movzbl (%eax), %eax",
     "    21. cmpb   %al, -20(%ebp)",
     "    22. jle    .L3",
     "    23. movl   -8(%ebp), %edx",
     "    24. movl   8(%ebp), %eax",
     "    25. addl   %edx, %eax",
     "    26. movzbl (%eax), %eax",
     "    27. movb   %al, -1(%ebp)",
     "    .L3:",
     "    28. addl   $1, -8(%ebp)",
     "    29. jmp    .L4",
     "    .L2:",
     "    30. movzbl -1(%ebp), %eax",
     "    31. ret",
     "Knowing that `movzbl` is a mov with a type conversion from .byte to .long, what data type does the procedure return?"
    ],
    "answer": [
     "The last write to %eax is line 30: `movzbl -1(%ebp), %eax` – one byte from the local -1(%ebp). The procedure returns a **char** (a byte)."
    ]
   },
   {
    "id": "2.c",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $20, %esp",
     "     4. movl   24(%ebp), %eax",
     "     5. movb   %al, -20(%ebp)",
     "     6. movb   $0, -1(%ebp)",
     "     7. movl   $0, -8(%ebp)",
     "    .L4:",
     "     8. movl   -8(%ebp), %eax",
     "     9. cmpl   12(%ebp), %eax",
     "    10. jge    .L2",
     "    11. movl   -8(%ebp), %eax",
     "    12. cmpl   16(%ebp), %eax",
     "    13. jle    .L3",
     "    14. movl   -8(%ebp), %eax",
     "    15. cmpl   20(%ebp), %eax",
     "    16. jge    .L3",
     "    17. movl   -8(%ebp), %edx",
     "    18. movl   8(%ebp), %eax",
     "    19. addl   %edx, %eax",
     "    20. movzbl (%eax), %eax",
     "    21. cmpb   %al, -20(%ebp)",
     "    22. jle    .L3",
     "    23. movl   -8(%ebp), %edx",
     "    24. movl   8(%ebp), %eax",
     "    25. addl   %edx, %eax",
     "    26. movzbl (%eax), %eax",
     "    27. movb   %al, -1(%ebp)",
     "    .L3:",
     "    28. addl   $1, -8(%ebp)",
     "    29. jmp    .L4",
     "    .L2:",
     "    30. movzbl -1(%ebp), %eax",
     "    31. ret",
     "The procedure uses local variables. Describe the purpose of the local variable at %ebp - 8."
    ],
    "answer": [
     "-8(%ebp) is set to 0 on line 7, compared with arg2 (12(%ebp)) at .L4 (lines 8–10, exit when ≥), compared with arg3 and arg4 (lines 11–16), used to index the string (lines 17–19, 23–25) and incremented at .L3 (line 28) before jumping back.",
     "It is the **index i** of the loop over the string."
    ]
   },
   {
    "id": "2.d",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $20, %esp",
     "     4. movl   24(%ebp), %eax",
     "     5. movb   %al, -20(%ebp)",
     "     6. movb   $0, -1(%ebp)",
     "     7. movl   $0, -8(%ebp)",
     "    .L4:",
     "     8. movl   -8(%ebp), %eax",
     "     9. cmpl   12(%ebp), %eax",
     "    10. jge    .L2",
     "    11. movl   -8(%ebp), %eax",
     "    12. cmpl   16(%ebp), %eax",
     "    13. jle    .L3",
     "    14. movl   -8(%ebp), %eax",
     "    15. cmpl   20(%ebp), %eax",
     "    16. jge    .L3",
     "    17. movl   -8(%ebp), %edx",
     "    18. movl   8(%ebp), %eax",
     "    19. addl   %edx, %eax",
     "    20. movzbl (%eax), %eax",
     "    21. cmpb   %al, -20(%ebp)",
     "    22. jle    .L3",
     "    23. movl   -8(%ebp), %edx",
     "    24. movl   8(%ebp), %eax",
     "    25. addl   %edx, %eax",
     "    26. movzbl (%eax), %eax",
     "    27. movb   %al, -1(%ebp)",
     "    .L3:",
     "    28. addl   $1, -8(%ebp)",
     "    29. jmp    .L4",
     "    .L2:",
     "    30. movzbl -1(%ebp), %eax",
     "    31. ret",
     "What is the data type of the first argument of the procedure?"
    ],
    "answer": [
     "8(%ebp) is loaded on line 18, the index is added (line 19, any integer, not a multiple of 2 or 4) and one byte is read with movzbl (line 20). The first argument is a `char *`."
    ]
   },
   {
    "id": "2.e",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $20, %esp",
     "     4. movl   24(%ebp), %eax",
     "     5. movb   %al, -20(%ebp)",
     "     6. movb   $0, -1(%ebp)",
     "     7. movl   $0, -8(%ebp)",
     "    .L4:",
     "     8. movl   -8(%ebp), %eax",
     "     9. cmpl   12(%ebp), %eax",
     "    10. jge    .L2",
     "    11. movl   -8(%ebp), %eax",
     "    12. cmpl   16(%ebp), %eax",
     "    13. jle    .L3",
     "    14. movl   -8(%ebp), %eax",
     "    15. cmpl   20(%ebp), %eax",
     "    16. jge    .L3",
     "    17. movl   -8(%ebp), %edx",
     "    18. movl   8(%ebp), %eax",
     "    19. addl   %edx, %eax",
     "    20. movzbl (%eax), %eax",
     "    21. cmpb   %al, -20(%ebp)",
     "    22. jle    .L3",
     "    23. movl   -8(%ebp), %edx",
     "    24. movl   8(%ebp), %eax",
     "    25. addl   %edx, %eax",
     "    26. movzbl (%eax), %eax",
     "    27. movb   %al, -1(%ebp)",
     "    .L3:",
     "    28. addl   $1, -8(%ebp)",
     "    29. jmp    .L4",
     "    .L2:",
     "    30. movzbl -1(%ebp), %eax",
     "    31. ret",
     "Describe the behaviour of the procedure, using what you found in the previous questions."
    ],
    "answer": [
     "Arguments: arg1 = char* s, arg2, arg3, arg4 = long, arg5 = char c (its low byte is stored at -20(%ebp)). Local result = -1(%ebp) = 0.",
     "    char func(char *s, long n, long lo, long hi, char c) {",
     "        char result = 0;",
     "        for (long i = 0; i < n; i++)",
     "            if (i > lo && i < hi && s[i] < c)",
     "                result = s[i];",
     "        return result;",
     "    }",
     "It returns the **last** character, between positions lo and hi (exclusive), that is smaller than c, or 0 if there is none."
    ],
    "explain": [
     "**Note:** the official solution says `s[i] > c`. Lines 21–22 are `cmpb %al, -20(%ebp)` (computes c − s[i]) and `jle .L3` (skip when c ≤ s[i]), so the assignment runs only when **s[i] < c**.",
     "Checked in the simulator with the listing assembled as a procedure (plus the missing `leave` before `ret`): func(\"aZbYc\", 5, -1, 5, 'b') returns 'Y' (89), the last character below 'b'; with the official condition it would return 'c'.",
     "Also note the listing has no `leave`/`popl %ebp` before `ret` (line 31), so as printed it would return to a wrong address."
    ]
   }
  ]
 },
 {
  "id": "past-2023-2",
  "title": "Lab test 2023, variant 2",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 2 Laborator 2023.pdf",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Lab test, 17 January 2023, variant 2. Maximum grade 10; at least 5 to pass, no rounding up.",
   "Part 0x00 (4p): a procedure that calls Kruskal, and the stack. Part 0x01 (3.5p): short questions. Part 0x02 (2.5p): read compiled code."
  ],
  "questions": [
   {
    "id": "0.1",
    "points": 3,
    "type": "code",
    "q": [
     "We want to run a clustering algorithm on a weighted graph (edges have costs). The algorithm groups into a cluster (connected component) the vertices that are closest in terms of edge costs, without exceeding a preset value. E.g. if the maximum distance for two vertices to be in the same component is 10 and the edge between vertices 0 and 2 costs 15, vertices 0 and 2 cannot be in the same component. A modified Kruskal algorithm is used, which produces several minimum spanning trees.",
     "A procedure `(long*, long) Kruskal(long *matrix)` is already implemented: it takes the cost matrix and returns 1. an array of `.long` whose position i holds the cluster of node i, and 2. the length of this array. E.g. it may return ([0 1 0 2 0 3 1 2], 8): node 0 is in component 0, node 1 in component 1, node 2 in component 0 etc.",
     "*(For the simulator: Kruskal is a stub that returns the array address in %eax and the length in %ecx, as the official solution assumes; `main` stores your return value in `res`.)*",
     "Implement a procedure `long countFirstCluster(long *matrix)` that takes the cost matrix and returns the number of nodes in the **first cluster** (cluster 0). countFirstCluster must call Kruskal. Cluster 0 is guaranteed to have nodes (in the example above it has 3 nodes)."
    ],
    "starter": ".data\n    matrix: .long 0         # the cost matrix (not used by the stub below)\n    clusters: .long 0, 1, 0, 2, 0, 3, 1, 2\n    nc: .long 8\n    res: .long -1\n.text\n.global main\n# Kruskal(&matrix): STUB for testing. Returns %eax = address of the cluster array\n# and %ecx = its length. Like a real procedure, it may destroy %edx.\nKruskal:\n    pushl %ebp\n    movl %esp, %ebp\n    movl $clusters, %eax\n    movl nc, %ecx\n    movl $0xdead, %edx\n    popl %ebp\n    ret\n\ncountFirstCluster:\n    # your code here\n    ret\n\nmain:\n    pushl $matrix\n    call countFirstCluster\n    addl $4, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    matrix: .long 0         # the cost matrix (not used by the stub below)\n    clusters: .long 0, 1, 0, 2, 0, 3, 1, 2\n    nc: .long 8\n    res: .long -1\n.text\n.global main\n# Kruskal(&matrix): STUB for testing. Returns %eax = address of the cluster array\n# and %ecx = its length. Like a real procedure, it may destroy %edx.\nKruskal:\n    pushl %ebp\n    movl %esp, %ebp\n    movl $clusters, %eax\n    movl nc, %ecx\n    movl $0xdead, %edx\n    popl %ebp\n    ret\n\ncountFirstCluster:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    pushl %edi\n    pushl 8(%ebp)           # the matrix\n    call Kruskal            # eax = array, ecx = length\n    addl $4, %esp\n    movl %eax, %edi\n    xorl %eax, %eax         # count\n    xorl %edx, %edx         # i\ncf_for:\n    cmpl %edx, %ecx\n    je cf_exit\n    movl (%edi,%edx,4), %ebx\n    cmpl $0, %ebx\n    jne cf_next\n    incl %eax\ncf_next:\n    incl %edx\n    jmp cf_for\ncf_exit:\n    popl %edi\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl $matrix\n    call countFirstCluster\n    addl $4, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "example: 3 nodes",
      "vars": {
       "clusters": [
        0,
        1,
        0,
        2,
        0,
        3,
        1,
        2
       ],
       "nc": 8
      },
      "expect": {
       "mem": {
        "res": 3
       }
      }
     },
     {
      "name": "one node",
      "vars": {
       "clusters": [
        0
       ],
       "nc": 1
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "all in cluster 0",
      "vars": {
       "clusters": [
        0,
        0,
        0,
        0
       ],
       "nc": 4
      },
      "expect": {
       "mem": {
        "res": 4
       }
      }
     },
     {
      "name": "only node 0",
      "vars": {
       "clusters": [
        0,
        1,
        2,
        3,
        4
       ],
       "nc": 5
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     }
    ],
    "explain": [
     "Count the zeros in the returned array. Copy the array address out of %eax before using %eax as the counter.",
     "**Note:** the official solution reads the argument with `movl -8(%ebp), %eax`; the first argument is at **8(%ebp)**."
    ]
   },
   {
    "id": "0.2",
    "points": 1,
    "type": "text",
    "q": [
     "Draw the stack configuration when it has maximum depth, for `countFirstCluster`. Kruskal respects all the calling conventions, uses all the registers internally except %esi, and 4 local variables."
    ],
    "answer": [
     "Maximum depth is inside Kruskal. From high to low addresses (for the model solution):",
     "    matrix (argument of countFirstCluster)",
     "    return address into main",
     "    old %ebp of main              <- %ebp of countFirstCluster",
     "    saved %ebx, %edi (countFirstCluster)",
     "    matrix (argument of Kruskal)",
     "    return address into countFirstCluster",
     "    old %ebp (countFirstCluster)  <- %ebp of Kruskal",
     "    saved %ebx, %edi (Kruskal: the callee-saved registers it uses; not %esi)",
     "    local variable 1, 2, 3, 4 of Kruskal   <- %esp",
     "The exact picture depends on your implementation; both pointers must be marked."
    ]
   },
   {
    "id": "1.1",
    "points": 0.7,
    "type": "value",
    "q": [
     "Consider the code below. In the debugger we run, one after another, these command sets:",
     "    a. b et0; run; stepi; stepi; i r eax",
     "    b. b et0; b et3; run; stepi; c; i r ebx",
     "Write the value shown at the end of each command set."
    ],
    "code": ".text\n.global main\nmain:\net0:\n    movl $0x10, %eax\n    shr $5, %eax\n    decl %eax\n    xorl %edx, %edx\n    cmpl %eax, %edx\n    ja et1\n    jmp et2\net1:\n    movl $1, %ebx\n    jmp et3\net2:\n    movl $2, %ebx\net3:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et0; b et3; run; stepi; c; i r ebx",
    "fields": [
     {
      "label": "a. EAX",
      "answer": "0",
      "base": "any",
      "reg": "eax",
      "at": "et0",
      "step": 2
     },
     {
      "label": "b. EBX",
      "answer": "2",
      "base": "any",
      "reg": "ebx",
      "at": "et3"
     }
    ],
    "explain": [
     "a. 0x10 >> 5 = 16 / 32 = 0.",
     "b. EAX becomes 0xFFFFFFFF; `cmpl %eax, %edx; ja` asks whether EDX = 0 is above 0xFFFFFFFF (unsigned): no, so `jmp et2` sets EBX = 2."
    ]
   },
   {
    "id": "1.2a",
    "points": 0.4,
    "type": "value",
    "q": [
     "Consider the instructions below. What values will %eax and %edx hold after executing the 5 instructions?",
     "*(Subject 2 is worth 0.7p in total; the split is ours.)*"
    ],
    "code": ".text\n.global main\nmain:\n    mov $0x20000000, %eax\n    mov $0x40, %ebx\n    mul %ebx\n    mov $0x10, %ecx\n    div %ecx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax edx",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x80000000",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x0",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "0x20000000 = 2^29; × 0x40 = 2^6 → 2^35: EDX = 8, EAX = 0.",
     "div by 0x10 = 2^4: 2^31 = 0x80000000, remainder 0."
    ]
   },
   {
    "id": "1.2b",
    "points": 0.3,
    "type": "text",
    "q": [
     "In the same code, what would happen if we replaced `mov $0x10, %ecx` with `mov $0x2, %ecx`?"
    ],
    "code": ".text\n.global main\nmain:\n    mov $0x20000000, %eax\n    mov $0x40, %ebx\n    mul %ebx\n    mov $0x2, %ecx\n    div %ecx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "The quotient would be 2^35 / 2 = 2^34, which does not fit in 32 bits: divide error, the program is killed with **SIGFPE**."
    ],
    "explain": [
     "Checked in the simulator: `div %ecx` faults with SIGFPE."
    ]
   },
   {
    "id": "1.3",
    "points": 0.7,
    "type": "text",
    "q": [
     "Explain why a **Segmentation fault** may occur when you call scanf but omit the `$` for the arguments after the format string (e.g. `push x; push $fmt; call scanf; addl $8, %esp` instead of `push $x; push $fmt; call scanf; addl $8, %esp`)."
    ],
    "answer": [
     "scanf writes the value read from standard input at the **address** it receives. Without `$`, it receives the current value of x (e.g. 0) as an address and tries to write there – most likely memory the program has no rights to → segmentation fault."
    ]
   },
   {
    "id": "1.4",
    "points": 0.7,
    "type": "value",
    "q": [
     "A function g with two `.long` arguments uses the registers %eax, %ebx, %ecx and %edi and 8 local `.long` variables. It is recursive and respects all the call-frame conventions from the lab. The stack space of your program goes from 0xdedf5000 (lower) to 0xdedf3000 (upper). At which self-call will the stack space be exceeded?"
    ],
    "fields": [
     {
      "label": "self-call number",
      "answer": "147",
      "base": "dec"
     }
    ],
    "explain": [
     "Available: 0xdedf5000 − 0xdedf3000 = 0x2000 = 8192 bytes.",
     "One frame: 2 arguments + return address + old %ebp + saved %ebx, %edi + 8 locals = 14 longs = 56 bytes.",
     "8192 / 56 = 146 remainder 16, so the 147th self-call exceeds the space."
    ]
   },
   {
    "id": "1.5",
    "points": 0.7,
    "type": "text",
    "q": [
     "Consider the following C code. Using what you learned about assembly this semester, describe the effect of running main.",
     "    void f() { long x = 5, y = 7; }",
     "    void g() { long p, q; printf(\"%d\", q); }",
     "    int main() { f(); g(); return 0; }"
    ],
    "code": ".data\n    fmt: .asciz \"%d\\n\"\n.text\n.global main\nf:                          # void f() { long x = 5, y = 7; }\n    pushl %ebp\n    movl %esp, %ebp\n    subl $8, %esp           # x at -4(%ebp), y at -8(%ebp)\n    movl $5, -4(%ebp)       # x = 5\n    movl $7, -8(%ebp)       # y = 7\n    leave\n    ret\ng:                          # void g() { long p, q; printf(\"%d\", q); }\n    pushl %ebp\n    movl %esp, %ebp\n    subl $8, %esp           # p at -4(%ebp), q at -8(%ebp), never initialised\n    pushl -8(%ebp)          # q: whatever is already there\n    pushl $fmt\n    call printf\n    addl $8, %esp\n    leave\n    ret\nmain:\n    call f\n    call g\n    pushl $0\n    call fflush\n    addl $4, %esp\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "It prints **7**. f and g have frames at the same place on the stack, so (x, y) and (p, q) occupy the same slots: q is at -8(%ebp), where f stored y = 7.",
     "q is never initialised, so g prints the leftover 7."
    ],
    "explain": [
     "The assembly version in the code box prints 7 in the simulator."
    ]
   },
   {
    "id": "2.a",
    "points": 0.5,
    "type": "text",
    "q": [
     "Suppose you have an executable `exec` that you inspect with `objdump -d exec`. You stop at the following code fragment. For every answer, also give the lines / instructions that helped you.",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $24, %esp",
     "     4. movl   20(%ebp), %edx",
     "     5. movl   24(%ebp), %eax",
     "     6. movb   %dl, -20(%ebp)",
     "     7. movb   %al, -24(%ebp)",
     "     8. movl   $0, -4(%ebp)",
     "     9. movl   $0, -8(%ebp)",
     "    .L4:",
     "    10. movl   -8(%ebp), %eax",
     "    11. cmpl   12(%ebp), %eax",
     "    12. jge    .L2",
     "    13. movl   -8(%ebp), %eax",
     "    14. cmpl   16(%ebp), %eax",
     "    15. jl     .L3",
     "    16. movl   -8(%ebp), %edx",
     "    17. movl   8(%ebp), %eax",
     "    18. addl   %edx, %eax",
     "    19. movzbl (%eax), %eax",
     "    20. cmpb   %al, -20(%ebp)",
     "    21. jge    .L3",
     "    22. movl   -8(%ebp), %edx",
     "    23. movl   8(%ebp), %eax",
     "    24. addl   %edx, %eax",
     "    25. movzbl (%eax), %eax",
     "    26. cmpb   %al, -24(%ebp)",
     "    27. jle    .L3",
     "    28. addl   $1, -4(%ebp)",
     "    .L3:",
     "    29. addl   $1, -8(%ebp)",
     "    30. jmp    .L4",
     "    .L2:",
     "    31. movl   -4(%ebp), %eax",
     "    32. ret",
     "How many arguments does the procedure take?"
    ],
    "answer": [
     "5 arguments: line 5 uses 24(%ebp), so the arguments are at 8, 12, 16, 20 and 24(%ebp)."
    ]
   },
   {
    "id": "2.b",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $24, %esp",
     "     4. movl   20(%ebp), %edx",
     "     5. movl   24(%ebp), %eax",
     "     6. movb   %dl, -20(%ebp)",
     "     7. movb   %al, -24(%ebp)",
     "     8. movl   $0, -4(%ebp)",
     "     9. movl   $0, -8(%ebp)",
     "    .L4:",
     "    10. movl   -8(%ebp), %eax",
     "    11. cmpl   12(%ebp), %eax",
     "    12. jge    .L2",
     "    13. movl   -8(%ebp), %eax",
     "    14. cmpl   16(%ebp), %eax",
     "    15. jl     .L3",
     "    16. movl   -8(%ebp), %edx",
     "    17. movl   8(%ebp), %eax",
     "    18. addl   %edx, %eax",
     "    19. movzbl (%eax), %eax",
     "    20. cmpb   %al, -20(%ebp)",
     "    21. jge    .L3",
     "    22. movl   -8(%ebp), %edx",
     "    23. movl   8(%ebp), %eax",
     "    24. addl   %edx, %eax",
     "    25. movzbl (%eax), %eax",
     "    26. cmpb   %al, -24(%ebp)",
     "    27. jle    .L3",
     "    28. addl   $1, -4(%ebp)",
     "    .L3:",
     "    29. addl   $1, -8(%ebp)",
     "    30. jmp    .L4",
     "    .L2:",
     "    31. movl   -4(%ebp), %eax",
     "    32. ret",
     "What data type does the procedure return?"
    ],
    "answer": [
     "The last write to %eax is line 31: `movl -4(%ebp), %eax`. -4(%ebp) is set to 0 on line 8 and changed only by `addl $1` (line 28): the procedure returns a **long** (a counter)."
    ]
   },
   {
    "id": "2.c",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $24, %esp",
     "     4. movl   20(%ebp), %edx",
     "     5. movl   24(%ebp), %eax",
     "     6. movb   %dl, -20(%ebp)",
     "     7. movb   %al, -24(%ebp)",
     "     8. movl   $0, -4(%ebp)",
     "     9. movl   $0, -8(%ebp)",
     "    .L4:",
     "    10. movl   -8(%ebp), %eax",
     "    11. cmpl   12(%ebp), %eax",
     "    12. jge    .L2",
     "    13. movl   -8(%ebp), %eax",
     "    14. cmpl   16(%ebp), %eax",
     "    15. jl     .L3",
     "    16. movl   -8(%ebp), %edx",
     "    17. movl   8(%ebp), %eax",
     "    18. addl   %edx, %eax",
     "    19. movzbl (%eax), %eax",
     "    20. cmpb   %al, -20(%ebp)",
     "    21. jge    .L3",
     "    22. movl   -8(%ebp), %edx",
     "    23. movl   8(%ebp), %eax",
     "    24. addl   %edx, %eax",
     "    25. movzbl (%eax), %eax",
     "    26. cmpb   %al, -24(%ebp)",
     "    27. jle    .L3",
     "    28. addl   $1, -4(%ebp)",
     "    .L3:",
     "    29. addl   $1, -8(%ebp)",
     "    30. jmp    .L4",
     "    .L2:",
     "    31. movl   -4(%ebp), %eax",
     "    32. ret",
     "The procedure uses local variables. Describe the purpose of the local variable at %ebp - 8."
    ],
    "answer": [
     "-8(%ebp) is 0 on line 9, compared with arg2 at .L4 (exit when ≥ arg2), compared with arg3, used to index the string and incremented at .L3 (line 29) before jumping back to .L4: it is the **loop index i**."
    ]
   },
   {
    "id": "2.d",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $24, %esp",
     "     4. movl   20(%ebp), %edx",
     "     5. movl   24(%ebp), %eax",
     "     6. movb   %dl, -20(%ebp)",
     "     7. movb   %al, -24(%ebp)",
     "     8. movl   $0, -4(%ebp)",
     "     9. movl   $0, -8(%ebp)",
     "    .L4:",
     "    10. movl   -8(%ebp), %eax",
     "    11. cmpl   12(%ebp), %eax",
     "    12. jge    .L2",
     "    13. movl   -8(%ebp), %eax",
     "    14. cmpl   16(%ebp), %eax",
     "    15. jl     .L3",
     "    16. movl   -8(%ebp), %edx",
     "    17. movl   8(%ebp), %eax",
     "    18. addl   %edx, %eax",
     "    19. movzbl (%eax), %eax",
     "    20. cmpb   %al, -20(%ebp)",
     "    21. jge    .L3",
     "    22. movl   -8(%ebp), %edx",
     "    23. movl   8(%ebp), %eax",
     "    24. addl   %edx, %eax",
     "    25. movzbl (%eax), %eax",
     "    26. cmpb   %al, -24(%ebp)",
     "    27. jle    .L3",
     "    28. addl   $1, -4(%ebp)",
     "    .L3:",
     "    29. addl   $1, -8(%ebp)",
     "    30. jmp    .L4",
     "    .L2:",
     "    31. movl   -4(%ebp), %eax",
     "    32. ret",
     "Knowing that `movzbl` is a mov with a type conversion from .byte to .long, what is the data type of the first argument?"
    ],
    "answer": [
     "8(%ebp) is loaded on line 17, the index is added (line 18) and one byte is read with movzbl (line 19): the first argument is a `char *`."
    ]
   },
   {
    "id": "2.e",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    <func>:",
     "     1. pushl  %ebp",
     "     2. movl   %esp, %ebp",
     "     3. subl   $24, %esp",
     "     4. movl   20(%ebp), %edx",
     "     5. movl   24(%ebp), %eax",
     "     6. movb   %dl, -20(%ebp)",
     "     7. movb   %al, -24(%ebp)",
     "     8. movl   $0, -4(%ebp)",
     "     9. movl   $0, -8(%ebp)",
     "    .L4:",
     "    10. movl   -8(%ebp), %eax",
     "    11. cmpl   12(%ebp), %eax",
     "    12. jge    .L2",
     "    13. movl   -8(%ebp), %eax",
     "    14. cmpl   16(%ebp), %eax",
     "    15. jl     .L3",
     "    16. movl   -8(%ebp), %edx",
     "    17. movl   8(%ebp), %eax",
     "    18. addl   %edx, %eax",
     "    19. movzbl (%eax), %eax",
     "    20. cmpb   %al, -20(%ebp)",
     "    21. jge    .L3",
     "    22. movl   -8(%ebp), %edx",
     "    23. movl   8(%ebp), %eax",
     "    24. addl   %edx, %eax",
     "    25. movzbl (%eax), %eax",
     "    26. cmpb   %al, -24(%ebp)",
     "    27. jle    .L3",
     "    28. addl   $1, -4(%ebp)",
     "    .L3:",
     "    29. addl   $1, -8(%ebp)",
     "    30. jmp    .L4",
     "    .L2:",
     "    31. movl   -4(%ebp), %eax",
     "    32. ret",
     "Describe the behaviour of the procedure, using what you found in the previous questions."
    ],
    "answer": [
     "arg1 = char *s, arg2 = long n, arg3 = long start, arg4 and arg5 = chars a and b (their low bytes stored at -20 and -24(%ebp)).",
     "    long func(char *s, long n, long start, char a, char b) {",
     "        long result = 0;",
     "        for (long i = 0; i < n; i++)",
     "            if (i >= start && s[i] > a && s[i] < b)",
     "                result++;",
     "        return result;",
     "    }",
     "It counts the characters from position `start` on that are strictly between a and b."
    ],
    "explain": [
     "Lines 20–21: `cmpb %al, -20(%ebp)` computes a − s[i], `jge .L3` skips when a ≥ s[i] → counted only if s[i] > a. Lines 26–27: b − s[i], `jle` skips when b ≤ s[i] → counted only if s[i] < b. This matches the official answer.",
     "Checked in the simulator (listing assembled as a procedure, with `leave` added before `ret`): func(\"abcdefgh\", 8, 1, 'b', 'g') returns 4 (c, d, e, f)."
    ]
   }
  ]
 },
 {
  "id": "past-2022-1",
  "title": "Lab test 1, 2022",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 1 Laborator 2022.pdf",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Lab test, first year, number 1 (2022). Maximum grade 10; at least 5 to pass, no rounding up. Any material allowed, no talking.",
   "Part 0x00 (4p): write a procedure that calls a given one, and draw the stack. Part 0x01 (3.5p): short questions. Part 0x02 (2.5p): read an objdump listing.",
   "The procedure exercises were graded by hand in the original (any valid solution respecting the conventions, partial credit). Here the helper procedure is already written in the starter so you can run and test your solution."
  ],
  "questions": [
   {
    "id": "0.1",
    "points": 3,
    "type": "code",
    "q": [
     "A procedure `produsScalar(&v, &w, n)` is already implemented: it takes the addresses of two arrays of `.long` and their common length (a `.long`) and returns their dot product.",
     "Write a procedure `mutualOrtogonali` that takes, in order, three arrays of `.long` and their common length, and returns in %eax **1** if the three vectors are mutually orthogonal and **0** otherwise. Respect all the calling conventions from the lab. `mutualOrtogonali` must call `produsScalar`.",
     "Two vectors are orthogonal (perpendicular) if their dot product is 0.",
     "*(main calls `mutualOrtogonali(&a, &b, &c, n)` and stores %eax in `res`.)*"
    ],
    "starter": ".data\n    n: .long 3\n    a: .long 1, 0, 0\n    b: .long 0, 1, 0\n    c: .long 0, 0, 1\n    res: .long -1\n.text\n.global main\n# produsScalar(&v, &w, n): returns the dot product in %eax (already implemented)\nprodusScalar:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %esi\n    pushl %edi\n    movl 8(%ebp), %esi\n    movl 12(%ebp), %edi\n    movl 16(%ebp), %ecx\n    xorl %eax, %eax\nps_loop:\n    cmpl $0, %ecx\n    je ps_done\n    decl %ecx\n    movl (%esi,%ecx,4), %edx\n    imull (%edi,%ecx,4), %edx\n    addl %edx, %eax\n    jmp ps_loop\nps_done:\n    popl %edi\n    popl %esi\n    popl %ebp\n    ret\n\nmutualOrtogonali:\n    # your code here\n    ret\n\nmain:\n    pushl n\n    pushl $c\n    pushl $b\n    pushl $a\n    call mutualOrtogonali\n    addl $16, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 3\n    a: .long 1, 0, 0\n    b: .long 0, 1, 0\n    c: .long 0, 0, 1\n    res: .long -1\n.text\n.global main\n# produsScalar(&v, &w, n): returns the dot product in %eax (already implemented)\nprodusScalar:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %esi\n    pushl %edi\n    movl 8(%ebp), %esi\n    movl 12(%ebp), %edi\n    movl 16(%ebp), %ecx\n    xorl %eax, %eax\nps_loop:\n    cmpl $0, %ecx\n    je ps_done\n    decl %ecx\n    movl (%esi,%ecx,4), %edx\n    imull (%edi,%ecx,4), %edx\n    addl %edx, %eax\n    jmp ps_loop\nps_done:\n    popl %edi\n    popl %esi\n    popl %ebp\n    ret\n\nmutualOrtogonali:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx              # callee-saved: we use it to OR the three products\n    pushl 20(%ebp)          # n\n    pushl 12(%ebp)          # b\n    pushl 8(%ebp)           # a\n    call produsScalar\n    addl $12, %esp\n    movl %eax, %ebx\n    pushl 20(%ebp)\n    pushl 16(%ebp)          # c\n    pushl 8(%ebp)           # a\n    call produsScalar\n    addl $12, %esp\n    orl %eax, %ebx\n    pushl 20(%ebp)\n    pushl 16(%ebp)          # c\n    pushl 12(%ebp)          # b\n    call produsScalar\n    addl $12, %esp\n    orl %eax, %ebx          # ebx = 0 only if all three products are 0\n    xorl %eax, %eax\n    cmpl $0, %ebx\n    jne mo_done\n    movl $1, %eax\nmo_done:\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl n\n    pushl $c\n    pushl $b\n    pushl $a\n    call mutualOrtogonali\n    addl $16, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "unit vectors",
      "vars": {
       "n": 3,
       "a": [
        1,
        0,
        0
       ],
       "b": [
        0,
        1,
        0
       ],
       "c": [
        0,
        0,
        1
       ]
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "(1,2,3) (3,0,-1) (1,-5,3)",
      "vars": {
       "n": 3,
       "a": [
        1,
        2,
        3
       ],
       "b": [
        3,
        0,
        -1
       ],
       "c": [
        1,
        -5,
        3
       ]
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "a and c not orthogonal",
      "vars": {
       "n": 3,
       "a": [
        1,
        2,
        3
       ],
       "b": [
        3,
        0,
        -1
       ],
       "c": [
        1,
        1,
        1
       ]
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     },
     {
      "name": "n = 2 with a zero vector",
      "vars": {
       "n": 2,
       "a": [
        1,
        1
       ],
       "b": [
        1,
        -1
       ],
       "c": [
        0,
        0
       ]
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "only one pair fails",
      "vars": {
       "n": 2,
       "a": [
        1,
        0
       ],
       "b": [
        0,
        1
       ],
       "c": [
        0,
        2
       ]
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     }
    ],
    "explain": [
     "Push the arguments of each call right to left and remove them with `addl $12, %esp` afterwards.",
     "Keep partial results in a callee-saved register (%ebx) and restore it: %eax, %ecx, %edx are destroyed by every call."
    ]
   },
   {
    "id": "0.2",
    "points": 1,
    "type": "text",
    "q": [
     "Draw the contents of the stack at the moment it reaches its **maximum depth**, for your implementation above, assuming `mutualOrtogonali` is called correctly from `main`. Mark the pointers of the call frame (`%esp` and `%ebp`)."
    ],
    "answer": [
     "Maximum depth is reached inside `produsScalar` (called from `mutualOrtogonali`). From high to low addresses, for the model solution:",
     "    arguments of mutualOrtogonali pushed by main (last argument first)",
     "    return address into main",
     "    old %ebp of main          <- %ebp of mutualOrtogonali",
     "    callee-saved registers saved by mutualOrtogonali (e.g. %ebx)",
     "    arguments of produsScalar (pushed right to left)",
     "    return address into mutualOrtogonali",
     "    old %ebp (mutualOrtogonali's)      <- %ebp of produsScalar",
     "    registers saved by produsScalar  <- %esp",
     "Official grading: any drawing that marks both pointers and shows the return addresses, the saved %ebp values, the callee-saved registers and the procedure arguments gets full points."
    ]
   },
   {
    "id": "1.1",
    "points": 0.5,
    "type": "text",
    "q": [
     "The variable `var` is declared in .data as `var: .long 18`. The program applies `inc var` to this memory area, which causes an error. Why?"
    ],
    "answer": [
     "The instruction needs a size suffix: `incl var`. `var` is only a symbolic name for a memory address; the assembler cannot infer the operand size from it (there is no register operand to tell the size).",
     "Error from as: \"no instruction mnemonic suffix given and no register operands; can't size instruction\"."
    ],
    "explain": [
     "Careful: the site's simulator is more lenient than GNU as here. It assumes a long (`l`) when no size is given, so in the simulator the instruction runs; on the exam, answer with the real assembler's behaviour."
    ]
   },
   {
    "id": "1.2",
    "points": 0.5,
    "type": "text",
    "q": [
     "What is the difference between the instructions `lea` and `mov`?"
    ],
    "answer": [
     "`lea` stores in the destination the **address** of the source operand (it only computes the address, it never reads memory).",
     "`mov` stores the **value** found at that source (for a memory operand it reads memory).",
     "Example: `lea v, %eax` → EAX = address of v (same as `movl $v, %eax`); `movl v, %eax` → EAX = the 4 bytes stored at v."
    ]
   },
   {
    "id": "1.3",
    "points": 0.5,
    "type": "text",
    "q": [
     "Can we obtain the memory address of a label in the program? If yes, give a way to jump to that address. If not, why can't we obtain the addresses of labels?"
    ],
    "answer": [
     "Yes. A label is just a name for an address.",
     "1) `lea et, %eax` (or `movl $et, %eax`) followed by `jmp *%eax` (an indirect jump);",
     "2) `pushl $et` followed by `ret` (ret pops the address and jumps there)."
    ]
   },
   {
    "id": "1.4",
    "points": 0.5,
    "type": "mc",
    "q": [
     "Will the sequence `xorl %eax, %eax; cmp $-1, %eax; jae L1` jump to `L1`? Why?"
    ],
    "code": ".text\n.global main\nmain:\n    movl $0, %ebx\n    xorl %eax, %eax\n    cmp $-1, %eax\n    jae L1\n    movl $7, %ebx          # reached only if the jump is NOT taken\nL1:\n    movl $1, %eax\n    int $0x80              # exit code = %ebx: 7 means \"no jump\"",
    "options": [
     "No: jae is an unsigned comparison and 0 is below 0xFFFFFFFF",
     "Yes: 0 ≥ −1",
     "No: cmp with a negative immediate is not allowed",
     "Yes: xorl sets CF = 0, so jae always jumps"
    ],
    "answer": 0,
    "explain": [
     "`cmp $-1, %eax` computes 0 − 0xFFFFFFFF: a borrow happens, so CF = 1. `jae` (above or equal, unsigned) jumps only when CF = 0, so it does not jump.",
     "`jge` (signed) would jump, because 0 ≥ −1. In the simulator the program exits with code 7 (the jump is not taken)."
    ]
   },
   {
    "id": "1.5",
    "points": 0.5,
    "type": "value",
    "q": [
     "What is the result of `mul %ebx`, knowing that %eax holds 0x40000000 and %ebx holds 8? Describe what happens during the multiplication and explain the result."
    ],
    "code": ".text\n.global main\nmain:\n    movl $0x40000000, %eax\n    movl $8, %ebx\n    mul %ebx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax edx",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x0",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x2",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`mul %ebx` computes EDX:EAX = EAX × EBX on 64 bits: 2^30 × 2^3 = 2^33 = 0x2_0000_0000.",
     "The low 32 bits (EAX) are 0 and the high 32 bits (EDX) are 2. Nothing is lost: the result just does not fit in EAX alone (CF = OF = 1)."
    ]
   },
   {
    "id": "1.6",
    "points": 0.5,
    "type": "value",
    "q": [
     "We want to make a system call that takes permission flags. After reading the documentation, we decide to set the flags S_IRUSR and S_IWUSR in this argument. Their values are S_IRUSR = 256 and S_IWUSR = 128. What **hexadecimal** value will you put in the register that receives the permission flags?"
    ],
    "fields": [
     {
      "label": "value (hex)",
      "answer": "0x180",
      "base": "hex"
     }
    ],
    "explain": [
     "Flags are combined with bitwise OR: 256 | 128 = 0x100 | 0x80 = 0x180 (= 384)."
    ]
   },
   {
    "id": "1.7",
    "points": 0.5,
    "type": "value",
    "q": [
     "A recursive procedure takes 5 arguments. Besides the standard conventions, its body saves %ebx and %esi and reserves space for 8 local `.long` variables.",
     "Initially %esp is at address 0xffff2024 and the available address space goes down to 0xffdf0ba0. At which self-call will a **segmentation fault** occur?"
    ],
    "fields": [
     {
      "label": "self-call number",
      "answer": "30918",
      "base": "dec"
     }
    ],
    "explain": [
     "Space: 0xffff2024 − 0xffdf0ba0 = 0x201484 = 2102404 bytes = 525601 longs.",
     "Each call uses 5 arguments + return address + old %ebp + %ebx + %esi + 8 locals = 17 longs.",
     "525601 / 17 = 30917 remainder 12, so the 30918th self-call overflows the stack (official answer)."
    ]
   },
   {
    "id": "2.a",
    "points": 0.5,
    "type": "text",
    "q": [
     "Suppose you have an executable `exec` that you inspect with `objdump -d exec`. You stop at the following code fragment. For every answer, also give the lines / instructions that helped you.",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   55d",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: mov    0xc(%ebp),%eax",
     "     9. 506: imul   0x10(%ebp),%eax",
     "    10. 50a: mov    %eax,-0x4(%ebp)",
     "    11. 50d: movl   $0x0,-0xc(%ebp)",
     "    12. 514: movl   $0x0,-0x8(%ebp)",
     "    13. 51b: movl   $0x0,-0xc(%ebp)",
     "    14. 522: jmp    53c <func+0x4f>",
     "    15. 524: mov    -0xc(%ebp),%edx",
     "    16. 527: mov    0x8(%ebp),%eax",
     "    17. 52a: add    %edx,%eax",
     "    18. 52c: movzbl (%eax),%eax",
     "    19. 52f: cmp    %al,-0x14(%ebp)",
     "    20. 532: jne    538 <func+0x4b>",
     "    21. 534: addl   $0x1,-0x8(%ebp)",
     "    22. 538: addl   $0x1,-0xc(%ebp)",
     "    23. 53c: mov    -0xc(%ebp),%eax",
     "    24. 53f: cmp    -0x4(%ebp),%eax",
     "    25. 542: jl     524 <func+0x37>",
     "    26. 544: mov    -0x8(%ebp),%eax",
     "    27. 547: leave",
     "    28. 548: ret",
     "How many arguments does this procedure take?"
    ],
    "answer": [
     "4 arguments: the code uses 0x8(%ebp), 0xc(%ebp), 0x10(%ebp) and 0x14(%ebp) (lines 6, 8, 9, 16)."
    ]
   },
   {
    "id": "2.b",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   55d",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: mov    0xc(%ebp),%eax",
     "     9. 506: imul   0x10(%ebp),%eax",
     "    10. 50a: mov    %eax,-0x4(%ebp)",
     "    11. 50d: movl   $0x0,-0xc(%ebp)",
     "    12. 514: movl   $0x0,-0x8(%ebp)",
     "    13. 51b: movl   $0x0,-0xc(%ebp)",
     "    14. 522: jmp    53c <func+0x4f>",
     "    15. 524: mov    -0xc(%ebp),%edx",
     "    16. 527: mov    0x8(%ebp),%eax",
     "    17. 52a: add    %edx,%eax",
     "    18. 52c: movzbl (%eax),%eax",
     "    19. 52f: cmp    %al,-0x14(%ebp)",
     "    20. 532: jne    538 <func+0x4b>",
     "    21. 534: addl   $0x1,-0x8(%ebp)",
     "    22. 538: addl   $0x1,-0xc(%ebp)",
     "    23. 53c: mov    -0xc(%ebp),%eax",
     "    24. 53f: cmp    -0x4(%ebp),%eax",
     "    25. 542: jl     524 <func+0x37>",
     "    26. 544: mov    -0x8(%ebp),%eax",
     "    27. 547: leave",
     "    28. 548: ret",
     "Knowing that `movzbl` is a mov with a type conversion from .byte to .long, what is the data type of the first argument?"
    ],
    "answer": [
     "Line 16 puts the first argument (0x8(%ebp)) in %eax, line 17 adds the index %edx to it, line 18 reads ONE byte from that address with movzbl.",
     "An address that is advanced by 1 per element and read byte by byte: the first argument is a `char *` (byte pointer, a string)."
    ]
   },
   {
    "id": "2.c",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   55d",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: mov    0xc(%ebp),%eax",
     "     9. 506: imul   0x10(%ebp),%eax",
     "    10. 50a: mov    %eax,-0x4(%ebp)",
     "    11. 50d: movl   $0x0,-0xc(%ebp)",
     "    12. 514: movl   $0x0,-0x8(%ebp)",
     "    13. 51b: movl   $0x0,-0xc(%ebp)",
     "    14. 522: jmp    53c <func+0x4f>",
     "    15. 524: mov    -0xc(%ebp),%edx",
     "    16. 527: mov    0x8(%ebp),%eax",
     "    17. 52a: add    %edx,%eax",
     "    18. 52c: movzbl (%eax),%eax",
     "    19. 52f: cmp    %al,-0x14(%ebp)",
     "    20. 532: jne    538 <func+0x4b>",
     "    21. 534: addl   $0x1,-0x8(%ebp)",
     "    22. 538: addl   $0x1,-0xc(%ebp)",
     "    23. 53c: mov    -0xc(%ebp),%eax",
     "    24. 53f: cmp    -0x4(%ebp),%eax",
     "    25. 542: jl     524 <func+0x37>",
     "    26. 544: mov    -0x8(%ebp),%eax",
     "    27. 547: leave",
     "    28. 548: ret",
     "What is the data type of the value returned by this procedure?"
    ],
    "answer": [
     "The last write to %eax is line 26: `mov -0x8(%ebp), %eax`. Follow -0x8(%ebp): set to 0 on line 12 and incremented with `addl $0x1` (a long operation) on line 21; those are its only uses.",
     "So the procedure returns a `long` (a counter starting at 0)."
    ]
   },
   {
    "id": "2.d",
    "points": 1,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   55d",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: mov    0xc(%ebp),%eax",
     "     9. 506: imul   0x10(%ebp),%eax",
     "    10. 50a: mov    %eax,-0x4(%ebp)",
     "    11. 50d: movl   $0x0,-0xc(%ebp)",
     "    12. 514: movl   $0x0,-0x8(%ebp)",
     "    13. 51b: movl   $0x0,-0xc(%ebp)",
     "    14. 522: jmp    53c <func+0x4f>",
     "    15. 524: mov    -0xc(%ebp),%edx",
     "    16. 527: mov    0x8(%ebp),%eax",
     "    17. 52a: add    %edx,%eax",
     "    18. 52c: movzbl (%eax),%eax",
     "    19. 52f: cmp    %al,-0x14(%ebp)",
     "    20. 532: jne    538 <func+0x4b>",
     "    21. 534: addl   $0x1,-0x8(%ebp)",
     "    22. 538: addl   $0x1,-0xc(%ebp)",
     "    23. 53c: mov    -0xc(%ebp),%eax",
     "    24. 53f: cmp    -0x4(%ebp),%eax",
     "    25. 542: jl     524 <func+0x37>",
     "    26. 544: mov    -0x8(%ebp),%eax",
     "    27. 547: leave",
     "    28. 548: ret",
     "Lines 15–25 form a loop (indicated by lines 24 and 25). Describe as precisely as possible the condition that must hold for this sequence to execute."
    ],
    "answer": [
     "Lines 23–25: the loop continues while %eax < -0x4(%ebp) (jl, signed), otherwise it exits.",
     "%eax is -0xc(%ebp): set to 0 (lines 11, 13), incremented on line 22 → it is the index i.",
     "-0x4(%ebp) is set on line 10 from line 8–9: arg2 × arg3 (0xc(%ebp) × 0x10(%ebp)).",
     "So: `for (i = 0; i < arg2 * arg3; i++)`. Inside, line 19–21 count how many characters arg1[i] equal the char arg4 (0x14(%ebp), saved in -0x14(%ebp) on line 7)."
    ]
   }
  ]
 },
 {
  "id": "past-2022-2",
  "title": "Lab test 2, 2022",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 2 Laborator 2022.pdf",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Lab test, first year, number 2 (2022). Maximum grade 10; at least 5 to pass, no rounding up. Any material allowed, no talking.",
   "Part 0x00 (4p): write a procedure that calls a given one, and draw the stack. Part 0x01 (3.5p): short questions. Part 0x02 (2.5p): read an objdump listing.",
   "The procedure exercises were graded by hand in the original (any valid solution respecting the conventions, partial credit). Here the helper procedure is already written in the starter so you can run and test your solution."
  ],
  "questions": [
   {
    "id": "0.1",
    "points": 3,
    "type": "code",
    "q": [
     "A procedure `factorProportionalitate(&v, &w, n)` is already implemented: it takes the addresses of two arrays of `.long` and their common length and returns the proportionality factor between the two vectors if it exists (and is an integer), and 0 otherwise.",
     "Write a procedure `mutualProportionali` that takes, in order, three arrays of `.long` and their common length, and returns in %eax **1** if the three vectors are mutually proportional and **0** otherwise. Respect all the calling conventions from the lab. `mutualProportionali` must call `factorProportionalitate`.",
     "Two vectors are proportional if their proportionality factor is different from 0.",
     "*(For the tests: check the pairs (a, b), (a, c), (b, c) in this order of arguments. main calls `mutualProportionali(&a, &b, &c, n)` and stores %eax in `res`.)*"
    ],
    "starter": ".data\n    n: .long 3\n    a: .long 1, 0, 0\n    b: .long 0, 1, 0\n    c: .long 0, 0, 1\n    res: .long -1\n.text\n.global main\n# factorProportionalitate(&v, &w, n): returns k if w[i] = k*v[i] for every i\n# (k an integer), otherwise 0. Already implemented.\nfactorProportionalitate:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    pushl %esi\n    pushl %edi\n    movl 8(%ebp), %esi\n    movl 12(%ebp), %edi\n    movl (%esi), %ebx\n    cmpl $0, %ebx\n    je fp_zero\n    movl (%edi), %eax\n    cltd\n    idivl %ebx              # k = w[0] / v[0]\n    cmpl $0, %edx\n    jne fp_zero\n    movl %eax, %ebx\n    movl 16(%ebp), %ecx\nfp_loop:\n    cmpl $0, %ecx\n    je fp_done\n    decl %ecx\n    movl (%esi,%ecx,4), %eax\n    imull %ebx, %eax\n    cmpl (%edi,%ecx,4), %eax\n    jne fp_zero\n    jmp fp_loop\nfp_zero:\n    xorl %ebx, %ebx\nfp_done:\n    movl %ebx, %eax\n    popl %edi\n    popl %esi\n    popl %ebx\n    popl %ebp\n    ret\n\nmutualProportionali:\n    # your code here\n    ret\n\nmain:\n    pushl n\n    pushl $c\n    pushl $b\n    pushl $a\n    call mutualProportionali\n    addl $16, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 3\n    a: .long 1, 0, 0\n    b: .long 0, 1, 0\n    c: .long 0, 0, 1\n    res: .long -1\n.text\n.global main\n# factorProportionalitate(&v, &w, n): returns k if w[i] = k*v[i] for every i\n# (k an integer), otherwise 0. Already implemented.\nfactorProportionalitate:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    pushl %esi\n    pushl %edi\n    movl 8(%ebp), %esi\n    movl 12(%ebp), %edi\n    movl (%esi), %ebx\n    cmpl $0, %ebx\n    je fp_zero\n    movl (%edi), %eax\n    cltd\n    idivl %ebx              # k = w[0] / v[0]\n    cmpl $0, %edx\n    jne fp_zero\n    movl %eax, %ebx\n    movl 16(%ebp), %ecx\nfp_loop:\n    cmpl $0, %ecx\n    je fp_done\n    decl %ecx\n    movl (%esi,%ecx,4), %eax\n    imull %ebx, %eax\n    cmpl (%edi,%ecx,4), %eax\n    jne fp_zero\n    jmp fp_loop\nfp_zero:\n    xorl %ebx, %ebx\nfp_done:\n    movl %ebx, %eax\n    popl %edi\n    popl %esi\n    popl %ebx\n    popl %ebp\n    ret\n\nmutualProportionali:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    movl $1, %ebx           # result, becomes 0 at the first factor equal to 0\n    pushl 20(%ebp)\n    pushl 12(%ebp)          # b\n    pushl 8(%ebp)           # a\n    call factorProportionalitate\n    addl $12, %esp\n    cmpl $0, %eax\n    jne mp_2\n    xorl %ebx, %ebx\nmp_2:\n    pushl 20(%ebp)\n    pushl 16(%ebp)          # c\n    pushl 8(%ebp)           # a\n    call factorProportionalitate\n    addl $12, %esp\n    cmpl $0, %eax\n    jne mp_3\n    xorl %ebx, %ebx\nmp_3:\n    pushl 20(%ebp)\n    pushl 16(%ebp)          # c\n    pushl 12(%ebp)          # b\n    call factorProportionalitate\n    addl $12, %esp\n    cmpl $0, %eax\n    jne mp_done\n    xorl %ebx, %ebx\nmp_done:\n    movl %ebx, %eax\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl n\n    pushl $c\n    pushl $b\n    pushl $a\n    call mutualProportionali\n    addl $16, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "(1,2,3) (2,4,6) (-3,-6,-9)",
      "vars": {
       "n": 3,
       "a": [
        1,
        2,
        3
       ],
       "b": [
        2,
        4,
        6
       ],
       "c": [
        -3,
        -6,
        -9
       ]
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     },
     {
      "name": "(1,2,3) (2,4,6) (4,8,12)",
      "vars": {
       "n": 3,
       "a": [
        1,
        2,
        3
       ],
       "b": [
        2,
        4,
        6
       ],
       "c": [
        4,
        8,
        12
       ]
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "unit vectors",
      "vars": {
       "n": 3,
       "a": [
        1,
        0,
        0
       ],
       "b": [
        0,
        1,
        0
       ],
       "c": [
        0,
        0,
        1
       ]
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     },
     {
      "name": "equal vectors",
      "vars": {
       "n": 2,
       "a": [
        5,
        7
       ],
       "b": [
        5,
        7
       ],
       "c": [
        5,
        7
       ]
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "c not proportional",
      "vars": {
       "n": 2,
       "a": [
        1,
        1
       ],
       "b": [
        3,
        3
       ],
       "c": [
        3,
        4
       ]
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     }
    ],
    "explain": [
     "Call the helper three times; after each call test %eax (it is overwritten by the next call).",
     "In the first test factor(b, c) = −1.5 is not an integer, so the helper returns 0 for (b, c) and the answer is 0."
    ]
   },
   {
    "id": "0.2",
    "points": 1,
    "type": "text",
    "q": [
     "Draw the contents of the stack at the moment it reaches its **maximum depth**, for your implementation above, assuming `mutualProportionali` is called correctly from `main`. Mark the pointers of the call frame (`%esp` and `%ebp`)."
    ],
    "answer": [
     "Maximum depth is reached inside `factorProportionalitate` (called from `mutualProportionali`). From high to low addresses, for the model solution:",
     "    arguments of mutualProportionali pushed by main (last argument first)",
     "    return address into main",
     "    old %ebp of main          <- %ebp of mutualProportionali",
     "    callee-saved registers saved by mutualProportionali (e.g. %ebx)",
     "    arguments of factorProportionalitate (pushed right to left)",
     "    return address into mutualProportionali",
     "    old %ebp (mutualProportionali's)      <- %ebp of factorProportionalitate",
     "    registers saved by factorProportionalitate  <- %esp",
     "Official grading: any drawing that marks both pointers and shows the return addresses, the saved %ebp values, the callee-saved registers and the procedure arguments gets full points."
    ]
   },
   {
    "id": "1.1",
    "points": 0.5,
    "type": "value",
    "q": [
     "What is the result of `mul %ebx`, knowing that %eax holds 0x40000000 and %ebx holds 8? Describe what happens during the multiplication and explain the result."
    ],
    "code": ".text\n.global main\nmain:\n    movl $0x40000000, %eax\n    movl $8, %ebx\n    mul %ebx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax edx",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x0",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x2",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`mul %ebx` computes EDX:EAX = EAX × EBX on 64 bits: 2^30 × 2^3 = 2^33 = 0x2_0000_0000.",
     "The low 32 bits (EAX) are 0 and the high 32 bits (EDX) are 2. Nothing is lost: the result just does not fit in EAX alone (CF = OF = 1)."
    ]
   },
   {
    "id": "1.2",
    "points": 0.5,
    "type": "text",
    "q": [
     "Can we obtain the memory address of a label in the program? If yes, give a way to jump to that address. If not, why can't we obtain the addresses of labels?"
    ],
    "answer": [
     "Yes. A label is just a name for an address.",
     "1) `lea et, %eax` (or `movl $et, %eax`) followed by `jmp *%eax` (an indirect jump);",
     "2) `pushl $et` followed by `ret` (ret pops the address and jumps there)."
    ]
   },
   {
    "id": "1.3",
    "points": 0.5,
    "type": "mc",
    "q": [
     "Will the sequence `xorl %eax, %eax; cmp $-1, %eax; jae L1` jump to `L1`? Why?"
    ],
    "code": ".text\n.global main\nmain:\n    movl $0, %ebx\n    xorl %eax, %eax\n    cmp $-1, %eax\n    jae L1\n    movl $7, %ebx          # reached only if the jump is NOT taken\nL1:\n    movl $1, %eax\n    int $0x80              # exit code = %ebx: 7 means \"no jump\"",
    "options": [
     "No: jae is an unsigned comparison and 0 is below 0xFFFFFFFF",
     "Yes: 0 ≥ −1",
     "No: cmp with a negative immediate is not allowed",
     "Yes: xorl sets CF = 0, so jae always jumps"
    ],
    "answer": 0,
    "explain": [
     "`cmp $-1, %eax` computes 0 − 0xFFFFFFFF: a borrow happens, so CF = 1. `jae` (above or equal, unsigned) jumps only when CF = 0, so it does not jump.",
     "`jge` (signed) would jump, because 0 ≥ −1. In the simulator the program exits with code 7 (the jump is not taken)."
    ]
   },
   {
    "id": "1.4",
    "points": 0.5,
    "type": "text",
    "q": [
     "What is the difference between the instructions `lea` and `mov`?"
    ],
    "answer": [
     "`lea` stores in the destination the **address** of the source operand (it only computes the address, it never reads memory).",
     "`mov` stores the **value** found at that source (for a memory operand it reads memory).",
     "Example: `lea v, %eax` → EAX = address of v (same as `movl $v, %eax`); `movl v, %eax` → EAX = the 4 bytes stored at v."
    ]
   },
   {
    "id": "1.5",
    "points": 0.5,
    "type": "text",
    "q": [
     "The variable `var` is declared in .data as `var: .long 20`. The program applies `dec var` to this memory area, which causes an error. Why?"
    ],
    "answer": [
     "The instruction needs a size suffix: `decl var`. `var` is only a symbolic name for a memory address; the assembler cannot infer the operand size from it (there is no register operand to tell the size).",
     "Error from as: \"no instruction mnemonic suffix given and no register operands; can't size instruction\"."
    ],
    "explain": [
     "Careful: the site's simulator is more lenient than GNU as here. It assumes a long (`l`) when no size is given, so in the simulator the instruction runs; on the exam, answer with the real assembler's behaviour."
    ]
   },
   {
    "id": "1.6",
    "points": 0.5,
    "type": "value",
    "q": [
     "A recursive procedure takes 5 arguments. Besides the standard conventions, its body saves %ebx and %esi and reserves space for 8 local `.long` variables.",
     "Initially %esp is at address 0xffff2024 and the available address space goes down to 0xffdf0ba0. At which self-call will a **segmentation fault** occur?"
    ],
    "fields": [
     {
      "label": "self-call number",
      "answer": "30918",
      "base": "dec"
     }
    ],
    "explain": [
     "Space: 0xffff2024 − 0xffdf0ba0 = 0x201484 = 2102404 bytes = 525601 longs.",
     "Each call uses 5 arguments + return address + old %ebp + %ebx + %esi + 8 locals = 17 longs.",
     "525601 / 17 = 30917 remainder 12, so the 30918th self-call overflows the stack (official answer)."
    ]
   },
   {
    "id": "1.7",
    "points": 0.5,
    "type": "value",
    "q": [
     "We want to make a system call that takes permission flags. After reading the documentation, we decide to set the flags S_IRUSR and S_IWUSR in this argument. Their values are S_IRUSR = 256 and S_IWUSR = 128. What **hexadecimal** value will you put in the register that receives the permission flags?"
    ],
    "fields": [
     {
      "label": "value (hex)",
      "answer": "0x180",
      "base": "hex"
     }
    ],
    "explain": [
     "Flags are combined with bitwise OR: 256 | 128 = 0x100 | 0x80 = 0x180 (= 384)."
    ]
   },
   {
    "id": "2.a",
    "points": 0.5,
    "type": "text",
    "q": [
     "Suppose you have an executable `exec` that you inspect with `objdump -d exec`. You stop at the following code fragment. For every answer, also give the lines / instructions that helped you.",
     "    000004ed <proc>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   573",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x10(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    552 <proc+0x65>",
     "    11. 513: mov    -0xc(%ebp),%eax",
     "    12. 516: lea    0x0(,%eax,4),%edx",
     "    13. 51d: mov    0x8(%ebp),%eax",
     "    14. 520: add    %edx,%eax",
     "    15. 522: mov    (%eax),%eax",
     "    16. 524: cmp    %eax,0x18(%ebp)",
     "    17. 527: jge    54e <proc+0x61>",
     "    18. 529: mov    -0xc(%ebp),%edx",
     "    19. 52c: mov    0x14(%ebp),%eax",
     "    20. 52f: add    %edx,%eax",
     "    21. 531: movzbl (%eax),%eax",
     "    22. 534: cmp    %al,-0x14(%ebp)",
     "    23. 537: jne    54e <proc+0x61>",
     "    24. 539: mov    -0xc(%ebp),%edx",
     "    25. 53c: mov    0x14(%ebp),%eax",
     "    26. 53f: add    %edx,%eax",
     "    27. 541: mov    -0xc(%ebp),%ecx",
     "    28. 544: mov    -0x4(%ebp),%edx",
     "    29. 547: add    %ecx,%edx",
     "    30. 549: movzbl (%eax),%eax",
     "    31. 54c: mov    %al,(%edx)",
     "    32. 54e: addl   $0x1,-0xc(%ebp)",
     "    33. 552: mov    -0xc(%ebp),%eax",
     "    34. 555: cmp    0xc(%ebp),%eax",
     "    35. 558: jl     513 <proc+0x26>",
     "    36. 55a: mov    -0x4(%ebp),%eax",
     "    37. 55d: leave",
     "    38. 55e: ret",
     "How many arguments does this procedure take?"
    ],
    "answer": [
     "5 arguments: positive offsets from %ebp from 0x8 up to 0x18 (0x8, 0xc, 0x10, 0x14, 0x18; lines 6, 13, 16, 19, 34)."
    ]
   },
   {
    "id": "2.b",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <proc>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   573",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x10(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    552 <proc+0x65>",
     "    11. 513: mov    -0xc(%ebp),%eax",
     "    12. 516: lea    0x0(,%eax,4),%edx",
     "    13. 51d: mov    0x8(%ebp),%eax",
     "    14. 520: add    %edx,%eax",
     "    15. 522: mov    (%eax),%eax",
     "    16. 524: cmp    %eax,0x18(%ebp)",
     "    17. 527: jge    54e <proc+0x61>",
     "    18. 529: mov    -0xc(%ebp),%edx",
     "    19. 52c: mov    0x14(%ebp),%eax",
     "    20. 52f: add    %edx,%eax",
     "    21. 531: movzbl (%eax),%eax",
     "    22. 534: cmp    %al,-0x14(%ebp)",
     "    23. 537: jne    54e <proc+0x61>",
     "    24. 539: mov    -0xc(%ebp),%edx",
     "    25. 53c: mov    0x14(%ebp),%eax",
     "    26. 53f: add    %edx,%eax",
     "    27. 541: mov    -0xc(%ebp),%ecx",
     "    28. 544: mov    -0x4(%ebp),%edx",
     "    29. 547: add    %ecx,%edx",
     "    30. 549: movzbl (%eax),%eax",
     "    31. 54c: mov    %al,(%edx)",
     "    32. 54e: addl   $0x1,-0xc(%ebp)",
     "    33. 552: mov    -0xc(%ebp),%eax",
     "    34. 555: cmp    0xc(%ebp),%eax",
     "    35. 558: jl     513 <proc+0x26>",
     "    36. 55a: mov    -0x4(%ebp),%eax",
     "    37. 55d: leave",
     "    38. 55e: ret",
     "Looking at the instructions where the first argument appears, what is its data type?"
    ],
    "answer": [
     "Line 13 puts arg1 in %eax, line 14 adds index·4 (computed on line 12 with scale 4), line 15 reads 4 bytes with `mov (%eax), %eax`.",
     "So arg1 is a pointer to long (`long *`, an array of .long)."
    ]
   },
   {
    "id": "2.c",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <proc>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   573",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x10(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    552 <proc+0x65>",
     "    11. 513: mov    -0xc(%ebp),%eax",
     "    12. 516: lea    0x0(,%eax,4),%edx",
     "    13. 51d: mov    0x8(%ebp),%eax",
     "    14. 520: add    %edx,%eax",
     "    15. 522: mov    (%eax),%eax",
     "    16. 524: cmp    %eax,0x18(%ebp)",
     "    17. 527: jge    54e <proc+0x61>",
     "    18. 529: mov    -0xc(%ebp),%edx",
     "    19. 52c: mov    0x14(%ebp),%eax",
     "    20. 52f: add    %edx,%eax",
     "    21. 531: movzbl (%eax),%eax",
     "    22. 534: cmp    %al,-0x14(%ebp)",
     "    23. 537: jne    54e <proc+0x61>",
     "    24. 539: mov    -0xc(%ebp),%edx",
     "    25. 53c: mov    0x14(%ebp),%eax",
     "    26. 53f: add    %edx,%eax",
     "    27. 541: mov    -0xc(%ebp),%ecx",
     "    28. 544: mov    -0x4(%ebp),%edx",
     "    29. 547: add    %ecx,%edx",
     "    30. 549: movzbl (%eax),%eax",
     "    31. 54c: mov    %al,(%edx)",
     "    32. 54e: addl   $0x1,-0xc(%ebp)",
     "    33. 552: mov    -0xc(%ebp),%eax",
     "    34. 555: cmp    0xc(%ebp),%eax",
     "    35. 558: jl     513 <proc+0x26>",
     "    36. 55a: mov    -0x4(%ebp),%eax",
     "    37. 55d: leave",
     "    38. 55e: ret",
     "Knowing that `movzbl` is a mov with a type conversion from .byte to .long, what is the data type of the returned value?"
    ],
    "answer": [
     "Line 36 returns -0x4(%ebp). It is used on line 28 as an address: index added (line 29) and a byte stored there (line 31, `mov %al, (%edx)` with the byte read by movzbl on line 30).",
     "So -0x4(%ebp) is a byte pointer: the procedure returns a `char *`."
    ]
   },
   {
    "id": "2.d",
    "points": 1,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <proc>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   573",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x10(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    552 <proc+0x65>",
     "    11. 513: mov    -0xc(%ebp),%eax",
     "    12. 516: lea    0x0(,%eax,4),%edx",
     "    13. 51d: mov    0x8(%ebp),%eax",
     "    14. 520: add    %edx,%eax",
     "    15. 522: mov    (%eax),%eax",
     "    16. 524: cmp    %eax,0x18(%ebp)",
     "    17. 527: jge    54e <proc+0x61>",
     "    18. 529: mov    -0xc(%ebp),%edx",
     "    19. 52c: mov    0x14(%ebp),%eax",
     "    20. 52f: add    %edx,%eax",
     "    21. 531: movzbl (%eax),%eax",
     "    22. 534: cmp    %al,-0x14(%ebp)",
     "    23. 537: jne    54e <proc+0x61>",
     "    24. 539: mov    -0xc(%ebp),%edx",
     "    25. 53c: mov    0x14(%ebp),%eax",
     "    26. 53f: add    %edx,%eax",
     "    27. 541: mov    -0xc(%ebp),%ecx",
     "    28. 544: mov    -0x4(%ebp),%edx",
     "    29. 547: add    %ecx,%edx",
     "    30. 549: movzbl (%eax),%eax",
     "    31. 54c: mov    %al,(%edx)",
     "    32. 54e: addl   $0x1,-0xc(%ebp)",
     "    33. 552: mov    -0xc(%ebp),%eax",
     "    34. 555: cmp    0xc(%ebp),%eax",
     "    35. 558: jl     513 <proc+0x26>",
     "    36. 55a: mov    -0x4(%ebp),%eax",
     "    37. 55d: leave",
     "    38. 55e: ret",
     "Lines 11–35 form a loop (indicated by lines 34 and 35). Describe as precisely as possible the condition that must hold for this sequence to execute."
    ],
    "answer": [
     "Lines 33–35: stay in the loop while %eax < 0xc(%ebp) (jl), else go to the return.",
     "%eax = -0xc(%ebp), set to 0 on line 9 and incremented on line 32: it is an index.",
     "So the condition is: an index starting at 0 and increasing by 1 must be strictly less than the second argument: `for (i = 0; i < arg2; i++)`."
    ]
   }
  ]
 },
 {
  "id": "past-2022-3",
  "title": "Lab test 3, 2022",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 3 Laborator 2022.pdf",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Lab test, first year, number 3 (2022). Maximum grade 10; at least 5 to pass, no rounding up. Any material allowed, no talking.",
   "Part 0x00 (4p): write a procedure that calls a given one, and draw the stack. Part 0x01 (3.5p): short questions. Part 0x02 (2.5p): read an objdump listing.",
   "The procedure exercises were graded by hand in the original (any valid solution respecting the conventions, partial credit). Here the helper procedure is already written in the starter so you can run and test your solution."
  ],
  "questions": [
   {
    "id": "0.1",
    "points": 3,
    "type": "code",
    "q": [
     "A procedure `distantaCuvinte(&cuv1, &cuv2)` is already implemented: it takes the addresses of two strings and returns their Levenshtein distance (a `.long` ≥ 0).",
     "Write a procedure `celeMaiApropiate` that takes, in order, three strings and returns in **%eax and %ecx** the addresses of the two strings whose Levenshtein distance is the smallest. If several pairs have the same distance, return any of them. Respect all the calling conventions from the lab. `celeMaiApropiate` must call `distantaCuvinte`.",
     "*(main calls `celeMaiApropiate(&s1, &s2, &s3)` and stores in `pair` a bit mask of the strings returned: 1 = s1, 2 = s2, 4 = s3. The tests have no ties.)*"
    ],
    "starter": ".data\n    s1: .asciz \"kitten\"\n    s2: .asciz \"sitting\"\n    s3: .asciz \"kitchen\"\n    pair: .long 0\n    lev_d: .space 4096\n.text\n.global main\n# distantaCuvinte(&s1, &s2): returns the Levenshtein distance in %eax (already implemented;\n# strings up to 31 characters). It uses the table lev_d declared in .data.\ndistantaCuvinte:\n    pushl %ebp\n    movl %esp, %ebp\n    subl $16, %esp          # -4 la, -8 W = lb+1, -12 i, -16 index\n    pushl %ebx\n    pushl %esi\n    pushl %edi\n    movl 8(%ebp), %esi\n    movl 12(%ebp), %edi\n    xorl %ecx, %ecx\ndc_len1:\n    cmpb $0, (%esi,%ecx,1)\n    je dc_len1_done\n    incl %ecx\n    jmp dc_len1\ndc_len1_done:\n    movl %ecx, -4(%ebp)\n    xorl %ecx, %ecx\ndc_len2:\n    cmpb $0, (%edi,%ecx,1)\n    je dc_len2_done\n    incl %ecx\n    jmp dc_len2\ndc_len2_done:\n    incl %ecx\n    movl %ecx, -8(%ebp)\n    xorl %ecx, %ecx\ndc_row0:\n    cmpl -8(%ebp), %ecx\n    je dc_row0_done\n    movl %ecx, lev_d(,%ecx,4)\n    incl %ecx\n    jmp dc_row0\ndc_row0_done:\n    movl $1, -12(%ebp)\ndc_i:\n    movl -12(%ebp), %eax\n    cmpl -4(%ebp), %eax\n    jg dc_end\n    movl -12(%ebp), %ebx\n    imull -8(%ebp), %ebx\n    movl -12(%ebp), %eax\n    movl %eax, lev_d(,%ebx,4)\n    movl $1, %ecx\ndc_j:\n    cmpl -8(%ebp), %ecx\n    je dc_i_next\n    movl -12(%ebp), %eax\n    movb -1(%esi,%eax,1), %al\n    xorl %edx, %edx\n    cmpb -1(%edi,%ecx,1), %al\n    je dc_same\n    movl $1, %edx\ndc_same:\n    movl %ebx, %eax\n    subl -8(%ebp), %eax\n    addl %ecx, %eax\n    addl lev_d-4(,%eax,4), %edx\n    movl lev_d(,%eax,4), %eax\n    incl %eax\n    cmpl %eax, %edx\n    jle dc_k1\n    movl %eax, %edx\ndc_k1:\n    leal (%ebx,%ecx,1), %eax\n    movl %eax, -16(%ebp)\n    movl lev_d-4(,%eax,4), %eax\n    incl %eax\n    cmpl %eax, %edx\n    jle dc_k2\n    movl %eax, %edx\ndc_k2:\n    movl -16(%ebp), %eax\n    movl %edx, lev_d(,%eax,4)\n    incl %ecx\n    jmp dc_j\ndc_i_next:\n    incl -12(%ebp)\n    jmp dc_i\ndc_end:\n    movl -4(%ebp), %eax\n    imull -8(%ebp), %eax\n    addl -8(%ebp), %eax\n    decl %eax\n    movl lev_d(,%eax,4), %eax\n    popl %edi\n    popl %esi\n    popl %ebx\n    leave\n    ret\n\nceleMaiApropiate:\n    # your code here\n    ret\n\nmain:\n    pushl $s3\n    pushl $s2\n    pushl $s1\n    call celeMaiApropiate\n    addl $12, %esp\n    # encode the answer: bit 0/1/2 set for s1/s2/s3 returned in %eax or %ecx; 8 = both -1\n    xorl %edx, %edx\n    cmpl $-1, %eax\n    jne m_e1\n    cmpl $-1, %ecx\n    jne m_e1\n    movl $8, %edx\nm_e1:\n    cmpl $s1, %eax\n    jne m_a2\n    orl $1, %edx\nm_a2:\n    cmpl $s2, %eax\n    jne m_a3\n    orl $2, %edx\nm_a3:\n    cmpl $s3, %eax\n    jne m_c1\n    orl $4, %edx\nm_c1:\n    cmpl $s1, %ecx\n    jne m_c2\n    orl $1, %edx\nm_c2:\n    cmpl $s2, %ecx\n    jne m_c3\n    orl $2, %edx\nm_c3:\n    cmpl $s3, %ecx\n    jne m_done\n    orl $4, %edx\nm_done:\n    movl %edx, pair\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    s1: .asciz \"kitten\"\n    s2: .asciz \"sitting\"\n    s3: .asciz \"kitchen\"\n    pair: .long 0\n    lev_d: .space 4096\n.text\n.global main\n# distantaCuvinte(&s1, &s2): returns the Levenshtein distance in %eax (already implemented;\n# strings up to 31 characters). It uses the table lev_d declared in .data.\ndistantaCuvinte:\n    pushl %ebp\n    movl %esp, %ebp\n    subl $16, %esp          # -4 la, -8 W = lb+1, -12 i, -16 index\n    pushl %ebx\n    pushl %esi\n    pushl %edi\n    movl 8(%ebp), %esi\n    movl 12(%ebp), %edi\n    xorl %ecx, %ecx\ndc_len1:\n    cmpb $0, (%esi,%ecx,1)\n    je dc_len1_done\n    incl %ecx\n    jmp dc_len1\ndc_len1_done:\n    movl %ecx, -4(%ebp)\n    xorl %ecx, %ecx\ndc_len2:\n    cmpb $0, (%edi,%ecx,1)\n    je dc_len2_done\n    incl %ecx\n    jmp dc_len2\ndc_len2_done:\n    incl %ecx\n    movl %ecx, -8(%ebp)\n    xorl %ecx, %ecx\ndc_row0:\n    cmpl -8(%ebp), %ecx\n    je dc_row0_done\n    movl %ecx, lev_d(,%ecx,4)\n    incl %ecx\n    jmp dc_row0\ndc_row0_done:\n    movl $1, -12(%ebp)\ndc_i:\n    movl -12(%ebp), %eax\n    cmpl -4(%ebp), %eax\n    jg dc_end\n    movl -12(%ebp), %ebx\n    imull -8(%ebp), %ebx\n    movl -12(%ebp), %eax\n    movl %eax, lev_d(,%ebx,4)\n    movl $1, %ecx\ndc_j:\n    cmpl -8(%ebp), %ecx\n    je dc_i_next\n    movl -12(%ebp), %eax\n    movb -1(%esi,%eax,1), %al\n    xorl %edx, %edx\n    cmpb -1(%edi,%ecx,1), %al\n    je dc_same\n    movl $1, %edx\ndc_same:\n    movl %ebx, %eax\n    subl -8(%ebp), %eax\n    addl %ecx, %eax\n    addl lev_d-4(,%eax,4), %edx\n    movl lev_d(,%eax,4), %eax\n    incl %eax\n    cmpl %eax, %edx\n    jle dc_k1\n    movl %eax, %edx\ndc_k1:\n    leal (%ebx,%ecx,1), %eax\n    movl %eax, -16(%ebp)\n    movl lev_d-4(,%eax,4), %eax\n    incl %eax\n    cmpl %eax, %edx\n    jle dc_k2\n    movl %eax, %edx\ndc_k2:\n    movl -16(%ebp), %eax\n    movl %edx, lev_d(,%eax,4)\n    incl %ecx\n    jmp dc_j\ndc_i_next:\n    incl -12(%ebp)\n    jmp dc_i\ndc_end:\n    movl -4(%ebp), %eax\n    imull -8(%ebp), %eax\n    addl -8(%ebp), %eax\n    decl %eax\n    movl lev_d(,%eax,4), %eax\n    popl %edi\n    popl %esi\n    popl %ebx\n    leave\n    ret\n\nceleMaiApropiate:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx              # best distance\n    pushl %esi              # best pair, first string\n    pushl %edi              # best pair, second string\n    pushl 12(%ebp)\n    pushl 8(%ebp)\n    call distantaCuvinte    # d(s1, s2)\n    addl $8, %esp\n    movl %eax, %ebx\n    movl 8(%ebp), %esi\n    movl 12(%ebp), %edi\n    pushl 16(%ebp)\n    pushl 8(%ebp)\n    call distantaCuvinte    # d(s1, s3)\n    addl $8, %esp\n    cmpl %ebx, %eax\n    jge cm_2\n    movl %eax, %ebx\n    movl 8(%ebp), %esi\n    movl 16(%ebp), %edi\ncm_2:\n    pushl 16(%ebp)\n    pushl 12(%ebp)\n    call distantaCuvinte    # d(s2, s3)\n    addl $8, %esp\n    cmpl %ebx, %eax\n    jge cm_3\n    movl 12(%ebp), %esi\n    movl 16(%ebp), %edi\ncm_3:\n    movl %esi, %eax\n    movl %edi, %ecx\n    popl %edi\n    popl %esi\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl $s3\n    pushl $s2\n    pushl $s1\n    call celeMaiApropiate\n    addl $12, %esp\n    # encode the answer: bit 0/1/2 set for s1/s2/s3 returned in %eax or %ecx; 8 = both -1\n    xorl %edx, %edx\n    cmpl $-1, %eax\n    jne m_e1\n    cmpl $-1, %ecx\n    jne m_e1\n    movl $8, %edx\nm_e1:\n    cmpl $s1, %eax\n    jne m_a2\n    orl $1, %edx\nm_a2:\n    cmpl $s2, %eax\n    jne m_a3\n    orl $2, %edx\nm_a3:\n    cmpl $s3, %eax\n    jne m_c1\n    orl $4, %edx\nm_c1:\n    cmpl $s1, %ecx\n    jne m_c2\n    orl $1, %edx\nm_c2:\n    cmpl $s2, %ecx\n    jne m_c3\n    orl $2, %edx\nm_c3:\n    cmpl $s3, %ecx\n    jne m_done\n    orl $4, %edx\nm_done:\n    movl %edx, pair\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "kitten sitting kitchen",
      "vars": {
       "s1": "kitten",
       "s2": "sitting",
       "s3": "kitchen"
      },
      "expect": {
       "mem": {
        "pair": 5
       }
      }
     },
     {
      "name": "abc xyz abd",
      "vars": {
       "s1": "abc",
       "s2": "xyzw",
       "s3": "abd"
      },
      "expect": {
       "mem": {
        "pair": 5
       }
      }
     },
     {
      "name": "closest pair is s2, s3",
      "vars": {
       "s1": "assembly",
       "s2": "stack",
       "s3": "snack"
      },
      "expect": {
       "mem": {
        "pair": 6
       }
      }
     },
     {
      "name": "closest pair is s1, s2",
      "vars": {
       "s1": "register",
       "s2": "registers",
       "s3": "flag"
      },
      "expect": {
       "mem": {
        "pair": 3
       }
      }
     }
    ],
    "explain": [
     "Keep the best distance and the best pair in callee-saved registers (%ebx, %esi, %edi), save them in the prologue and restore them before `ret`.",
     "Use strict `<` when updating, so the first minimal pair is kept."
    ]
   },
   {
    "id": "0.2",
    "points": 1,
    "type": "text",
    "q": [
     "Draw the contents of the stack at the moment it reaches its **maximum depth**, for your implementation above, assuming `celeMaiApropiate` is called correctly from `main`. Mark the pointers of the call frame (`%esp` and `%ebp`)."
    ],
    "answer": [
     "Maximum depth is reached inside `distantaCuvinte` (called from `celeMaiApropiate`). From high to low addresses, for the model solution:",
     "    arguments of celeMaiApropiate pushed by main (last argument first)",
     "    return address into main",
     "    old %ebp of main          <- %ebp of celeMaiApropiate",
     "    callee-saved registers saved by celeMaiApropiate (e.g. %ebx)",
     "    arguments of distantaCuvinte (pushed right to left)",
     "    return address into celeMaiApropiate",
     "    old %ebp (celeMaiApropiate's)      <- %ebp of distantaCuvinte",
     "    registers saved by distantaCuvinte  <- %esp",
     "Official grading: any drawing that marks both pointers and shows the return addresses, the saved %ebp values, the callee-saved registers and the procedure arguments gets full points."
    ]
   },
   {
    "id": "1.1",
    "points": 0.5,
    "type": "text",
    "q": [
     "What is the role of the `$` symbol in the assembly language we studied?"
    ],
    "answer": [
     "It marks an **immediate** value: `$5` is the constant 5 (without `$`, `5` would mean the memory at address 5).",
     "In front of a symbol from .data it gives the symbol's **address** (`$v` = address of v), while `v` alone means the contents of memory at v."
    ]
   },
   {
    "id": "1.2",
    "points": 0.5,
    "type": "text",
    "q": [
     "What does the form `a(b,c,d)` mean? Give such an expression for accessing `v[i-2]`, knowing that i is in %ecx, the start address of v is in %edi and v is an array of longs."
    ],
    "answer": [
     "`a(b,c,d)` is the memory location at address **b + c·d + a**: b = base register, c = index register, d = scale (1, 2, 4 or 8), a = constant displacement.",
     "v[i-2] = -8(%edi, %ecx, 4), because v + 4(i − 2) = %edi + 4·%ecx − 8."
    ]
   },
   {
    "id": "1.3",
    "points": 0.5,
    "type": "value",
    "q": [
     "The variables `x: .word 1` and `y: .word 2` are declared (one after the other). What value will %eax have after `mov x, %eax`? Draw the bytes."
    ],
    "code": ".data\n    x: .word 1\n    y: .word 2\n.text\n.global main\nmain:\n    mov x, %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax",
    "fields": [
     {
      "label": "EAX (hex)",
      "answer": "0x00020001",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`%eax` makes the mov read 4 bytes starting at x: the two .word values are stored little-endian as 01 00 02 00.",
     "Read as a little-endian long: 0x00020001. The size of the register decides how many bytes are read, not the directive of x."
    ]
   },
   {
    "id": "1.4",
    "points": 0.5,
    "type": "text",
    "q": [
     "Consider the sequence `mov $8, %eax; mov $4, %ebx; div %ebx`. Will %edx always contain the same value after it runs? Argue."
    ],
    "code": ".text\n.global main\nmain:\n    mov $8, %eax\n    mov $4, %ebx\n    div %ebx                # edx was never set!\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`div %ebx` divides EDX:EAX = EDX·2^32 + 8 by 4; EDX was never initialised.",
     "If EDX < 4 (e.g. 0), the quotient fits in 32 bits and the remainder is always 0, because 2^32·EDX + 8 is divisible by 4. So EDX = 0.",
     "But if EDX ≥ 4 the quotient does not fit in 32 bits and the program is killed by **SIGFPE** (divide error), so EDX gets no value at all. The safe code clears EDX first (`xorl %edx, %edx`)."
    ],
    "explain": [
     "**Note:** the official answer is just \"yes, always 0, because 2^32·edx + 8 is divisible by 4\". It ignores the overflow case: in the simulator EDX at main holds a leftover value (0xffffd0d0, like in gdb) and `div` faults with SIGFPE. Mention both cases."
    ]
   },
   {
    "id": "1.5",
    "points": 0.5,
    "type": "text",
    "q": [
     "The variables `x: .space 4` and `y: .long 6` are declared in memory. The code runs `movl $y, x` and then `lea x, %eax`. Write a short code fragment that gets the value 6 into %eax without naming the variables (using only %eax)."
    ],
    "code": ".data\n    x: .space 4\n    y: .long 6\n.text\n.global main\nmain:\n    movl $y, x             # x now holds the address of y\n    lea x, %eax            # eax = address of x\n    movl 0(%eax), %eax     # eax = contents of x = address of y\n    movl 0(%eax), %eax     # eax = contents of y = 6\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`movl 0(%eax), %eax` twice (or `movl (%eax), %eax` twice).",
     "EAX holds the address of x; x holds the address of y (a pointer to a pointer). The first mov reads x → address of y, the second reads y → 6."
    ],
    "explain": [
     "Checked in the simulator: EAX = 6 at et_exit. The original says \"without accessing memory\", but the official answer dereferences memory twice; the intended meaning is \"without using the names x and y\"."
    ]
   },
   {
    "id": "1.6",
    "points": 0.5,
    "type": "value",
    "q": [
     "A recursive procedure takes 4 arguments. Besides the standard conventions, its body saves %ebx and reserves space for 6 local `.long` variables.",
     "Initially %esp is at address 0xffef1020 and the available address space goes down to 0xffcf0aa0. At which self-call will a **segmentation fault** occur?"
    ],
    "fields": [
     {
      "label": "self-call number",
      "answer": "40357",
      "base": "dec"
     }
    ],
    "explain": [
     "Space: 0xffef1020 − 0xffcf0aa0 = 0x200580 = 2098560 bytes = 524640 longs.",
     "Each call uses 4 arguments + return address + old %ebp + %ebx + 6 locals = 13 longs.",
     "524640 / 13 = 40356 remainder 12, so the 40357th self-call overflows the stack (official answer)."
    ]
   },
   {
    "id": "1.7",
    "points": 0.5,
    "type": "text",
    "q": [
     "Why could `jmp (label + 4)` produce a segmentation fault? Are there cases when it does not? Note: the instruction is valid, it assembles without errors."
    ],
    "answer": [
     "x86 instructions have **variable length** (1 to 15 bytes). label + 4 may point into the middle of an instruction's encoding; the CPU then decodes garbage bytes as instructions, which can lead to an invalid instruction or invalid memory access (segmentation fault / illegal instruction).",
     "It works when an instruction starts exactly at label + 4, e.g. the instruction after label is 4 bytes long, or there are two 2-byte instructions there."
    ]
   },
   {
    "id": "2.a",
    "points": 0.5,
    "type": "text",
    "q": [
     "Suppose you have an executable `exec` that you inspect with `objdump -d exec`. You stop at the following code fragment. For every answer, also give the lines / instructions that helped you.",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: push   %ebx",
     "     4. 4f1: sub    $0x10,%esp",
     "     5. 4f4: call   59a",
     "     6. 4f9: add    $0x1ae3,%eax",
     "     7. 4fe: movl   $0x0,-0xc(%ebp)",
     "     8. 505: movl   $0x0,-0x8(%ebp)",
     "     9. 50c: jmp    571 <func+0x84>",
     "    10. 50e: mov    -0x8(%ebp),%eax",
     "    11. 511: lea    0x0(,%eax,4),%edx",
     "    12. 518: mov    0x8(%ebp),%eax",
     "    13. 51b: add    %edx,%eax",
     "    14. 51d: mov    (%eax),%edx",
     "    15. 51f: mov    -0x8(%ebp),%ecx",
     "    16. 522: mov    0x10(%ebp),%eax",
     "    17. 525: add    %ecx,%eax",
     "    18. 527: movzbl (%eax),%eax",
     "    19. 52a: movzbl %al,%eax",
     "    20. 52d: lea    (%edx,%eax,1),%ecx",
     "    21. 530: mov    -0x8(%ebp),%eax",
     "    22. 533: lea    0x0(,%eax,4),%edx",
     "    23. 53a: mov    0x8(%ebp),%eax",
     "    24. 53d: add    %edx,%eax",
     "    25. 53f: mov    (%eax),%edx",
     "    26. 541: mov    -0x8(%ebp),%eax",
     "    27. 544: lea    0x0(,%eax,4),%ebx",
     "    28. 54b: mov    0x8(%ebp),%eax",
     "    29. 54e: add    %ebx,%eax",
     "    30. 550: mov    (%eax),%eax",
     "    31. 552: imul   %edx,%eax",
     "    32. 555: cmp    %eax,%ecx",
     "    33. 557: jle    56d <func+0x80>",
     "    34. 559: mov    -0x8(%ebp),%eax",
     "    35. 55c: lea    0x0(,%eax,4),%edx",
     "    36. 563: mov    0x8(%ebp),%eax",
     "    37. 566: add    %edx,%eax",
     "    38. 568: mov    (%eax),%eax",
     "    39. 56a: add    %eax,-0xc(%ebp)",
     "    40. 56d: addl   $0x1,-0x8(%ebp)",
     "    41. 571: mov    -0x8(%ebp),%eax",
     "    42. 574: imul   -0x8(%ebp),%eax",
     "    43. 578: cmp    %eax,0xc(%ebp)",
     "    44. 57b: jg     50e <func+0x21>",
     "    45. 57d: mov    -0xc(%ebp),%eax",
     "    46. 580: add    $0x10,%esp",
     "    47. 583: pop    %ebx",
     "    48. 584: pop    %ebp",
     "    49. 585: ret",
     "How many arguments does this procedure take?"
    ],
    "answer": [
     "3 arguments: 0x8(%ebp), 0xc(%ebp) and 0x10(%ebp) (lines 12, 16, 43)."
    ]
   },
   {
    "id": "2.b",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: push   %ebx",
     "     4. 4f1: sub    $0x10,%esp",
     "     5. 4f4: call   59a",
     "     6. 4f9: add    $0x1ae3,%eax",
     "     7. 4fe: movl   $0x0,-0xc(%ebp)",
     "     8. 505: movl   $0x0,-0x8(%ebp)",
     "     9. 50c: jmp    571 <func+0x84>",
     "    10. 50e: mov    -0x8(%ebp),%eax",
     "    11. 511: lea    0x0(,%eax,4),%edx",
     "    12. 518: mov    0x8(%ebp),%eax",
     "    13. 51b: add    %edx,%eax",
     "    14. 51d: mov    (%eax),%edx",
     "    15. 51f: mov    -0x8(%ebp),%ecx",
     "    16. 522: mov    0x10(%ebp),%eax",
     "    17. 525: add    %ecx,%eax",
     "    18. 527: movzbl (%eax),%eax",
     "    19. 52a: movzbl %al,%eax",
     "    20. 52d: lea    (%edx,%eax,1),%ecx",
     "    21. 530: mov    -0x8(%ebp),%eax",
     "    22. 533: lea    0x0(,%eax,4),%edx",
     "    23. 53a: mov    0x8(%ebp),%eax",
     "    24. 53d: add    %edx,%eax",
     "    25. 53f: mov    (%eax),%edx",
     "    26. 541: mov    -0x8(%ebp),%eax",
     "    27. 544: lea    0x0(,%eax,4),%ebx",
     "    28. 54b: mov    0x8(%ebp),%eax",
     "    29. 54e: add    %ebx,%eax",
     "    30. 550: mov    (%eax),%eax",
     "    31. 552: imul   %edx,%eax",
     "    32. 555: cmp    %eax,%ecx",
     "    33. 557: jle    56d <func+0x80>",
     "    34. 559: mov    -0x8(%ebp),%eax",
     "    35. 55c: lea    0x0(,%eax,4),%edx",
     "    36. 563: mov    0x8(%ebp),%eax",
     "    37. 566: add    %edx,%eax",
     "    38. 568: mov    (%eax),%eax",
     "    39. 56a: add    %eax,-0xc(%ebp)",
     "    40. 56d: addl   $0x1,-0x8(%ebp)",
     "    41. 571: mov    -0x8(%ebp),%eax",
     "    42. 574: imul   -0x8(%ebp),%eax",
     "    43. 578: cmp    %eax,0xc(%ebp)",
     "    44. 57b: jg     50e <func+0x21>",
     "    45. 57d: mov    -0xc(%ebp),%eax",
     "    46. 580: add    $0x10,%esp",
     "    47. 583: pop    %ebx",
     "    48. 584: pop    %ebp",
     "    49. 585: ret",
     "What is the data type of the returned value?"
    ],
    "answer": [
     "Line 45 returns -0xc(%ebp). It is only changed on line 39, `add %eax, -0xc(%ebp)`, where %eax comes from line 38 `mov (%eax), %eax` – a 4-byte read from arg1 + 4·i.",
     "So the procedure returns a `long` (a sum of long elements)."
    ]
   },
   {
    "id": "2.c",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: push   %ebx",
     "     4. 4f1: sub    $0x10,%esp",
     "     5. 4f4: call   59a",
     "     6. 4f9: add    $0x1ae3,%eax",
     "     7. 4fe: movl   $0x0,-0xc(%ebp)",
     "     8. 505: movl   $0x0,-0x8(%ebp)",
     "     9. 50c: jmp    571 <func+0x84>",
     "    10. 50e: mov    -0x8(%ebp),%eax",
     "    11. 511: lea    0x0(,%eax,4),%edx",
     "    12. 518: mov    0x8(%ebp),%eax",
     "    13. 51b: add    %edx,%eax",
     "    14. 51d: mov    (%eax),%edx",
     "    15. 51f: mov    -0x8(%ebp),%ecx",
     "    16. 522: mov    0x10(%ebp),%eax",
     "    17. 525: add    %ecx,%eax",
     "    18. 527: movzbl (%eax),%eax",
     "    19. 52a: movzbl %al,%eax",
     "    20. 52d: lea    (%edx,%eax,1),%ecx",
     "    21. 530: mov    -0x8(%ebp),%eax",
     "    22. 533: lea    0x0(,%eax,4),%edx",
     "    23. 53a: mov    0x8(%ebp),%eax",
     "    24. 53d: add    %edx,%eax",
     "    25. 53f: mov    (%eax),%edx",
     "    26. 541: mov    -0x8(%ebp),%eax",
     "    27. 544: lea    0x0(,%eax,4),%ebx",
     "    28. 54b: mov    0x8(%ebp),%eax",
     "    29. 54e: add    %ebx,%eax",
     "    30. 550: mov    (%eax),%eax",
     "    31. 552: imul   %edx,%eax",
     "    32. 555: cmp    %eax,%ecx",
     "    33. 557: jle    56d <func+0x80>",
     "    34. 559: mov    -0x8(%ebp),%eax",
     "    35. 55c: lea    0x0(,%eax,4),%edx",
     "    36. 563: mov    0x8(%ebp),%eax",
     "    37. 566: add    %edx,%eax",
     "    38. 568: mov    (%eax),%eax",
     "    39. 56a: add    %eax,-0xc(%ebp)",
     "    40. 56d: addl   $0x1,-0x8(%ebp)",
     "    41. 571: mov    -0x8(%ebp),%eax",
     "    42. 574: imul   -0x8(%ebp),%eax",
     "    43. 578: cmp    %eax,0xc(%ebp)",
     "    44. 57b: jg     50e <func+0x21>",
     "    45. 57d: mov    -0xc(%ebp),%eax",
     "    46. 580: add    $0x10,%esp",
     "    47. 583: pop    %ebx",
     "    48. 584: pop    %ebp",
     "    49. 585: ret",
     "Knowing that `movzbl` is a mov with a type conversion from .byte to .long, what is the data type of the third argument?"
    ],
    "answer": [
     "The third argument 0x10(%ebp) appears on line 16: the index is added to it (line 17) and one byte is read with movzbl (line 18). So it is a `char *` (byte pointer)."
    ]
   },
   {
    "id": "2.d",
    "points": 1,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: push   %ebx",
     "     4. 4f1: sub    $0x10,%esp",
     "     5. 4f4: call   59a",
     "     6. 4f9: add    $0x1ae3,%eax",
     "     7. 4fe: movl   $0x0,-0xc(%ebp)",
     "     8. 505: movl   $0x0,-0x8(%ebp)",
     "     9. 50c: jmp    571 <func+0x84>",
     "    10. 50e: mov    -0x8(%ebp),%eax",
     "    11. 511: lea    0x0(,%eax,4),%edx",
     "    12. 518: mov    0x8(%ebp),%eax",
     "    13. 51b: add    %edx,%eax",
     "    14. 51d: mov    (%eax),%edx",
     "    15. 51f: mov    -0x8(%ebp),%ecx",
     "    16. 522: mov    0x10(%ebp),%eax",
     "    17. 525: add    %ecx,%eax",
     "    18. 527: movzbl (%eax),%eax",
     "    19. 52a: movzbl %al,%eax",
     "    20. 52d: lea    (%edx,%eax,1),%ecx",
     "    21. 530: mov    -0x8(%ebp),%eax",
     "    22. 533: lea    0x0(,%eax,4),%edx",
     "    23. 53a: mov    0x8(%ebp),%eax",
     "    24. 53d: add    %edx,%eax",
     "    25. 53f: mov    (%eax),%edx",
     "    26. 541: mov    -0x8(%ebp),%eax",
     "    27. 544: lea    0x0(,%eax,4),%ebx",
     "    28. 54b: mov    0x8(%ebp),%eax",
     "    29. 54e: add    %ebx,%eax",
     "    30. 550: mov    (%eax),%eax",
     "    31. 552: imul   %edx,%eax",
     "    32. 555: cmp    %eax,%ecx",
     "    33. 557: jle    56d <func+0x80>",
     "    34. 559: mov    -0x8(%ebp),%eax",
     "    35. 55c: lea    0x0(,%eax,4),%edx",
     "    36. 563: mov    0x8(%ebp),%eax",
     "    37. 566: add    %edx,%eax",
     "    38. 568: mov    (%eax),%eax",
     "    39. 56a: add    %eax,-0xc(%ebp)",
     "    40. 56d: addl   $0x1,-0x8(%ebp)",
     "    41. 571: mov    -0x8(%ebp),%eax",
     "    42. 574: imul   -0x8(%ebp),%eax",
     "    43. 578: cmp    %eax,0xc(%ebp)",
     "    44. 57b: jg     50e <func+0x21>",
     "    45. 57d: mov    -0xc(%ebp),%eax",
     "    46. 580: add    $0x10,%esp",
     "    47. 583: pop    %ebx",
     "    48. 584: pop    %ebp",
     "    49. 585: ret",
     "Lines 10–44 form a loop (indicated by lines 43 and 44). Describe as precisely as possible the condition that must hold for this sequence to execute."
    ],
    "answer": [
     "Index i = -0x8(%ebp): 0 on line 8, incremented on line 40.",
     "Lines 41–42 compute %eax = i·i. Line 43 `cmp %eax, 0xc(%ebp)` computes arg2 − i·i and line 44 `jg` jumps back while arg2 > i·i.",
     "So the loop is `for (i = 0; i * i < arg2; i++)` – i runs while i² is **strictly** less than the second argument."
    ],
    "explain": [
     "**Note:** the official solution says `i * i <= arg2`. That is wrong: `cmp %eax, 0xc(%ebp); jg` continues only while arg2 > i·i. Checked by running this exact code in the simulator with arg2 = 16: the loop stops with i = 4 (it would reach 5 with ≤)."
    ]
   }
  ]
 },
 {
  "id": "past-2022-4",
  "title": "Lab test 4, 2022",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test 4 Laborator 2022.pdf",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Lab test, first year, number 4 (2022). Maximum grade 10; at least 5 to pass, no rounding up. Any material allowed, no talking.",
   "Part 0x00 (4p): write a procedure that calls a given one, and draw the stack. Part 0x01 (3.5p): short questions. Part 0x02 (2.5p): read an objdump listing.",
   "The procedure exercises were graded by hand in the original (any valid solution respecting the conventions, partial credit). Here the helper procedure is already written in the starter so you can run and test your solution."
  ],
  "questions": [
   {
    "id": "0.1",
    "points": 3,
    "type": "code",
    "q": [
     "A procedure `reciprocInverse(&matrice1, &matrice2, n)` is already implemented: it takes the addresses of two 2D arrays of `.long` (stored row by row) and their common size n, and returns 1 if the two matrices are inverses of each other and 0 otherwise (matrice1 is the inverse of matrice2 if their product is I_n).",
     "Write a procedure `perecheInversabila` that takes, in order, three 2D arrays of `.long` and their common size, and returns in **%eax and %ecx** the addresses of the two arrays that are inverses of each other, or **-1 in both registers** if there is no such pair. Respect all the calling conventions from the lab. `perecheInversabila` must call `reciprocInverse`. All matrices are square and have the same size.",
     "*(main calls `perecheInversabila(&m1, &m2, &m3, n)` and stores in `pair` a bit mask: 1 = m1, 2 = m2, 4 = m3 returned; 8 = both registers are -1.)*"
    ],
    "starter": ".data\n    n: .long 2\n    m1: .long 2, 1, 1, 1\n    m2: .long 5, 7, 1, 1\n    m3: .long 1, -1, -1, 2\n    pair: .long 0\n.text\n.global main\n# reciprocInverse(&m1, &m2, n): returns 1 if m1 * m2 = I(n), 0 otherwise\n# (matrices of .long stored row by row). Already implemented.\nreciprocInverse:\n    pushl %ebp\n    movl %esp, %ebp\n    subl $8, %esp           # -4 i, -8 j\n    pushl %ebx\n    pushl %esi\n    pushl %edi\n    movl $0, -4(%ebp)\nri_i:\n    movl -4(%ebp), %eax\n    cmpl 16(%ebp), %eax\n    je ri_yes\n    movl $0, -8(%ebp)\nri_j:\n    movl -8(%ebp), %eax\n    cmpl 16(%ebp), %eax\n    je ri_inext\n    xorl %ebx, %ebx\n    xorl %ecx, %ecx\nri_k:\n    cmpl 16(%ebp), %ecx\n    je ri_check\n    movl -4(%ebp), %eax\n    imull 16(%ebp), %eax\n    addl %ecx, %eax\n    movl 8(%ebp), %esi\n    movl (%esi,%eax,4), %edi\n    movl %ecx, %eax\n    imull 16(%ebp), %eax\n    addl -8(%ebp), %eax\n    movl 12(%ebp), %esi\n    imull (%esi,%eax,4), %edi\n    addl %edi, %ebx\n    incl %ecx\n    jmp ri_k\nri_check:\n    xorl %edx, %edx\n    movl -4(%ebp), %eax\n    cmpl -8(%ebp), %eax\n    jne ri_c2\n    movl $1, %edx\nri_c2:\n    cmpl %edx, %ebx\n    jne ri_no\n    incl -8(%ebp)\n    jmp ri_j\nri_inext:\n    incl -4(%ebp)\n    jmp ri_i\nri_yes:\n    movl $1, %eax\n    jmp ri_out\nri_no:\n    xorl %eax, %eax\nri_out:\n    popl %edi\n    popl %esi\n    popl %ebx\n    leave\n    ret\n\nperecheInversabila:\n    # your code here\n    ret\n\nmain:\n    pushl n\n    pushl $m3\n    pushl $m2\n    pushl $m1\n    call perecheInversabila\n    addl $16, %esp\n    # encode the answer: bit 0/1/2 set for m1/m2/m3 returned in %eax or %ecx; 8 = both -1\n    xorl %edx, %edx\n    cmpl $-1, %eax\n    jne m_e1\n    cmpl $-1, %ecx\n    jne m_e1\n    movl $8, %edx\nm_e1:\n    cmpl $m1, %eax\n    jne m_a2\n    orl $1, %edx\nm_a2:\n    cmpl $m2, %eax\n    jne m_a3\n    orl $2, %edx\nm_a3:\n    cmpl $m3, %eax\n    jne m_c1\n    orl $4, %edx\nm_c1:\n    cmpl $m1, %ecx\n    jne m_c2\n    orl $1, %edx\nm_c2:\n    cmpl $m2, %ecx\n    jne m_c3\n    orl $2, %edx\nm_c3:\n    cmpl $m3, %ecx\n    jne m_done\n    orl $4, %edx\nm_done:\n    movl %edx, pair\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 2\n    m1: .long 2, 1, 1, 1\n    m2: .long 5, 7, 1, 1\n    m3: .long 1, -1, -1, 2\n    pair: .long 0\n.text\n.global main\n# reciprocInverse(&m1, &m2, n): returns 1 if m1 * m2 = I(n), 0 otherwise\n# (matrices of .long stored row by row). Already implemented.\nreciprocInverse:\n    pushl %ebp\n    movl %esp, %ebp\n    subl $8, %esp           # -4 i, -8 j\n    pushl %ebx\n    pushl %esi\n    pushl %edi\n    movl $0, -4(%ebp)\nri_i:\n    movl -4(%ebp), %eax\n    cmpl 16(%ebp), %eax\n    je ri_yes\n    movl $0, -8(%ebp)\nri_j:\n    movl -8(%ebp), %eax\n    cmpl 16(%ebp), %eax\n    je ri_inext\n    xorl %ebx, %ebx\n    xorl %ecx, %ecx\nri_k:\n    cmpl 16(%ebp), %ecx\n    je ri_check\n    movl -4(%ebp), %eax\n    imull 16(%ebp), %eax\n    addl %ecx, %eax\n    movl 8(%ebp), %esi\n    movl (%esi,%eax,4), %edi\n    movl %ecx, %eax\n    imull 16(%ebp), %eax\n    addl -8(%ebp), %eax\n    movl 12(%ebp), %esi\n    imull (%esi,%eax,4), %edi\n    addl %edi, %ebx\n    incl %ecx\n    jmp ri_k\nri_check:\n    xorl %edx, %edx\n    movl -4(%ebp), %eax\n    cmpl -8(%ebp), %eax\n    jne ri_c2\n    movl $1, %edx\nri_c2:\n    cmpl %edx, %ebx\n    jne ri_no\n    incl -8(%ebp)\n    jmp ri_j\nri_inext:\n    incl -4(%ebp)\n    jmp ri_i\nri_yes:\n    movl $1, %eax\n    jmp ri_out\nri_no:\n    xorl %eax, %eax\nri_out:\n    popl %edi\n    popl %esi\n    popl %ebx\n    leave\n    ret\n\nperecheInversabila:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl 20(%ebp)\n    pushl 12(%ebp)\n    pushl 8(%ebp)\n    call reciprocInverse    # (m1, m2)\n    addl $12, %esp\n    cmpl $1, %eax\n    jne pi_2\n    movl 8(%ebp), %eax\n    movl 12(%ebp), %ecx\n    jmp pi_done\npi_2:\n    pushl 20(%ebp)\n    pushl 16(%ebp)\n    pushl 8(%ebp)\n    call reciprocInverse    # (m1, m3)\n    addl $12, %esp\n    cmpl $1, %eax\n    jne pi_3\n    movl 8(%ebp), %eax\n    movl 16(%ebp), %ecx\n    jmp pi_done\npi_3:\n    pushl 20(%ebp)\n    pushl 16(%ebp)\n    pushl 12(%ebp)\n    call reciprocInverse    # (m2, m3)\n    addl $12, %esp\n    cmpl $1, %eax\n    jne pi_none\n    movl 12(%ebp), %eax\n    movl 16(%ebp), %ecx\n    jmp pi_done\npi_none:\n    movl $-1, %eax\n    movl $-1, %ecx\npi_done:\n    popl %ebp\n    ret\n\nmain:\n    pushl n\n    pushl $m3\n    pushl $m2\n    pushl $m1\n    call perecheInversabila\n    addl $16, %esp\n    # encode the answer: bit 0/1/2 set for m1/m2/m3 returned in %eax or %ecx; 8 = both -1\n    xorl %edx, %edx\n    cmpl $-1, %eax\n    jne m_e1\n    cmpl $-1, %ecx\n    jne m_e1\n    movl $8, %edx\nm_e1:\n    cmpl $m1, %eax\n    jne m_a2\n    orl $1, %edx\nm_a2:\n    cmpl $m2, %eax\n    jne m_a3\n    orl $2, %edx\nm_a3:\n    cmpl $m3, %eax\n    jne m_c1\n    orl $4, %edx\nm_c1:\n    cmpl $m1, %ecx\n    jne m_c2\n    orl $1, %edx\nm_c2:\n    cmpl $m2, %ecx\n    jne m_c3\n    orl $2, %edx\nm_c3:\n    cmpl $m3, %ecx\n    jne m_done\n    orl $4, %edx\nm_done:\n    movl %edx, pair\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "m1 and m3 inverse",
      "vars": {
       "n": 2,
       "m1": [
        2,
        1,
        1,
        1
       ],
       "m2": [
        5,
        7,
        1,
        1
       ],
       "m3": [
        1,
        -1,
        -1,
        2
       ]
      },
      "expect": {
       "mem": {
        "pair": 5
       }
      }
     },
     {
      "name": "m1 and m2 inverse",
      "vars": {
       "n": 2,
       "m1": [
        2,
        1,
        1,
        1
       ],
       "m2": [
        1,
        -1,
        -1,
        2
       ],
       "m3": [
        3,
        0,
        0,
        3
       ]
      },
      "expect": {
       "mem": {
        "pair": 3
       }
      }
     },
     {
      "name": "no pair",
      "vars": {
       "n": 2,
       "m1": [
        2,
        1,
        1,
        1
       ],
       "m2": [
        5,
        7,
        1,
        1
       ],
       "m3": [
        1,
        0,
        0,
        2
       ]
      },
      "expect": {
       "mem": {
        "pair": 8
       }
      }
     },
     {
      "name": "n = 1",
      "vars": {
       "n": 1,
       "m1": [
        2
       ],
       "m2": [
        -1
       ],
       "m3": [
        -1
       ]
      },
      "expect": {
       "mem": {
        "pair": 6
       }
      }
     },
     {
      "name": "n = 3",
      "vars": {
       "n": 3,
       "m1": [
        1,
        2,
        0,
        0,
        1,
        0,
        0,
        0,
        1
       ],
       "m2": [
        1,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        1
       ],
       "m3": [
        1,
        -2,
        0,
        0,
        1,
        0,
        0,
        0,
        1
       ]
      },
      "expect": {
       "mem": {
        "pair": 5
       }
      }
     }
    ],
    "explain": [
     "Three calls (m1, m2), (m1, m3), (m2, m3); return as soon as one gives 1. Arguments are still at 8, 12, 16, 20(%ebp) after each call because the caller cleans its own pushes."
    ]
   },
   {
    "id": "0.2",
    "points": 1,
    "type": "text",
    "q": [
     "Draw the contents of the stack at the moment it reaches its **maximum depth**, for your implementation above, assuming `perecheInversabila` is called correctly from `main`. Mark the pointers of the call frame (`%esp` and `%ebp`)."
    ],
    "answer": [
     "Maximum depth is reached inside `reciprocInverse` (called from `perecheInversabila`). From high to low addresses, for the model solution:",
     "    arguments of perecheInversabila pushed by main (last argument first)",
     "    return address into main",
     "    old %ebp of main          <- %ebp of perecheInversabila",
     "    callee-saved registers saved by perecheInversabila (e.g. %ebx)",
     "    arguments of reciprocInverse (pushed right to left)",
     "    return address into perecheInversabila",
     "    old %ebp (perecheInversabila's)      <- %ebp of reciprocInverse",
     "    registers saved by reciprocInverse  <- %esp",
     "Official grading: any drawing that marks both pointers and shows the return addresses, the saved %ebp values, the callee-saved registers and the procedure arguments gets full points."
    ]
   },
   {
    "id": "1.1",
    "points": 0.5,
    "type": "value",
    "q": [
     "The variables `x: .word 1` and `y: .word 2` are declared (one after the other). What value will %eax have after `mov x, %eax`? Draw the bytes."
    ],
    "code": ".data\n    x: .word 1\n    y: .word 2\n.text\n.global main\nmain:\n    mov x, %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax",
    "fields": [
     {
      "label": "EAX (hex)",
      "answer": "0x00020001",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`%eax` makes the mov read 4 bytes starting at x: the two .word values are stored little-endian as 01 00 02 00.",
     "Read as a little-endian long: 0x00020001. The size of the register decides how many bytes are read, not the directive of x."
    ]
   },
   {
    "id": "1.2",
    "points": 0.5,
    "type": "value",
    "q": [
     "A recursive procedure takes 4 arguments. Besides the standard conventions, its body saves %ebx and reserves space for 6 local `.long` variables.",
     "Initially %esp is at address 0xffef1020 and the available address space goes down to 0xffcf0aa0. At which self-call will a **segmentation fault** occur?"
    ],
    "fields": [
     {
      "label": "self-call number",
      "answer": "40357",
      "base": "dec"
     }
    ],
    "explain": [
     "Space: 0xffef1020 − 0xffcf0aa0 = 0x200580 = 2098560 bytes = 524640 longs.",
     "Each call uses 4 arguments + return address + old %ebp + %ebx + 6 locals = 13 longs.",
     "524640 / 13 = 40356 remainder 12, so the 40357th self-call overflows the stack (official answer)."
    ]
   },
   {
    "id": "1.3",
    "points": 0.5,
    "type": "text",
    "q": [
     "What does the form `a(b,c,d)` mean? Give such an expression for accessing `v[i-3]`, knowing that i is in %ecx, the start address of v is in %edi and v is an array of longs."
    ],
    "answer": [
     "`a(b,c,d)` is the memory location at address **b + c·d + a**: b = base register, c = index register, d = scale (1, 2, 4 or 8), a = constant displacement.",
     "v[i-3] = -12(%edi, %ecx, 4), because v + 4(i − 3) = %edi + 4·%ecx − 12."
    ]
   },
   {
    "id": "1.4",
    "points": 0.5,
    "type": "text",
    "q": [
     "What is the role of the `$` symbol in the assembly language we studied?"
    ],
    "answer": [
     "It marks an **immediate** value: `$5` is the constant 5 (without `$`, `5` would mean the memory at address 5).",
     "In front of a symbol from .data it gives the symbol's **address** (`$v` = address of v), while `v` alone means the contents of memory at v."
    ]
   },
   {
    "id": "1.5",
    "points": 0.5,
    "type": "text",
    "q": [
     "Consider the sequence `mov $8, %eax; mov $4, %ebx; div %ebx`. Will %edx always contain the same value after it runs? Argue."
    ],
    "code": ".text\n.global main\nmain:\n    mov $8, %eax\n    mov $4, %ebx\n    div %ebx                # edx was never set!\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`div %ebx` divides EDX:EAX = EDX·2^32 + 8 by 4; EDX was never initialised.",
     "If EDX < 4 (e.g. 0), the quotient fits in 32 bits and the remainder is always 0, because 2^32·EDX + 8 is divisible by 4. So EDX = 0.",
     "But if EDX ≥ 4 the quotient does not fit in 32 bits and the program is killed by **SIGFPE** (divide error), so EDX gets no value at all. The safe code clears EDX first (`xorl %edx, %edx`)."
    ],
    "explain": [
     "**Note:** the official answer is just \"yes, always 0, because 2^32·edx + 8 is divisible by 4\". It ignores the overflow case: in the simulator EDX at main holds a leftover value (0xffffd0d0, like in gdb) and `div` faults with SIGFPE. Mention both cases."
    ]
   },
   {
    "id": "1.6",
    "points": 0.5,
    "type": "text",
    "q": [
     "Why could `jmp (label + 4)` produce a segmentation fault? Are there cases when it does not? Note: the instruction is valid, it assembles without errors."
    ],
    "answer": [
     "x86 instructions have **variable length** (1 to 15 bytes). label + 4 may point into the middle of an instruction's encoding; the CPU then decodes garbage bytes as instructions, which can lead to an invalid instruction or invalid memory access (segmentation fault / illegal instruction).",
     "It works when an instruction starts exactly at label + 4, e.g. the instruction after label is 4 bytes long, or there are two 2-byte instructions there."
    ]
   },
   {
    "id": "1.7",
    "points": 0.5,
    "type": "text",
    "q": [
     "The variables `x: .space 4` and `y: .long 6` are declared in memory. The code runs `movl $y, x` and then `lea x, %eax`. Write a short code fragment that gets the value 6 into %eax without naming the variables (using only %eax)."
    ],
    "code": ".data\n    x: .space 4\n    y: .long 6\n.text\n.global main\nmain:\n    movl $y, x             # x now holds the address of y\n    lea x, %eax            # eax = address of x\n    movl 0(%eax), %eax     # eax = contents of x = address of y\n    movl 0(%eax), %eax     # eax = contents of y = 6\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`movl 0(%eax), %eax` twice (or `movl (%eax), %eax` twice).",
     "EAX holds the address of x; x holds the address of y (a pointer to a pointer). The first mov reads x → address of y, the second reads y → 6."
    ],
    "explain": [
     "Checked in the simulator: EAX = 6 at et_exit. The original says \"without accessing memory\", but the official answer dereferences memory twice; the intended meaning is \"without using the names x and y\"."
    ]
   },
   {
    "id": "2.a",
    "points": 0.5,
    "type": "text",
    "q": [
     "Suppose you have an executable `exec` that you inspect with `objdump -d exec`. You stop at the following code fragment. For every answer, also give the lines / instructions that helped you.",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   56a",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    545 <func+0x58>",
     "    11. 513: mov    -0xc(%ebp),%edx",
     "    12. 516: mov    0x8(%ebp),%eax",
     "    13. 519: add    %edx,%eax",
     "    14. 51b: movzbl (%eax),%eax",
     "    15. 51e: cmp    %al,-0x14(%ebp)",
     "    16. 521: jle    541 <func+0x54>",
     "    17. 523: mov    -0xc(%ebp),%edx",
     "    18. 526: mov    0x8(%ebp),%eax",
     "    19. 529: lea    (%edx,%eax,1),%ecx",
     "    20. 52c: mov    -0x8(%ebp),%eax",
     "    21. 52f: lea    0x1(%eax),%edx",
     "    22. 532: mov    %edx,-0x8(%ebp)",
     "    23. 535: mov    %eax,%edx",
     "    24. 537: mov    -0x4(%ebp),%eax",
     "    25. 53a: add    %eax,%edx",
     "    26. 53c: movzbl (%ecx),%eax",
     "    27. 53f: mov    %al,(%edx)",
     "    28. 541: addl   $0x1,-0xc(%ebp)",
     "    29. 545: mov    0xc(%ebp),%eax",
     "    30. 548: imul   0x10(%ebp),%eax",
     "    31. 54c: cmp    %eax,-0xc(%ebp)",
     "    32. 54f: jl     513 <func+0x26>",
     "    33. 551: mov    -0x4(%ebp),%eax",
     "    34. 554: leave",
     "    35. 555: ret",
     "How many arguments does this procedure take?"
    ],
    "answer": [
     "4 arguments: 0x8(%ebp), 0xc(%ebp), 0x10(%ebp) and 0x14(%ebp) (lines 6, 12, 29, 30)."
    ]
   },
   {
    "id": "2.b",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   56a",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    545 <func+0x58>",
     "    11. 513: mov    -0xc(%ebp),%edx",
     "    12. 516: mov    0x8(%ebp),%eax",
     "    13. 519: add    %edx,%eax",
     "    14. 51b: movzbl (%eax),%eax",
     "    15. 51e: cmp    %al,-0x14(%ebp)",
     "    16. 521: jle    541 <func+0x54>",
     "    17. 523: mov    -0xc(%ebp),%edx",
     "    18. 526: mov    0x8(%ebp),%eax",
     "    19. 529: lea    (%edx,%eax,1),%ecx",
     "    20. 52c: mov    -0x8(%ebp),%eax",
     "    21. 52f: lea    0x1(%eax),%edx",
     "    22. 532: mov    %edx,-0x8(%ebp)",
     "    23. 535: mov    %eax,%edx",
     "    24. 537: mov    -0x4(%ebp),%eax",
     "    25. 53a: add    %eax,%edx",
     "    26. 53c: movzbl (%ecx),%eax",
     "    27. 53f: mov    %al,(%edx)",
     "    28. 541: addl   $0x1,-0xc(%ebp)",
     "    29. 545: mov    0xc(%ebp),%eax",
     "    30. 548: imul   0x10(%ebp),%eax",
     "    31. 54c: cmp    %eax,-0xc(%ebp)",
     "    32. 54f: jl     513 <func+0x26>",
     "    33. 551: mov    -0x4(%ebp),%eax",
     "    34. 554: leave",
     "    35. 555: ret",
     "Knowing that `movzbl` is a mov with a type conversion from .byte to .long, what is the data type of the first argument?"
    ],
    "answer": [
     "Line 12 puts 0x8(%ebp) in %eax, line 13 adds the index, line 14 reads one byte with movzbl: the first argument is a `char *`."
    ]
   },
   {
    "id": "2.c",
    "points": 0.5,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   56a",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    545 <func+0x58>",
     "    11. 513: mov    -0xc(%ebp),%edx",
     "    12. 516: mov    0x8(%ebp),%eax",
     "    13. 519: add    %edx,%eax",
     "    14. 51b: movzbl (%eax),%eax",
     "    15. 51e: cmp    %al,-0x14(%ebp)",
     "    16. 521: jle    541 <func+0x54>",
     "    17. 523: mov    -0xc(%ebp),%edx",
     "    18. 526: mov    0x8(%ebp),%eax",
     "    19. 529: lea    (%edx,%eax,1),%ecx",
     "    20. 52c: mov    -0x8(%ebp),%eax",
     "    21. 52f: lea    0x1(%eax),%edx",
     "    22. 532: mov    %edx,-0x8(%ebp)",
     "    23. 535: mov    %eax,%edx",
     "    24. 537: mov    -0x4(%ebp),%eax",
     "    25. 53a: add    %eax,%edx",
     "    26. 53c: movzbl (%ecx),%eax",
     "    27. 53f: mov    %al,(%edx)",
     "    28. 541: addl   $0x1,-0xc(%ebp)",
     "    29. 545: mov    0xc(%ebp),%eax",
     "    30. 548: imul   0x10(%ebp),%eax",
     "    31. 54c: cmp    %eax,-0xc(%ebp)",
     "    32. 54f: jl     513 <func+0x26>",
     "    33. 551: mov    -0x4(%ebp),%eax",
     "    34. 554: leave",
     "    35. 555: ret",
     "Look at lines 23–27 and remember that %edx holds a memory address. Based on this, what is the data type returned by the procedure?"
    ],
    "answer": [
     "The return value is -0x4(%ebp) (line 33). It is never written directly; it is read on line 24 and used as an address: line 25 adds a counter to it and line 27 stores a byte (%al, read with movzbl on line 26) at that address.",
     "So -0x4(%ebp) holds the address of a buffer of characters: the procedure returns a `char *`."
    ]
   },
   {
    "id": "2.d",
    "points": 1,
    "type": "text",
    "q": [
     "(Same objdump listing as in the first question of this part.)",
     "    000004ed <func>:",
     "     1. 4ed: push   %ebp",
     "     2. 4ee: mov    %esp,%ebp",
     "     3. 4f0: sub    $0x14,%esp",
     "     4. 4f3: call   56a",
     "     5. 4f8: add    $0x1ae4,%eax",
     "     6. 4fd: mov    0x14(%ebp),%eax",
     "     7. 500: mov    %al,-0x14(%ebp)",
     "     8. 503: movl   $0x0,-0x8(%ebp)",
     "     9. 50a: movl   $0x0,-0xc(%ebp)",
     "    10. 511: jmp    545 <func+0x58>",
     "    11. 513: mov    -0xc(%ebp),%edx",
     "    12. 516: mov    0x8(%ebp),%eax",
     "    13. 519: add    %edx,%eax",
     "    14. 51b: movzbl (%eax),%eax",
     "    15. 51e: cmp    %al,-0x14(%ebp)",
     "    16. 521: jle    541 <func+0x54>",
     "    17. 523: mov    -0xc(%ebp),%edx",
     "    18. 526: mov    0x8(%ebp),%eax",
     "    19. 529: lea    (%edx,%eax,1),%ecx",
     "    20. 52c: mov    -0x8(%ebp),%eax",
     "    21. 52f: lea    0x1(%eax),%edx",
     "    22. 532: mov    %edx,-0x8(%ebp)",
     "    23. 535: mov    %eax,%edx",
     "    24. 537: mov    -0x4(%ebp),%eax",
     "    25. 53a: add    %eax,%edx",
     "    26. 53c: movzbl (%ecx),%eax",
     "    27. 53f: mov    %al,(%edx)",
     "    28. 541: addl   $0x1,-0xc(%ebp)",
     "    29. 545: mov    0xc(%ebp),%eax",
     "    30. 548: imul   0x10(%ebp),%eax",
     "    31. 54c: cmp    %eax,-0xc(%ebp)",
     "    32. 54f: jl     513 <func+0x26>",
     "    33. 551: mov    -0x4(%ebp),%eax",
     "    34. 554: leave",
     "    35. 555: ret",
     "Lines 11–32 form a loop (indicated by lines 31 and 32). Describe as precisely as possible the condition that must hold for this sequence to execute."
    ],
    "answer": [
     "Lines 31–32: stay in the loop while -0xc(%ebp) < %eax (jl).",
     "-0xc(%ebp) is set to 0 on line 9 and incremented on line 28: an index i.",
     "%eax is computed on lines 29–30 as arg2 · arg3 (0xc(%ebp) × 0x10(%ebp)).",
     "So: `for (i = 0; i < arg2 * arg3; i++)`. Inside, the characters arg1[i] greater than the char arg4 are copied one after another into the returned buffer."
    ]
   }
  ]
 },
 {
  "id": "past-2021",
  "title": "Lab test 2021",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 2021.pdf",
  "minutes": 120,
  "total": 10,
  "intro": [
   "Series 13, 14 & 15, 7 January 2022 (online, 2 hours, any materials). This PDF is the official marking scheme: the model answers below follow it.",
   "Part 0x00 (4p): implementation and questions about it. Part 0x01 (3p): code analysis. Part 0x02 (3p): general questions.",
   "Procedures must follow the lab conventions; a correct solution without procedures gets at most 30% of that exercise."
  ],
  "questions": [
   {
    "id": "1",
    "points": 2,
    "type": "code",
    "q": [
     "Let f be defined as: f(x) = stop if x = 1; f(x/2) if x is even; f(3x+1) if x is odd.",
     "Implement the recursive function f in x86 (AT&T), receiving a nonzero natural number and returning the number of self-calls needed to reach 1. The counter may be a variable in `.data`.",
     "Write a complete program that reads a number from the keyboard, calls f and prints how many self-calls were needed. Example: for x = 5 the calls are 5 → 16 → 8 → 4 → 2 → 1, i.e. 5 calls.",
     "*(1.5p procedure + 0.5p main. Grading: start from 2p if it runs correctly; −0.25p for each callee-saved register not restored; −0.25p for missing/wrong printf/scanf calls.)*"
    ],
    "starter": ".data\n    x: .space 4\n    count: .long 0\n    formatPrintf: .asciz \"%d\\n\"\n    formatScanf: .asciz \"%d\"\n.text\n.global main\n\nf:\n    # recursive procedure: argument at 8(%ebp); count the self-calls in count\n\n    ret\n\nmain:\n    # read x with scanf, call f(x), print count with printf\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    x: .space 4\n    count: .long 0\n    formatPrintf: .asciz \"%d\\n\"\n    formatScanf: .asciz \"%d\"\n.text\n\n.global main\nf:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n\n    movl 8(%ebp), %eax\n    cmp $1, %eax\n    je f_exit\n\n    movl $2, %ebx\n    pushl %eax\n    xorl %edx, %edx\n    divl %ebx\n    popl %eax\n\n    cmp $0, %edx\n    je f_even\n\n    incl count\n    movl $3, %ebx\n    mull %ebx\n    incl %eax\n    pushl %eax\n    call f\n    popl %eax\n\n    jmp f_exit\n\nf_even:\n    divl %ebx\n    incl count\n    pushl %eax\n    call f\n    popl %eax\n\nf_exit:\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl $x\n    pushl $formatScanf\n    call scanf\n    popl %ebx\n    popl %ebx\n\n    pushl x\n    call f\n    popl %ebx\n\net_exit:\n    pushl count\n    pushl $formatPrintf\n    call printf\n    popl %ebx\n    popl %ebx\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "x = 5",
      "stdin": "5\n",
      "expect": {
       "stdout": "5\n"
      }
     },
     {
      "name": "x = 1 (no calls)",
      "stdin": "1\n",
      "expect": {
       "stdout": "0\n"
      }
     },
     {
      "name": "x = 8",
      "stdin": "8\n",
      "expect": {
       "stdout": "3\n"
      }
     },
     {
      "name": "x = 6",
      "stdin": "6\n",
      "expect": {
       "stdout": "8\n"
      }
     },
     {
      "name": "x = 27",
      "stdin": "27\n",
      "expect": {
       "stdout": "111\n"
      }
     }
    ],
    "explain": [
     "This is the official solution. In f_even, %edx is already 0 (we only get there when the remainder was 0), so `divl %ebx` gives x/2 directly.",
     "%ebx is saved because it is callee-saved; the result is printed with a newline, so the output is flushed before the exit system call."
    ]
   },
   {
    "id": "2",
    "points": 0.5,
    "type": "text",
    "q": [
     "If we run the following main we get a segmentation fault. What does this error mean here?"
    ],
    "code": ".text\n.global main\nmain:\n    movl $100, %esp\n    pushl %eax\n    movl $0, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "%esp gets the address 100 (0x64), in a low memory area the program has no rights to. `pushl %eax` tries to write 4 bytes at %esp − 4 = 0x60, an address that is not mapped for us, so the OS kills the program with SIGSEGV (segmentation fault)."
    ],
    "explain": [
     "The simulator also stops at `pushl %eax` with SIGSEGV (writing 4 bytes at 0x60)."
    ]
   },
   {
    "id": "3",
    "points": 1.5,
    "type": "text",
    "q": [
     "Suppose %esp is 0xffff2022 when the program starts, and the stack may grow down to address 0xffdf8d3a. Give an input for your procedure that causes a segmentation fault (as small as possible) and explain the choice. *(0.75p example + 0.75p explanation)*"
    ],
    "answer": [
     "Available stack: 0xffff2022 − 0xffdf8d3a = 0x1F92E8 = 2069224 bytes.",
     "Each call of f uses at least: the argument, the return address and the old %ebp = 12 bytes (16 bytes in the official solution, which also saves %ebx).",
     "X self-calls use at least 12(X + 1) bytes (16(X + 1) for the official code). 12(X + 1) > 2069224 gives X + 1 ≥ 172436, so X = 172435 self-calls overflow the stack (with 16-byte frames: 16(X + 1) > 2069224 → X ≥ 129326).",
     "An input that needs exactly X self-calls is x = 2^X (it only halves): the official answer is x = 2^172435. It does not fit in 32 bits, but full points were given for this reasoning; a smaller input could be found by going back through 3Y + 1 steps."
    ],
    "explain": [
     "Official scheme: points only if consistent with your own implementation (frame size)."
    ]
   },
   {
    "id": "4",
    "points": 1.2,
    "type": "text",
    "q": [
     "Consider the following program (`jmp *%eax` jumps to the address held in %eax). What changes are needed to remove the errors? Explain each correction."
    ],
    "code": ".data\n    x: .long 3\n    lindex: .long L0, L1, L2, L3\n    n: .long 7\n    v: .long 15, 3, 2, 10, 1, 20, 0\n    formatPrintf: .asciz \"%d\\n\"\n.text\n\n.global main\nf:\n    pushl %ebp\n    movl %esp, %ebp\n    movl $0, %eax\n    movl 8(%ebp), %ecx\n    cmp $4, %ecx\n    jge final\n    cmp $-1, %ecx\n    jae final\n    movl $lindex, %edi\n    movl (%edi, %ecx, 4), %eax\n    jmp *%eax\nL0:\n    movl $1, %eax\n    jmp final\nL1:\n    movl $2, %eax\n    jmp final\nL2:\n    movl $3, %eax\n    jmp final\nL3:\n    movl $4, %eax\n    jmp final\nfinal:\n    popl %ebp\n    ret\n\nmain:\n    movl $v, %edi\n    movl $0, %ecx\nfor_main:\n    cmp n, %ecx\n    jge final_main\n    movl 0(%edi), %eax\n    pushl %eax\n    call f\n    popl %ebx\n    pushl %eax\n    pushl $formatPrintf\n    call printf\n    popl %ebx\n    popl %ebx\n    incl %ecx\n    incl %edi\n    jmp for_main\nfinal_main:\n    movl $1, %eax\n    movl $0, %ebx\n    int $0x80",
    "answer": [
     "(0.3p each)",
     "1) add `pushl %edi` / `popl %edi` in f: f overwrites %edi (`movl $lindex, %edi`), but main uses %edi as the array pointer (callee-saved register).",
     "2) add `pushl %ecx` / `popl %ecx` around the call in main: f and printf overwrite %ecx, main's loop counter.",
     "3) change `jae` into `jle`: `cmp $-1, %ecx` / `jae` is an unsigned test, true only for %ecx = 0xffffffff; negative arguments other than −1 would index lindex with a huge index. `jle` rejects every value ≤ −1.",
     "4) change `incl %edi` into `addl $4, %edi`: the elements are .long, 4 bytes apart."
    ],
    "explain": [
     "In the simulator the original program prints `0 0 0 0 4 0` and then crashes with SIGSEGV inside f (it reads lindex with a garbage index). The corrected program is in the next question."
    ]
   },
   {
    "id": "5",
    "points": 0.5,
    "type": "value",
    "q": [
     "After correcting the errors, what does the code print? (one number per line; write them separated by spaces)"
    ],
    "code": ".data\n    x: .long 3\n    lindex: .long L0, L1, L2, L3\n    n: .long 7\n    v: .long 15, 3, 2, 10, 1, 20, 0\n    formatPrintf: .asciz \"%d\\n\"\n.text\n\n.global main\nf:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %edi                 # fix 1: %edi is callee-saved (main uses it)\n    movl $0, %eax\n    movl 8(%ebp), %ecx\n    cmp $4, %ecx\n    jge final\n    cmp $-1, %ecx\n    jle final                  # fix 3: signed test (jae only caught -1)\n    movl $lindex, %edi\n    movl (%edi, %ecx, 4), %eax\n    jmp *%eax\nL0:\n    movl $1, %eax\n    jmp final\nL1:\n    movl $2, %eax\n    jmp final\nL2:\n    movl $3, %eax\n    jmp final\nL3:\n    movl $4, %eax\n    jmp final\nfinal:\n    popl %edi\n    popl %ebp\n    ret\n\nmain:\n    movl $v, %edi\n    movl $0, %ecx\nfor_main:\n    cmp n, %ecx\n    jge final_main\n    movl 0(%edi), %eax\n    pushl %ecx                 # fix 2: f and printf change %ecx\n    pushl %eax\n    call f\n    popl %ebx\n    pushl %eax\n    pushl $formatPrintf\n    call printf\n    popl %ebx\n    popl %ebx\n    popl %ecx\n    incl %ecx\n    addl $4, %edi              # fix 4: .long elements are 4 bytes apart\n    jmp for_main\nfinal_main:\n    movl $1, %eax\n    movl $0, %ebx\n    int $0x80",
    "fields": [
     {
      "label": "output",
      "answer": "0 4 3 0 2 0 1",
      "base": "any"
     }
    ],
    "explain": [
     "f(x) returns x+1 for x in 0..3 and 0 otherwise: 15→0, 3→4, 2→3, 10→0, 1→2, 20→0, 0→1. Matches the official answer and the simulator (corrected program shown above)."
    ]
   },
   {
    "id": "6",
    "points": 1.3,
    "type": "text",
    "q": [
     "Write a sequence in a high-level language (C, C++, …) or pseudocode that reflects the implementation of f."
    ],
    "answer": [
     "    long f(long x) {",
     "        switch (x) {",
     "            case 0: return 1;",
     "            case 1: return 2;",
     "            case 2: return 3;",
     "            case 3: return 4;",
     "            default: return 0;",
     "        }",
     "    }",
     "The table `lindex` of label addresses with `jmp *%eax` is how compilers implement a switch (a jump table)."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Does the following code contain an infinite loop? If yes, how can we avoid it? If not, why? *(0.25p answer + 0.75p argument)*"
    ],
    "code": ".text\n.global main\nmain:\n    movl $0xae2b, %eax\n    movl %eax, %ecx\n    decl %ecx\net_loop:\n    cmp $0, %ecx\n    jl et_exit\n    incl %ecx\n    jmp et_loop\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "No. In C it is `for (i = n - 1; i >= 0; i++) {}` with n = 0xae2b.",
     "%ecx goes 0xae2a, 0xae2b, … up to 0x7fffffff = 2147483647 (the largest signed 32-bit integer); one more `incl` gives 0x80000000 = −2147483648, which is negative, so `jl et_exit` leaves the loop (after about 2.1 billion iterations)."
    ],
    "explain": [
     "Checked in the simulator starting from 0x7ffffff0 instead of 0xae2b (the full run is longer than the simulator's step limit): it reaches et_exit with ECX = 0x80000000."
    ]
   },
   {
    "id": "8",
    "points": 2,
    "type": "text",
    "q": [
     "You have an executable `exec` and inspect it with `objdump -d exec`, stopping at the fragment below. Answer the questions, giving the lines/instructions that helped you.",
     "    0000057d <func>:",
     "     1. 57d: 55               push  %ebp",
     "     2. 57e: 89 e5            mov   %esp,%ebp",
     "     3. 580: e8 1b 01 00 00   call  6a0 <__x86.get_pc_thunk.ax>",
     "     4. 585: 05 4f 1a 00 00   add   $0x1a4f,%eax",
     "     5. 58a: 8b 45 08         mov   0x8(%ebp),%eax",
     "     6. 58d: 83 e0 01         and   $0x1,%eax",
     "     7. 590: 85 c0            cmp   $0,%eax",
     "     8. 592: 75 18            jne   5ac <func+0x2f>",
     "     9. 594: 8b 45 08         mov   0x8(%ebp),%eax",
     "    10. 597: 89 c2            mov   %eax,%edx",
     "    11. 599: c1 ea 1f         shr   $0x1f,%edx",
     "    12. 59c: 01 d0            add   %edx,%eax",
     "    13. 59e: d1 f8            sar   %eax",
     "    14. 5a0: 89 c2            mov   %eax,%edx",
     "    15. 5a2: 8b 45 0c         mov   0xc(%ebp),%eax",
     "    16. 5a5: 01 d0            add   %edx,%eax",
     "    17. 5a7: 0f b6 00         movzbl (%eax),%eax",
     "    18. 5aa: eb 0b            jmp   5b7 <func+0x3a>",
     "    19. 5ac: 8b 55 08         mov   0x8(%ebp),%edx",
     "    20. 5af: 8b 45 0c         mov   0xc(%ebp),%eax",
     "    21. 5b2: 01 d0            add   %edx,%eax",
     "    22. 5b4: 0f b6 00         movzbl (%eax),%eax",
     "    23. 5b7: 5d               pop   %ebp",
     "    24. 5b8: c3               ret",
     "a. (0.4p) How many arguments does the procedure take?",
     "b. (0.4p) What is the jump condition of instruction 8?",
     "c. (0.4p) Is at least one of the arguments a pointer?",
     "d. (0.4p) Is the returned type a pointer?",
     "e. (0.4p) What data types do the arguments have, knowing that movzbl moves a byte into a long (zero-extended)?"
    ],
    "answer": [
     "a. 2 arguments: 0x8(%ebp) (line 5) and 0xc(%ebp) (line 15); nothing higher is used.",
     "b. The first argument is loaded in %eax, ANDed with 1 and compared with 0; `jne` jumps if the result is not 0, i.e. if the first argument is **odd**.",
     "c. Yes, the second one: line 15 loads 0xc(%ebp) into %eax and line 17 reads memory at (%eax); the same at lines 20 and 22.",
     "d. No: just before ret, %eax receives a value read FROM memory (`movzbl (%eax), %eax`, lines 17 and 22), a byte, not an address.",
     "e. The first argument is a long (an index: no special size suffix, used in 32-bit arithmetic); the second is a pointer to bytes, i.e. `char *`. (Lines 9–13 compute x/2 rounded toward zero for signed x, so the function returns s[x/2] if x is even and s[x] if x is odd.)",
     "Note: the bytes `85 c0` on line 7 actually encode `test %eax,%eax`; the scheme prints it as `cmp $0,%eax`, which sets ZF the same way."
    ]
   }
  ]
 },
 {
  "id": "past-2020",
  "title": "Lab test 2020",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 2020.pdf",
  "minutes": 90,
  "total": 9,
  "intro": [
   "Series 15, 8 January 2021 (online). 1 point is given by default, so the maximum grade is 10 (9 points to earn here); the grade must be at least 5 to pass.",
   "Part I: implementation (3p), Part II: program analysis (4p), Part III: general questions (2p). 1h30, any materials allowed.",
   "Procedures must follow the lab conventions (call frame, restoring registers). A correct solution without procedures gets at most 1p; only one of the procedures, at most 1.5p."
  ],
  "questions": [
   {
    "id": "I.1",
    "points": 0.75,
    "type": "code",
    "q": [
     "Implement the procedure `customEven`, which receives two integers x and y with x·y ≥ 0 and returns in `%eax` the value 1 if the sum of the digits of x·y is even, and 0 if it is odd.",
     "*(For the simulator: main pushes y, then x, calls customEven and stores %eax in `res`.)*"
    ],
    "starter": ".data\n    x: .long 12\n    y: .long 13\n    res: .long 0\n.text\n.global main\n\ncustomEven:\n    # your procedure: arguments at 8(%ebp) and 12(%ebp), result in %eax\n\n    ret\n\nmain:\n    pushl y\n    pushl x\n    call customEven\n    addl $8, %esp\n    movl %eax, res\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    x: .long 12\n    y: .long 13\n    res: .long 0\n.text\n.global main\n\ncustomEven:                # customEven(x, y): 1 if the digit sum of x*y is even\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    movl 8(%ebp), %eax\n    imull 12(%ebp), %eax       # eax = x * y (>= 0)\n    xorl %ebx, %ebx            # digit sum\n    movl $10, %ecx\nce_loop:\n    xorl %edx, %edx\n    divl %ecx                  # eax = eax / 10, edx = last digit\n    addl %edx, %ebx\n    cmpl $0, %eax\n    jne ce_loop\n    movl %ebx, %eax\n    andl $1, %eax              # 1 if the sum is odd\n    xorl $1, %eax              # 1 if the sum is even\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl y\n    pushl x\n    call customEven\n    addl $8, %esp\n    movl %eax, res\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "12*13=156, digit sum 12",
      "vars": {
       "x": 12,
       "y": 13
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "3*4=12, digit sum 3",
      "vars": {
       "x": 3,
       "y": 4
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     },
     {
      "name": "0*5=0",
      "vars": {
       "x": 0,
       "y": 5
      },
      "expect": {
       "mem": {
        "res": 1
       }
      }
     },
     {
      "name": "(-3)*(-7)=21",
      "vars": {
       "x": -3,
       "y": -7
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     },
     {
      "name": "999*999=998001, sum 27",
      "vars": {
       "x": 999,
       "y": 999
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     }
    ],
    "explain": [
     "Multiply with `imull` (x and y may both be negative, the product is ≥ 0), then repeatedly divide by 10 with EDX cleared before each `divl`, adding the remainders.",
     "Save and restore %ebx (callee-saved); %eax, %ecx, %edx may be changed freely."
    ]
   },
   {
    "id": "I.2",
    "points": 0.75,
    "type": "code",
    "q": [
     "Implement the procedure `divisors`, which receives a natural number x as its argument and prints all its divisors.",
     "*(For the simulator: print each divisor with the format `\"%d \"`; main prints the final newline.)*"
    ],
    "starter": ".data\n    x: .long 12\n    fmtD: .asciz \"%d \"\n    nl: .asciz \"\\n\"\n.text\n.global main\n\ndivisors:\n    # your procedure: the argument is at 8(%ebp); print each divisor with fmtD\n\n    ret\n\nmain:\n    pushl x\n    call divisors\n    addl $4, %esp\n    pushl $nl\n    call printf               # the newline flushes the output\n    addl $4, %esp\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    x: .long 12\n    fmtD: .asciz \"%d \"\n    nl: .asciz \"\\n\"\n.text\n.global main\n\ndivisors:                  # divisors(x): prints every divisor of x, \"%d \" each\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    pushl %esi\n    movl 8(%ebp), %esi         # x\n    movl $1, %ebx              # d = 1\ndiv_loop:\n    cmpl %esi, %ebx\n    ja div_done\n    movl %esi, %eax\n    xorl %edx, %edx\n    divl %ebx\n    cmpl $0, %edx\n    jne div_next\n    pushl %ebx\n    pushl $fmtD\n    call printf                # printf clobbers eax, ecx, edx (not ebx, esi)\n    addl $8, %esp\ndiv_next:\n    incl %ebx\n    jmp div_loop\ndiv_done:\n    popl %esi\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    pushl x\n    call divisors\n    addl $4, %esp\n    pushl $nl\n    call printf\n    addl $4, %esp\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "x = 12",
      "vars": {
       "x": 12
      },
      "expect": {
       "stdout": "1 2 3 4 6 12\n"
      }
     },
     {
      "name": "x = 1",
      "vars": {
       "x": 1
      },
      "expect": {
       "stdout": "1\n"
      }
     },
     {
      "name": "x = 7 (prime)",
      "vars": {
       "x": 7
      },
      "expect": {
       "stdout": "1 7\n"
      }
     },
     {
      "name": "x = 36",
      "vars": {
       "x": 36
      },
      "expect": {
       "stdout": "1 2 3 4 6 9 12 18 36\n"
      }
     }
    ],
    "explain": [
     "printf changes %eax, %ecx and %edx, so keep the divisor and x in callee-saved registers (%ebx, %esi) and save them in the prologue."
    ]
   },
   {
    "id": "I.3",
    "points": 1.5,
    "type": "code",
    "q": [
     "An array `v` of integers is given in memory. Using the procedures above, print every element v[i] together with its divisors, for which `customEven(v[i], v[i+1])` returns 1. For the last element, v[i+1] is taken to be v[0].",
     "*(For the simulator: print `\"%d: \"` with v[i], then call divisors, then a newline. The array length is in `n`.)*"
    ],
    "starter": ".data\n    n: .long 4\n    v: .long 12, 13, 2, 5\n    fmtD: .asciz \"%d \"\n    fmtElem: .asciz \"%d: \"\n    nl: .asciz \"\\n\"\n.text\n.global main\n\ncustomEven:\n    # from problem 1\n    ret\n\ndivisors:\n    # from problem 2\n    ret\n\nmain:\n    # for each i with customEven(v[i], v[(i+1) mod n]) == 1, print\n    # \"v[i]: \" then its divisors (divisors), then a newline\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 4\n    v: .long 12, 13, 2, 5\n    fmtD: .asciz \"%d \"\n    fmtElem: .asciz \"%d: \"\n    nl: .asciz \"\\n\"\n.text\n.global main\n\ncustomEven:                # customEven(x, y): 1 if the digit sum of x*y is even\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    movl 8(%ebp), %eax\n    imull 12(%ebp), %eax       # eax = x * y (>= 0)\n    xorl %ebx, %ebx            # digit sum\n    movl $10, %ecx\nce_loop:\n    xorl %edx, %edx\n    divl %ecx                  # eax = eax / 10, edx = last digit\n    addl %edx, %ebx\n    cmpl $0, %eax\n    jne ce_loop\n    movl %ebx, %eax\n    andl $1, %eax              # 1 if the sum is odd\n    xorl $1, %eax              # 1 if the sum is even\n    popl %ebx\n    popl %ebp\n    ret\n\ndivisors:                  # divisors(x): prints every divisor of x, \"%d \" each\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    pushl %esi\n    movl 8(%ebp), %esi         # x\n    movl $1, %ebx              # d = 1\ndiv_loop:\n    cmpl %esi, %ebx\n    ja div_done\n    movl %esi, %eax\n    xorl %edx, %edx\n    divl %ebx\n    cmpl $0, %edx\n    jne div_next\n    pushl %ebx\n    pushl $fmtD\n    call printf                # printf clobbers eax, ecx, edx (not ebx, esi)\n    addl $8, %esp\ndiv_next:\n    incl %ebx\n    jmp div_loop\ndiv_done:\n    popl %esi\n    popl %ebx\n    popl %ebp\n    ret\n\nmain:\n    xorl %edi, %edi            # i (edi survives calls: callee-saved)\nmain_loop:\n    cmpl n, %edi\n    je main_done\n    movl %edi, %eax\n    incl %eax                  # i + 1\n    cmpl n, %eax\n    jne no_wrap\n    xorl %eax, %eax            # the last element pairs with v[0]\nno_wrap:\n    pushl v(,%eax,4)           # y = v[i+1]\n    pushl v(,%edi,4)           # x = v[i]\n    call customEven\n    addl $8, %esp\n    cmpl $1, %eax\n    jne main_next\n    pushl v(,%edi,4)\n    pushl $fmtElem\n    call printf\n    addl $8, %esp\n    pushl v(,%edi,4)\n    call divisors\n    addl $4, %esp\n    pushl $nl\n    call printf\n    addl $4, %esp\nmain_next:\n    incl %edi\n    jmp main_loop\nmain_done:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "12 13 2 5",
      "vars": {
       "n": 4,
       "v": [
        12,
        13,
        2,
        5
       ]
      },
      "expect": {
       "stdout": "12: 1 2 3 4 6 12\n13: 1 13\n5: 1 5\n"
      }
     },
     {
      "name": "one element (paired with itself)",
      "vars": {
       "n": 1,
       "v": [
        4
       ]
      },
      "expect": {
       "stdout": ""
      }
     },
     {
      "name": "one element 3 (9, odd)",
      "vars": {
       "n": 1,
       "v": [
        3
       ]
      },
      "expect": {
       "stdout": ""
      }
     },
     {
      "name": "one element 2 (4, even)",
      "vars": {
       "n": 1,
       "v": [
        2
       ]
      },
      "expect": {
       "stdout": "2: 1 2\n"
      }
     },
     {
      "name": "6 1 11",
      "vars": {
       "n": 3,
       "v": [
        6,
        1,
        11
       ]
      },
      "expect": {
       "stdout": "6: 1 2 3 6\n1: 1\n11: 1 11\n"
      }
     }
    ],
    "explain": [
     "Keep the index in %edi (callee-saved, so the procedures preserve it). For i = n−1 the pair is v[0].",
     "Checks: 12·13 = 156 → 12 even ✓; 13·2 = 26 → 8 even ✓; 2·5 = 10 → 1 odd ✗; 5·12 = 60 → 6 even ✓."
    ]
   },
   {
    "id": "II.1",
    "points": 1,
    "type": "text",
    "q": [
     "The following x86 program does not work correctly.",
     "What are the minimal changes needed to remove the errors? Explain each correction. Adding extra variables in `.data` is not allowed."
    ],
    "code": ".data\n    n: .long 5\n    m: .long 100\n    formatPrintf: .asciz \"%d \"\n.text\n\n.global main\nf:\n    pushl %ebp\n    movl %esp, %ebp\n\n    movl %ecx, 8(%ebp)\n    movl %eax, 12(%ebp)\n\n    divl %ecx\n    pushl %eax\nf_for:\n    pushl %ecx\n    pushl $formatPrintf\n    call printf\n    popl %ebx\n    popl %ebx\n\n    pushl $0\n    call fflush\n    popl %ebx\n\n    loop f_for\nf_exit:\n    popl %eax\n    popl %ebp\n    ret\n\nmain:\n    movl n, %edx\n    decl %edx\n\n    pushl m\n    pushl %edx\n    call f\n    popl %ebx\n    popl %ebx\n\n    pushl %eax\n    pushl $formatPrintf\n    call printf\n    popl %ebx\n    popl %ebx\n\n    pushl $0\n    call fflush\n    popl %ebx\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "1) The two moves in f are reversed: they overwrite the arguments instead of reading them. Write `movl 8(%ebp), %ecx` (first argument, n−1 = 4) and `movl 12(%ebp), %eax` (second argument, m = 100).",
     "2) Clear %edx before `divl %ecx` (`xorl %edx, %edx`): %edx still holds n−1 = 4 from main, and with EDX ≥ divisor the quotient does not fit, so the program gets SIGFPE.",
     "3) %ecx is the loop counter but printf and fflush change it (they are allowed to). Save it around the calls, e.g. `pushl %ecx` before pushing the printf arguments and `popl %ecx` after the fflush call (or pop the argument back into %ecx).",
     "Without these fixes the simulator shows an endless loop: printf returns with %ecx changed, so `loop` never reaches 0."
    ],
    "explain": [
     "Checked in the simulator: the original program never stops (%ecx is destroyed by printf); the corrected one prints `4 3 2 1 25 `."
    ]
   },
   {
    "id": "II.2",
    "points": 1,
    "type": "text",
    "q": [
     "What other changes are necessary but, in the current form, do not produce any error? Why are they needed and why don't they cause an error?"
    ],
    "answer": [
     "f changes %ebx (the `popl %ebx` instructions used to discard arguments) but %ebx is callee-saved: f should `pushl %ebx` after the prologue and `popl %ebx` before returning.",
     "It causes no error here because main never relies on %ebx keeping its value across `call f` (it only pops garbage into it and finally zeroes it for exit).",
     "Similarly, the stack clean-up with `popl %ebx` works but `addl $8, %esp` is the clean way: it does not destroy a register."
    ]
   },
   {
    "id": "II.3",
    "points": 1,
    "type": "value",
    "q": [
     "After the minimal corrections, what does the program print?"
    ],
    "fields": [
     {
      "label": "output",
      "answer": "4 3 2 1 25",
      "base": "any"
     }
    ],
    "explain": [
     "f(4, 100): EAX = 100 / 4 = 25 is saved on the stack; the loop prints ECX = 4, 3, 2, 1. f returns 25 (popl %eax), and main prints it: `4 3 2 1 25 `.",
     "Checked by running the corrected program in the simulator."
    ]
   },
   {
    "id": "II.4",
    "points": 1,
    "type": "text",
    "q": [
     "Explain why `fflush` is needed, and why `pushl %eax` with a matching `popl %eax` is needed inside f, knowing that f returns its result in `%eax`."
    ],
    "answer": [
     "printf writes into a buffer; the format `\"%d \"` has no newline, so nothing is flushed, and the program ends with the exit system call (`int $0x80`), which does not empty libc's buffers. Without `fflush(0)` (fflush(NULL)) the output would be lost.",
     "printf returns the number of characters printed in %eax (and fflush returns 0), so %eax is overwritten by every call. The quotient m/(n−1) is saved on the stack with `pushl %eax` before the loop and restored with `popl %eax` just before `ret`, so f can return it."
    ]
   },
   {
    "id": "III.1",
    "points": 0.5,
    "type": "text",
    "q": [
     "Justify the equivalence in C of `v[i]` and `i[v]`, where v is an array of integers and i a valid index. Use x86 AT&T syntax for the proof."
    ],
    "answer": [
     "In C, `v[i]` is defined as `*(v + i)` and `i[v]` as `*(i + v)`; addition is commutative, so both are the same address.",
     "In x86 the access is `movl (%edi, %ecx, 4), %eax` with %edi = v and %ecx = i: the address is base + index·4. Writing `v(,%ecx,4)` adds the constant address v to i·4 — the same sum, whichever term we think of as the base. The address computation does not care which operand is \"the array\"."
    ]
   },
   {
    "id": "III.2",
    "points": 0.5,
    "type": "text",
    "q": [
     "How can the instruction `popl %ebx` be written explicitly? What is the value of %esp after it executes, if %esp was 0xffffd05c? Give a very short x86 code sequence that produces a stack overflow."
    ],
    "answer": [
     "`popl %ebx` ≡ `movl (%esp), %ebx` followed by `addl $4, %esp`.",
     "%esp becomes 0xffffd05c + 4 = 0xffffd060.",
     "Stack overflow: push forever, e.g. `et: pushl %eax` / `jmp et`, or a procedure that calls itself with no stop condition (`f: call f`). The stack grows down until it leaves its mapped area → Segmentation fault."
    ]
   },
   {
    "id": "III.3",
    "points": 0.5,
    "type": "text",
    "q": [
     "Can we find the memory address of the labels in a program? If yes, how? If not, why? Can we modify them? If yes, how; if not, why?"
    ],
    "answer": [
     "Yes: a label is just an address. `movl $label, %eax` (or `lea label, %eax`) puts it in a register; in gdb `p &x`, `info address main`, or `objdump -d` / `nm` show it.",
     "The address itself cannot be changed while the program runs: it is fixed by the assembler/linker (it is a constant in the instructions). We can change the CONTENT at that address: data labels with mov (e.g. `movl $5, x`); labels in .text point to read-only code, so writing there gives a segmentation fault."
    ]
   },
   {
    "id": "III.4",
    "points": 0.5,
    "type": "text",
    "q": [
     "Suppose x86 had a data type `unsigned` for 4-byte natural numbers, with no sign bit in the encoding. For example, 10 would be 00 00 00 0A in hex. Consider:",
     "    .data",
     "    v: .unsigned 10, 20, 30",
     "    .text",
     "    .global main",
     "    main:",
     "        lea v, %edi",
     "        movl $2, %ecx",
     "        movl (%edi, %ecx, 1), %ebx",
     "    et_exit:",
     "        movl %1, %eax",
     "        xorl %ebx, %ebx",
     "        int $0x80",
     "What value is in `%ebx` when we reach `et_exit`? Careful: the program cannot be run, since `unsigned` does not exist, and with `long` the result is different from the expected one."
    ],
    "answer": [
     "The read starts at byte offset 2 (scale 1, not 4!) and takes 4 bytes: the last two bytes of 10 and the first two bytes of 20. x86 reads them little-endian.",
     "If `.unsigned` is stored like `.long` (little-endian: 0A 00 00 00 14 00 00 00 …), the bytes at offsets 2..5 are 00 00 14 00 → %ebx = 0x00140000 = 1310720 (checked in the simulator with `.long`).",
     "The remark \"with long the result is different\" suggests the authors meant the bytes to be stored exactly as written (00 00 00 0A 00 00 00 14 …): bytes 2..5 are 00 0A 00 00 → read little-endian, %ebx = 0x00000A00 = 2560 (checked in the simulator with the bytes written out as `.byte`).",
     "Either way the key ideas are: scale 1 means a byte offset, a 4-byte read crosses into the next element, and little-endian order. (`movl %1, %eax` is also a typo for `$1`.)"
    ],
    "explain": [
     "No official answer is given in the PDF; both readings are explained."
    ]
   }
  ]
 },
 {
  "id": "quiz-2.1",
  "title": "Lab quiz 2.1 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 2.1.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "Google Forms quiz given after lab 2 (registers, data declarations, mov, the WRITE system call). The PDF is one student's submitted form; the answers below were worked out and checked in the simulator, not copied from the checked boxes.",
   "Multiple-answer (checkbox) questions are given as self-graded text questions with the full answer."
  ],
  "questions": [
   {
    "id": "1",
    "points": 1,
    "type": "mc",
    "q": [
     "What value will EAX hold after executing the following sequence?"
    ],
    "code": ".text\n.global main\nmain:\n    movl $0, %eax\n    movb $4, %ah\n    movb $2, %al\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "options": [
     "1026",
     "258",
     "513",
     "0"
    ],
    "answer": 0,
    "explain": [
     "AH is bits 8–15 of EAX, AL bits 0–7: EAX = 0x0402 = 4·256 + 2 = 1026 (simulator: EAX = 0x402)."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "Sort the following declarations in increasing order of the memory they occupy:",
     "    a: .long 10",
     "    b: .byte 50",
     "    c: .asciz \"Sirul de caractere:\\n\"",
     "    d: .space 20"
    ],
    "options": [
     "a, b, c, d",
     "a, b, d, c",
     "b, a, d, c",
     "b, a, c, d"
    ],
    "answer": 2,
    "explain": [
     "b = 1 byte, a = 4, d = 20, c = 20 characters (\"Sirul de caractere:\" is 19, plus the newline) + the null byte = 21 bytes."
    ]
   },
   {
    "id": "3",
    "points": 1,
    "type": "mc",
    "q": [
     "What is the maximum value n can take in the declaration `x: .word n`?"
    ],
    "options": [
     "255",
     "256",
     "2^16 − 1",
     "2^16"
    ],
    "answer": 2,
    "explain": [
     "A .word is 16 bits: unsigned values up to 2^16 − 1 = 65535."
    ]
   },
   {
    "id": "4",
    "points": 1,
    "type": "mc",
    "q": [
     "Given `x: .word 1` and `y: .word 2`, what is EAX after `mov x, %eax`?"
    ],
    "code": ".data\n    x: .word 1\n    y: .word 2\n.text\n.global main\nmain:\n    mov x, %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "options": [
     "1",
     "2",
     "0x00020001"
    ],
    "answer": 2,
    "explain": [
     "The size comes from %eax: 4 bytes are read starting at x, i.e. x and y: 01 00 02 00 → little-endian 0x00020001 (simulator: EAX = 0x20001)."
    ]
   },
   {
    "id": "5",
    "points": 2,
    "type": "text",
    "q": [
     "Given the declaration `mySpace: .space 100` in `.data`, this space can later be used to hold (select all that apply):",
     "- an array of 30 words",
     "- an array of 25 longs",
     "- an array of 50 bytes",
     "- an array of 50 words"
    ],
    "answer": [
     ".space 100 reserves 100 bytes. 25 longs = 100 bytes and 50 words = 100 bytes fill it exactly — these are the intended answers.",
     "Strictly, 30 words (60 bytes) and 50 bytes also fit (with space left over), so all four can be stored there; the quiz is about recognising the sizes: word = 2 bytes, long = 4 bytes."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "mc",
    "q": [
     "Given `str1: .ascii \"abc\"` and `str2: .ascii \"1\"` in `.data`, what does the following WRITE call print?"
    ],
    "code": ".data\n    str1: .ascii \"abc\"\n    str2: .ascii \"1\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $str1, %ecx\n    movl $4, %edx\n    int $0x80\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "options": [
     "abc",
     "abc1",
     "nothing",
     "abc + a garbage value"
    ],
    "answer": 1,
    "explain": [
     ".ascii adds no null byte, so str2 follows str1 directly; writing 4 bytes from str1 prints `abc1` (simulator output: \"abc1\")."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "mc",
    "q": [
     "In the WRITE system call the string is loaded into `%ecx` with the `$` symbol. For example, for",
     "    str: .asciz \"Sir\"",
     "the load is `movl $str, %ecx`. What is the purpose of this symbol?"
    ],
    "options": [
     "it means the string is constant",
     "it follows the WRITE convention, where all arguments must be preceded by $",
     "it means taking the memory address of str",
     "it has no meaning; writing str gives exactly the same result"
    ],
    "answer": 2,
    "explain": [
     "`$str` is an immediate: the address of the label. `movl str, %ecx` (no $) would read 4 bytes FROM that address (here \"Sir\\0\" = 0x00726953) and write would fail with a bad address."
    ]
   },
   {
    "id": "8",
    "points": 2,
    "type": "mc",
    "q": [
     "The program is compiled and run in gdb with: `b main`, `run`, `stepi`, `stepi`. What value does `i r` show in %eax?"
    ],
    "code": ".data\n    x: .long 0x04030201\n    y: .long 0x08070605\n.text\n.global main\nmain:\n    mov x, %eax\n    mov y, %ah\n\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "0x04030201",
     "0x08070605",
     "1",
     "0x04030501",
     "0x04030205"
    ],
    "answer": 3,
    "explain": [
     "`mov y, %ah` moves ONE byte (size of %ah): the first byte of y in memory, 0x05 (little-endian). It goes into bits 8–15: 0x04030201 → 0x04030501 (simulator after 2 stepi: EAX = 0x4030501)."
    ]
   }
  ]
 },
 {
  "id": "quiz-2.2",
  "title": "Lab quiz 2.2 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 2.2.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "Google Forms quiz given after lab 2 (registers, data declarations, mov, the WRITE system call). The PDF is one student's submitted form; the answers below were worked out and checked in the simulator, not copied from the checked boxes.",
   "Multiple-answer (checkbox) questions are given as self-graded text questions with the full answer."
  ],
  "questions": [
   {
    "id": "1",
    "points": 1,
    "type": "mc",
    "q": [
     "What value will EAX hold after executing the following sequence?"
    ],
    "code": ".text\n.global main\nmain:\n    movl $0, %eax\n    movb $4, %ah\n    movb $2, %al\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "options": [
     "1026",
     "258",
     "516",
     "0"
    ],
    "answer": 0,
    "explain": [
     "EAX = 0x0402 = 1026 (AH = 4 is the second byte, AL = 2 the lowest)."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "Sort the following declarations in increasing order of the memory they occupy:",
     "    a: .long 4",
     "    b: .asciz \"hi!\\n\"",
     "    c: .byte 50",
     "    d: .space 50"
    ],
    "options": [
     "c, d, b, a",
     "c, a, b, d",
     "b, a, d, c",
     "b, a, c, d"
    ],
    "answer": 1,
    "explain": [
     "c = 1 byte, a = 4, b = 4 characters (h, i, !, newline) + null = 5, d = 50."
    ]
   },
   {
    "id": "3",
    "points": 1,
    "type": "mc",
    "q": [
     "What is the maximum value n can take in the declaration `x: .byte n`?"
    ],
    "options": [
     "255",
     "256",
     "2^16 − 1",
     "2^16"
    ],
    "answer": 0,
    "explain": [
     "A byte has 8 bits: at most 2^8 − 1 = 255."
    ]
   },
   {
    "id": "4",
    "points": 1,
    "type": "mc",
    "q": [
     "Given `x: .word 1`, `y: .word 0`, `z: .word 2`, what is EAX after `mov x, %eax`?"
    ],
    "code": ".data\n    x: .word 1\n    y: .word 0\n    z: .word 2\n.text\n.global main\nmain:\n    mov x, %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "options": [
     "1",
     "2",
     "0x00020001"
    ],
    "answer": 0,
    "explain": [
     "4 bytes from x: 01 00 00 00 (x and y) → EAX = 1. z is not reached (simulator: EAX = 1)."
    ]
   },
   {
    "id": "5",
    "points": 2,
    "type": "text",
    "q": [
     "Given `mySpace: .space 100`, this space can later be used to hold (select all that apply):",
     "- an array of 30 words",
     "- an array of 100 bytes",
     "- an array of 50 longs",
     "- an array of 50 words"
    ],
    "answer": [
     "100 bytes and 50 words (100 bytes) fill it exactly; 30 words (60 bytes) also fit.",
     "50 longs need 200 bytes: they do NOT fit."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "mc",
    "q": [
     "Given `str1: .ascii \"abc\"` and `str2: .ascii \"123\"`, what does the following WRITE call print?"
    ],
    "code": ".data\n    str1: .ascii \"abc\"\n    str2: .ascii \"123\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $str1, %ecx\n    movl $5, %edx\n    int $0x80\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "options": [
     "abc",
     "abc12",
     "nothing",
     "abc + a garbage value"
    ],
    "answer": 1,
    "explain": [
     "5 bytes from str1, and .ascii has no terminator: `abc12` (simulator output: \"abc12\")."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "mc",
    "q": [
     "In the WRITE system call the string is loaded into `%ecx` with the `$` symbol. For example, for",
     "    str: .asciz \"Sir\"",
     "the load is `movl $str, %ecx`. What is the purpose of this symbol?"
    ],
    "options": [
     "it means the string is constant",
     "it follows the WRITE convention, where all arguments must be preceded by $",
     "it means taking the memory address of str",
     "it has no meaning; writing str gives exactly the same result"
    ],
    "answer": 2,
    "explain": [
     "`$str` is an immediate: the address of the label. `movl str, %ecx` (no $) would read 4 bytes FROM that address (here \"Sir\\0\" = 0x00726953) and write would fail with a bad address."
    ]
   },
   {
    "id": "8",
    "points": 2,
    "type": "mc",
    "q": [
     "The program is run in gdb with: `b main`, `run`, `stepi`, `stepi`. What value does `i r` show in %eax?"
    ],
    "code": ".data\n    x: .long 0x04030201\n    y: .long 0x08070605\n.text\n.global main\nmain:\n    mov x, %eax\n    mov y, %al\n\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "0x04030201",
     "0x08070605",
     "1",
     "0x04030501",
     "0x04030205"
    ],
    "answer": 4,
    "explain": [
     "`mov y, %al` copies one byte, the lowest byte of y (0x05), into AL: 0x04030201 → 0x04030205 (simulator: EAX = 0x4030205)."
    ]
   }
  ]
 },
 {
  "id": "quiz-2.3",
  "title": "Lab quiz 2.3 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 2.3.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "Google Forms quiz given after lab 2 (registers, data declarations, mov, the WRITE system call, gdb). The PDF is one student's submitted form; the answers below were worked out and checked in the simulator, not copied from the checked boxes.",
   "Multiple-answer (checkbox) questions are given as self-graded text questions with the full answer."
  ],
  "questions": [
   {
    "id": "1",
    "points": 1,
    "type": "mc",
    "q": [
     "What value will register CH hold after the instruction `movl $553, %ecx`?"
    ],
    "options": [
     "10",
     "2",
     "512",
     "0"
    ],
    "answer": 1,
    "explain": [
     "553 = 0x229: CL = 0x29, CH = 0x02 = 2 (simulator: ECX = 0x229)."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "Sort the following declarations in increasing order of the memory they occupy:",
     "    ch: .byte 'z'",
     "    v: .space 10",
     "    str: .asciz \"1234567890\"",
     "    y: .long 2"
    ],
    "options": [
     "y, v, str, ch",
     "ch, y, str, v",
     "y, v, ch, str",
     "ch, y, v, str"
    ],
    "answer": 3,
    "explain": [
     "ch = 1, y = 4, v = 10, str = 10 characters + null = 11 bytes."
    ]
   },
   {
    "id": "3",
    "points": 1,
    "type": "mc",
    "q": [
     "What is the maximum value register DX can store?"
    ],
    "options": [
     "2^16 − 1",
     "2^16",
     "255",
     "256"
    ],
    "answer": 0,
    "explain": [
     "DX is the low 16 bits of EDX: at most 65535."
    ]
   },
   {
    "id": "4",
    "points": 1,
    "type": "mc",
    "q": [
     "In `int $0x80`, the parameter 0x80 is prefixed by `$`. What does the symbol mean here?"
    ],
    "options": [
     "it is an implementation convention of the hardware interrupt",
     "$ prefixes a constant (immediate value)",
     "it means taking the memory address where the interrupt code 0x80 is found",
     "it has no meaning; int 0x80 gives the same result"
    ],
    "answer": 1,
    "explain": [
     "`$` marks an immediate: the interrupt number 0x80 itself. (GNU as actually also accepts `int 0x80`, but the lab always writes `$0x80`; the meaning of $ is still \"constant\".)"
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "mc",
    "q": [
     "Which of the following sequences correctly swaps the values of the `.long` variables x and y?"
    ],
    "options": [
     "movl %eax, x; movl y, x; movl y, %eax;",
     "movl x, %eax; movl y, %ebx; movl %eax, %ebx; movl %ebx, x; movl %eax, y;",
     "movl x, %ecx; movl y, %edx; movl %ecx, %eax; movl %edx, %ecx; movl %eax, %edx; movl %edx, x; movl %ecx, y;",
     "movl x, %ecx; movl y, %edx; movl %ecx, %eax; movl %edx, %ecx; movl %edx, %eax;",
     "None of these (option added on this site)"
    ],
    "answer": 4,
    "explain": [
     "1: `movl y, x` has two memory operands — it does not assemble.",
     "2: both variables end up equal to the old x.",
     "3: swaps the registers (%ecx = y, %edx = x) but then stores %edx into x and %ecx into y — each variable gets its own value back. Probably intended as the answer; a correct version ends with `movl %ecx, x; movl %edx, y`.",
     "4: never writes memory.",
     "Checked in the simulator with x = 1, y = 2: options 2–4 leave (1, 1), (1, 2), (1, 2); option 1 is an assembler error. The original form has no \"none\" choice."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "mc",
    "q": [
     "The following mov instructions are not used wrongly, EXCEPT:"
    ],
    "options": [
     "mov %eax, %ebx",
     "mov $4, %eax",
     "mov %ecx, $1",
     "mov $4, %edx"
    ],
    "answer": 2,
    "explain": [
     "The destination cannot be an immediate (the simulator reports the same assembler error)."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "mc",
    "q": [
     "Given `str: .ascii \"1234\"` and `x: .byte 97`, what does the following WRITE call print?"
    ],
    "code": ".data\n    str: .ascii \"1234\"\n    x: .byte 97\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $str, %ecx\n    movl $5, %edx\n    int $0x80\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "options": [
     "1234",
     "1234a",
     "12349",
     "123497",
     "1234a9",
     "1234a97"
    ],
    "answer": 1,
    "explain": [
     "The fifth byte is x = 97 = 'a' (bytes are characters): `1234a` (simulator output: \"1234a\"). The form omitted the `int $0x80` line; it is added here."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "mc",
    "q": [
     "Give the correct debugger sequence after which we obtain the value 8."
    ],
    "code": ".data\n.text\n.global main\nmain:\n   movl $8, %eax\n   movl $2048, %ecx\net_exit:\n   movl $1, %eax\n   movl $0, %ebx\n   int $0x80",
    "options": [
     "b main; run; stepi; stepi; i r cl",
     "b main; run; stepi; stepi; i r ch",
     "b main; run; i r eax",
     "b main; run; stepi; i r ah"
    ],
    "answer": 1,
    "explain": [
     "After two stepi, ECX = 2048 = 0x800: CH = 8, CL = 0. `b main; run; i r eax` shows EAX before the first instruction runs; after one stepi EAX = 8 but AH = 0."
    ]
   },
   {
    "id": "9",
    "points": 2,
    "type": "text",
    "q": [
     "Given `v: .space 120` in `.data`, this space can later be used to hold (select all that apply):",
     "- an array of 60 words",
     "- an array of 60 longs",
     "- an array of 30 longs"
    ],
    "answer": [
     "60 words = 120 bytes ✓ and 30 longs = 120 bytes ✓.",
     "60 longs = 240 bytes ✗ (does not fit)."
    ]
   }
  ]
 },
 {
  "id": "quiz-3.1",
  "title": "Lab quiz 3.1 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 3.1.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "Google Forms quiz given after lab 3 (mul/div, shifts, comparisons and jumps, loop). The PDF is one student's submitted form; the answers below were worked out and checked in the simulator, not copied from the checked boxes.",
   "Multiple-answer (checkbox) questions are given as self-graded text questions with the full answer."
  ],
  "questions": [
   {
    "id": "1",
    "points": 2,
    "type": "mc",
    "q": [
     "What is the value of `s` when execution reaches `et_exit`?"
    ],
    "code": ".data\ns: .long 0\n\n.text\n.global main\nmain:\n    mov $1, %edx\n    mov $0, %eax\n    movl $0xffffffff, %ebx\n    divl %ebx\n    mov %eax, %ecx\net_loop:\n    add %ecx, s\n    loop et_loop\n\net_exit:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "1",
     "0",
     "0xffffffff",
     "15"
    ],
    "answer": 0,
    "explain": [
     "EDX:EAX = 0x1_00000000 = 2^32; divided by 0xffffffff: quotient 1, remainder 1. ECX = 1, so the loop body runs once: s = 1 (simulator: s = 1)."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "EAX = 0x40000000, EBX = 0x8, ECX = 0x1, EDX = 0x8. What are EAX and EDX after `mul %edx`?"
    ],
    "options": [
     "eax = 0, edx = 2",
     "eax = 32, edx = 0",
     "eax = 32, edx = 2",
     "eax = 2, edx = 0"
    ],
    "answer": 0,
    "explain": [
     "EDX:EAX = 0x40000000 · 8 = 2^33 = 0x2_00000000: EDX = 2, EAX = 0."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "mc",
    "q": [
     "EDX = 0, EAX = 47, EBX = 15. What are EAX and EDX after `div %ebx`?"
    ],
    "options": [
     "eax = 3, edx = 2",
     "eax = 3, edx = 0",
     "eax = 2, edx = 0",
     "eax = 2, edx = 3"
    ],
    "answer": 0,
    "explain": [
     "47 = 3·15 + 2: quotient in EAX, remainder in EDX."
    ]
   },
   {
    "id": "4",
    "points": 1,
    "type": "mc",
    "q": [
     "What value is stored at the end in ECX (at the `exit` label)?"
    ],
    "code": ".data\nx: .long 0x80000000\ny: .long 0x70000000\n.text\n.global main\nmain:\n    mov x, %eax\n    cmp y, %eax\n    jge label\n    mov $5, %ecx\n    jmp exit\n\nlabel:\n    mov $6, %ecx\n\nexit:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "5",
     "6"
    ],
    "answer": 0,
    "explain": [
     "`jge` is a signed jump: 0x80000000 is −2^31, smaller than 0x70000000, so no jump: ECX = 5 (simulator: ECX = 5)."
    ]
   },
   {
    "id": "5",
    "points": 2,
    "type": "value",
    "q": [
     "What value do we get with these debugger commands: `b et_exit`, `run`, `i r ebx`?"
    ],
    "code": ".data\n.text\n.global main\nmain:\n    mov $3, %eax\n    shl $2, %eax\n    mov $2, %ebx\n    mul %ebx\n    mov $0, %edx\n    mov $8, %ebx\n    div %ebx\n    sub %eax, %ebx\n\net_exit:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r ebx",
    "fields": [
     {
      "label": "EBX",
      "answer": "5",
      "base": "dec",
      "reg": "ebx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "Options were 5, 2, 3, 8. EAX = 3 << 2 = 12; ·2 = 24; /8 = 3; EBX = 8 − 3 = 5."
    ]
   },
   {
    "id": "6",
    "points": 2,
    "type": "mc",
    "q": [
     "In what order does execution pass through the labels?"
    ],
    "code": ".data\n.text\n.global main\nmain:\n    mov $1, %eax\n    mov $2, %ebx\n    mov $3, %ecx\n    mov $4, %edx\n    cmp %ebx, %eax\n    je etx\n\nety:\n    cmp %ecx, %edx\n    jg etz\n    jmp ett\n\netx:\n    jmp ety\n\netz:\n    mov %ebx, %edx\n    jmp ety\n\nett:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "ety, etz, ety, ett",
     "etx, ety, etz, ety, ett",
     "etx, ety, ett",
     "ety, etx, etz, ett"
    ],
    "answer": 0,
    "explain": [
     "EAX ≠ EBX, so no jump to etx: execution falls into ety. EDX = 4 > ECX = 3 → etz, which sets EDX = 2 and jumps back to ety; now 2 > 3 is false → ett (traced in the simulator)."
    ]
   }
  ]
 },
 {
  "id": "quiz-3.2",
  "title": "Lab quiz 3.2 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 3.2.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "Google Forms quiz given after lab 3 (mul/div, comparisons and jumps, loop). The PDF is one student's submitted form; the answers below were worked out and checked in the simulator, not copied from the checked boxes.",
   "Multiple-answer (checkbox) questions are given as self-graded text questions with the full answer.",
   "Two programs in the original form contain errors that stop them from assembling (`.test`, `divl $3`); the questions note them and use the obvious fix."
  ],
  "questions": [
   {
    "id": "1",
    "points": 1,
    "type": "value",
    "q": [
     "What are the values of eax and edx when execution reaches `label`?",
     "*(Options: eax = 0x2aaaaaad, edx = 0x3 · eax = 0x2, edx = 0x5 · eax = 0x5, edx = 0x2 · eax = 0x3, edx = 0x2aaaaaad.)*"
    ],
    "code": ".data\n    x: .long 17\n    y: .long 6\n.text                      # the original says .test (a typo that does not assemble)\n.global main\nmain:\n    mov $1, %edx\n    mov x, %eax\n    jmp et\n    mov $0, %edx\net:\n    divl y\nlabel:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "gdb": "b label; run; i r eax edx",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x2aaaaaad",
      "base": "hex",
      "reg": "eax",
      "at": "label"
     },
     {
      "label": "EDX",
      "answer": "0x3",
      "base": "hex",
      "reg": "edx",
      "at": "label"
     }
    ],
    "explain": [
     "`jmp et` skips `mov $0, %edx`, so EDX is still 1: EDX:EAX = 2^32 + 17 = 4294967313. Divided by 6: quotient 715827885 = 0x2aaaaaad, remainder 3.",
     "The original program writes `.test` instead of `.text` — real `as` rejects it (\"unknown pseudo-op\"), as does the simulator."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "EAX = 0x80000000, EBX = 0x8, ECX = 0x1, EDX = 0x4. What are EAX and EDX after `mul %ebx`?"
    ],
    "options": [
     "eax = 0, edx = 4",
     "eax = 32, edx = 0",
     "eax = 32, edx = 4",
     "eax = 4, edx = 0"
    ],
    "answer": 0,
    "explain": [
     "2^31 · 8 = 2^34 = 0x4_00000000: EDX = 4, EAX = 0 (the old EDX does not matter for mul)."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "mc",
    "q": [
     "EDX = 0, EAX = 37, EBX = 15. What are EAX and EDX after `div %ebx`?"
    ],
    "options": [
     "eax = 7, edx = 2",
     "eax = 7, edx = 0",
     "eax = 2, edx = 0",
     "eax = 2, edx = 7"
    ],
    "answer": 3,
    "explain": [
     "37 = 2·15 + 7: EAX = 2 (quotient), EDX = 7 (remainder)."
    ]
   },
   {
    "id": "4",
    "points": 2,
    "type": "mc",
    "q": [
     "What value is stored in `z` when we reach the label `final`?"
    ],
    "code": ".data\nx: .long 17\ny: .long 6\nx1: .long 5\ny1: .long 9\nz: .space 4\n.text\n.global main\nmain:\n    mov x, %eax\n    mov y, %ebx\n\n    cmp %eax, %ebx\n    jge et1\n\n    mov x1, %eax\n    cmp %eax, %ebx\n    jle et\n\n    mov x, %ebx\n    sub %eax, %ebx\n    jmp final\n\net:\n    add %eax, %ebx\n    jmp final\n\net1:\n    mov x1, %eax\n    mov y1, %ebx\n    cmp %eax, %ebx\n    jge et2\n    add %eax, %ebx\n    jmp final\n\net2:\n    sub %eax, %ebx\n\nfinal:\n    mov %ebx, z\n\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "4",
     "1",
     "12",
     "23"
    ],
    "answer": 2,
    "explain": [
     "cmp %eax, %ebx compares EBX with EAX: 6 ≥ 17 is false. EAX = x1 = 5; 6 ≤ 5 is false. EBX = x = 17, minus 5 = 12 → z = 12 (simulator: z = 12)."
    ]
   },
   {
    "id": "5",
    "points": 2,
    "type": "mc",
    "q": [
     "In what order does execution pass through the labels?"
    ],
    "code": ".data\n.text\n.global main\nmain:\n    jmp etb\neto:\n    jmp etd\neth:\n    jmp eto\netb:\n    jmp eth\netd:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "etb, eth, eto, etd",
     "eth, etb, etd, eto",
     "eto, eth, etb, etd",
     "etb, eto, eth, etd"
    ],
    "answer": 0,
    "explain": [
     "main jumps to etb, etb to eth, eth to eto, eto to etd (traced in the simulator)."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "mc",
    "q": [
     "How many times is the `loop` instruction executed?"
    ],
    "code": ".data\nx: .long 5\ny: .long 5\ns: .long 0\n.text\n.global main\nmain:\n    mov x, %ecx\n    sub y, %ecx\n\net:\n    add %ecx, s\n    loop et\nexit:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "0x1",
     "0x0",
     "0x5",
     "0xffffffff",
     "it is an infinite loop"
    ],
    "answer": 3,
    "explain": [
     "ECX = 5 − 5 = 0 before the loop. `loop` first decrements ECX (0 → 0xffffffff) and only then tests it, so it does not stop: it runs until ECX wraps back to 0.",
     "Precisely, `loop` executes 2^32 = 0x100000000 times (the last one falls through); 0xffffffff is the intended answer (\"about 2^32 times, not 0 and not infinite\") — it counts the jumps back, which are 0xffffffff.",
     "The simulator stops this program at its 2-million-instruction limit, with ECX still counting down — it is long, not infinite."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "mc",
    "q": [
     "What value do we get with these debugger commands: `b et_exit`, `run`, `i r edx`? The original program is:",
     "    main:",
     "        mov $2, %eax",
     "        mov $3, %ebx",
     "        add %eax, %ebx",
     "        mul %ebx",
     "        mov $0, %edx",
     "        divl $3",
     "        add %eax, %edx",
     "    et_exit:",
     "        mov $1, %eax",
     "        mov $0, %ebx",
     "        int $0x80",
     "*(div has no immediate form, so `divl $3` does not assemble; the runnable version below puts 3 in %ecx.)*"
    ],
    "code": ".data\n.text\n.global main\nmain:\n    mov $2, %eax\n    mov $3, %ebx\n    add %eax, %ebx\n    mul %ebx\n    mov $0, %edx\n    movl $3, %ecx          # the original has divl $3, which does not assemble\n    divl %ecx\n    add %eax, %edx\net_exit:\n    mov $1, %eax\n    mov $0, %ebx\n    int $0x80",
    "options": [
     "0x1",
     "0x4",
     "0x0",
     "0x3"
    ],
    "answer": 1,
    "explain": [
     "EBX = 5, EAX = 2·5 = 10, EDX = 0. 10 / 3: EAX = 3, EDX = 1. EDX = 1 + 3 = 4 (simulator, fixed program: EDX = 4)."
    ]
   }
  ]
 },
 {
  "id": "quiz-4.1",
  "title": "Lab quiz 4.1 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 4.1.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "A Google Forms quiz from the lab (2022/2023). The option marked in the PDF is used as the official answer; every program was re-run in the simulator.",
   "Topic: arrays, addressing modes, strings and the write system call. The first page of the form (title) is not in the PDF."
  ],
  "questions": [
   {
    "id": "1",
    "points": 1,
    "type": "mc",
    "code": ".data\n    v: .space 20\n    n: .long 5\n.text\n.global main\nmain:\n    lea v, %edi\n    mov $11, %edx\n    mov $0, %ecx\net_loop:\n    cmp n, %ecx\n    jg et_exit\n    mov %edx, (%edi, %ecx, 4)\n    inc %ecx\n    inc %edx\n    jmp et_loop\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What values will be stored in `v` when execution reaches the label `et_exit`?"
    ],
    "options": [
     "11, 12, 13, 14, 15, 16",
     "11, 12, 13, 14, 15",
     "11, 12, ..., 27",
     "0, 1, 2, 3, 4, 5",
     "Execution never reaches et_exit, the loop is infinite."
    ],
    "answer": 2,
    "explain": [
     "The loop runs while ecx ≤ n (it exits only on `jg`), so it also writes v[5]. But `v` has only 20 bytes = 5 longs, and `n` comes right after it: v[5] IS `n`. Writing 16 there changes n to 16.",
     "Now the loop continues up to ecx = 16, writing 17…27 past the end of v. Memory from `v` on holds 11, 12, …, 27 (n = 16).",
     "Simulator: at et_exit, n = 16 and the 17 longs starting at v are 11…27."
    ]
   },
   {
    "id": "2",
    "points": 2,
    "type": "mc",
    "code": ".data\n    x: .long 1, 3, 6, 7, 9\n    n1: .long 5\n    n2: .long 10\n    c: .long 0x64636261\n    s: .space 11\n.text\n.global main\nmain:\n    mov $s, %edi\n    mov $x, %esi\n    movb c, %al\n    mov $0, %ecx\n\net_loop1:\n    cmp n2, %ecx\n    je et_exit_loop1\n    mov %al, (%edi, %ecx, 1)\n    inc %ecx\n    jmp et_loop1\n\net_exit_loop1:\n    mov $c, %eax\n    movb 1(%eax), %al\n    mov $0, %ecx\net_loop2:\n    cmp n1, %ecx\n    je et_exit\n    mov (%esi, %ecx, 4), %ebx\n    mov %al, (%edi, %ebx, 1)\n    inc %ecx\n    jmp et_loop2\n\net_exit:\n    mov $10, %ecx\n    movb $0, (%edi, %ecx, 1)\n    mov $4, %eax\n    mov $1, %ebx\n    mov $s, %ecx\n    mov $11, %edx\n    int $0x80\n\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What is printed on the screen?"
    ],
    "options": [
     "ababaabbab",
     "61, 61, 61, 61, 61, 61, 61, 61, 61, 61",
     "aaaaaaaaaa",
     "bbbbbaaaaa"
    ],
    "answer": 0,
    "explain": [
     "`movb c, %al` takes the lowest byte of 0x64636261 (little endian) = 0x61 = 'a'; the first loop fills s[0..9] with 'a'.",
     "`movb 1(%eax), %al` with eax = $c reads the second byte, 0x62 = 'b'. The second loop writes 'b' at the indices stored in x: 1, 3, 6, 7, 9.",
     "s = a b a b a a b b a b, then a null byte at s[10]; write prints 11 bytes (the last one is invisible). Simulator stdout: \"ababaabbab\\0\"."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "mc",
    "code": ".data\n    n: .long 3\n    s: .asciz \"abc\"\n.text\n.global main\nmain:\n    mov $s, %edi\n    mov $0, %ecx\net_loop:\n    cmp n, %ecx\n    je et_exit\n    mov (%edi, %ecx, 1), %al\n    sub $'a', %al\n    add $'A', %al\n    mov %al, (%edi, %ecx, 1)\n    inc %ecx\n    jmp et_loop\n\net_exit:\n    mov $4, %eax\n    mov $1, %ebx\n    mov $s, %ecx\n    mov $4, %edx\n    int $0x80\n\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What is printed on the screen?"
    ],
    "options": [
     "abc",
     "Abc",
     "ABC",
     "Abc + a residual value"
    ],
    "answer": 2,
    "explain": [
     "Each of the n = 3 characters is converted: c − 'a' + 'A' turns a lowercase letter into uppercase.",
     "write prints 4 bytes: \"ABC\" plus the terminating null byte of .asciz, which is not visible. Simulator stdout: \"ABC\\0\"."
    ]
   },
   {
    "id": "4",
    "points": 1,
    "type": "mc",
    "code": ".data\n    n: .long 3\n    s: .byte 'a', 'b', 'c'\n    t: .byte 'd', 'e', 'f'\n    u: .space 4\n.text\n.global main\nmain:\n    mov $0, %ecx\net_loop:\n    cmp n, %ecx\n    je et_exit\n    mov $0, %edx\n    sub %ecx, %edx\n    mov t(, %edx, 1), %al\n    mov %al, u(, %ecx, 1)\n    inc %ecx\n    jmp et_loop\n\net_exit:\n    movb $0, u(, %ecx, 1)\n\n    mov $4, %eax\n    mov $1, %ebx\n    mov $u, %ecx\n    mov $4, %edx\n    int $0x80\n\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What is printed on the screen?"
    ],
    "options": [
     "def",
     "abc",
     "cba",
     "dcb"
    ],
    "answer": 3,
    "explain": [
     "edx = 0 − ecx = −ecx, so the loop copies t[0], t[−1], t[−2] into u[0], u[1], u[2].",
     "t[0] = 'd'; t[−1] and t[−2] are the bytes just BEFORE t, i.e. s[2] = 'c' and s[1] = 'b' (s and t are adjacent in .data). Negative indices are legal: they just read the previous bytes.",
     "u = \"dcb\" + null byte. Simulator stdout: \"dcb\\0\"."
    ]
   },
   {
    "id": "5",
    "points": 2,
    "type": "mc",
    "code": ".data\n    n: .long 4\n    v: .long 0x01020304, 0x05060708, 0x090a0b0c, 0x0d0e0f10\n.text\n.global main\nmain:\n    mov $v, %esi\n    mov $1, %ecx\n    mov (%esi, %ecx, 4), %eax\n    add $4, %esi\n    movb (%esi, %ecx, 4), %al\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax",
    "q": [
     "Consider the following program. What value do we get if we run these debugger commands?",
     "    b et_exit",
     "    run",
     "    i r eax"
    ],
    "options": [
     "0x0506070c",
     "0x090a0b0c",
     "0x05060704",
     "0x090a0b08"
    ],
    "answer": 0,
    "explain": [
     "`mov (%esi,%ecx,4), %eax` with ecx = 1 loads v[1] = 0x05060708.",
     "After `add $4, %esi`, (%esi,%ecx,4) is v[2] = 0x090a0b0c; `movb` loads only its lowest byte (little endian: the byte at the lowest address) 0x0c into AL. The upper 3 bytes of EAX stay 0x050607.",
     "EAX = 0x0506070c (checked in the simulator)."
    ]
   },
   {
    "id": "6",
    "points": 2,
    "type": "mc",
    "code": ".data\n    n: .long 4\n    v: .long 0x01020304, 0x05060708, 0x090a0b0c, 0x0d0e0f10\n.text\n.global main\nmain:\n    mov $v, %esi\n    mov $2, %ecx\n    mov -8(%esi, %ecx, 4), %eax\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax",
    "q": [
     "Consider the following program. What value do we get if we run these debugger commands?",
     "    b et_exit",
     "    run",
     "    i r eax"
    ],
    "options": [
     "0x01020304",
     "0x090a0b0c",
     "0x05060708",
     "Execution does not reach et_exit, a memory access error occurs"
    ],
    "answer": 0,
    "explain": [
     "Address = esi + 4·ecx − 8 = v + 8 − 8 = v, so EAX = v[0] = 0x01020304 (checked in the simulator). A negative displacement is perfectly fine."
    ]
   }
  ]
 },
 {
  "id": "quiz-4.2",
  "title": "Lab quiz 4.2 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 4.2.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "A Google Forms quiz from the lab (2022/2023). The option marked in the PDF is used as the official answer; every program was re-run in the simulator.",
   "Topic: arrays, strings, shifts and the write system call. The first page of the form (title) is not in the PDF."
  ],
  "questions": [
   {
    "id": "1",
    "points": 2,
    "type": "mc",
    "code": ".data\n    n: .long 9\n    s: .asciz \"a1C95dBx3\"\n    t: .space 10\n.text\n.global main\nmain:\n    mov $s, %esi\n    mov $t, %edi\n    mov $0, %ecx\n    mov $0, %edx\net_loop:\n    cmp n, %ecx\n    je et_exit\n    mov (%esi, %ecx, 1), %al\n    cmp $'0', %al\n    jl et2\n    cmp $'9', %al\n    jg et2\n    mov %al, (%edi, %edx, 1)\n    inc %edx\net2:\n    inc %ecx\n    jmp et_loop\n\net_exit:\n    movb $0, (%edi, %edx, 1)\n    inc %edx\n\n    mov $4, %eax\n    mov $1, %ebx\n    mov $t, %ecx\n    int $0x80\n\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What is printed on the screen?"
    ],
    "options": [
     "aCdBx",
     "a1C95dBx3",
     "1953",
     "1C95dB3"
    ],
    "answer": 2,
    "explain": [
     "The loop copies into t only the characters between '0' and '9': 1, 9, 5, 3. Then a null byte is added and EDX = 5.",
     "The write call never sets EDX explicitly: it uses the counter left in EDX (5), so it prints \"1953\" plus the null byte. Simulator stdout: \"1953\\0\"."
    ]
   },
   {
    "id": "2",
    "points": 2,
    "type": "mc",
    "code": ".data\n    x: .long 4, 2, 1, 5, 6\n    n: .long 5\n.text\n.global main\nmain:\n    mov $x, %esi\n    mov $0, %eax\net_loop:\n    cmp n, %eax\n    je et_exit\n    mov (%esi, %eax, 4), %ecx\n    mov $1, %ebx\n    sal %cl, %ebx\n    mov %ebx, (%esi, %eax, 4)\n    inc %eax\n    jmp et_loop\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What values will be stored in `x` when execution reaches the label `et_exit`?"
    ],
    "options": [
     "16, 4, 2, 32, 64",
     "0, 0, 0, 0, 0",
     "16, 4, 1, 25, 36",
     "1, 2, 3, 4, 5"
    ],
    "answer": 0,
    "explain": [
     "Each element is replaced by 1 << x[i] (`sal %cl, %ebx` shifts by CL): 2^4, 2^2, 2^1, 2^5, 2^6 = 16, 4, 2, 32, 64 (checked in the simulator)."
    ]
   },
   {
    "id": "3",
    "points": 1,
    "type": "mc",
    "code": ".data\n    v: .long 15, 21, 30, 16, 18\n    n: .long 4\n.text\n.global main\nmain:\n    mov $n, %esi\n    mov $0, %eax\n    sub n, %eax\n    mov $0, %ecx\n\net_loop:\n    cmp %eax, %ecx\n    je et_exit\n    mov (%esi, %ecx, 4), %ebx\net:\n    dec %ecx\n    jmp et_loop\n\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "Consider the following program. What values will be found in register `%ebx` each time execution passes the label `et`?"
    ],
    "options": [
     "4, 18, 16, 30",
     "18, 16, 30, 21",
     "15, 21, 30, 16",
     "15, 21, 30, 16, 18"
    ],
    "answer": 0,
    "explain": [
     "Careful: `mov $n, %esi` puts the address of **n**, not of v, in ESI. EAX = 0 − 4 = −4, and ECX goes 0, −1, −2, −3 (it is decremented) until it equals −4.",
     "So EBX reads n[0] = 4, then the longs just before n: v[4] = 18, v[3] = 16, v[2] = 30.",
     "Simulator, EBX at each stop at `et`: 4, 18, 16, 30."
    ]
   },
   {
    "id": "4",
    "points": 2,
    "type": "mc",
    "code": ".data\n    v: .space 24\n    n: .long 5\n.text\n.global main\nmain:\n    lea v, %edi\n    mov $11, %edx\n    mov $0, %ecx\net_loop:\n    cmp n, %ecx\n    jg et_exit\n    mov %edx, (%edi, %ecx, 4)\n    inc %ecx\n    inc %edx\n    jmp et_loop\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What values will be stored in `v` when execution reaches the label `et_exit`?"
    ],
    "options": [
     "11, 12, 13, 14, 15, 16",
     "11, 12, 13, 14, 15",
     "0, 1, 2, 3, 4, 5",
     "0, 1, 2, 3, 4, 5, 6",
     "Execution never reaches et_exit, the loop is infinite."
    ],
    "answer": 0,
    "explain": [
     "The loop writes v[0..5] (ecx = 0..5, it stops when ecx > n = 5). This time v has 24 bytes = 6 longs, so v[5] fits and n is not overwritten.",
     "v = 11, 12, 13, 14, 15, 16 (checked in the simulator; compare with quiz 4.1, where `.space 20` made the loop overwrite n)."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "mc",
    "code": ".data\n    v: .long 0x01020304, 0x05060708, 0x090a0b0c\n.text\n.global main\nmain:\n    mov $v, %esi\n    mov $2, %ecx\n    mov (%esi, %ecx, 1), %eax\n    mov %eax, 4(%esi, %ecx, 1)\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; x/3x &v",
    "q": [
     "Consider the following program. What value will the middle element of the array have if we run these debugger commands?",
     "    b et_exit",
     "    run",
     "    x/3x &v"
    ],
    "options": [
     "0x01020708",
     "0x05060708",
     "0x090a0b0c",
     "0x0506070c"
    ],
    "answer": 0,
    "explain": [
     "In memory (little endian) v is the bytes 04 03 02 01 | 08 07 06 05 | 0c 0b 0a 09.",
     "`mov (%esi,%ecx,1), %eax` with ecx = 2 reads 4 bytes from v+2: 02 01 08 07 → EAX = 0x07080102. It is written back at v+6: bytes 6..9 become 02 01 08 07.",
     "Middle element = bytes 4..7 = 08 07 02 01 = 0x01020708 (simulator: v = 0x01020304, 0x01020708, 0x090a0708)."
    ]
   },
   {
    "id": "6",
    "points": 2,
    "type": "mc",
    "code": ".data\n    v: .long 15, 21, 30, 16, 18, 12\n    n: .long 6\n    s: .long 0\n.text\n.global main\nmain:\n    mov $v, %esi\n    mov n, %eax\n    shr $1, %eax\n    mov $0, %ecx\n\net_loop:\n    cmp %eax, %ecx\n    jge et_exit\n    mov 0(%esi), %ebx\n    add %ebx, s\n    add $8, %esi\n    inc %ecx\n    jmp et_loop\n\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What value will be stored in `s` when execution reaches the label `et_exit`?"
    ],
    "options": [
     "63",
     "23",
     "129",
     "66"
    ],
    "answer": 0,
    "explain": [
     "EAX = n >> 1 = 3 iterations, and ESI advances by 8 bytes = 2 elements each time: s = v[0] + v[2] + v[4] = 15 + 30 + 18 = 63 (checked in the simulator)."
    ]
   }
  ]
 },
 {
  "id": "quiz-4.3",
  "title": "Lab quiz 4.3 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 4.3.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "A Google Forms quiz from the lab (2022/2023). The option marked in the PDF is used as the official answer; every program was re-run in the simulator.",
   "Topic: arrays, loops, div/mul and printf. Two of the questions were checkbox questions in the form (several answers allowed)."
  ],
  "questions": [
   {
    "id": "1",
    "points": 2,
    "type": "mc",
    "code": ".data\n    v: .long 15, 21, 30, 16, 18, 12\n    n: .long 6\n    s: .long 0\n.text\n.global main\nmain:\n    mov $v, %esi\n    mov n, %eax\n    shr $1, %eax\n    mov $0, %ecx\n\net_loop:\n    cmp %eax, %ecx\n    jge et_exit\n    mov 0(%esi), %ebx\n    add %ebx, s\n    add $8, %esi\n    inc %ecx\n    jmp et_loop\n\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What value will be stored in the variable `s` when execution reaches `et_exit`?"
    ],
    "options": [
     "63",
     "23",
     "129",
     "66"
    ],
    "answer": 0,
    "explain": [
     "Same program as quiz 4.2: 3 iterations, ESI moves by 8 bytes (2 elements): s = 15 + 30 + 18 = 63 (checked in the simulator)."
    ]
   },
   {
    "id": "2",
    "points": 2,
    "type": "mc",
    "code": ".data\n    x1: .long 5\n    x2: .long 12\n    x3: .long 27\n    n: .long 3\n    s: .long 0\n    formatPrintf: .asciz \"%d\\n\"\n.text\n\n.global main\n\nmain:\n    movl $x1, %edi\n    movl $0, %ecx\net_loop:\n    cmp n, %ecx\n    je et_exit\n\n    movl (%edi, %ecx, 4), %eax\n    addl %eax, s\n\n    incl %ecx\n    jmp et_loop\net_exit:\n    push s\n    push $formatPrintf\n    call printf\n    pop %ebx\n    pop %ebx\n\n    movl $1, %eax\n    movl $0, %ebx\n    int $0x80",
    "q": [
     "Consider the following program. Is it written correctly? If yes, why; if not, why not?",
     "*(A checkbox question in the form; only one option was marked.)*"
    ],
    "options": [
     "It is not correct, because it uses x1 as an array, while x1 is only a variable",
     "It is not correct, because n should be 1, since the array x1 has only one element",
     "It is correct, because x1 is just an address, like the name of an array",
     "It is correct, but it will not work as expected - it runs, but the instructions have no specific logic",
     "It is not correct, because we access memory we have no rights to"
    ],
    "answer": 2,
    "explain": [
     "A label is only an address. x1, x2, x3 are consecutive .long values in .data, so (%edi,%ecx,4) with EDI = $x1 reads 5, 12, 27 exactly like an array.",
     "s = 44 and printf prints it. Simulator stdout: \"44\\n\" (the \\n flushes the line before the exit system call)."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "text",
    "code": ".data\n    x: .long 27510\n    y: .long 0\n    formatStr: .asciz \"%d\\n\"\n.text\n.global main\nmain:\n    movl $0, %ecx\n    movl $10, %edi\net_while:\n    cmp x, %ecx\n    je et_exit\n\n    movl x, %eax\n    movl $0, %edx\n    div %edi\n\n    movl %eax, x\n    movl %edx, %esi\n\n    movl y, %eax\n    mul %edi\n\n    add %esi, %eax\n    movl %eax, y\n    jmp et_while\n\net_exit:\n    push y\n    push $formatStr\n    call printf\n    popl %ebx\n    popl %ebx\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "q": [
     "Consider the code below. Knowing that `y` is a `.long 0` declared in `.data` (and formatStr is \"%d\\n\"), which of the following can be the initial value of `x`, if printf prints 1572 to STDOUT? *(Checkbox question: choose all that apply.)*",
     "- 1572",
     "- 15720",
     "- 275100",
     "- −1572",
     "- 1024",
     "- 216",
     "- 83412",
     "- 972250",
     "- 27510"
    ],
    "answer": [
     "**275100** and **27510**.",
     "The loop takes the last digit of x (x mod 10), divides x by 10 and builds y = y·10 + digit: it reverses the digits of x. Trailing zeros of x become leading zeros of y and disappear.",
     "275100 → 001572 = 1572, 27510 → 01572 = 1572. 1572 and 15720 give 2751; the others give 4201, 612, 21438, 52279; −1572 is treated as unsigned 4294965724 by `div` and gives garbage (the simulator prints −19272372)."
    ],
    "explain": [
     "Checked by running the program in the simulator with each value of x."
    ]
   },
   {
    "id": "4",
    "points": 2,
    "type": "mc",
    "code": ".data\n    v: .space 20\n    n: .long 5\n.text\n.global main\nmain:\n    lea v, %edi\n    mov $11, %edx\n    mov $0, %ecx\net_loop:\n    cmp n, %ecx\n    jg et_exit\n    mov %edx, (%edi, %ecx, 4)\n    inc %ecx\n    inc %edx\n    jmp et_loop\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "What values will be stored in `v` when execution reaches the label `et_exit`?",
     "*(A checkbox question in the form; only one option was marked.)*"
    ],
    "options": [
     "from 11 to 16",
     "from 11 to 15",
     "from 11 to 27",
     "from 0 to 5",
     "Execution never reaches et_exit, the loop is infinite."
    ],
    "answer": 2,
    "explain": [
     "Same trap as quiz 4.1: `.space 20` holds only v[0..4]; the write to v[5] lands on n and changes it to 16, so the loop keeps going until ecx = 16.",
     "Memory from v on holds 11 … 27 (checked in the simulator: n = 16 at et_exit). (The original uses `movl $v, %edi` instead of `lea v, %edi`, which is the same thing.)"
    ]
   },
   {
    "id": "5",
    "points": 2,
    "type": "mc",
    "code": ".data\n    n: .long 4\n    v: .long 0x01020304, 0x05060708, 0x090a0b0c, 0x0d0e0f10\n.text\n.global main\nmain:\n    mov $v, %esi\n    mov $2, %ecx\n    mov -8(%esi, %ecx, 4), %eax\net_exit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax",
    "q": [
     "Consider the following program. What value do we get if we run these debugger commands?",
     "    b et_exit",
     "    run",
     "    i r eax"
    ],
    "options": [
     "0x01020304",
     "0x090a0b0c",
     "0x05060708",
     "Execution does not reach et_exit, a memory access error occurs"
    ],
    "answer": 0,
    "explain": [
     "−8(%esi,%ecx,4) = v + 8 − 8 = v: EAX = v[0] = 0x01020304 (checked in the simulator)."
    ]
   }
  ]
 },
 {
  "id": "quiz-6.1",
  "title": "Lab quiz 6.1 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 6.1.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "A Google Forms quiz from the lab (2022/2023). The option marked in the PDF is used as the official answer; every program was re-run in the simulator.",
   "Topic: procedures, the stack and the cdecl convention. Quiz 6.2 is a variant of the same quiz with different values."
  ],
  "questions": [
   {
    "id": "1",
    "points": 2,
    "type": "mc",
    "q": [
     "Which address will be pushed on the stack when the `call` is executed? (gdb shows:)",
     "    0x565561a5 <proc1+8>:   pop  ebp",
     "    0x565561a6 <proc1+9>:   ret",
     "    0x565561a7 <main>:      mov  eax,ds:0x56559008",
     "=> 0x565561ac <main+5>:    call 0x5655619d <proc1>",
     "    0x565561b1 <main+10>:   add  eax,DWORD PTR ds:0x56559008",
     "    0x565561b7 <main+16>:   mov  eax,0x1"
    ],
    "options": [
     "the address <proc1>",
     "the address <proc1+9>",
     "the address <main+5>",
     "the address <main+10>"
    ],
    "answer": 3,
    "explain": [
     "`call` pushes the return address = the address of the instruction AFTER the call (main+10 = 0x565561b1), then jumps to proc1. `ret` later pops it."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "In procedure `proc` we declare a local variable `long t[100]`. How do we free the stack so that the space allocated for `t` is removed?"
    ],
    "options": [
     "addl $400, %esp",
     "addl $100, %esp",
     "subl $100, %esp",
     "popl $v"
    ],
    "answer": 0,
    "explain": [
     "100 longs × 4 bytes = 400 bytes. The space was reserved with `subl $400, %esp` (the stack grows down), so it is freed with `addl $400, %esp`."
    ]
   },
   {
    "id": "3",
    "points": 1,
    "type": "mc",
    "q": [
     "Given the global variables",
     "    .data",
     "    x: .long 5",
     "    v: .long 1,2,3,4,5",
     "which pushes does the call `proc(x, v[0])` produce?"
    ],
    "options": [
     "pushl v; pushl x;",
     "pushl $v; pushl x;",
     "pushl x; pushl $v;",
     "pushl x; pushl v;"
    ],
    "answer": 0,
    "explain": [
     "Arguments are pushed right to left: first v[0], then x. Both are values: `pushl v` pushes the long at address v (= v[0] = 1); `pushl $v` would push the address."
    ]
   },
   {
    "id": "4",
    "points": 2,
    "type": "mc",
    "code": ".text\n.global main\nmain:\n    pushl $5\n    pushl $3\n    pushl $0\n    movl %esp, %ebp\n    pushl $1\n    pushl $4\n    pushl $7\n    movl 8(%ebp), %eax\n    movl -4(%ebp), %ebx\n    movl 4(%ebp), %ecx\n    movl -8(%ebp), %edx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "q": [
     "The stack looks like this (higher addresses at the top; the stack grows downward):",
     "    5",
     "    3",
     "    0   <- ebp",
     "    1",
     "    4",
     "    7   <- esp",
     "How is 5 accessed relative to `%ebp`? And 1?"
    ],
    "options": [
     "0(%ebp), 8(%ebp)",
     "4(%ebp), -8(%ebp)",
     "8(%ebp), -4(%ebp)",
     "16(%ebp), 4(%ebp)"
    ],
    "answer": 2,
    "explain": [
     "Each slot is 4 bytes. 5 is two slots above ebp: 8(%ebp). 1 is one slot below: -4(%ebp).",
     "The attached program builds this stack; in the simulator `movl 8(%ebp), %eax` gives 5 and `movl -4(%ebp), %ebx` gives 1."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "mc",
    "code": ".data\n    n: .long 3\n    v: .long 5, 9, 10\n    nr: .long 0\n.text\ndivizibil_cu_2:\n    pushl %ebp\n\n    movl 8(%ebp), %edi\n    addl 12(%ebp), %edi\n\n    movl %edi, %eax\n    movl $0, %edx\n    movl $2, %ebx\n    divl %ebx\n\n    popl %ebp\n    ret\n\n.global main\nmain:\n\n    mov $1, %edx\n    lea v, %esi\n\n    subl $1, n\n\nloop:\n    cmp n, %edx\n    jg exit\n    movl (%esi, %edx, 4), %eax\n    movl -4(%esi, %edx, 4), %ebx\n\n    push %eax\n    push %ebx\n    call divizibil_cu_2\n    pop %ebx\n    pop %ebx\n\n    add %eax, nr\n\n    inc %edx\n    jmp loop\n\nexit:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "Questions 5–8 are about this program (the procedure should return 1 if the sum of its 2 arguments is odd and 0 otherwise; nr should count the consecutive pairs whose sum is odd).",
     "In general, 8(%ebp) and 12(%ebp) are the first and second argument of a procedure. Here, accessing the arguments causes a **Segmentation fault**. Which instruction is missing from the code?"
    ],
    "options": [
     "mov %ebp, %esp",
     "push %esp",
     "push %ebp",
     "mov %esp, %ebp"
    ],
    "answer": 3,
    "explain": [
     "The prologue is `pushl %ebp` + `movl %esp, %ebp`. Without the second, EBP still has main's value (0 here), so 8(%ebp) is address 8.",
     "Simulator: SIGSEGV reading 4 bytes at 0x8 in `movl 8(%ebp), %edi`."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "text",
    "q": [
     "Which **callee-saved** registers must be saved on the stack (in the procedure)? Choose one or more: %esi, %edi, %ebx, none."
    ],
    "answer": [
     "**%edi** and **%ebx**.",
     "The procedure overwrites EDI and EBX, which are callee-saved (with ESI and EBP), so it must push them at the start and pop them before `ret`. ESI is not modified by the procedure."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Which **caller-saved** registers must be saved on the stack so that at the label `exit` the variable `nr` holds the correct value? Choose one or more: eax, ecx, edx, none."
    ],
    "answer": [
     "**edx**.",
     "main uses EDX as the loop counter, and the procedure destroys it (`movl $0, %edx` and `divl` leave the remainder in EDX). EAX is the return value, ECX is not used.",
     "Simulator: with only `movl %esp, %ebp` added, EDX is reset by every call and the loop never ends. With the prologue, EDI/EBX saved in the procedure, EDX saved around the call and the remainder returned in EAX, nr = 1 for v = 5, 9, 10 (only 9+10 is odd)."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "mc",
    "q": [
     "Why is the value returned by the procedure not used correctly in this program?"
    ],
    "options": [
     "The value was not stored anywhere by the procedure",
     "%eax was not saved on the stack as a caller-saved register",
     "The returned value was altered after leaving the procedure, before being used",
     "The return is not done through the correct register"
    ],
    "answer": 3,
    "explain": [
     "The 0/1 result (sum mod 2) is the remainder, which `divl` leaves in EDX; EAX holds the quotient. By convention the return value must be in EAX (e.g. add `movl %edx, %eax` before `ret`)."
    ]
   }
  ]
 },
 {
  "id": "quiz-6.2",
  "title": "Lab quiz 6.2 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 6.2.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "A Google Forms quiz from the lab (2022/2023). The option marked in the PDF is used as the official answer; every program was re-run in the simulator.",
   "Topic: procedures, the stack and the cdecl convention (a variant of quiz 6.1)."
  ],
  "questions": [
   {
    "id": "1",
    "points": 2,
    "type": "mc",
    "q": [
     "Which address does `ret` jump to, knowing the stack looks like in the figure (gdb shows the top of the stack first)?",
     "    0000| 0xffffd048 --> 0x565561b1 (<main+10>: add eax,DWORD PTR ds:0x56559008)",
     "    0004| 0xffffd04c --> 0xf7deaee5 (<__libc_start_main+245>: add esp,0x10)",
     "    0008| 0xffffd050 --> 0x1",
     "    0012| 0xffffd054 --> 0xffffd0e4 --> 0xffffd2af (\"/home/ruxi/Desktop/Lab5/k1\")",
     "    0016| 0xffffd058 --> 0xffffd0ec --> 0xffffd2ca (\"SHELL=/bin/bash\")",
     "    0024| 0xffffd060 --> 0xf7fb3000 --> 0x1e6d6c",
     "    0028| 0xffffd064 --> 0xf7ffd000 --> 0x2bf24"
    ],
    "options": [
     "0xffffd048",
     "0x565561b1",
     "0xf7deaee5",
     "0xf7ffd000"
    ],
    "answer": 1,
    "explain": [
     "`ret` pops the value at the top of the stack (at ESP = 0xffffd048) and jumps there: 0x565561b1 = main+10. 0xffffd048 is the address of the slot, not its content."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "In procedure `proc` we declare a local variable `long v[100]`. How is it declared (allocated) on the stack?"
    ],
    "options": [
     "subl $400, %esp",
     "addl $100, %esp",
     "pushl $v",
     "pushl v"
    ],
    "answer": 0,
    "explain": [
     "100 × 4 = 400 bytes; the stack grows toward lower addresses, so we reserve with `subl $400, %esp`."
    ]
   },
   {
    "id": "3",
    "points": 1,
    "type": "mc",
    "q": [
     "Given the global variables",
     "    .data",
     "    v: .space 4",
     "    x: .long 1,2,3,4,5",
     "which pushes does the call `proc(x[0], &v)` produce?"
    ],
    "options": [
     "pushl $v; pushl x;",
     "pushl $v; pushl $x;",
     "pushl x; pushl $v;",
     "pushl $x; pushl $v;"
    ],
    "answer": 0,
    "explain": [
     "Right to left: first &v (`pushl $v`, the address), then x[0] (`pushl x`, the long at address x)."
    ]
   },
   {
    "id": "4",
    "points": 2,
    "type": "mc",
    "code": ".text\n.global main\nmain:\n    pushl $5\n    pushl $3\n    pushl $0\n    movl %esp, %ebp\n    pushl $1\n    pushl $4\n    pushl $7\n    movl 8(%ebp), %eax\n    movl -4(%ebp), %ebx\n    movl 4(%ebp), %ecx\n    movl -8(%ebp), %edx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "q": [
     "The stack looks like this (higher addresses at the top; the stack grows downward):",
     "    5",
     "    3",
     "    0   <- ebp",
     "    1",
     "    4",
     "    7   <- esp",
     "How is 3 accessed relative to `%ebp`? And 4?"
    ],
    "options": [
     "0(%ebp), 8(%ebp)",
     "4(%ebp), -8(%ebp)",
     "-4(%ebp), 8(%ebp)",
     "16(%ebp), 4(%ebp)"
    ],
    "answer": 1,
    "explain": [
     "3 is one slot above ebp: 4(%ebp); 4 is two slots below: -8(%ebp).",
     "Simulator, with the attached program: `movl 4(%ebp), %ecx` gives 3 and `movl -8(%ebp), %edx` gives 4."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "mc",
    "code": ".data\n    n: .long 3\n    v: .long 5, 9, 10\n    s: .space 4\n.text\n\nmedie:\n    movl 8(%ebp), %esi\n    addl 12(%ebp), %esi\n\n    movl %esi, %eax\n    movl $0, %edx\n    movl $2, %ecx\n    divl %ecx\n\n    ret\n\n.global main\nmain:\n\n    mov $0, %edx\n    mov $1, %ecx\n    lea v, %esi\n\n    subl $1, n\n\nloop:\n    cmp n, %ecx\n    jg exit\n    movl (%esi, %ecx, 4), %eax\n    movl -4(%esi, %ecx, 4), %ebx\n\n    push %eax\n    push %ebx\n    call medie\n    pop %eax\n    pop %eax\n\n    add %eax, %edx\n\n    inc %ecx\n    jmp loop\n\nexit:\n    mov %edx, s\n\nfinish:\n    mov $1, %eax\n    xor %ebx, %ebx\n    int $0x80",
    "q": [
     "Questions 5–8 are about this program (the procedure should return the integer average of its 2 arguments; s should be the sum of the averages of consecutive pairs).",
     "In general, 8(%ebp) and 12(%ebp) are the first and second argument of a procedure. Here, accessing the arguments causes a **Segmentation fault**. Why?"
    ],
    "options": [
     "The parameters were not pushed on the stack correctly",
     "The stack was not cleaned up",
     "The array elements are not accessed correctly",
     "%ebp was not moved into the current stack frame"
    ],
    "answer": 3,
    "explain": [
     "`medie` has no prologue (`pushl %ebp; movl %esp, %ebp`), so EBP is not the procedure's frame pointer (it is 0 here).",
     "Simulator: SIGSEGV reading 4 bytes at 0x8 in `movl 8(%ebp), %esi`."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "text",
    "q": [
     "Which **callee-saved** registers must be saved on the stack? Choose one or more: %ebx, %esi, %edi, %ebp."
    ],
    "answer": [
     "**%esi** and **%ebp**.",
     "The procedure overwrites ESI, and once the missing prologue is added it also changes EBP; both are callee-saved. It does not touch EBX or EDI."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Which **caller-saved** registers must be saved on the stack so that at the label `finish` the variable `s` holds the correct value? Choose one or more: %eax, %ecx, %edx, none."
    ],
    "answer": [
     "**%ecx** and **%edx**.",
     "main keeps the loop counter in ECX and the running sum in EDX; the procedure overwrites both (`movl $2, %ecx`, `movl $0, %edx` and `divl`).",
     "Simulator: with the prologue, ESI/EBP saved in `medie`, ECX and EDX pushed before the call and popped after it, and `addl $8, %esp` instead of the pops into EAX, s = 7 + 9 = 16."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "mc",
    "q": [
     "Why is the value returned by the procedure not used correctly in this program?"
    ],
    "options": [
     "The value was not stored anywhere by the procedure",
     "%eax was not saved on the stack as a caller-saved register",
     "The returned value was altered after leaving the procedure, before being used",
     "The return is not done through the correct register"
    ],
    "answer": 2,
    "explain": [
     "The quotient is correctly returned in EAX, but main cleans the arguments with `pop %eax; pop %eax`, which overwrites it before `add %eax, %edx`. Use `addl $8, %esp` (or pop into another register)."
    ]
   }
  ]
 },
 {
  "id": "quiz-6.3",
  "title": "Lab quiz 6.3 (Google Forms)",
  "kind": "past",
  "source": "Arhitectura Sistemelor de Calcul (ASC) - Test Laborator 6.3.pdf",
  "minutes": 20,
  "total": 10,
  "intro": [
   "A Google Forms quiz from the lab (2022/2023). The option marked in the PDF is used as the official answer; every program was re-run in the simulator.",
   "Topic: procedures, the stack and the cdecl convention."
  ],
  "questions": [
   {
    "id": "1",
    "points": 2,
    "type": "mc",
    "q": [
     "Which address will be pushed on the stack when the `call` is executed?",
     "    0x565561a7 <main>:    mov $15, %eax",
     "    0x565561ac <main+5>:  call proc1",
     "    0x565561b1 <main+10>: add $28, %ebx",
     "    0x565561b7 <main+16>: mov $0x1, %eax",
     "    0x565561bc <main+21>: xorl %ebx, %ebx"
    ],
    "options": [
     "the address <main+21>",
     "the address <main>",
     "the address <main+5>",
     "the address <main+10>"
    ],
    "answer": 3,
    "explain": [
     "The return address = the address of the instruction right after the call: main+10."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "mc",
    "q": [
     "In procedure `proc` we reserved space on the stack for an array `long w[50]`. How do we free the stack so that the space allocated for `w` is removed?"
    ],
    "options": [
     "popl $w",
     "addl $50, %esp",
     "subl $200, %esp",
     "addl $200, %esp"
    ],
    "answer": 3,
    "explain": [
     "50 × 4 = 200 bytes were reserved with `subl $200, %esp`; they are released with `addl $200, %esp`."
    ]
   },
   {
    "id": "3",
    "points": 1,
    "type": "mc",
    "q": [
     "Given the global variables",
     "    .data",
     "    x: .long 5",
     "    v: .long 1,2,3,4,5",
     "how must the arguments be pushed for a correct call `proc(&v, x)`?"
    ],
    "options": [
     "pushl x; pushl $v;",
     "pushl x; pushl v;",
     "pushl v; pushl x;",
     "pushl $v; pushl x;"
    ],
    "answer": 0,
    "explain": [
     "Right to left: first x (its value, `pushl x`), then &v (the address, `pushl $v`)."
    ]
   },
   {
    "id": "4",
    "points": 2,
    "type": "mc",
    "code": ".text\n.global main\nmain:\n    pushl $5\n    pushl $3\n    pushl $0\n    movl %esp, %ebp\n    pushl $1\n    pushl $4\n    pushl $7\n    movl 8(%ebp), %eax\n    movl -4(%ebp), %ebx\n    movl 4(%ebp), %ecx\n    movl -8(%ebp), %edx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "q": [
     "Consider this stack configuration (the top of the list is the top of the stack, lower addresses):",
     "    7   <- %esp",
     "    4",
     "    1",
     "    0   <- %ebp",
     "    3",
     "    5",
     "How is 5 accessed relative to `%ebp`? And 1?"
    ],
    "options": [
     "16(%ebp), 4(%ebp)",
     "0(%ebp), 8(%ebp)",
     "8(%ebp), -4(%ebp)",
     "4(%ebp), -8(%ebp)"
    ],
    "answer": 2,
    "explain": [
     "5 is two slots above EBP (higher addresses): 8(%ebp). 1 is one slot below: -4(%ebp). Simulator (attached program): 8(%ebp) = 5, -4(%ebp) = 1."
    ]
   },
   {
    "id": "5",
    "points": 2,
    "type": "text",
    "code": ".data\n    x: .long 1472\n    formatPrintf: .asciz \"%d\\n\"\n.text\n\n.global main\n\nmain:\n    pushl x\n    call suma_cifre\n    addl $4, %esp\n\n    pushl %eax\n    pushl $formatPrintf\n    call printf\n    addl $8, %esp\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n\nsuma_cifre:\n    pushl %ebp\n    movl %esp, %ebp\n\n    movl 8(%ebp), %eax\n\n    xorl %ecx, %ecx\n    movl $10, %ebx\nsuma_cifre_loop:\n    cmp $0, %eax\n    je suma_cifre_exit\n\n    xorl %edx, %edx\n    divl %ebx\n\n    addl %edx, %ecx\n    jmp suma_cifre_loop\n\nsuma_cifre_exit:\n    popl %ebp\n    ret",
    "q": [
     "Questions 5–6: the program below computes, using a procedure, the sum of the digits of a number, and prints it with printf.",
     "Which register(s) should also have been saved on the stack inside the procedure, to respect the procedure conventions? Choose one or more: %esi, none, %ebx, %edi."
    ],
    "answer": [
     "**%ebx**.",
     "`suma_cifre` overwrites EBX (`movl $10, %ebx`), and EBX is callee-saved: push it after the prologue and pop it before `popl %ebp`. ECX and EDX are caller-saved, so the procedure may change them freely; ESI and EDI are not used."
    ]
   },
   {
    "id": "6",
    "points": 2,
    "type": "mc",
    "code": ".data\n    x: .long 1472\n    formatPrintf: .asciz \"%d\\n\"\n.text\n\n.global main\n\nmain:\n    pushl x\n    call suma_cifre\n    addl $4, %esp\n\n    pushl %eax\n    pushl $formatPrintf\n    call printf\n    addl $8, %esp\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n\nsuma_cifre:\n    pushl %ebp\n    movl %esp, %ebp\n\n    movl 8(%ebp), %eax\n\n    xorl %ecx, %ecx\n    movl $10, %ebx\nsuma_cifre_loop:\n    cmp $0, %eax\n    je suma_cifre_exit\n\n    xorl %edx, %edx\n    divl %ebx\n\n    addl %edx, %ecx\n    jmp suma_cifre_loop\n\nsuma_cifre_exit:\n    popl %ebp\n    ret",
    "q": [
     "Why is the value returned by the procedure not used correctly in this program?"
    ],
    "options": [
     "%eax was not saved on the stack as a caller-saved register",
     "The returned value was altered after leaving the procedure, before being used",
     "The value was not stored anywhere by the procedure",
     "The return is not done through the correct register"
    ],
    "answer": 3,
    "explain": [
     "The digit sum is accumulated in ECX, but the caller reads EAX, which is 0 when the loop ends. Fix: `movl %ecx, %eax` before `popl %ebp`.",
     "Simulator: the program prints \"0\\n\" instead of 14 (1+4+7+2)."
    ]
   }
  ]
 },
 {
  "id": "practice-1",
  "title": "Practice test 1",
  "kind": "practice",
  "source": "original",
  "minutes": 60,
  "total": 10,
  "intro": [
   "An original practice test with the same exercise types and weights as the official model.",
   "Solve on paper first; every register value here was obtained by running the program in the simulator."
  ],
  "questions": [
   {
    "id": "1a",
    "points": 1,
    "type": "value",
    "q": [
     "Write the amount of RAM allocated, both in **bits** and in **Bytes**, for each of the following variables declared in the `.data` section:",
     "    msg:    .asciz \"Hi\\tthere\\n\"",
     "    buf:    .space 12",
     "    arr:    .word 1, -1, 0x10",
     "    myLong: .byte 'a', 'b', 'c'",
     "    tbl:    .long 0, 0"
    ],
    "fields": [
     {
      "label": "msg bits",
      "answer": "80",
      "base": "dec"
     },
     {
      "label": "msg Bytes",
      "answer": "10",
      "base": "dec"
     },
     {
      "label": "buf bits",
      "answer": "96",
      "base": "dec"
     },
     {
      "label": "buf Bytes",
      "answer": "12",
      "base": "dec"
     },
     {
      "label": "arr bits",
      "answer": "48",
      "base": "dec"
     },
     {
      "label": "arr Bytes",
      "answer": "6",
      "base": "dec"
     },
     {
      "label": "myLong bits",
      "answer": "24",
      "base": "dec"
     },
     {
      "label": "myLong Bytes",
      "answer": "3",
      "base": "dec"
     },
     {
      "label": "tbl bits",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "tbl Bytes",
      "answer": "8",
      "base": "dec"
     }
    ],
    "explain": [
     "\"Hi\\tthere\\n\": H, i, \\t, t, h, e, r, e, \\n = 9 characters (each escape is ONE byte) + the null byte of .asciz = 10 bytes.",
     "`.space 12` reserves exactly 12 bytes. `.word` = 2 bytes per value (−1 is stored as 0xFFFF, still 2 bytes): 3 × 2 = 6.",
     "`myLong` is declared with `.byte`: 3 bytes. The directive decides, not the name. `.long 0, 0` = 8 bytes."
    ]
   },
   {
    "id": "1b",
    "points": 0.5,
    "type": "code",
    "q": [
     "Write a WRITE system call (number 4) that prints the whole string `text` (declared with `.ascii`, so it has no null byte) to standard output."
    ],
    "starter": ".data\n    text: .ascii \"Hello, lab!\\n\"\n.text\n.global main\nmain:\n    # your WRITE system call here\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    text: .ascii \"Hello, lab!\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $text, %ecx\n    movl $12, %edx\n    int $0x80\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "output",
      "expect": {
       "stdout": "Hello, lab!\n",
       "exit": 0
      }
     }
    ],
    "explain": [
     "%eax = 4 (write), %ebx = 1 (stdout), %ecx = `$text` (the address: with `$`!), %edx = 12: \"Hello, lab!\" is 11 characters plus the newline."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "value",
    "q": [
     "Convert:",
     "- `0x7FFF0A31` to base 2",
     "- `1010 0000 1111 0001 0010 0011 0100 1100` (base 2) to base 16",
     "- 300 (base 10) to base 16"
    ],
    "fields": [
     {
      "label": "0x7FFF0A31 in base 2",
      "answer": "0b01111111111111110000101000110001",
      "base": "any"
     },
     {
      "label": "1010 0000 1111 0001 0010 0011 0100 1100 in base 16",
      "answer": "0xa0f1234c",
      "base": "hex"
     },
     {
      "label": "300 in base 16",
      "answer": "0x12c",
      "base": "hex"
     }
    ],
    "explain": [
     "Hex → binary digit by digit: 7=0111, F=1111, F=1111, F=1111, 0=0000, A=1010, 3=0011, 1=0001.",
     "Binary → hex in groups of 4: 1010=A, 0000=0, 1111=F, 0001=1, 0010=2, 0011=3, 0100=4, 1100=C → 0xA0F1234C.",
     "300 = 256 + 44 = 1·16² + 2·16 + 12 → 0x12C."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "value",
    "q": [
     "Consider the following program. We execute in the debugger:",
     "    b et1; b et_exit; run; i r eax; i r edx; stepi; stepi; i r eax; i r edx; c; i r eax",
     "Write the five values, in order, in base 16."
    ],
    "code": ".data\n    a: .long 0x10000\n    b: .long 0x30000\n    c: .long 7\n.text\n.global main\nmain:\n    movl a, %eax\n    mull b\n    addl c, %eax\net1:\n    shll $4, %edx\n    divl b\n    sarl $2, %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et1; b et_exit; run; i r eax; i r edx; stepi; stepi; i r eax; i r edx; c; i r eax",
    "fields": [
     {
      "label": "EAX (1)",
      "answer": "0x7",
      "base": "hex",
      "reg": "eax",
      "at": "et1"
     },
     {
      "label": "EDX (1)",
      "answer": "0x3",
      "base": "hex",
      "reg": "edx",
      "at": "et1"
     },
     {
      "label": "EAX (2)",
      "answer": "0x100000",
      "base": "hex",
      "reg": "eax",
      "at": "et1",
      "step": 2
     },
     {
      "label": "EDX (2)",
      "answer": "0x7",
      "base": "hex",
      "reg": "edx",
      "at": "et1",
      "step": 2
     },
     {
      "label": "EAX (3)",
      "answer": "0x40000",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     }
    ],
    "explain": [
     "0x10000 × 0x30000 = 0x3_0000_0000 (needs 34 bits): EDX = 0x3, EAX = 0. Adding c gives EAX = 7.",
     "stepi 1: `shll $4, %edx` → EDX = 0x30. stepi 2: `divl b` divides EDX:EAX = 0x30_0000_0007 by 0x30000: quotient 0x100000 in EAX, remainder 7 in EDX.",
     "`sarl $2` divides by 4: EAX = 0x40000."
    ]
   },
   {
    "id": "4",
    "points": 1.5,
    "type": "text",
    "q": [
     "Consider the program below (d = 3). What are EAX and EDX at et_exit? What happens if `cltd` is replaced by `xorl %edx, %edx`? What happens if d = 0?"
    ],
    "code": ".data\n    d: .long 3\n.text\n.global main\nmain:\n    movl $-10, %eax\n    cltd\n    idivl d\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`cltd` copies the sign of EAX into all of EDX: EDX:EAX = −10 as a 64-bit number. `idivl d` → EAX = −3 (0xFFFFFFFD), EDX = −1 (0xFFFFFFFF): the remainder has the sign of the dividend.",
     "With `xorl %edx, %edx`, EDX:EAX = 0x00000000_FFFFFFF6 = 4294967286 (a positive number!). idiv gives EAX = 1431655762 (0x55555552), EDX = 0. No crash, just a wrong result.",
     "d = 0: division by zero → the CPU raises a divide error and the program is killed with **SIGFPE** (Floating point exception)."
    ],
    "explain": [
     "All three cases were run in the simulator: (−3, −1); (0x55555552, 0); SIGFPE at `idivl d`.",
     "Rule: before `idiv`, sign-extend with `cltd`; before `div`, clear EDX."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 10) at the `et_exit` label (`b et_exit; run; i r`)."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $-3, %eax\n    movl $2, %ebx\n    xorl %ecx, %ecx\net_loop:\n    cmpl %ebx, %eax\n    jge et_after\n    addl $2, %eax\n    incl %ecx\n    jmp et_loop\net_after:\n    movl $-1, %edx\n    cmpl %ebx, %edx\n    ja et_big\n    movl $0, %edx\n    jmp et_exit\net_big:\n    negl %edx\n    shll $3, %ebx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "3",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "16",
      "base": "dec",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "3",
      "base": "dec",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "1",
      "base": "dec",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`jge` is a signed jump: EAX goes −3 → −1 → 1 → 3 and the loop stops when 3 ≥ 2, after 3 iterations (ECX = 3).",
     "`ja` is unsigned: −1 is 0xFFFFFFFF, the largest unsigned number, so 0xFFFFFFFF > 2 and the jump to et_big is taken.",
     "`negl` turns −1 into 1; `shll $3` multiplies EBX by 8: 16."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 16) at the `et_exit` label."
    ],
    "code": ".data\n    v: .word 0x1122, 0x3344, 0x5566\n    bt: .byte 0x80, 1, 2, 3\n.text\n.global main\nmain:\n    movl v, %eax\n    movl v+2, %ebx\n    movl $0xffffffff, %ecx\n    movb bt, %cl\n    movl bt, %edx\n    sarl $8, %edx\n    addw %ax, %bx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x33441122",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0x55664466",
      "base": "hex",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "0xffffff80",
      "base": "hex",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x30201",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "Memory (little endian): v = 22 11 44 33 66 55, bt = 80 01 02 03.",
     "`movl v` reads 4 bytes 22 11 44 33 → 0x33441122. `movl v+2` reads 44 33 66 55 → 0x55663344.",
     "`movb bt, %cl` changes only the low byte: 0xFFFFFF80. `movl bt` → 0x03020180; `sarl $8` → 0x00030201 (the sign bit is 0).",
     "`addw %ax, %bx`: 0x3344 + 0x1122 = 0x4466 in BX; the upper half of EBX stays 0x5566."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Write two **distinct** ways to load into %al the fifth element (index 4) of an array of `.byte` values named `bytes`."
    ],
    "answer": [
     "Elements are 1 byte, so index 4 is at byte offset 4.",
     "1) `movb bytes+4, %al`",
     "2) `movl $4, %ecx` then `movb bytes(,%ecx,1), %al`",
     "3) `lea bytes, %esi` then `movb 4(%esi), %al`",
     "The `b` suffix / 8-bit register matters: `movl bytes+4, %eax` would read four elements at once."
    ],
    "explain": [
     "Any two different addressing modes get full points; the scale for .byte is 1."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "code",
    "q": [
     "Write a code sequence in `main` that counts how many elements of the array `v` (of `n` `.long` values) are **negative**, and stores the count in `cnt`."
    ],
    "starter": ".data\n    n: .long 4\n    v: .long 3, -1, 0, -7\n    cnt: .long 0\n.text\n.global main\nmain:\n    # your code here\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 4\n    v: .long 3, -1, 0, -7\n    cnt: .long 0\n.text\n.global main\nmain:\n    xorl %ecx, %ecx        # i\n    xorl %eax, %eax        # count\net_loop:\n    cmpl n, %ecx\n    je et_done\n    cmpl $0, v(,%ecx,4)\n    jge et_next            # signed comparison\n    incl %eax\net_next:\n    incl %ecx\n    jmp et_loop\net_done:\n    movl %eax, cnt\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "example",
      "vars": {
       "n": 4,
       "v": [
        3,
        -1,
        0,
        -7
       ]
      },
      "expect": {
       "mem": {
        "cnt": 2
       }
      }
     },
     {
      "name": "n = 1, negative",
      "vars": {
       "n": 1,
       "v": [
        -5
       ]
      },
      "expect": {
       "mem": {
        "cnt": 1
       }
      }
     },
     {
      "name": "only zeros",
      "vars": {
       "n": 3,
       "v": [
        0,
        0,
        0
       ]
      },
      "expect": {
       "mem": {
        "cnt": 0
       }
      }
     },
     {
      "name": "extremes",
      "vars": {
       "n": 2,
       "v": [
        -2147483648,
        2147483647
       ]
      },
      "expect": {
       "mem": {
        "cnt": 1
       }
      }
     }
    ],
    "explain": [
     "Use a signed jump (jge / jl) after `cmpl $0`: with `jae` every value would count as non-negative. Zero is not negative."
    ]
   }
  ]
 },
 {
  "id": "practice-2",
  "title": "Practice test 2",
  "kind": "practice",
  "source": "original",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Original practice test: escapes in strings, shifts, a missing `$`, an octal trap and partial registers."
  ],
  "questions": [
   {
    "id": "1a",
    "points": 1,
    "type": "value",
    "q": [
     "Write the amount of RAM allocated, both in **bits** and in **Bytes**, for each of the following variables declared in the `.data` section:",
     "    path:   .asciz \"C:\\\\dir\\n\"",
     "    nums:   .word 0x1234, 5, 6, 7",
     "    empty:  .asciz \"\"",
     "    chars:  .byte 65, 66, 'C', 0x44, 0",
     "    triple: .long 1, 2, 3"
    ],
    "fields": [
     {
      "label": "path bits",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "path Bytes",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "nums bits",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "nums Bytes",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "empty bits",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "empty Bytes",
      "answer": "1",
      "base": "dec"
     },
     {
      "label": "chars bits",
      "answer": "40",
      "base": "dec"
     },
     {
      "label": "chars Bytes",
      "answer": "5",
      "base": "dec"
     },
     {
      "label": "triple bits",
      "answer": "96",
      "base": "dec"
     },
     {
      "label": "triple Bytes",
      "answer": "12",
      "base": "dec"
     }
    ],
    "explain": [
     "\"C:\\\\dir\\n\" is C, :, \\ (written \\\\), d, i, r, newline = 7 bytes, + null = 8.",
     "`.word` values are 2 bytes each, even 0x1234: 4 × 2 = 8. An empty `.asciz` still has its null byte: 1.",
     "`.byte` with 5 values (numbers or characters, `0` is a value too) = 5 bytes. 3 × `.long` = 12."
    ]
   },
   {
    "id": "1b",
    "points": 0.5,
    "type": "code",
    "q": [
     "The string `greeting` contains \"Hello, world\\n\". Write a WRITE system call that prints **only** the word `Hello` (nothing else)."
    ],
    "starter": ".data\n    greeting: .asciz \"Hello, world\\n\"\n.text\n.global main\nmain:\n    # your WRITE system call here\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    greeting: .asciz \"Hello, world\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $greeting, %ecx\n    movl $5, %edx\n    int $0x80\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "output",
      "expect": {
       "stdout": "Hello",
       "exit": 0
      }
     }
    ],
    "explain": [
     "write prints exactly %edx bytes starting at %ecx, so start at `$greeting` and print 5 bytes."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "value",
    "q": [
     "Convert:",
     "- `0x0000FFFE` to base 2",
     "- `0111 1111 1111 1111 1111 1111 1111 1111` (base 2) to base 16",
     "- −1 (base 10, stored on 32 bits) to base 16"
    ],
    "fields": [
     {
      "label": "0x0000FFFE in base 2",
      "answer": "0b00000000000000001111111111111110",
      "base": "any"
     },
     {
      "label": "0111 1111 ... 1111 in base 16",
      "answer": "0x7fffffff",
      "base": "hex"
     },
     {
      "label": "−1 on 32 bits in base 16",
      "answer": "0xffffffff",
      "base": "hex"
     }
    ],
    "explain": [
     "F = 1111, E = 1110: 0x0000FFFE = 0000 0000 0000 0000 1111 1111 1111 1110.",
     "0111 = 7 followed by seven groups of 1111 = F: 0x7FFFFFFF (the largest signed 32-bit value).",
     "In two's complement −1 has all bits set: 0xFFFFFFFF."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "value",
    "q": [
     "We execute in the debugger:",
     "    b main; b et_exit; run; stepi; stepi; stepi; i r eax; c; i r eax; i r ebx; i r edx",
     "Write the four values, in order, in base 16."
    ],
    "code": ".data\n    x: .long 0xF0000010\n.text\n.global main\nmain:\n    movl x, %eax\n    movl %eax, %ebx\n    sarl $4, %eax\n    shrl $4, %ebx\net1:\n    movl $-3, %ecx\n    imull %ecx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b main; b et_exit; run; stepi; stepi; stepi; i r eax; c; i r eax; i r ebx; i r edx",
    "fields": [
     {
      "label": "EAX (1)",
      "answer": "0xff000001",
      "base": "hex",
      "reg": "eax",
      "at": "main",
      "step": 3
     },
     {
      "label": "EAX (2)",
      "answer": "0x2fffffd",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0xf000001",
      "base": "hex",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x0",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "After 3 stepi: EAX = EBX = 0xF0000010, then `sarl $4` shifts in copies of the sign bit (1): 0xFF000001.",
     "`shrl $4` shifts in zeros: EBX = 0x0F000001.",
     "One-operand `imull %ecx`: EDX:EAX = EAX × ECX signed = (−16777215) × (−3) = 50331645 = 0x02FFFFFD. It is positive and fits in 32 bits, so EDX = 0."
    ]
   },
   {
    "id": "4",
    "points": 1.5,
    "type": "text",
    "q": [
     "The programmer wanted to load the value of `x` through a pointer. What happens when the program runs? What should the first instruction be, and what is EAX at et_exit then?"
    ],
    "code": ".data\n    x: .long 5\n.text\n.global main\nmain:\n    movl x, %esi\n    movl (%esi), %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`movl x, %esi` copies the **value** of x (5) into ESI, not its address.",
     "`movl (%esi), %eax` then reads 4 bytes from address 5, which does not belong to the program: **Segmentation fault (SIGSEGV)**.",
     "Fix: `movl $x, %esi` (or `lea x, %esi`) puts the address of x in ESI; then `(%esi)` reads x and EAX = 5 at et_exit."
    ],
    "explain": [
     "Simulator: the original stops with SIGSEGV reading address 0x5; with `movl $x, %esi` EAX = 5 at et_exit."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 10) at `et_exit`. Careful with the number literals!"
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $010, %ecx\n    xorl %eax, %eax\n    movl $0x10, %ebx\n    movl $0b101, %edx\net_loop:\n    addl %ecx, %eax\n    subl $2, %ebx\n    loop et_loop\n    addl $010, %edx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "36",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0",
      "base": "dec",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "0",
      "base": "dec",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "13",
      "base": "dec",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "In GNU as a leading 0 means **octal**: `$010` = 8, not 10. `0x10` = 16, `0b101` = 5.",
     "The loop runs 8 times with ECX = 8, 7, …, 1: EAX = 8+7+…+1 = 36; EBX = 16 − 8·2 = 0; `loop` leaves ECX = 0.",
     "EDX = 5 + 8 = 13."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 16) at `et_exit`."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $0x12345678, %eax\n    movl %eax, %ebx\n    movb $0xff, %ah\n    movw $0, %bx\n    xorl %ecx, %ecx\n    movb %al, %cl\n    negb %cl\n    movsbl %cl, %edx\n    incb %al\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x1234ff79",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0x12340000",
      "base": "hex",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "0x88",
      "base": "hex",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0xffffff88",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "AH is bits 8–15: EAX = 0x1234FF78. `movw $0, %bx` clears only the low 16 bits: 0x12340000.",
     "CL = 0x78; `negb` → 0x100 − 0x78 = 0x88. `movsbl` sign-extends the byte 0x88 (negative) → 0xFFFFFF88.",
     "`incb %al`: 0x78 → 0x79, the rest of EAX is unchanged."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Write two **distinct** ways to load into %eax the fourth element (index 3) of an array of `.long` values named `v`."
    ],
    "answer": [
     "`.long` elements are 4 bytes: index 3 is at byte offset 12.",
     "1) `movl v+12, %eax`",
     "2) `movl $3, %ecx` then `movl v(,%ecx,4), %eax`",
     "3) `lea v, %edi` then `movl 12(%edi), %eax`",
     "Common mistake: `movl v+3, %eax` (offset in elements instead of bytes)."
    ],
    "explain": [
     "Any two of the forms above."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "code",
    "q": [
     "Write a code sequence in `main` that computes the sum of the **even** elements of the array `v` (`n` `.long` values) and stores it in `sum`."
    ],
    "starter": ".data\n    n: .long 4\n    v: .long 1, 2, 3, 4\n    sum: .long 0\n.text\n.global main\nmain:\n    # your code here\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 4\n    v: .long 1, 2, 3, 4\n    sum: .long 0\n.text\n.global main\nmain:\n    xorl %ecx, %ecx\n    xorl %eax, %eax\net_loop:\n    cmpl n, %ecx\n    je et_done\n    movl v(,%ecx,4), %edx\n    testl $1, %edx         # lowest bit 0 => even (also for negatives)\n    jnz et_next\n    addl %edx, %eax\net_next:\n    incl %ecx\n    jmp et_loop\net_done:\n    movl %eax, sum\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "example",
      "vars": {
       "n": 4,
       "v": [
        1,
        2,
        3,
        4
       ]
      },
      "expect": {
       "mem": {
        "sum": 6
       }
      }
     },
     {
      "name": "negatives",
      "vars": {
       "n": 3,
       "v": [
        -4,
        3,
        -2
       ]
      },
      "expect": {
       "mem": {
        "sum": -6
       }
      }
     },
     {
      "name": "n = 1, odd",
      "vars": {
       "n": 1,
       "v": [
        7
       ]
      },
      "expect": {
       "mem": {
        "sum": 0
       }
      }
     },
     {
      "name": "zero is even",
      "vars": {
       "n": 2,
       "v": [
        0,
        10
       ]
      },
      "expect": {
       "mem": {
        "sum": 10
       }
      }
     }
    ],
    "explain": [
     "Test the lowest bit with `testl $1` (or divide by 2 and look at EDX — but then clear EDX first and beware of negatives with `div`)."
    ]
   }
  ]
 },
 {
  "id": "practice-3",
  "title": "Practice test 3",
  "kind": "practice",
  "source": "original",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Original practice test: consecutive strings in memory, shifts by %cl, signed vs unsigned jumps, div overflow."
  ],
  "questions": [
   {
    "id": "1a",
    "points": 1,
    "type": "value",
    "q": [
     "Write the amount of RAM allocated, both in **bits** and in **Bytes**, for each of the following variables declared in the `.data` section:",
     "    a:      .ascii \"AB\"",
     "    c:      .asciz \"CD\\n\"",
     "    flags:  .byte 1, 0, 1, 1, 0, 1",
     "    pad:    .space 3",
     "    myByte: .long 255",
     "    halves: .word 0xFFFF"
    ],
    "fields": [
     {
      "label": "a bits",
      "answer": "16",
      "base": "dec"
     },
     {
      "label": "a Bytes",
      "answer": "2",
      "base": "dec"
     },
     {
      "label": "c bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "c Bytes",
      "answer": "4",
      "base": "dec"
     },
     {
      "label": "flags bits",
      "answer": "48",
      "base": "dec"
     },
     {
      "label": "flags Bytes",
      "answer": "6",
      "base": "dec"
     },
     {
      "label": "pad bits",
      "answer": "24",
      "base": "dec"
     },
     {
      "label": "pad Bytes",
      "answer": "3",
      "base": "dec"
     },
     {
      "label": "myByte bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "myByte Bytes",
      "answer": "4",
      "base": "dec"
     },
     {
      "label": "halves bits",
      "answer": "16",
      "base": "dec"
     },
     {
      "label": "halves Bytes",
      "answer": "2",
      "base": "dec"
     }
    ],
    "explain": [
     "`.ascii \"AB\"` = 2 bytes (no terminator); `.asciz \"CD\\n\"` = C, D, newline + null = 4.",
     "6 `.byte` values = 6 bytes; `.space 3` = 3; `myByte` is a `.long` = 4 bytes even though 255 fits in one byte; `.word` = 2."
    ]
   },
   {
    "id": "1b",
    "points": 0.5,
    "type": "code",
    "q": [
     "With the declarations `a: .ascii \"AB\"` and `c: .asciz \"CD\\n\"` (one right after the other), write **one** WRITE system call that prints `ABCD` followed by a newline."
    ],
    "starter": ".data\n    a: .ascii \"AB\"\n    c: .asciz \"CD\\n\"\n.text\n.global main\nmain:\n    # your WRITE system call here\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    a: .ascii \"AB\"\n    c: .asciz \"CD\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $a, %ecx\n    movl $5, %edx\n    int $0x80\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "output",
      "expect": {
       "stdout": "ABCD\n",
       "exit": 0
      }
     }
    ],
    "explain": [
     "The variables are consecutive in memory and `.ascii` adds no null byte, so starting at `a` the bytes are A B C D \\n \\0. Print 5 bytes from `$a`."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "value",
    "q": [
     "Convert:",
     "- `0xDEADBEEF` to base 2",
     "- `0011 1100 0000 0000 0000 0000 1000 0001` (base 2) to base 16",
     "- 255 (base 10) to base 2"
    ],
    "fields": [
     {
      "label": "0xDEADBEEF in base 2",
      "answer": "0b11011110101011011011111011101111",
      "base": "any"
     },
     {
      "label": "0011 1100 ... 1000 0001 in base 16",
      "answer": "0x3c000081",
      "base": "hex"
     },
     {
      "label": "255 in base 2",
      "answer": "0b11111111",
      "base": "any"
     }
    ],
    "explain": [
     "D=1101 E=1110 A=1010 D=1101 B=1011 E=1110 E=1110 F=1111.",
     "0011=3 1100=C, four groups of 0000, 1000=8 0001=1 → 0x3C000081.",
     "255 = 256 − 1 = 1111 1111 (0xFF)."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "value",
    "q": [
     "We execute in the debugger:",
     "    b et_loop; b et_exit; run; i r eax; i r ecx; stepi; stepi; i r eax; i r ecx; delete 1; c; i r eax; i r edx",
     "Write the six values, in order, in base 16."
    ],
    "code": ".data\n    n: .long 3\n.text\n.global main\nmain:\n    movl n, %ecx\n    movl $1, %eax\net_loop:\n    shll %cl, %eax\n    loop et_loop\n    movl $0x4000000, %edx\n    mull %edx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_loop; b et_exit; run; i r eax; i r ecx; stepi; stepi; i r eax; i r ecx; delete 1; c; i r eax; i r edx",
    "fields": [
     {
      "label": "EAX (1)",
      "answer": "0x1",
      "base": "hex",
      "reg": "eax",
      "at": "et_loop"
     },
     {
      "label": "ECX (1)",
      "answer": "0x3",
      "base": "hex",
      "reg": "ecx",
      "at": "et_loop"
     },
     {
      "label": "EAX (2)",
      "answer": "0x8",
      "base": "hex",
      "reg": "eax",
      "at": "et_loop",
      "step": 2
     },
     {
      "label": "ECX (2)",
      "answer": "0x2",
      "base": "hex",
      "reg": "ecx",
      "at": "et_loop",
      "step": 2
     },
     {
      "label": "EAX (3)",
      "answer": "0x0",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX (3)",
      "answer": "0x1",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "First stop at et_loop: EAX = 1, ECX = 3. stepi: `shll %cl` → EAX = 1 << 3 = 8; stepi: `loop` → ECX = 2 (and jumps back).",
     "`delete 1` removes the breakpoint at et_loop so `c` goes to et_exit. Then EAX = 8 << 2 = 32, then 32 << 1 = 64; ECX = 0.",
     "`mull %edx`: 64 × 0x4000000 = 2^6 × 2^26 = 2^32 → EDX = 1, EAX = 0."
    ]
   },
   {
    "id": "4",
    "points": 1.5,
    "type": "text",
    "q": [
     "With d = 10 the program reaches et_exit. What is EAX there? What happens if d = 1? And if d = 0?"
    ],
    "code": ".data\n    d: .long 10\n.text\n.global main\nmain:\n    movl $100000, %eax\n    movl $100000, %ebx\n    mull %ebx\n    divl d\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "`mull` gives 10^10 = 0x2_540BE400: EDX = 2, EAX = 0x540BE400. EDX is NOT zero before `divl`, but it is part of the dividend on purpose.",
     "d = 10: quotient 10^9 = 0x3B9ACA00 fits in 32 bits → EAX = 1000000000, EDX = 0.",
     "d = 1: quotient 10^10 does not fit in 32 bits → divide error, **SIGFPE**.",
     "d = 0: division by zero → also **SIGFPE**."
    ],
    "explain": [
     "All three runs checked in the simulator (EAX = 0x3B9ACA00; SIGFPE quotient too big; SIGFPE division by zero)."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 10) at `et_exit`."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $-1, %eax\n    movl $1, %ebx\n    xorl %ecx, %ecx\n    xorl %edx, %edx\n    cmpl %ebx, %eax\n    jg et1\n    incl %ecx\net1:\n    cmpl %ebx, %eax\n    ja et2\n    incl %edx\net2:\n    testl %eax, %eax\n    js et3\n    addl $10, %ecx\net3:\n    shrl $28, %eax\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "15",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "1",
      "base": "dec",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0",
      "base": "dec",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`jg` (signed): −1 > 1 is false → ECX = 1. `ja` (unsigned): 0xFFFFFFFF > 1 is true → jump, EDX stays 0.",
     "`js` jumps because the sign bit of −1 is set, so the `addl $10` is skipped.",
     "`shrl $28` on 0xFFFFFFFF leaves the top 4 bits: 0xF = 15."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 16) at `et_exit`."
    ],
    "code": ".data\n    s: .ascii \"ABCD\"\n    w: .word 0xFFFF, 1\n.text\n.global main\nmain:\n    movl s, %eax\n    movl w, %ebx\n    addw w+2, %bx\n    movl $0, %ecx\n    movb s+3, %cl\n    subb $'A', %cl\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x44434241",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0x10000",
      "base": "hex",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "0x3",
      "base": "hex",
      "reg": "ecx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "'A'..'D' are 0x41..0x44; read as a little-endian `.long` the first byte is the lowest: 0x44434241.",
     "`movl w` reads FF FF 01 00 → 0x0001FFFF. `addw w+2, %bx`: 0xFFFF + 1 = 0x10000, only 16 bits are kept → BX = 0 (CF = 1); the upper half stays 0x0001 → 0x00010000.",
     "s+3 is 'D' = 0x44; minus 'A' (0x41) = 3."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Write two **distinct** ways to load into %ax the sixth element (index 5) of an array of `.word` values named `w`."
    ],
    "answer": [
     "`.word` = 2 bytes: index 5 is at byte offset 10.",
     "1) `movw w+10, %ax`",
     "2) `movl $5, %ecx` then `movw w(,%ecx,2), %ax`",
     "3) `lea w, %esi` then `movw 10(%esi), %ax`"
    ],
    "explain": [
     "The scale must be 2 for .word and the register 16-bit (%ax)."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "code",
    "q": [
     "Write a code sequence in `main` that finds the **maximum** (signed) of the array `v` with `n ≥ 1` `.long` elements and stores it in `mx`."
    ],
    "starter": ".data\n    n: .long 4\n    v: .long 3, -1, 7, 2\n    mx: .long 0\n.text\n.global main\nmain:\n    # your code here\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 4\n    v: .long 3, -1, 7, 2\n    mx: .long 0\n.text\n.global main\nmain:\n    movl v, %eax           # max = v[0]\n    movl $1, %ecx\net_loop:\n    cmpl n, %ecx\n    je et_done\n    cmpl %eax, v(,%ecx,4)\n    jle et_next            # signed\n    movl v(,%ecx,4), %eax\net_next:\n    incl %ecx\n    jmp et_loop\net_done:\n    movl %eax, mx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "example",
      "vars": {
       "n": 4,
       "v": [
        3,
        -1,
        7,
        2
       ]
      },
      "expect": {
       "mem": {
        "mx": 7
       }
      }
     },
     {
      "name": "all negative",
      "vars": {
       "n": 3,
       "v": [
        -5,
        -2,
        -9
       ]
      },
      "expect": {
       "mem": {
        "mx": -2
       }
      }
     },
     {
      "name": "n = 1",
      "vars": {
       "n": 1,
       "v": [
        0
       ]
      },
      "expect": {
       "mem": {
        "mx": 0
       }
      }
     },
     {
      "name": "extremes",
      "vars": {
       "n": 2,
       "v": [
        -2147483648,
        2147483647
       ]
      },
      "expect": {
       "mem": {
        "mx": 2147483647
       }
      }
     }
    ],
    "explain": [
     "Start from v[0] (not from 0, or an all-negative array gives 0) and use signed jumps (jle/jg), not ja/jb."
    ]
   }
  ]
 },
 {
  "id": "practice-4",
  "title": "Practice test 4",
  "kind": "practice",
  "source": "original",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Original practice test with a stack / cdecl flavour, like the 2024–2025 tests."
  ],
  "questions": [
   {
    "id": "1a",
    "points": 1,
    "type": "value",
    "q": [
     "Write the amount of RAM allocated, both in **bits** and in **Bytes**, for each of the following variables declared in the `.data` section:",
     "    point: .long 3, 4",
     "    name:  .ascii \"Ana\\0\"",
     "    short: .word 7",
     "    ch:    .byte '\\n'",
     "    buf:   .space 20"
    ],
    "fields": [
     {
      "label": "point bits",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "point Bytes",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "name bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "name Bytes",
      "answer": "4",
      "base": "dec"
     },
     {
      "label": "short bits",
      "answer": "16",
      "base": "dec"
     },
     {
      "label": "short Bytes",
      "answer": "2",
      "base": "dec"
     },
     {
      "label": "ch bits",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "ch Bytes",
      "answer": "1",
      "base": "dec"
     },
     {
      "label": "buf bits",
      "answer": "160",
      "base": "dec"
     },
     {
      "label": "buf Bytes",
      "answer": "20",
      "base": "dec"
     }
    ],
    "explain": [
     "2 × `.long` = 8. `.ascii \"Ana\\0\"` has an explicit null: A, n, a, \\0 = 4 bytes (same as `.asciz \"Ana\"`).",
     "`.word` = 2; `'\\n'` is one character = 1 byte; `.space 20` = 20."
    ]
   },
   {
    "id": "1b",
    "points": 0.5,
    "type": "code",
    "q": [
     "Write a WRITE system call that prints the string `msg` (declared with `.asciz`) without its null byte."
    ],
    "starter": ".data\n    msg: .asciz \"Bye\\n\"\n.text\n.global main\nmain:\n    # your WRITE system call here\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    msg: .asciz \"Bye\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $msg, %ecx\n    movl $4, %edx\n    int $0x80\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "output",
      "expect": {
       "stdout": "Bye\n",
       "exit": 0
      }
     }
    ],
    "explain": [
     "\"Bye\\n\" is B, y, e, newline = 4 bytes; the null byte added by `.asciz` is not printed."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "value",
    "q": [
     "Convert:",
     "- `0x00010000` to base 2",
     "- `1000 0000 0000 0000 0000 0000 0000 0000` (base 2) to base 16",
     "- 1000 (base 10) to base 16"
    ],
    "fields": [
     {
      "label": "0x00010000 in base 2",
      "answer": "0b00000000000000010000000000000000",
      "base": "any"
     },
     {
      "label": "1000 0000 ... 0000 in base 16",
      "answer": "0x80000000",
      "base": "hex"
     },
     {
      "label": "1000 in base 16",
      "answer": "0x3e8",
      "base": "hex"
     }
    ],
    "explain": [
     "0x00010000 = 2^16: a single 1 in bit 16.",
     "1000 = 8, then seven 0000 groups → 0x80000000.",
     "1000 = 3·256 + 14·16 + 8 → 0x3E8."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "value",
    "q": [
     "We execute in the debugger:",
     "    b et1; b et_exit; run; stepi; stepi; i r ebx; i r ecx; c; i r eax; i r edx",
     "Write the four values, in order, in base 16."
    ],
    "code": ".data\n    a: .long 0x55\n.text\n.global main\nmain:\n    movl $0x100, %eax\n    pushl a\n    pushl %eax\net1:\n    popl %ebx\n    popl %ecx\n    movl %ebx, %eax\n    mull %ecx\n    xorl %edx, %edx\n    movl $0x30, %esi\n    divl %esi\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et1; b et_exit; run; stepi; stepi; i r ebx; i r ecx; c; i r eax; i r edx",
    "fields": [
     {
      "label": "EBX",
      "answer": "0x100",
      "base": "hex",
      "reg": "ebx",
      "at": "et1",
      "step": 2
     },
     {
      "label": "ECX",
      "answer": "0x55",
      "base": "hex",
      "reg": "ecx",
      "at": "et1",
      "step": 2
     },
     {
      "label": "EAX",
      "answer": "0x1c5",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0x10",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "The stack is LIFO: the last value pushed (EAX = 0x100) is popped first into EBX; then the value of a (0x55) into ECX.",
     "0x100 × 0x55 = 0x5500 = 21760. 21760 / 0x30 (48) = 453 = 0x1C5, remainder 16 = 0x10."
    ]
   },
   {
    "id": "4",
    "points": 1.5,
    "type": "text",
    "q": [
     "`main` calls `f(7)` and then returns with `ret`. What happens? What line is missing, and what is the exit code once it is added?"
    ],
    "code": ".data\n.text\n.global main\nmain:\n    pushl $7\n    call f\n    ret\nf:\n    movl 4(%esp), %eax\n    addl %eax, %eax\n    ret",
    "answer": [
     "f returns 14 in EAX. But the caller never removes its argument, so when main executes `ret`, the top of the stack is the 7 that was pushed, not main's return address.",
     "`ret` jumps to address 7 → **Segmentation fault**.",
     "Missing line after `call f`: `addl $4, %esp` (cdecl: the caller cleans up its arguments). Then main returns normally to libc and the exit code is the value in EAX: **14**."
    ],
    "explain": [
     "Simulator: the original faults (SIGSEGV jumping to 0x7); with `addl $4, %esp` the program exits with code 14."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "value",
    "q": [
     "Write EAX and ECX (in base 10) at `et_exit`."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    pushl $7\n    pushl $3\n    call f\n    addl $8, %esp\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\nf:\n    pushl %ebp\n    movl %esp, %ebp\n    movl 8(%ebp), %eax\n    movl 12(%ebp), %ecx\n    subl %ecx, %eax\n    imull %ecx, %eax\n    popl %ebp\n    ret",
    "gdb": "b et_exit; run; i r eax; i r ecx",
    "fields": [
     {
      "label": "EAX",
      "answer": "-28",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "7",
      "base": "dec",
      "reg": "ecx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "Arguments are pushed right to left, so the first argument (3) is at 8(%ebp) and the second (7) at 12(%ebp).",
     "EAX = 3 − 7 = −4, then × 7 = −28. ECX keeps 7 (it is caller-saved, f is allowed to change it)."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "value",
    "q": [
     "Write EAX (base 16) and EBX (base 10) at `et_exit`."
    ],
    "code": ".data\n    v: .word 10, -2, 300, 7\n.text\n.global main\nmain:\n    xorl %ecx, %ecx\n    xorl %eax, %eax\n    xorl %ebx, %ebx\net_loop:\n    cmpl $4, %ecx\n    je et_exit\n    movw v(,%ecx,2), %bx\n    addl %ebx, %eax\n    incl %ecx\n    jmp et_loop\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r eax; i r ebx",
    "fields": [
     {
      "label": "EAX (hex)",
      "answer": "0x1013b",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX (dec)",
      "answer": "7",
      "base": "dec",
      "reg": "ebx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`movw` fills only BX; the upper half of EBX stays 0. So −2 (0xFFFE) becomes 65534 in EBX, not −2.",
     "EAX = 10 + 65534 + 300 + 7 = 65851 = 0x1013B. To sign-extend correctly you would need `movswl v(,%ecx,2), %ebx`.",
     "The last element loaded is 7."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "%ecx holds an index i. Write two **distinct** ways to load v[i] into %eax, where `v` is an array of `.long` values."
    ],
    "answer": [
     "1) `movl v(,%ecx,4), %eax`",
     "2) `lea v, %esi` then `movl (%esi,%ecx,4), %eax`",
     "3) compute the address: `movl %ecx, %edx`, `shll $2, %edx`, `addl $v, %edx`, `movl (%edx), %eax`"
    ],
    "explain": [
     "The address is v + 4·i; any two different ways of forming it are fine."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "code",
    "q": [
     "`main` calls `sumabs(v, n)` following the cdecl convention and stores the result in `res`. Write the procedure `sumabs`, which returns in %eax the sum of the **absolute values** of the n `.long` elements of the array whose address it receives. Respect the convention (frame with %ebp, restore callee-saved registers you use)."
    ],
    "starter": ".data\n    n: .long 4\n    v: .long 3, -1, 0, -7\n    res: .long 0\n.text\n.global main\nmain:\n    pushl n\n    pushl $v\n    call sumabs\n    addl $8, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\nsumabs:\n    # your procedure here\n    ret",
    "solution": ".data\n    n: .long 4\n    v: .long 3, -1, 0, -7\n    res: .long 0\n.text\n.global main\nmain:\n    pushl n\n    pushl $v\n    call sumabs\n    addl $8, %esp\n    movl %eax, res\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\nsumabs:\n    pushl %ebp\n    movl %esp, %ebp\n    pushl %ebx\n    movl 8(%ebp), %ebx     # address of the array\n    movl 12(%ebp), %ecx    # n\n    xorl %eax, %eax\nsumabs_loop:\n    cmpl $0, %ecx\n    je sumabs_done\n    movl (%ebx), %edx\n    cmpl $0, %edx\n    jge sumabs_pos\n    negl %edx\nsumabs_pos:\n    addl %edx, %eax\n    addl $4, %ebx\n    decl %ecx\n    jmp sumabs_loop\nsumabs_done:\n    popl %ebx\n    popl %ebp\n    ret",
    "tests": [
     {
      "name": "example",
      "vars": {
       "n": 4,
       "v": [
        3,
        -1,
        0,
        -7
       ]
      },
      "expect": {
       "mem": {
        "res": 11
       }
      }
     },
     {
      "name": "n = 1",
      "vars": {
       "n": 1,
       "v": [
        -9
       ]
      },
      "expect": {
       "mem": {
        "res": 9
       }
      }
     },
     {
      "name": "n = 0",
      "vars": {
       "n": 0,
       "v": [
        5
       ]
      },
      "expect": {
       "mem": {
        "res": 0
       }
      }
     },
     {
      "name": "all positive",
      "vars": {
       "n": 3,
       "v": [
        1,
        2,
        3
       ]
      },
      "expect": {
       "mem": {
        "res": 6
       }
      }
     }
    ],
    "explain": [
     "Arguments: 8(%ebp) = first (the address), 12(%ebp) = second (n). %ebx is callee-saved, so push it and pop it back before `ret`."
    ]
   }
  ]
 },
 {
  "id": "practice-5",
  "title": "Practice test 5",
  "kind": "practice",
  "source": "original",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Original practice test: carries across EDX:EAX, arithmetic shifts, string scanning, printf buffering."
  ],
  "questions": [
   {
    "id": "1a",
    "points": 1,
    "type": "value",
    "q": [
     "Write the amount of RAM allocated, both in **bits** and in **Bytes**, for each of the following variables declared in the `.data` section:",
     "    f:    .float 1.5",
     "    fmt1: .ascii \"%d\\n\"",
     "    fmt:  .asciz \"x = %d\\n\"",
     "    arr:  .word 1, 2, 3, 4, 5",
     "    z:    .space 1"
    ],
    "fields": [
     {
      "label": "f bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "f Bytes",
      "answer": "4",
      "base": "dec"
     },
     {
      "label": "fmt1 bits",
      "answer": "24",
      "base": "dec"
     },
     {
      "label": "fmt1 Bytes",
      "answer": "3",
      "base": "dec"
     },
     {
      "label": "fmt bits",
      "answer": "64",
      "base": "dec"
     },
     {
      "label": "fmt Bytes",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "arr bits",
      "answer": "80",
      "base": "dec"
     },
     {
      "label": "arr Bytes",
      "answer": "10",
      "base": "dec"
     },
     {
      "label": "z bits",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "z Bytes",
      "answer": "1",
      "base": "dec"
     }
    ],
    "explain": [
     "`.float` (single precision) = 4 bytes.",
     "\"%d\\n\" = %, d, newline = 3 bytes with `.ascii`; \"x = %d\\n\" = 7 characters (spaces count) + null = 8.",
     "5 `.word` values = 10 bytes; `.space 1` = 1."
    ]
   },
   {
    "id": "1b",
    "points": 0.5,
    "type": "code",
    "q": [
     "Write a WRITE system call that prints the string `out` (declared with `.asciz`) without the null byte."
    ],
    "starter": ".data\n    out: .asciz \"x=5\\n\"\n.text\n.global main\nmain:\n    # your WRITE system call here\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    out: .asciz \"x=5\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $out, %ecx\n    movl $4, %edx\n    int $0x80\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "output",
      "expect": {
       "stdout": "x=5\n",
       "exit": 0
      }
     }
    ],
    "explain": [
     "x, =, 5, newline = 4 bytes."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "value",
    "q": [
     "Convert:",
     "- `0x0BADF00D` to base 2",
     "- `0000 1111 1111 0000 0000 0000 1010 0101` (base 2) to base 16",
     "- 4096 (base 10) to base 16"
    ],
    "fields": [
     {
      "label": "0x0BADF00D in base 2",
      "answer": "0b00001011101011011111000000001101",
      "base": "any"
     },
     {
      "label": "0000 1111 ... 1010 0101 in base 16",
      "answer": "0x0ff000a5",
      "base": "hex"
     },
     {
      "label": "4096 in base 16",
      "answer": "0x1000",
      "base": "hex"
     }
    ],
    "explain": [
     "0=0000 B=1011 A=1010 D=1101 F=1111 0=0000 0=0000 D=1101.",
     "0000 1111 1111 0000 0000 0000 1010 0101 → 0 F F 0 0 0 A 5.",
     "4096 = 16^3 → 0x1000."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "value",
    "q": [
     "We execute in the debugger:",
     "    b main; b et_exit; run; stepi; stepi; stepi; i r eax; i r edx; c; i r eax; i r edx",
     "Write the four values, in order, in base 16."
    ],
    "code": ".data\n    x: .long 0xFFFFFFFF\n.text\n.global main\nmain:\n    movl x, %eax\n    movl $2, %ebx\n    mull %ebx\n    incl %eax\n    addl $1, %eax\n    adcl $0, %edx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b main; b et_exit; run; stepi; stepi; stepi; i r eax; i r edx; c; i r eax; i r edx",
    "fields": [
     {
      "label": "EAX (1)",
      "answer": "0xfffffffe",
      "base": "hex",
      "reg": "eax",
      "at": "main",
      "step": 3
     },
     {
      "label": "EDX (1)",
      "answer": "0x1",
      "base": "hex",
      "reg": "edx",
      "at": "main",
      "step": 3
     },
     {
      "label": "EAX (2)",
      "answer": "0x0",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX (2)",
      "answer": "0x2",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "0xFFFFFFFF × 2 = 0x1_FFFFFFFE: EDX = 1, EAX = 0xFFFFFFFE.",
     "`incl` → 0xFFFFFFFF (inc never changes CF). `addl $1` → 0 with CF = 1. `adcl $0, %edx` adds the carry: EDX = 2. Together EDX:EAX = 0x2_00000000 = 2·0xFFFFFFFF + 2."
    ]
   },
   {
    "id": "4",
    "points": 1.5,
    "type": "text",
    "q": [
     "The program prints n with printf and then exits with the exit system call. What appears on the terminal? Why? Give two ways to fix it."
    ],
    "code": ".data\n    n: .long 42\n    fmt: .asciz \"n = %d\"\n.text\n.global main\nmain:\n    pushl n\n    pushl $fmt\n    call printf\n    addl $8, %esp\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "**Nothing** is printed. printf writes into a buffer in memory; on a terminal the buffer is sent only at a newline, when it is full, or when the C library exits normally.",
     "`int $0x80` with %eax = 1 ends the process immediately, without flushing the buffer, so \"n = 42\" is lost.",
     "Fixes: put `\\n` at the end of the format (\"n = %d\\n\"), or call `fflush(NULL)` (`pushl $0; call fflush; addl $4, %esp`) before exiting, or return from main with `ret` / call `exit` instead of the raw system call."
    ],
    "explain": [
     "Simulator: output is empty as written; with `pushl $0; call fflush; addl $4, %esp` before et_exit it prints `n = 42`."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (EAX and ECX in base 10, EDX in base 16) at `et_exit`."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $-100, %eax\n    xorl %ecx, %ecx\net_loop:\n    sarl $1, %eax\n    incl %ecx\n    cmpl $-1, %eax\n    jne et_loop\n    movl %eax, %edx\n    shrl $24, %edx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX (dec)",
      "answer": "-1",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "ECX (dec)",
      "answer": "7",
      "base": "dec",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX (hex)",
      "answer": "0xff",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`sarl $1` divides by 2 rounding toward −∞: −100 → −50 → −25 → −13 → −7 → −4 → −2 → −1: 7 steps.",
     "−1 = 0xFFFFFFFF; `shrl $24` (logical) keeps the top byte: 0xFF."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 10) at `et_exit`."
    ],
    "code": ".data\n    s: .asciz \"x86 ASM\"\n.text\n.global main\nmain:\n    xorl %ecx, %ecx\n    xorl %eax, %eax\n    xorl %edx, %edx\net_loop:\n    movb s(%ecx), %al\n    cmpb $0, %al\n    je et_exit\n    incl %ecx\n    cmpb $'A', %al\n    jb et_loop\n    cmpb $'Z', %al\n    ja et_loop\n    incl %edx\n    jmp et_loop\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "0",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "7",
      "base": "dec",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "3",
      "base": "dec",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "ECX counts the characters before the null byte: \"x86 ASM\" has 7 (the space counts).",
     "EDX counts the bytes between 'A' and 'Z': A, S, M → 3. The loop ends when AL = 0, so EAX = 0."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "%esi holds an index i. Write two **distinct** ways to load into %bx the element arr[i] of an array of `.word` values named `arr`."
    ],
    "answer": [
     "1) `movw arr(,%esi,2), %bx`",
     "2) `lea arr, %edi` then `movw (%edi,%esi,2), %bx`",
     "3) `movl %esi, %eax`, `addl %eax, %eax`, `movw arr(%eax), %bx`"
    ],
    "explain": [
     "Element address = arr + 2·i."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "code",
    "q": [
     "Write a code sequence in `main` that computes the sum of the `n` `.long` elements of `v` and prints it with `printf(\"%d\\n\", sum)` using the format `fmt` from `.data`. The program then exits (the given exit code is already there)."
    ],
    "starter": ".data\n    n: .long 4\n    v: .long 5, -2, 10, 1\n    fmt: .asciz \"%d\\n\"\n.text\n.global main\nmain:\n    # your code here\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    n: .long 4\n    v: .long 5, -2, 10, 1\n    fmt: .asciz \"%d\\n\"\n.text\n.global main\nmain:\n    xorl %eax, %eax\n    xorl %ecx, %ecx\net_loop:\n    cmpl n, %ecx\n    je et_print\n    addl v(,%ecx,4), %eax\n    incl %ecx\n    jmp et_loop\net_print:\n    pushl %eax             # arguments right to left: sum, then the format\n    pushl $fmt\n    call printf\n    addl $8, %esp\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "example",
      "vars": {
       "n": 4,
       "v": [
        5,
        -2,
        10,
        1
       ]
      },
      "expect": {
       "stdout": "14\n"
      }
     },
     {
      "name": "negative sum",
      "vars": {
       "n": 2,
       "v": [
        -7,
        3
       ]
      },
      "expect": {
       "stdout": "-4\n"
      }
     },
     {
      "name": "n = 1",
      "vars": {
       "n": 1,
       "v": [
        0
       ]
      },
      "expect": {
       "stdout": "0\n"
      }
     },
     {
      "name": "n = 0",
      "vars": {
       "n": 0,
       "v": [
        9
       ]
      },
      "expect": {
       "stdout": "0\n"
      }
     }
    ],
    "explain": [
     "Push the value first, then `$fmt` (the address, with $), call, then clean up 8 bytes. The `\\n` in the format makes the output appear before the exit system call."
    ]
   }
  ]
 },
 {
  "id": "practice-6",
  "title": "Practice test 6",
  "kind": "practice",
  "source": "original",
  "minutes": 60,
  "total": 10,
  "intro": [
   "Original practice test: bit masks, a loop with div, write past the end of a string, counting characters."
  ],
  "questions": [
   {
    "id": "1a",
    "points": 1,
    "type": "value",
    "q": [
     "Write the amount of RAM allocated, both in **bits** and in **Bytes**, for each of the following variables declared in the `.data` section:",
     "    s:      .asciz \"Done!\\n\"",
     "    x:      .byte 010",
     "    ws:     .word 1, 2",
     "    myWord: .long 0",
     "    text:   .ascii \"a b c\"",
     "    gap:    .space 7"
    ],
    "fields": [
     {
      "label": "s bits",
      "answer": "56",
      "base": "dec"
     },
     {
      "label": "s Bytes",
      "answer": "7",
      "base": "dec"
     },
     {
      "label": "x bits",
      "answer": "8",
      "base": "dec"
     },
     {
      "label": "x Bytes",
      "answer": "1",
      "base": "dec"
     },
     {
      "label": "ws bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "ws Bytes",
      "answer": "4",
      "base": "dec"
     },
     {
      "label": "myWord bits",
      "answer": "32",
      "base": "dec"
     },
     {
      "label": "myWord Bytes",
      "answer": "4",
      "base": "dec"
     },
     {
      "label": "text bits",
      "answer": "40",
      "base": "dec"
     },
     {
      "label": "text Bytes",
      "answer": "5",
      "base": "dec"
     },
     {
      "label": "gap bits",
      "answer": "56",
      "base": "dec"
     },
     {
      "label": "gap Bytes",
      "answer": "7",
      "base": "dec"
     }
    ],
    "explain": [
     "\"Done!\\n\" = 6 characters + null = 7. `.byte 010` is one byte (holding octal 010 = 8).",
     "2 `.word` = 4; `myWord` is a `.long` = 4; \"a b c\" has 5 characters (spaces count), no terminator; `.space 7` = 7."
    ]
   },
   {
    "id": "1b",
    "points": 0.5,
    "type": "code",
    "q": [
     "Write a WRITE system call that prints the string `s` (declared with `.asciz`), without the null byte."
    ],
    "starter": ".data\n    s: .asciz \"Done!\\n\"\n.text\n.global main\nmain:\n    # your WRITE system call here\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    s: .asciz \"Done!\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $s, %ecx\n    movl $6, %edx\n    int $0x80\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "output",
      "expect": {
       "stdout": "Done!\n",
       "exit": 0
      }
     }
    ],
    "explain": [
     "D, o, n, e, !, newline = 6 bytes."
    ]
   },
   {
    "id": "2",
    "points": 1,
    "type": "value",
    "q": [
     "Convert:",
     "- `0x00C0FFEE` to base 2",
     "- `1000 0000 0000 0000 0000 0000 0000 0001` (base 2) to base 16",
     "- the same 32-bit pattern, read as a **signed** integer, to base 10"
    ],
    "fields": [
     {
      "label": "0x00C0FFEE in base 2",
      "answer": "0b00000000110000001111111111101110",
      "base": "any"
     },
     {
      "label": "1000 ... 0001 in base 16",
      "answer": "0x80000001",
      "base": "hex"
     },
     {
      "label": "as signed, base 10",
      "answer": "-2147483647",
      "base": "dec"
     }
    ],
    "explain": [
     "C=1100 0=0000 F=1111 F=1111 E=1110 E=1110.",
     "1000 = 8, six 0000 groups, 0001 = 1 → 0x80000001.",
     "The sign bit is set: value = −2^31 + 1 = −2147483647."
    ]
   },
   {
    "id": "3",
    "points": 2,
    "type": "value",
    "q": [
     "We execute in the debugger:",
     "    b main; b et_exit; run; stepi; stepi; i r eax; c; i r eax; i r edx",
     "Write the three values, in order, in base 16."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $0xA5A5A5A5, %eax\n    notl %eax\n    andl $0x0F0F0F0F, %eax\n    orl $0xF0000000, %eax\net1:\n    movl $0x10, %ebx\n    mull %ebx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b main; b et_exit; run; stepi; stepi; i r eax; c; i r eax; i r edx",
    "fields": [
     {
      "label": "EAX (1)",
      "answer": "0x5a5a5a5a",
      "base": "hex",
      "reg": "eax",
      "at": "main",
      "step": 2
     },
     {
      "label": "EAX (2)",
      "answer": "0xa0a0a0a0",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0xf",
      "base": "hex",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`notl` flips every bit: A (1010) ↔ 5 (0101) → 0x5A5A5A5A.",
     "`andl $0x0F0F0F0F` keeps the low nibble of each byte: 0x0A0A0A0A; `orl $0xF0000000` → 0xFA0A0A0A.",
     "`mull` by 16 = shift left by 4 into EDX:EAX: 0xF_A0A0A0A0 → EDX = 0xF, EAX = 0xA0A0A0A0."
    ]
   },
   {
    "id": "4",
    "points": 1.5,
    "type": "text",
    "q": [
     "The programmer wanted to print only `Hi` and a newline but wrote 6 in %edx. What is printed? Is there an error?"
    ],
    "code": ".data\n    s1: .ascii \"Hi\\n\"\n    s2: .ascii \"XY\\n\"\n.text\n.global main\nmain:\n    movl $4, %eax\n    movl $1, %ebx\n    movl $s1, %ecx\n    movl $6, %edx\n    int $0x80\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "answer": [
     "write does not know where a string ends: it prints exactly %edx = 6 bytes starting at s1.",
     "s2 follows s1 in memory, so the output is `Hi`, newline, `XY`, newline. No error and no crash: the bytes belong to the program.",
     "The system call returns 6 (bytes written) in %eax. Fix: `movl $3, %edx`."
    ],
    "explain": [
     "Simulator output: \"Hi\\nXY\\n\" and a normal exit."
    ]
   },
   {
    "id": "5",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 10) at `et_exit`."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $84, %eax\n    movl $36, %ebx\n    xorl %ecx, %ecx\net_loop:\n    cmpl $0, %ebx\n    je et_exit\n    xorl %edx, %edx\n    divl %ebx\n    movl %ebx, %eax\n    movl %edx, %ebx\n    incl %ecx\n    jmp et_loop\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "12",
      "base": "dec",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0",
      "base": "dec",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "2",
      "base": "dec",
      "reg": "ecx",
      "at": "et_exit"
     },
     {
      "label": "EDX",
      "answer": "0",
      "base": "dec",
      "reg": "edx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "This is Euclid's algorithm: (84, 36) → 84 mod 36 = 12 → (36, 12) → 36 mod 12 = 0 → (12, 0). Two iterations.",
     "EAX = gcd = 12, EBX = 0, the last remainder EDX = 0."
    ]
   },
   {
    "id": "6",
    "points": 1,
    "type": "value",
    "q": [
     "Write the register values (in base 16) at `et_exit`."
    ],
    "code": ".data\n.text\n.global main\nmain:\n    movl $0x80000001, %eax\n    movl %eax, %ebx\n    shll $1, %eax\n    adcl $0, %eax\n    sarl $1, %ebx\n    movl $010, %ecx\n    shrl %cl, %ebx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "gdb": "b et_exit; run; i r",
    "fields": [
     {
      "label": "EAX",
      "answer": "0x3",
      "base": "hex",
      "reg": "eax",
      "at": "et_exit"
     },
     {
      "label": "EBX",
      "answer": "0xc00000",
      "base": "hex",
      "reg": "ebx",
      "at": "et_exit"
     },
     {
      "label": "ECX",
      "answer": "0x8",
      "base": "hex",
      "reg": "ecx",
      "at": "et_exit"
     }
    ],
    "explain": [
     "`shll $1` on 0x80000001 → 0x00000002, and the bit shifted out (1) goes to CF. `adcl $0` adds CF: EAX = 3.",
     "`sarl $1` keeps the sign: 0xC0000000. `$010` is octal = 8, so `shrl %cl` shifts by 8: 0x00C00000."
    ]
   },
   {
    "id": "7",
    "points": 1,
    "type": "text",
    "q": [
     "Write two **distinct** ways to load into %al the character at index 6 of the string `s` (declared with `.asciz`)."
    ],
    "answer": [
     "Characters are 1 byte: offset 6.",
     "1) `movb s+6, %al`",
     "2) `movl $6, %ecx` then `movb s(%ecx), %al` (same as `s(,%ecx,1)`)",
     "3) `lea s, %esi` then `movb 6(%esi), %al`"
    ],
    "explain": [
     "Any two different addressing modes."
    ]
   },
   {
    "id": "8",
    "points": 1,
    "type": "code",
    "q": [
     "Write a code sequence in `main` that counts how many times the character stored in `c` (a `.byte`) appears in the null-terminated string `s`, and stores the count in `cnt`."
    ],
    "starter": ".data\n    s: .asciz \"banana\"\n    c: .byte 'a'\n    cnt: .long 0\n.text\n.global main\nmain:\n    # your code here\n\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "solution": ".data\n    s: .asciz \"banana\"\n    c: .byte 'a'\n    cnt: .long 0\n.text\n.global main\nmain:\n    xorl %ecx, %ecx        # index\n    xorl %eax, %eax        # count\n    movb c, %dl\net_loop:\n    movb s(%ecx), %bl\n    cmpb $0, %bl\n    je et_done\n    cmpb %dl, %bl\n    jne et_next\n    incl %eax\net_next:\n    incl %ecx\n    jmp et_loop\net_done:\n    movl %eax, cnt\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80",
    "tests": [
     {
      "name": "banana / a",
      "vars": {
       "s": "banana",
       "c": 97
      },
      "expect": {
       "mem": {
        "cnt": 3
       }
      }
     },
     {
      "name": "empty string",
      "vars": {
       "s": "",
       "c": 120
      },
      "expect": {
       "mem": {
        "cnt": 0
       }
      }
     },
     {
      "name": "only that character",
      "vars": {
       "s": "aaa",
       "c": 97
      },
      "expect": {
       "mem": {
        "cnt": 3
       }
      }
     },
     {
      "name": "not present",
      "vars": {
       "s": "xyz",
       "c": 113
      },
      "expect": {
       "mem": {
        "cnt": 0
       }
      }
     }
    ],
    "explain": [
     "Compare bytes with the `b` suffix (`cmpb`), stop at the null byte, and keep the count in a 32-bit register."
    ]
   }
  ]
 }
];
