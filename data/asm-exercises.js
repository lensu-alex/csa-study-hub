// Assembly exercises (x86, 32-bit, AT&T syntax) with tests run in assets/x86.js.
// window.ASM_EX = [ { id, title, level, topic, lesson, task: [lines], starter, solution, hint, tests: [...], at? } ]
// Every solution was run against all of its tests in the simulator (see the checker in the LAB-GUIDE workflow).
(function () {
const R = String.raw;
const EXIT = "et_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n";
const HOLE = "    # write your code here\n\n";
// a full program: .data, optional procedures before main, main's code, then the et_exit block
const prog = (data, code, procs) => ".data\n" + data.replace(/^\n/, "") + ".text\n" + (procs ? procs.replace(/^\n/, "") : "") + ".global main\nmain:\n" + code.replace(/^\n/, "") + EXIT;
const start = (data, procs, pre) => prog(data, (pre ? pre.replace(/^\n/, "") : "") + HOLE, procs);

window.ASM_EX = [
// ---------------- data ----------------
{
  id: "e01", title: "Swap two variables", level: 1, topic: "data", lesson: "l02",
  task: ["Swap the values of the variables `x` and `y` (both .long).", "After the program, `x` holds the old `y` and `y` holds the old `x`."],
  starter: start(R`
x: .long 5
y: .long 9
`),
  solution: prog(R`
x: .long 5
y: .long 9
`, R`
    movl x, %eax
    movl y, %ebx
    movl %ebx, x
    movl %eax, y
`),
  hint: "Two memory operands in one mov are not allowed: load both into registers, then store them crosswise.",
  tests: [
    { name: "example", vars: { x: 5, y: 9 }, expect: { mem: { x: 9, y: 5 } } },
    { name: "zero and negative", vars: { x: 0, y: -1 }, expect: { mem: { x: -1, y: 0 } } },
    { name: "equal values", vars: { x: 7, y: 7 }, expect: { mem: { x: 7, y: 7 } } }
  ]
},
{
  id: "e02", title: "Lowest byte, highest word", level: 2, topic: "data", lesson: "l01",
  task: ["`x` is a .long. Store its lowest byte (bits 0–7) in `lo` (.byte) and its highest 16 bits (bits 16–31) in `hi` (.word).", "Example: x = 0x12345678 gives lo = 0x78 and hi = 0x1234."],
  starter: start(R`
x: .long 0x12345678
lo: .byte 0
hi: .word 0
`),
  solution: prog(R`
x: .long 0x12345678
lo: .byte 0
hi: .word 0
`, R`
    movb x, %al
    movb %al, lo
    movw x+2, %ax
    movw %ax, hi
`),
  hint: "Little endian: the byte at address x is the lowest one, and the two bytes at x+2 are the high word.",
  tests: [
    { name: "example", vars: { x: 0x12345678 }, expect: { mem: { lo: 0x78, hi: 0x1234 } } },
    { name: "0xAABBCCDD", vars: { x: 0xAABBCCDD }, expect: { mem: { lo: 0xDD, hi: 0xAABB } } },
    { name: "small number", vars: { x: 255 }, expect: { mem: { lo: 255, hi: 0 } } }
  ]
},
{
  id: "e03", title: "Build a number from two bytes", level: 1, topic: "data", lesson: "l01",
  task: ["`a` and `b` are bytes. Make `%eax` equal to a × 256 + b by putting `a` in `%ah` and `b` in `%al` (the rest of %eax must be 0).", "The result is checked in `%eax` at the label `et_exit`."],
  starter: start(R`
a: .byte 0x12
b: .byte 0x34
`),
  solution: prog(R`
a: .byte 0x12
b: .byte 0x34
`, R`
    xorl %eax, %eax
    movb a, %ah
    movb b, %al
`),
  hint: "Clear the whole register first with xorl %eax, %eax; then the two byte moves fill bits 8–15 and 0–7.",
  at: "et_exit",
  tests: [
    { name: "example", vars: { a: 0x12, b: 0x34 }, expect: { regs: { eax: 0x1234 } } },
    { name: "a = 1, b = 0", vars: { a: 1, b: 0 }, expect: { regs: { eax: 256 } } },
    { name: "both 255", vars: { a: 255, b: 255 }, expect: { regs: { eax: 65535 } } }
  ]
},
// ---------------- arithmetic ----------------
{
  id: "e04", title: "x + y − z", level: 1, topic: "arithmetic", lesson: "l03",
  task: ["Compute x + y − z and store it in `r`. All are .long (signed)."],
  starter: start(R`
x: .long 10
y: .long 20
z: .long 5
r: .long 0
`),
  solution: prog(R`
x: .long 10
y: .long 20
z: .long 5
r: .long 0
`, R`
    movl x, %eax
    addl y, %eax
    subl z, %eax
    movl %eax, r
`),
  hint: "Work in %eax: load x, add y, subtract z, then store.",
  tests: [
    { name: "example", vars: { x: 10, y: 20, z: 5 }, expect: { mem: { r: 25 } } },
    { name: "negative result", vars: { x: 0, y: 0, z: 7 }, expect: { mem: { r: -7 } } },
    { name: "negatives", vars: { x: -5, y: 3, z: -2 }, expect: { mem: { r: 0 } } }
  ]
},
{
  id: "e05", title: "ECX ← EAX + EBX − ECX", level: 1, topic: "arithmetic", lesson: "l03",
  task: ["The starter loads a, b, c into `%eax`, `%ebx`, `%ecx`.", "Compute ECX ← EAX + EBX − ECX using only registers. The result is checked in `%ecx` at `et_exit`."],
  starter: start(R`
a: .long 1
b: .long 2
c: .long 3
`, "", R`
    movl a, %eax
    movl b, %ebx
    movl c, %ecx
`),
  solution: prog(R`
a: .long 1
b: .long 2
c: .long 3
`, R`
    movl a, %eax
    movl b, %ebx
    movl c, %ecx
    negl %ecx
    addl %eax, %ecx
    addl %ebx, %ecx
`),
  hint: "Turn ecx into −ecx with neg, then add eax and ebx to it.",
  at: "et_exit",
  tests: [
    { name: "1 + 2 − 3", vars: { a: 1, b: 2, c: 3 }, expect: { regs: { ecx: 0 } } },
    { name: "10 + 20 − 5", vars: { a: 10, b: 20, c: 5 }, expect: { regs: { ecx: 25 } } },
    { name: "negative result", vars: { a: 0, b: 0, c: 1 }, expect: { regs: { ecx: -1 } } }
  ]
},
{
  id: "e06", title: "inc, dec, neg in memory", level: 1, topic: "arithmetic", lesson: "l03",
  task: ["Directly in memory (without loading into registers): add 1 to `a`, subtract 1 from `b`, and replace `c` by −c."],
  starter: start(R`
a: .long 10
b: .long 10
c: .long 10
`),
  solution: prog(R`
a: .long 10
b: .long 10
c: .long 10
`, R`
    incl a
    decl b
    negl c
`),
  hint: "With a memory operand and no register, the size suffix is required: incl, decl, negl.",
  tests: [
    { name: "example", vars: { a: 10, b: 10, c: 10 }, expect: { mem: { a: 11, b: 9, c: -10 } } },
    { name: "zeros", vars: { a: 0, b: 0, c: 0 }, expect: { mem: { a: 1, b: -1, c: 0 } } },
    { name: "negatives", vars: { a: -1, b: -5, c: -8 }, expect: { mem: { a: 0, b: -6, c: 8 } } }
  ]
},
// ---------------- mul / div ----------------
{
  id: "e07", title: "A 64-bit product", level: 2, topic: "muldiv", lesson: "l04",
  task: ["Multiply the unsigned numbers `x` and `y`. Store the low 32 bits of the product in `lo` and the high 32 bits in `hi`."],
  starter: start(R`
x: .long 6
y: .long 7
lo: .long 0
hi: .long 0
`),
  solution: prog(R`
x: .long 6
y: .long 7
lo: .long 0
hi: .long 0
`, R`
    movl x, %eax
    mull y
    movl %eax, lo
    movl %edx, hi
`),
  hint: "mull puts the product in %edx:%eax: edx is the high half.",
  tests: [
    { name: "6 × 7", vars: { x: 6, y: 7 }, expect: { mem: { lo: 42, hi: 0 } } },
    { name: "2^31 × 2", vars: { x: 0x80000000, y: 2 }, expect: { mem: { lo: 0, hi: 1 } } },
    { name: "largest", vars: { x: 0xFFFFFFFF, y: 0xFFFFFFFF }, expect: { mem: { lo: 1, hi: 0xFFFFFFFE } } },
    { name: "times zero", vars: { x: 12345, y: 0 }, expect: { mem: { lo: 0, hi: 0 } } }
  ]
},
{
  id: "e08", title: "Quotient and remainder", level: 1, topic: "muldiv", lesson: "l04",
  task: ["`x` and `y` are unsigned, y ≠ 0. Store x / y in `q` and x mod y in `r`."],
  starter: start(R`
x: .long 30
y: .long 7
q: .long 0
r: .long 0
`),
  solution: prog(R`
x: .long 30
y: .long 7
q: .long 0
r: .long 0
`, R`
    movl x, %eax
    xorl %edx, %edx
    divl y
    movl %eax, q
    movl %edx, r
`),
  hint: "Clear %edx before divl: the dividend is edx:eax. Quotient in eax, remainder in edx.",
  tests: [
    { name: "30 / 7", vars: { x: 30, y: 7 }, expect: { mem: { q: 4, r: 2 } } },
    { name: "x < y", vars: { x: 5, y: 10 }, expect: { mem: { q: 0, r: 5 } } },
    { name: "divide by 1", vars: { x: 100, y: 1 }, expect: { mem: { q: 100, r: 0 } } },
    { name: "large unsigned", vars: { x: 4294967295, y: 16 }, expect: { mem: { q: 268435455, r: 15 } } }
  ]
},
{
  id: "e09", title: "Signed division", level: 2, topic: "muldiv", lesson: "l04",
  task: ["`x` and `y` are signed, y ≠ 0. Store the quotient of x / y in `q` and the remainder in `r` (like C: the quotient is truncated toward 0, the remainder has the sign of x)."],
  starter: start(R`
x: .long -7
y: .long 2
q: .long 0
r: .long 0
`),
  solution: prog(R`
x: .long -7
y: .long 2
q: .long 0
r: .long 0
`, R`
    movl x, %eax
    cltd
    idivl y
    movl %eax, q
    movl %edx, r
`),
  hint: "Use cltd (sign-extend eax into edx) instead of clearing edx, then idivl.",
  tests: [
    { name: "−7 / 2", vars: { x: -7, y: 2 }, expect: { mem: { q: -3, r: -1 } } },
    { name: "7 / −2", vars: { x: 7, y: -2 }, expect: { mem: { q: -3, r: 1 } } },
    { name: "−30 / −7", vars: { x: -30, y: -7 }, expect: { mem: { q: 4, r: -2 } } },
    { name: "30 / 7", vars: { x: 30, y: 7 }, expect: { mem: { q: 4, r: 2 } } }
  ]
},
{
  id: "e10", title: "(x / 16) + (y × 16)", level: 1, topic: "muldiv", lesson: "l04",
  task: ["`x` and `y` are natural numbers. Compute (x / 16) + (y × 16) (integer division) and store it in `res`.", "Try it once with div/mul and once with shifts: both must give the same result."],
  starter: start(R`
x: .long 32
y: .long 1
res: .long 0
`),
  solution: prog(R`
x: .long 32
y: .long 1
res: .long 0
`, R`
    movl x, %eax
    shrl $4, %eax
    movl y, %ebx
    shll $4, %ebx
    addl %ebx, %eax
    movl %eax, res
`),
  hint: "Dividing a natural number by 16 = shifting right by 4; multiplying by 16 = shifting left by 4.",
  tests: [
    { name: "32 and 1", vars: { x: 32, y: 1 }, expect: { mem: { res: 18 } } },
    { name: "x < 16", vars: { x: 15, y: 0 }, expect: { mem: { res: 0 } } },
    { name: "100 and 10", vars: { x: 100, y: 10 }, expect: { mem: { res: 166 } } }
  ]
},
{
  id: "e11", title: "(a × b) / (c × c)", level: 2, topic: "muldiv", lesson: "l04",
  task: ["Unsigned numbers, c ≠ 0. Compute (a × b) / c² (integer quotient) and store it in `r`."],
  starter: start(R`
a: .long 6
b: .long 6
c: .long 3
r: .long 0
`),
  solution: prog(R`
a: .long 6
b: .long 6
c: .long 3
r: .long 0
`, R`
    movl c, %eax
    mull c
    movl %eax, %ecx
    movl a, %eax
    mull b
    divl %ecx
    movl %eax, r
`),
  hint: "Compute c² first and keep it in %ecx: the second mull overwrites both eax and edx, and its edx:eax is exactly what divl needs.",
  tests: [
    { name: "36 / 9", vars: { a: 6, b: 6, c: 3 }, expect: { mem: { r: 4 } } },
    { name: "50 / 16", vars: { a: 10, b: 5, c: 4 }, expect: { mem: { r: 3 } } },
    { name: "zero product", vars: { a: 7, b: 0, c: 5 }, expect: { mem: { r: 0 } } },
    { name: "product over 32 bits", vars: { a: 100000, b: 100000, c: 1000 }, expect: { mem: { r: 10000 } } }
  ]
},
// ---------------- logic ----------------
{
  id: "e12", title: "Odd or even", level: 1, topic: "logic", lesson: "l05",
  task: ["Put 1 in `%eax` if `x` is odd and 0 if it is even. No division. Checked at `et_exit`."],
  starter: start(R`
x: .long 13
`),
  solution: prog(R`
x: .long 13
`, R`
    movl x, %eax
    andl $1, %eax
`),
  hint: "Bit 0 tells odd/even: and with 1.",
  at: "et_exit",
  tests: [
    { name: "13", vars: { x: 13 }, expect: { regs: { eax: 1 } } },
    { name: "zero", vars: { x: 0 }, expect: { regs: { eax: 0 } } },
    { name: "−3", vars: { x: -3 }, expect: { regs: { eax: 1 } } },
    { name: "8", vars: { x: 8 }, expect: { regs: { eax: 0 } } }
  ]
},
{
  id: "e13", title: "Combine with masks", level: 1, topic: "logic", lesson: "l05",
  task: ["Compute (x & 0xFFFF0000) + (y & 0x0000FFFF) and store it in `r`: the top half of x with the bottom half of y."],
  starter: start(R`
x: .long 0x12345678
y: .long 0x9ABCDEF0
r: .long 0
`),
  solution: prog(R`
x: .long 0x12345678
y: .long 0x9ABCDEF0
r: .long 0
`, R`
    movl x, %eax
    andl $0xFFFF0000, %eax
    movl y, %ebx
    andl $0x0000FFFF, %ebx
    addl %ebx, %eax
    movl %eax, r
`),
  hint: "and with a mask keeps only the bits where the mask has 1s.",
  tests: [
    { name: "example", vars: { x: 0x12345678, y: 0x9ABCDEF0 }, expect: { mem: { r: 0x1234DEF0 } } },
    { name: "x = 0", vars: { x: 0, y: -1 }, expect: { mem: { r: 0xFFFF } } },
    { name: "both halves empty", vars: { x: 0xFFFF, y: 0x10000 }, expect: { mem: { r: 0 } } }
  ]
},
{
  id: "e14", title: "Multiply by 10 with shifts", level: 1, topic: "logic", lesson: "l05",
  task: ["Store x × 10 in `r` without mul or imul: use shifts and add (x × 10 = x × 8 + x × 2)."],
  starter: start(R`
x: .long 3
r: .long 0
`),
  solution: prog(R`
x: .long 3
r: .long 0
`, R`
    movl x, %eax
    movl %eax, %ebx
    shll $3, %eax
    shll $1, %ebx
    addl %ebx, %eax
    movl %eax, r
`),
  hint: "shl $3 multiplies by 8 and shl $1 by 2; add the two copies.",
  tests: [
    { name: "3", vars: { x: 3 }, expect: { mem: { r: 30 } } },
    { name: "zero", vars: { x: 0 }, expect: { mem: { r: 0 } } },
    { name: "negative", vars: { x: -4 }, expect: { mem: { r: -40 } } },
    { name: "123456", vars: { x: 123456 }, expect: { mem: { r: 1234560 } } }
  ]
},
{
  id: "e15", title: "Swap with xor", level: 2, topic: "logic", lesson: "l05",
  task: ["The starter loads a into `%eax` and b into `%ebx`. Swap the two registers using only xor: no other register, no memory, no xchg.", "At `et_exit`, %eax must hold b and %ebx must hold a."],
  starter: start(R`
a: .long 5
b: .long 9
`, "", R`
    movl a, %eax
    movl b, %ebx
`),
  solution: prog(R`
a: .long 5
b: .long 9
`, R`
    movl a, %eax
    movl b, %ebx
    xorl %ebx, %eax
    xorl %eax, %ebx
    xorl %ebx, %eax
`),
  hint: "Three xors: eax ^= ebx, ebx ^= eax, eax ^= ebx.",
  at: "et_exit",
  tests: [
    { name: "5 and 9", vars: { a: 5, b: 9 }, expect: { regs: { eax: 9, ebx: 5 } } },
    { name: "negative", vars: { a: -1, b: 0 }, expect: { regs: { eax: 0, ebx: -1 } } },
    { name: "large", vars: { a: 0x12345678, b: 0x87654321 }, expect: { regs: { eax: 0x87654321, ebx: 0x12345678 } } }
  ]
},
{
  id: "e16", title: "Count the 1 bits", level: 2, topic: "logic", lesson: "l05",
  task: ["Put in `%eax` the number of bits equal to 1 in the binary representation of `x` (treat x as unsigned). Checked at `et_exit`."],
  starter: start(R`
x: .long 7
`),
  solution: prog(R`
x: .long 7
`, R`
    movl x, %ebx
    xorl %eax, %eax
bits_loop:
    cmpl $0, %ebx
    je et_exit
    movl %ebx, %ecx
    andl $1, %ecx
    addl %ecx, %eax
    shrl $1, %ebx
    jmp bits_loop
`),
  hint: "Repeat while the number is not 0: add its lowest bit (and $1) to the count, then shift it right by 1 with shr.",
  at: "et_exit",
  tests: [
    { name: "7", vars: { x: 7 }, expect: { regs: { eax: 3 } } },
    { name: "zero", vars: { x: 0 }, expect: { regs: { eax: 0 } } },
    { name: "all ones", vars: { x: -1 }, expect: { regs: { eax: 32 } } },
    { name: "0x80000001", vars: { x: 0x80000001 }, expect: { regs: { eax: 2 } } }
  ]
},
{
  id: "e17", title: "Power of two?", level: 2, topic: "logic", lesson: "l05",
  task: ["`x` is unsigned. Put 1 in `%eax` if x is a power of two (1, 2, 4, …), otherwise 0 (also for x = 0). Checked at `et_exit`."],
  starter: start(R`
x: .long 64
`),
  solution: prog(R`
x: .long 64
`, R`
    movl x, %ebx
    xorl %eax, %eax
    cmpl $0, %ebx
    je et_exit
    movl %ebx, %ecx
    decl %ecx
    testl %ecx, %ebx
    jnz et_exit
    movl $1, %eax
`),
  hint: "x & (x − 1) clears the lowest 1 bit; it is 0 exactly for powers of two (and for 0, which you handle separately).",
  at: "et_exit",
  tests: [
    { name: "64", vars: { x: 64 }, expect: { regs: { eax: 1 } } },
    { name: "1", vars: { x: 1 }, expect: { regs: { eax: 1 } } },
    { name: "zero", vars: { x: 0 }, expect: { regs: { eax: 0 } } },
    { name: "12", vars: { x: 12 }, expect: { regs: { eax: 0 } } },
    { name: "2^31", vars: { x: 0x80000000 }, expect: { regs: { eax: 1 } } }
  ]
},
// ---------------- jumps ----------------
{
  id: "e18", title: "Maximum of two", level: 1, topic: "jumps", lesson: "l06",
  task: ["`a` and `b` are signed. Store the larger one in `mx`."],
  starter: start(R`
a: .long 5
b: .long -3
mx: .long 0
`),
  solution: prog(R`
a: .long 5
b: .long -3
mx: .long 0
`, R`
    movl a, %eax
    cmpl b, %eax
    jge keep_a
    movl b, %eax
keep_a:
    movl %eax, mx
`),
  hint: "cmpl b, %eax then jge (signed!) jumps when eax ≥ b.",
  tests: [
    { name: "5 and −3", vars: { a: 5, b: -3 }, expect: { mem: { mx: 5 } } },
    { name: "both negative", vars: { a: -10, b: -2 }, expect: { mem: { mx: -2 } } },
    { name: "equal", vars: { a: 4, b: 4 }, expect: { mem: { mx: 4 } } }
  ]
},
{
  id: "e19", title: "Minimum of three", level: 1, topic: "jumps", lesson: "l06",
  task: ["`a`, `b`, `c` are signed. Store the smallest of them in `min` (lab 0x00, exercise 4.2.3)."],
  starter: start(R`
a: .long 3
b: .long 1
c: .long 2
min: .long 0
`),
  solution: prog(R`
a: .long 3
b: .long 1
c: .long 2
min: .long 0
`, R`
    movl a, %eax
    cmpl b, %eax
    jle check_c
    movl b, %eax
check_c:
    cmpl c, %eax
    jle store
    movl c, %eax
store:
    movl %eax, min
`),
  hint: "Keep the current minimum in %eax and compare it with b, then with c.",
  tests: [
    { name: "3 1 2", vars: { a: 3, b: 1, c: 2 }, expect: { mem: { min: 1 } } },
    { name: "with negatives", vars: { a: -5, b: 0, c: 5 }, expect: { mem: { min: -5 } } },
    { name: "all equal", vars: { a: 7, b: 7, c: 7 }, expect: { mem: { min: 7 } } },
    { name: "last is smallest", vars: { a: 2, b: 9, c: -1 }, expect: { mem: { min: -1 } } }
  ]
},
{
  id: "e20", title: "Sign of a number", level: 1, topic: "jumps", lesson: "l06",
  task: ["Put −1 in `%eax` if x < 0, 0 if x = 0 and 1 if x > 0. Checked at `et_exit`."],
  starter: start(R`
x: .long -8
`),
  solution: prog(R`
x: .long -8
`, R`
    movl x, %ebx
    xorl %eax, %eax
    cmpl $0, %ebx
    je et_exit
    jl negative
    movl $1, %eax
    jmp et_exit
negative:
    movl $-1, %eax
`),
  hint: "One cmpl $0 is enough: the flags stay valid for several conditional jumps in a row.",
  at: "et_exit",
  tests: [
    { name: "−8", vars: { x: -8 }, expect: { regs: { eax: -1 } } },
    { name: "zero", vars: { x: 0 }, expect: { regs: { eax: 0 } } },
    { name: "25", vars: { x: 25 }, expect: { regs: { eax: 1 } } },
    { name: "most negative", vars: { x: -2147483648 }, expect: { regs: { eax: -1 } } }
  ]
},
{
  id: "e21", title: "Unsigned maximum", level: 2, topic: "jumps", lesson: "l06",
  task: ["`a` and `b` are **unsigned**. Store the larger one in `mx`. (0xFFFFFFFF is the largest unsigned number, even though it is −1 as signed.)"],
  starter: start(R`
a: .long 5
b: .long 0xFFFFFFFF
mx: .long 0
`),
  solution: prog(R`
a: .long 5
b: .long 0xFFFFFFFF
mx: .long 0
`, R`
    movl a, %eax
    cmpl b, %eax
    jae keep_a
    movl b, %eax
keep_a:
    movl %eax, mx
`),
  hint: "Same as the signed version, but with jae/ja (above) instead of jge/jg.",
  tests: [
    { name: "5 and 0xFFFFFFFF", vars: { a: 5, b: 0xFFFFFFFF }, expect: { mem: { mx: 0xFFFFFFFF } } },
    { name: "3 and 10", vars: { a: 3, b: 10 }, expect: { mem: { mx: 10 } } },
    { name: "2^31 vs 2^31 − 1", vars: { a: 0x80000000, b: 0x7FFFFFFF }, expect: { mem: { mx: 0x80000000 } } }
  ]
},
{
  id: "e22", title: "Absolute value", level: 1, topic: "jumps", lesson: "l06",
  task: ["Store |x| in `r` (x is signed and not −2^31)."],
  starter: start(R`
x: .long -5
r: .long 0
`),
  solution: prog(R`
x: .long -5
r: .long 0
`, R`
    movl x, %eax
    cmpl $0, %eax
    jge positive
    negl %eax
positive:
    movl %eax, r
`),
  hint: "If the number is negative, neg it.",
  tests: [
    { name: "−5", vars: { x: -5 }, expect: { mem: { r: 5 } } },
    { name: "zero", vars: { x: 0 }, expect: { mem: { r: 0 } } },
    { name: "12", vars: { x: 12 }, expect: { mem: { r: 12 } } },
    { name: "−1", vars: { x: -1 }, expect: { mem: { r: 1 } } }
  ]
},
// ---------------- loops ----------------
{
  id: "e23", title: "Sum 1 + 2 + … + n", level: 1, topic: "loops", lesson: "l07",
  task: ["Put 1 + 2 + … + n in `%eax` (0 when n = 0). Checked at `et_exit`."],
  starter: start(R`
n: .long 5
`),
  solution: prog(R`
n: .long 5
`, R`
    xorl %eax, %eax
    movl n, %ecx
    jecxz et_exit
sum_loop:
    addl %ecx, %eax
    loop sum_loop
`),
  hint: "loop counts %ecx down from n to 1, so add %ecx each time; skip the loop when n = 0 (jecxz).",
  at: "et_exit",
  tests: [
    { name: "n = 5", vars: { n: 5 }, expect: { regs: { eax: 15 } } },
    { name: "n = 1", vars: { n: 1 }, expect: { regs: { eax: 1 } } },
    { name: "n = 0", vars: { n: 0 }, expect: { regs: { eax: 0 } } },
    { name: "n = 100", vars: { n: 100 }, expect: { regs: { eax: 5050 } } }
  ]
},
{
  id: "e24", title: "Factorial", level: 1, topic: "loops", lesson: "l07",
  task: ["Put n! in `%eax` (0! = 1; n ≤ 12 so the result fits in 32 bits). Checked at `et_exit`."],
  starter: start(R`
n: .long 5
`),
  solution: prog(R`
n: .long 5
`, R`
    movl $1, %eax
    movl n, %ecx
    jecxz et_exit
fact_loop:
    mull %ecx
    loop fact_loop
`),
  hint: "Start from 1 and multiply by n, n−1, …, 1 (mull %ecx inside a loop). n = 0 must skip the loop.",
  at: "et_exit",
  tests: [
    { name: "5!", vars: { n: 5 }, expect: { regs: { eax: 120 } } },
    { name: "0!", vars: { n: 0 }, expect: { regs: { eax: 1 } } },
    { name: "1!", vars: { n: 1 }, expect: { regs: { eax: 1 } } },
    { name: "10!", vars: { n: 10 }, expect: { regs: { eax: 3628800 } } }
  ]
},
{
  id: "e25", title: "Fibonacci", level: 2, topic: "loops", lesson: "l07",
  task: ["With t0 = 0, t1 = 1, t(k) = t(k−1) + t(k−2), put t(n) in `%eax`. Checked at `et_exit`."],
  starter: start(R`
n: .long 5
`),
  solution: prog(R`
n: .long 5
`, R`
    xorl %eax, %eax
    movl $1, %ebx
    movl n, %ecx
    jecxz et_exit
fib_loop:
    movl %eax, %edx
    addl %ebx, %edx
    movl %ebx, %eax
    movl %edx, %ebx
    loop fib_loop
`),
  hint: "Keep two consecutive terms (eax = t(k), ebx = t(k+1)) and advance them n times.",
  at: "et_exit",
  tests: [
    { name: "t5", vars: { n: 5 }, expect: { regs: { eax: 5 } } },
    { name: "t0", vars: { n: 0 }, expect: { regs: { eax: 0 } } },
    { name: "t1", vars: { n: 1 }, expect: { regs: { eax: 1 } } },
    { name: "t10", vars: { n: 10 }, expect: { regs: { eax: 55 } } },
    { name: "t30", vars: { n: 30 }, expect: { regs: { eax: 832040 } } }
  ]
},
{
  id: "e26", title: "Prime or not", level: 2, topic: "loops", lesson: "l07",
  task: ["`n` is a natural number. Put 1 in `%eax` if n is prime and 0 otherwise (0 and 1 are not prime). Checked at `et_exit`."],
  starter: start(R`
n: .long 97
`),
  solution: prog(R`
n: .long 97
`, R`
    movl n, %ebx
    cmpl $2, %ebx
    jb not_prime
    movl $2, %ecx
try_div:
    cmpl %ebx, %ecx
    je prime
    movl %ebx, %eax
    xorl %edx, %edx
    divl %ecx
    cmpl $0, %edx
    je not_prime
    incl %ecx
    jmp try_div
prime:
    movl $1, %eax
    jmp et_exit
not_prime:
    xorl %eax, %eax
`),
  hint: "Try every divisor d from 2 to n − 1: if n mod d = 0 it is not prime. Clear %edx before each divl.",
  at: "et_exit",
  tests: [
    { name: "97", vars: { n: 97 }, expect: { regs: { eax: 1 } } },
    { name: "2", vars: { n: 2 }, expect: { regs: { eax: 1 } } },
    { name: "1", vars: { n: 1 }, expect: { regs: { eax: 0 } } },
    { name: "0", vars: { n: 0 }, expect: { regs: { eax: 0 } } },
    { name: "91 = 7 × 13", vars: { n: 91 }, expect: { regs: { eax: 0 } } }
  ]
},
{
  id: "e27", title: "Greatest common divisor", level: 2, topic: "loops", lesson: "l07",
  task: ["Put gcd(a, b) in `%eax` using Euclid's algorithm: while b ≠ 0, (a, b) = (b, a mod b). a, b are natural numbers, a > 0. Checked at `et_exit`."],
  starter: start(R`
a: .long 12
b: .long 18
`),
  solution: prog(R`
a: .long 12
b: .long 18
`, R`
    movl a, %eax
    movl b, %ebx
gcd_loop:
    cmpl $0, %ebx
    je et_exit
    xorl %edx, %edx
    divl %ebx
    movl %ebx, %eax
    movl %edx, %ebx
    jmp gcd_loop
`),
  hint: "divl gives the remainder in %edx; then shift the pair: eax = ebx, ebx = edx.",
  at: "et_exit",
  tests: [
    { name: "12, 18", vars: { a: 12, b: 18 }, expect: { regs: { eax: 6 } } },
    { name: "coprime", vars: { a: 17, b: 5 }, expect: { regs: { eax: 1 } } },
    { name: "b = 0", vars: { a: 7, b: 0 }, expect: { regs: { eax: 7 } } },
    { name: "100, 75", vars: { a: 100, b: 75 }, expect: { regs: { eax: 25 } } }
  ]
},
{
  id: "e28", title: "Integer log2", level: 2, topic: "loops", lesson: "l07",
  task: ["`n` ≥ 1 is unsigned. Put ⌊log2 n⌋ in `%eax` (the position of the highest 1 bit). Checked at `et_exit`."],
  starter: start(R`
n: .long 1000
`),
  solution: prog(R`
n: .long 1000
`, R`
    movl n, %ebx
    xorl %eax, %eax
log_loop:
    shrl $1, %ebx
    jz et_exit
    incl %eax
    jmp log_loop
`),
  hint: "Count how many times you can shift right by 1 before the number becomes 0, minus one.",
  at: "et_exit",
  tests: [
    { name: "1000", vars: { n: 1000 }, expect: { regs: { eax: 9 } } },
    { name: "1", vars: { n: 1 }, expect: { regs: { eax: 0 } } },
    { name: "2", vars: { n: 2 }, expect: { regs: { eax: 1 } } },
    { name: "2^31", vars: { n: 0x80000000 }, expect: { regs: { eax: 31 } } }
  ]
},
{
  id: "e29", title: "Perfect number", level: 2, topic: "loops", lesson: "l07",
  task: ["A number is perfect if it equals the sum of its divisors smaller than itself (6 = 1 + 2 + 3). Put 1 in `%eax` if `n` is perfect, else 0 (n = 1 is not perfect). Checked at `et_exit`."],
  starter: start(R`
n: .long 28
`),
  solution: prog(R`
n: .long 28
`, R`
    movl n, %ebx
    xorl %esi, %esi
    movl $1, %ecx
div_loop:
    cmpl %ebx, %ecx
    jae compare
    movl %ebx, %eax
    xorl %edx, %edx
    divl %ecx
    cmpl $0, %edx
    jne next
    addl %ecx, %esi
next:
    incl %ecx
    jmp div_loop
compare:
    xorl %eax, %eax
    cmpl %ebx, %esi
    jne et_exit
    cmpl $1, %ebx
    jbe et_exit
    movl $1, %eax
`),
  hint: "Sum every d from 1 to n − 1 with n mod d = 0 (keep the sum in a register divl does not touch), then compare with n.",
  at: "et_exit",
  tests: [
    { name: "28", vars: { n: 28 }, expect: { regs: { eax: 1 } } },
    { name: "6", vars: { n: 6 }, expect: { regs: { eax: 1 } } },
    { name: "12", vars: { n: 12 }, expect: { regs: { eax: 0 } } },
    { name: "1", vars: { n: 1 }, expect: { regs: { eax: 0 } } },
    { name: "496", vars: { n: 496 }, expect: { regs: { eax: 1 } } }
  ]
},
// ---------------- arrays ----------------
{
  id: "e30", title: "Sum of an array", level: 1, topic: "arrays", lesson: "l08",
  task: ["`v` is an array of `n` .long values (n ≥ 1). Store their sum in `sum`."],
  starter: start(R`
n: .long 5
v: .long 10, 20, 30, 40, 50
sum: .long 0
`),
  solution: prog(R`
n: .long 5
v: .long 10, 20, 30, 40, 50
sum: .long 0
`, R`
    lea v, %edi
    xorl %ecx, %ecx
    xorl %eax, %eax
sum_loop:
    cmpl n, %ecx
    je sum_done
    addl (%edi, %ecx, 4), %eax
    incl %ecx
    jmp sum_loop
sum_done:
    movl %eax, sum
`),
  hint: "Address of v in %edi, index in %ecx, element = (%edi, %ecx, 4).",
  tests: [
    { name: "example", vars: { n: 5, v: [10, 20, 30, 40, 50] }, expect: { mem: { sum: 150 } } },
    { name: "one negative element", vars: { n: 1, v: [-7] }, expect: { mem: { sum: -7 } } },
    { name: "cancels out", vars: { n: 4, v: [1, -1, 2, -2] }, expect: { mem: { sum: 0 } } }
  ]
},
{
  id: "e31", title: "Maximum and how often it occurs", level: 2, topic: "arrays", lesson: "l08",
  task: ["`v` has `n` ≥ 1 signed .long elements. Store the maximum in `mx` and the number of times it occurs in `cnt` (lab 0x00, exercise 4.3.1)."],
  starter: start(R`
n: .long 4
v: .long 1, 5, 3, 5
mx: .long 0
cnt: .long 0
`),
  solution: prog(R`
n: .long 4
v: .long 1, 5, 3, 5
mx: .long 0
cnt: .long 0
`, R`
    lea v, %edi
    movl (%edi), %eax
    xorl %ebx, %ebx
    xorl %ecx, %ecx
max_loop:
    cmpl n, %ecx
    je max_done
    movl (%edi, %ecx, 4), %edx
    cmpl %eax, %edx
    jl max_next
    jg new_max
    incl %ebx
    jmp max_next
new_max:
    movl %edx, %eax
    movl $1, %ebx
max_next:
    incl %ecx
    jmp max_loop
max_done:
    movl %eax, mx
    movl %ebx, cnt
`),
  hint: "Start with max = v[0], count = 0 and scan every element: bigger resets the count to 1, equal increments it.",
  tests: [
    { name: "1 5 3 5", vars: { n: 4, v: [1, 5, 3, 5] }, expect: { mem: { mx: 5, cnt: 2 } } },
    { name: "one element", vars: { n: 1, v: [-3] }, expect: { mem: { mx: -3, cnt: 1 } } },
    { name: "negatives", vars: { n: 4, v: [-1, -7, -1, -1] }, expect: { mem: { mx: -1, cnt: 3 } } },
    { name: "max at the end", vars: { n: 3, v: [2, 2, 9] }, expect: { mem: { mx: 9, cnt: 1 } } }
  ]
},
{
  id: "e32", title: "Reverse an array in place", level: 2, topic: "arrays", lesson: "l08",
  task: ["Reverse the `n` elements of `v` (.long) in place: v[0] ↔ v[n−1], v[1] ↔ v[n−2], …"],
  starter: start(R`
n: .long 5
v: .long 1, 2, 3, 4, 5
`),
  solution: prog(R`
n: .long 5
v: .long 1, 2, 3, 4, 5
`, R`
    lea v, %edi
    xorl %esi, %esi
    movl n, %ecx
    decl %ecx
rev_loop:
    cmpl %ecx, %esi
    jge et_exit
    movl (%edi, %esi, 4), %eax
    movl (%edi, %ecx, 4), %edx
    movl %edx, (%edi, %esi, 4)
    movl %eax, (%edi, %ecx, 4)
    incl %esi
    decl %ecx
    jmp rev_loop
`),
  hint: "Two indexes, one from each end; swap and move them toward each other until they meet.",
  tests: [
    { name: "five", vars: { n: 5, v: [1, 2, 3, 4, 5] }, expect: { mem: { v: [5, 4, 3, 2, 1] } } },
    { name: "one", vars: { n: 1, v: [7] }, expect: { mem: { v: [7] } } },
    { name: "two", vars: { n: 2, v: [1, 2] }, expect: { mem: { v: [2, 1] } } },
    { name: "even length", vars: { n: 4, v: [-1, 0, 10, 20] }, expect: { mem: { v: [20, 10, 0, -1] } } }
  ]
},
{
  id: "e33", title: "Sum of a .word array", level: 2, topic: "arrays", lesson: "l08",
  task: ["`w` is an array of `n` unsigned **.word** values (2 bytes each). Put their sum (as a 32-bit number) in `%eax`. Checked at `et_exit`."],
  starter: start(R`
n: .long 3
w: .word 3, 7, 9
`),
  solution: prog(R`
n: .long 3
w: .word 3, 7, 9
`, R`
    lea w, %edi
    xorl %ecx, %ecx
    xorl %eax, %eax
word_loop:
    cmpl n, %ecx
    je et_exit
    xorl %edx, %edx
    movw (%edi, %ecx, 2), %dx
    addl %edx, %eax
    incl %ecx
    jmp word_loop
`),
  hint: "The scale is 2, the move is movw into %dx (with %edx cleared first, or movzwl), and the sum is 32-bit.",
  at: "et_exit",
  tests: [
    { name: "3 7 9", vars: { n: 3, w: [3, 7, 9] }, expect: { regs: { eax: 19 } } },
    { name: "sum over 16 bits", vars: { n: 2, w: [65535, 1] }, expect: { regs: { eax: 65536 } } },
    { name: "one element", vars: { n: 1, w: [100] }, expect: { regs: { eax: 100 } } }
  ]
},
{
  id: "e34", title: "Product of squares mod 5", level: 2, topic: "arrays", lesson: "l08",
  task: ["Lab test model, exercise 8: put in `%eax` the product over all i of (v[i]² mod 5). `v` has `n` ≥ 1 natural .long elements. Checked at `et_exit`."],
  starter: start(R`
n: .long 3
v: .long 1, 2, 3
five: .long 5
`),
  solution: prog(R`
n: .long 3
v: .long 1, 2, 3
five: .long 5
`, R`
    lea v, %edi
    xorl %ecx, %ecx
    movl $1, %ebx
prod_loop:
    cmpl n, %ecx
    je prod_done
    movl (%edi, %ecx, 4), %eax
    mull %eax
    xorl %edx, %edx
    divl five
    movl %edx, %eax
    mull %ebx
    movl %eax, %ebx
    incl %ecx
    jmp prod_loop
prod_done:
    movl %ebx, %eax
`),
  hint: "Keep the product in %ebx; for each element: square with mull, clear %edx, divl by 5, take the remainder from %edx and multiply it into the product.",
  at: "et_exit",
  tests: [
    { name: "1 2 3", vars: { n: 3, v: [1, 2, 3] }, expect: { regs: { eax: 16 } } },
    { name: "contains a multiple of 5", vars: { n: 2, v: [5, 1] }, expect: { regs: { eax: 0 } } },
    { name: "one element", vars: { n: 1, v: [2] }, expect: { regs: { eax: 4 } } },
    { name: "3 4 6", vars: { n: 3, v: [3, 4, 6] }, expect: { regs: { eax: 4 } } }
  ]
},
{
  id: "e35", title: "The element without a pair", level: 2, topic: "arrays", lesson: "l08",
  task: ["Every element of `v` appears twice except one. Put that element in `%eax`, in one pass and without extra memory (lab 0x00, additional exercise 15). Checked at `et_exit`."],
  starter: start(R`
n: .long 7
v: .long 1245, 342, 543523, 342, 4234, 1245, 543523
`),
  solution: prog(R`
n: .long 7
v: .long 1245, 342, 543523, 342, 4234, 1245, 543523
`, R`
    lea v, %edi
    xorl %ecx, %ecx
    xorl %eax, %eax
x_loop:
    cmpl n, %ecx
    je et_exit
    xorl (%edi, %ecx, 4), %eax
    incl %ecx
    jmp x_loop
`),
  hint: "x ^ x = 0 and x ^ 0 = x: xor all elements together and the pairs cancel.",
  at: "et_exit",
  tests: [
    { name: "lab example", vars: { n: 7, v: [1245, 342, 543523, 342, 4234, 1245, 543523] }, expect: { regs: { eax: 4234 } } },
    { name: "single element", vars: { n: 1, v: [9] }, expect: { regs: { eax: 9 } } },
    { name: "middle", vars: { n: 3, v: [1, 2, 1] }, expect: { regs: { eax: 2 } } },
    { name: "negative", vars: { n: 5, v: [-4, 3, -4, -9, 3] }, expect: { regs: { eax: -9 } } }
  ]
},
{
  id: "e36", title: "Search an element", level: 1, topic: "arrays", lesson: "l08",
  task: ["Put in `%eax` the index of the first element of `v` equal to `x`, or −1 if there is none. Checked at `et_exit`."],
  starter: start(R`
n: .long 5
v: .long 4, 8, 15, 16, 23
x: .long 15
`),
  solution: prog(R`
n: .long 5
v: .long 4, 8, 15, 16, 23
x: .long 15
`, R`
    lea v, %edi
    movl x, %ebx
    xorl %ecx, %ecx
find_loop:
    cmpl n, %ecx
    je not_found
    cmpl (%edi, %ecx, 4), %ebx
    je found
    incl %ecx
    jmp find_loop
found:
    movl %ecx, %eax
    jmp et_exit
not_found:
    movl $-1, %eax
`),
  hint: "Compare each element with x; on equality the index is in %ecx.",
  at: "et_exit",
  tests: [
    { name: "found", vars: { n: 5, v: [4, 8, 15, 16, 23], x: 15 }, expect: { regs: { eax: 2 } } },
    { name: "missing", vars: { n: 5, v: [4, 8, 15, 16, 23], x: 42 }, expect: { regs: { eax: -1 } } },
    { name: "first of duplicates", vars: { n: 4, v: [7, 1, 7, 7], x: 7 }, expect: { regs: { eax: 0 } } },
    { name: "last position", vars: { n: 3, v: [1, 2, -3], x: -3 }, expect: { regs: { eax: 2 } } }
  ]
},
{
  id: "e37", title: "The two smallest", level: 3, topic: "arrays", lesson: "l08",
  task: ["`v` has `n` ≥ 2 signed elements. In a single pass, store the smallest in `m1` and the second smallest in `m2` (if the minimum appears twice, m2 = m1)."],
  starter: start(R`
n: .long 4
v: .long 5, 1, 4, 2
m1: .long 0
m2: .long 0
`),
  solution: prog(R`
n: .long 4
v: .long 5, 1, 4, 2
m1: .long 0
m2: .long 0
`, R`
    lea v, %edi
    movl $0x7FFFFFFF, %eax
    movl $0x7FFFFFFF, %ebx
    xorl %ecx, %ecx
two_loop:
    cmpl n, %ecx
    je two_done
    movl (%edi, %ecx, 4), %edx
    cmpl %eax, %edx
    jge not_smallest
    movl %eax, %ebx
    movl %edx, %eax
    jmp two_next
not_smallest:
    cmpl %ebx, %edx
    jge two_next
    movl %edx, %ebx
two_next:
    incl %ecx
    jmp two_loop
two_done:
    movl %eax, m1
    movl %ebx, m2
`),
  hint: "Keep m1 ≤ m2 in two registers. A new element below m1 pushes m1 down into m2; one between them only replaces m2.",
  tests: [
    { name: "5 1 4 2", vars: { n: 4, v: [5, 1, 4, 2] }, expect: { mem: { m1: 1, m2: 2 } } },
    { name: "duplicates", vars: { n: 2, v: [3, 3] }, expect: { mem: { m1: 3, m2: 3 } } },
    { name: "negatives", vars: { n: 4, v: [-1, 10, -5, 0] }, expect: { mem: { m1: -5, m2: -1 } } },
    { name: "sorted descending", vars: { n: 5, v: [9, 7, 5, 3, 1] }, expect: { mem: { m1: 1, m2: 3 } } }
  ]
},
{
  id: "e38", title: "Sort an array", level: 3, topic: "arrays", lesson: "l08",
  task: ["Sort the `n` signed elements of `v` in increasing order, in place (bubble sort is fine)."],
  starter: start(R`
n: .long 5
v: .long 3, -1, 4, 1, 5
`),
  solution: prog(R`
n: .long 5
v: .long 3, -1, 4, 1, 5
`, R`
    lea v, %edi
    movl n, %esi
    decl %esi
outer:
    cmpl $0, %esi
    jle et_exit
    xorl %ecx, %ecx
inner:
    cmpl %esi, %ecx
    jge inner_done
    movl (%edi, %ecx, 4), %eax
    movl 4(%edi, %ecx, 4), %edx
    cmpl %edx, %eax
    jle no_swap
    movl %edx, (%edi, %ecx, 4)
    movl %eax, 4(%edi, %ecx, 4)
no_swap:
    incl %ecx
    jmp inner
inner_done:
    decl %esi
    jmp outer
`),
  hint: "Element i+1 is 4(%edi, %ecx, 4). Each pass bubbles the largest remaining element to the end.",
  tests: [
    { name: "example", vars: { n: 5, v: [3, -1, 4, 1, 5] }, expect: { mem: { v: [-1, 1, 3, 4, 5] } } },
    { name: "one element", vars: { n: 1, v: [5] }, expect: { mem: { v: [5] } } },
    { name: "reversed", vars: { n: 4, v: [4, 3, 2, 1] }, expect: { mem: { v: [1, 2, 3, 4] } } },
    { name: "duplicates and negatives", vars: { n: 5, v: [0, -10, 5, -10, 0] }, expect: { mem: { v: [-10, -10, 0, 0, 5] } } }
  ]
},
// ---------------- strings ----------------
{
  id: "e39", title: "Length of a string", level: 1, topic: "strings", lesson: "l09",
  task: ["`s` is an .asciz string. Put its length (number of characters before the 0 byte) in `%eax`. Checked at `et_exit`."],
  starter: start(R`
s: .asciz "hello"
`),
  solution: prog(R`
s: .asciz "hello"
`, R`
    lea s, %esi
    xorl %eax, %eax
len_loop:
    cmpb $0, (%esi, %eax, 1)
    je et_exit
    incl %eax
    jmp len_loop
`),
  hint: "Compare bytes with cmpb $0, … and count until you hit the terminator.",
  at: "et_exit",
  tests: [
    { name: "hello", vars: { s: "hello" }, expect: { regs: { eax: 5 } } },
    { name: "empty", vars: { s: "" }, expect: { regs: { eax: 0 } } },
    { name: "with spaces and newline", vars: { s: "a b c\n" }, expect: { regs: { eax: 6 } } }
  ]
},
{
  id: "e40", title: "Count a character", level: 1, topic: "strings", lesson: "l09",
  task: ["Put in `%eax` how many times the letter 'a' appears in the .asciz string `s`. Checked at `et_exit`."],
  starter: start(R`
s: .asciz "banana"
`),
  solution: prog(R`
s: .asciz "banana"
`, R`
    lea s, %esi
    xorl %eax, %eax
    xorl %ecx, %ecx
cnt_loop:
    movb (%esi, %ecx, 1), %dl
    cmpb $0, %dl
    je et_exit
    cmpb $'a', %dl
    jne cnt_next
    incl %eax
cnt_next:
    incl %ecx
    jmp cnt_loop
`),
  hint: "Load each byte into %dl; stop at 0; compare with $'a' (or $97).",
  at: "et_exit",
  tests: [
    { name: "banana", vars: { s: "banana" }, expect: { regs: { eax: 3 } } },
    { name: "none", vars: { s: "xyz" }, expect: { regs: { eax: 0 } } },
    { name: "only a", vars: { s: "aaaa" }, expect: { regs: { eax: 4 } } },
    { name: "uppercase does not count", vars: { s: "Abracadabra" }, expect: { regs: { eax: 4 } } }
  ]
},
{
  id: "e41", title: "Uppercase and print", level: 2, topic: "strings", lesson: "l09",
  task: ["`s` has `n` characters. Change every lowercase letter ('a' to 'z') to uppercase in place, leave the other characters alone, then print the `n` characters with the write system call."],
  starter: start(R`
s: .ascii "hello, world\n"
n: .long 13
`),
  solution: prog(R`
s: .ascii "hello, world\n"
n: .long 13
`, R`
    lea s, %esi
    xorl %ecx, %ecx
up_loop:
    cmpl n, %ecx
    je up_print
    movb (%esi, %ecx, 1), %al
    cmpb $'a', %al
    jb up_next
    cmpb $'z', %al
    ja up_next
    subb $32, %al
    movb %al, (%esi, %ecx, 1)
up_next:
    incl %ecx
    jmp up_loop
up_print:
    movl $4, %eax
    movl $1, %ebx
    movl $s, %ecx
    movl n, %edx
    int $0x80
`),
  hint: "A lowercase letter is between 'a' and 'z' (unsigned compare with jb/ja); subtract 32 to get the uppercase letter.",
  tests: [
    { name: "example", vars: { s: "hello, world\n", n: 13 }, expect: { stdout: "HELLO, WORLD\n" } },
    { name: "already uppercase", vars: { s: "ABC 123\n", n: 8 }, expect: { stdout: "ABC 123\n" } },
    { name: "edges a and z", vars: { s: "az{`\n", n: 5 }, expect: { stdout: "AZ{`\n" } }
  ]
},
{
  id: "e42", title: "Reverse a string", level: 2, topic: "strings", lesson: "l09",
  task: ["`s` has `n` ≥ 1 characters (no newline). Write the reversed string into `t` and print `t` followed by a newline (lab 0x00, exercise 4.3.2)."],
  starter: start(R`
s: .ascii "abcde"
n: .long 5
t: .space 64
nl: .ascii "\n"
`),
  solution: prog(R`
s: .ascii "abcde"
n: .long 5
t: .space 64
nl: .ascii "\n"
`, R`
    lea s, %esi
    lea t, %edi
    movl n, %ecx
    xorl %ebx, %ebx
rs_loop:
    movb -1(%esi, %ecx, 1), %al
    movb %al, (%edi, %ebx, 1)
    incl %ebx
    loop rs_loop
    movl $4, %eax
    movl $1, %ebx
    movl $t, %ecx
    movl n, %edx
    int $0x80
    movl $4, %eax
    movl $1, %ebx
    movl $nl, %ecx
    movl $1, %edx
    int $0x80
`),
  hint: "With %ecx going n, n−1, …, 1 (loop), s[ecx − 1] is -1(%esi, %ecx, 1); write it at t[k] with k counting up.",
  tests: [
    { name: "abcde", vars: { s: "abcde", n: 5 }, expect: { stdout: "edcba\n" } },
    { name: "one char", vars: { s: "x", n: 1 }, expect: { stdout: "x\n" } },
    { name: "palindrome", vars: { s: "racecar", n: 7 }, expect: { stdout: "racecar\n" } },
    { name: "with spaces", vars: { s: "ab cd", n: 5 }, expect: { stdout: "dc ba\n" } }
  ]
},
// ---------------- system calls ----------------
{
  id: "e43", title: "PASS or FAIL", level: 1, topic: "syscalls", lesson: "l09",
  task: ["Print `PASS` and a newline if x = y, otherwise `FAIL` and a newline, using the write system call."],
  starter: start(R`
x: .long 5
y: .long 5
pass: .ascii "PASS\n"
fail: .ascii "FAIL\n"
`),
  solution: prog(R`
x: .long 5
y: .long 5
pass: .ascii "PASS\n"
fail: .ascii "FAIL\n"
`, R`
    movl $pass, %ecx
    movl x, %eax
    cmpl y, %eax
    je do_print
    movl $fail, %ecx
do_print:
    movl $4, %eax
    movl $1, %ebx
    movl $5, %edx
    int $0x80
`),
  hint: "Choose the address for %ecx with a jump, then make one write call with length 5.",
  tests: [
    { name: "equal", vars: { x: 5, y: 5 }, expect: { stdout: "PASS\n" } },
    { name: "different", vars: { x: 5, y: 6 }, expect: { stdout: "FAIL\n" } },
    { name: "negative equal", vars: { x: -1, y: -1 }, expect: { stdout: "PASS\n" } }
  ]
},
{
  id: "e44", title: "Read a digit, print the next one", level: 2, topic: "syscalls", lesson: "l09",
  task: ["Read a line with the read system call. It contains one digit d from 0 to 8. Print the digit d + 1 followed by a newline with the write system call."],
  starter: start(R`
buf: .space 8
`),
  solution: prog(R`
buf: .space 8
`, R`
    movl $3, %eax
    movl $0, %ebx
    movl $buf, %ecx
    movl $8, %edx
    int $0x80
    incb buf
    movb $10, buf+1
    movl $4, %eax
    movl $1, %ebx
    movl $buf, %ecx
    movl $2, %edx
    int $0x80
`),
  hint: "The digit is the ASCII code at buf; adding 1 to the character '3' gives '4'. Put '\\n' (10) after it and write 2 bytes.",
  tests: [
    { name: "3", stdin: "3\n", expect: { stdout: "4\n" } },
    { name: "0", stdin: "0\n", expect: { stdout: "1\n" } },
    { name: "8", stdin: "8\n", expect: { stdout: "9\n" } }
  ]
},
{
  id: "e45", title: "Write a whole .asciz string", level: 2, topic: "syscalls", lesson: "l09",
  task: ["Print the .asciz string `str1` with ONE write system call: all of its characters, but not the terminating 0 byte. The string may change, so compute its length in the program (lab test model, exercise 1)."],
  starter: start(R`
str1: .asciz "String of\n"
`),
  solution: prog(R`
str1: .asciz "String of\n"
`, R`
    xorl %edx, %edx
len_loop:
    cmpb $0, str1(%edx)
    je len_done
    incl %edx
    jmp len_loop
len_done:
    movl $4, %eax
    movl $1, %ebx
    movl $str1, %ecx
    int $0x80
`),
  hint: "Count characters until the 0 byte directly in %edx, which is where write wants the length.",
  tests: [
    { name: "String of", vars: { str1: "String of\n" }, expect: { stdout: "String of\n" } },
    { name: "short", vars: { str1: "Hi\n" }, expect: { stdout: "Hi\n" } },
    { name: "two lines", vars: { str1: "a\nb\n" }, expect: { stdout: "a\nb\n" } }
  ]
},
// ---------------- stack ----------------
{
  id: "e46", title: "An expression with the stack", level: 2, topic: "stack", lesson: "l11",
  task: ["Compute e = ((x + y)·(x − y)·(x + z)) / (y + z) (unsigned, integer division) and store it in `e`. Push the four partial results on the stack first, then pop them to combine (lab 0x01, section 1)."],
  starter: start(R`
x: .long 2
y: .long 1
z: .long 3
e: .long 0
`),
  solution: prog(R`
x: .long 2
y: .long 1
z: .long 3
e: .long 0
`, R`
    movl y, %eax
    addl z, %eax
    pushl %eax
    movl x, %eax
    addl z, %eax
    pushl %eax
    movl x, %eax
    subl y, %eax
    pushl %eax
    movl x, %eax
    addl y, %eax
    pushl %eax
    popl %eax
    popl %ebx
    mull %ebx
    popl %ebx
    mull %ebx
    popl %ebx
    xorl %edx, %edx
    divl %ebx
    movl %eax, e
`),
  hint: "Push y+z first so it is popped last, right before the division; clear %edx before divl.",
  tests: [
    { name: "2 1 3", vars: { x: 2, y: 1, z: 3 }, expect: { mem: { e: 3 } } },
    { name: "5 2 1", vars: { x: 5, y: 2, z: 1 }, expect: { mem: { e: 42 } } },
    { name: "x = y", vars: { x: 4, y: 4, z: 4 }, expect: { mem: { e: 0 } } }
  ]
},
{
  id: "e47", title: "Reverse an array with the stack", level: 2, topic: "stack", lesson: "l11",
  task: ["Reverse the `n` elements of `v` by pushing all of them on the stack and then popping them back into v from the start. %esp must end where it started."],
  starter: start(R`
n: .long 4
v: .long 1, 2, 3, 4
`),
  solution: prog(R`
n: .long 4
v: .long 1, 2, 3, 4
`, R`
    lea v, %edi
    xorl %ecx, %ecx
push_loop:
    cmpl n, %ecx
    je push_done
    pushl (%edi, %ecx, 4)
    incl %ecx
    jmp push_loop
push_done:
    xorl %ecx, %ecx
pop_loop:
    cmpl n, %ecx
    je et_exit
    popl (%edi, %ecx, 4)
    incl %ecx
    jmp pop_loop
`),
  hint: "LIFO: the last element pushed comes out first, so popping into v[0], v[1], … reverses the array.",
  tests: [
    { name: "1 2 3 4", vars: { n: 4, v: [1, 2, 3, 4] }, expect: { mem: { v: [4, 3, 2, 1] } } },
    { name: "one element", vars: { n: 1, v: [-9] }, expect: { mem: { v: [-9] } } },
    { name: "odd length", vars: { n: 3, v: [10, 20, 30] }, expect: { mem: { v: [30, 20, 10] } } }
  ]
},
// ---------------- procedures ----------------
{
  id: "e48", title: "A procedure that adds", level: 1, topic: "procedures", lesson: "l12",
  task: ["Write the procedure `sum(a, b)` that returns a + b in `%eax` (cdecl: arguments on the stack, read them with 8(%ebp) and 12(%ebp)).", "In main, call sum(x, y) and store the result in `s`."],
  starter: start(R`
x: .long 2
y: .long 3
s: .long 0
`, R`
sum:
    # your procedure here
    ret
`),
  solution: prog(R`
x: .long 2
y: .long 3
s: .long 0
`, R`
    pushl y
    pushl x
    call sum
    addl $8, %esp
    movl %eax, s
`, R`
sum:
    pushl %ebp
    movl %esp, %ebp
    movl 8(%ebp), %eax
    addl 12(%ebp), %eax
    popl %ebp
    ret
`),
  hint: "Push y, then x (right to left), call, then addl $8, %esp to drop the two arguments.",
  tests: [
    { name: "2 + 3", vars: { x: 2, y: 3 }, expect: { mem: { s: 5 } } },
    { name: "negative", vars: { x: -10, y: 4 }, expect: { mem: { s: -6 } } },
    { name: "zeros", vars: { x: 0, y: 0 }, expect: { mem: { s: 0 } } }
  ]
},
{
  id: "e49", title: "Pass by reference, keep %ebx", level: 2, topic: "procedures", lesson: "l12",
  task: ["Write `add(x, y, &s)`: it stores x + y at the address given as the third argument and returns nothing.", "main already puts 7 in `%ebx` before the call and needs it afterwards: `%ebx` is callee-saved, so the procedure must restore it if it uses it. At `et_exit`, s must hold x + y and %ebx must still be 7."],
  starter: start(R`
x: .long 2
y: .long 3
s: .long 0
`, R`
add:
    # your procedure here
    ret
`, R`
    movl $7, %ebx
    pushl $s
    pushl y
    pushl x
    call add
    addl $12, %esp
`),
  solution: prog(R`
x: .long 2
y: .long 3
s: .long 0
`, R`
    movl $7, %ebx
    pushl $s
    pushl y
    pushl x
    call add
    addl $12, %esp
`, R`
add:
    pushl %ebp
    movl %esp, %ebp
    pushl %ebx
    movl 8(%ebp), %eax
    addl 12(%ebp), %eax
    movl 16(%ebp), %ebx
    movl %eax, 0(%ebx)
    popl %ebx
    popl %ebp
    ret
`),
  hint: "The third argument is at 16(%ebp) and is an address: load it into a register and write with 0(%reg). Push %ebx after the prologue and pop it before popl %ebp.",
  at: "et_exit",
  tests: [
    { name: "2 + 3", vars: { x: 2, y: 3 }, expect: { regs: { ebx: 7 }, mem: { s: 5 } } },
    { name: "negative", vars: { x: -8, y: 3 }, expect: { regs: { ebx: 7 }, mem: { s: -5 } } },
    { name: "large", vars: { x: 1000000, y: 2000000 }, expect: { regs: { ebx: 7 }, mem: { s: 3000000 } } }
  ]
},
{
  id: "e50", title: "Recursive factorial", level: 2, topic: "procedures", lesson: "l12",
  task: ["Write a **recursive** procedure `fact(k)` (fact(0) = 1, fact(k) = k · fact(k − 1)) that returns its result in %eax. In main, store fact(n) in `r` (n ≤ 12)."],
  starter: start(R`
n: .long 5
r: .long 0
`, R`
fact:
    # your procedure here
    ret
`),
  solution: prog(R`
n: .long 5
r: .long 0
`, R`
    pushl n
    call fact
    addl $4, %esp
    movl %eax, r
`, R`
fact:
    pushl %ebp
    movl %esp, %ebp
    movl 8(%ebp), %eax
    cmpl $0, %eax
    je fact_base
    decl %eax
    pushl %eax
    call fact
    addl $4, %esp
    mull 8(%ebp)
    jmp fact_end
fact_base:
    movl $1, %eax
fact_end:
    popl %ebp
    ret
`),
  hint: "After the recursive call, eax = fact(k − 1) and k is still at 8(%ebp): mull 8(%ebp).",
  tests: [
    { name: "5!", vars: { n: 5 }, expect: { mem: { r: 120 } } },
    { name: "0!", vars: { n: 0 }, expect: { mem: { r: 1 } } },
    { name: "1!", vars: { n: 1 }, expect: { mem: { r: 1 } } },
    { name: "12!", vars: { n: 12 }, expect: { mem: { r: 479001600 } } }
  ]
},
{
  id: "e51", title: "Recursive Fibonacci", level: 3, topic: "procedures", lesson: "l12",
  task: ["Write a recursive procedure `fib(k)`: fib(0) = 0, fib(1) = 1, fib(k) = fib(k − 1) + fib(k − 2). In main, store fib(n) in `r` (lab 0x01, exercise 9)."],
  starter: start(R`
n: .long 10
r: .long 0
`, R`
fib:
    # your procedure here
    ret
`),
  solution: prog(R`
n: .long 10
r: .long 0
`, R`
    pushl n
    call fib
    addl $4, %esp
    movl %eax, r
`, R`
fib:
    pushl %ebp
    movl %esp, %ebp
    pushl %ebx
    movl 8(%ebp), %eax
    cmpl $1, %eax
    jbe fib_end
    decl %eax
    pushl %eax
    call fib
    addl $4, %esp
    movl %eax, %ebx
    movl 8(%ebp), %eax
    subl $2, %eax
    pushl %eax
    call fib
    addl $4, %esp
    addl %ebx, %eax
fib_end:
    popl %ebx
    popl %ebp
    ret
`),
  hint: "Keep fib(k − 1) in a callee-saved register (%ebx, saved by the procedure itself) while you compute fib(k − 2).",
  tests: [
    { name: "fib(10)", vars: { n: 10 }, expect: { mem: { r: 55 } } },
    { name: "fib(0)", vars: { n: 0 }, expect: { mem: { r: 0 } } },
    { name: "fib(1)", vars: { n: 1 }, expect: { mem: { r: 1 } } },
    { name: "fib(15)", vars: { n: 15 }, expect: { mem: { r: 610 } } }
  ]
},
{
  id: "e52", title: "Combinations C(n, k)", level: 3, topic: "procedures", lesson: "l12",
  task: ["Write a recursive procedure `comb(n, k)` with C(n, 0) = C(n, n) = 1 and C(n, k) = C(n − 1, k) + C(n − 1, k − 1). Store C(n, k) in `r` (0 ≤ k ≤ n, lab 0x01, exercise 10)."],
  starter: start(R`
n: .long 5
k: .long 2
r: .long 0
`, R`
comb:
    # your procedure here
    ret
`),
  solution: prog(R`
n: .long 5
k: .long 2
r: .long 0
`, R`
    pushl k
    pushl n
    call comb
    addl $8, %esp
    movl %eax, r
`, R`
comb:
    pushl %ebp
    movl %esp, %ebp
    pushl %ebx
    movl 8(%ebp), %ecx
    movl 12(%ebp), %edx
    movl $1, %eax
    cmpl $0, %edx
    je comb_end
    cmpl %ecx, %edx
    je comb_end
    decl %ecx
    pushl %edx
    pushl %ecx
    call comb
    addl $8, %esp
    movl %eax, %ebx
    movl 8(%ebp), %ecx
    decl %ecx
    movl 12(%ebp), %edx
    decl %edx
    pushl %edx
    pushl %ecx
    call comb
    addl $8, %esp
    addl %ebx, %eax
comb_end:
    popl %ebx
    popl %ebp
    ret
`),
  hint: "Arguments are n at 8(%ebp) and k at 12(%ebp); reload them after each call because %ecx and %edx are not preserved.",
  tests: [
    { name: "C(5, 2)", vars: { n: 5, k: 2 }, expect: { mem: { r: 10 } } },
    { name: "k = 0", vars: { n: 4, k: 0 }, expect: { mem: { r: 1 } } },
    { name: "k = n", vars: { n: 6, k: 6 }, expect: { mem: { r: 1 } } },
    { name: "C(10, 3)", vars: { n: 10, k: 3 }, expect: { mem: { r: 120 } } }
  ]
},
// ---------------- printf / scanf ----------------
{
  id: "e53", title: "printf a sum", level: 1, topic: "printf", lesson: "l13",
  task: ["Print `x + y = S` and a newline, where S is the sum, with one call to printf (format \"%ld + %ld = %ld\\n\")."],
  starter: start(R`
x: .long 2
y: .long 3
fmt: .asciz "%ld + %ld = %ld\n"
`),
  solution: prog(R`
x: .long 2
y: .long 3
fmt: .asciz "%ld + %ld = %ld\n"
`, R`
    movl x, %eax
    addl y, %eax
    pushl %eax
    pushl y
    pushl x
    pushl $fmt
    call printf
    addl $16, %esp
    pushl $0
    call fflush
    addl $4, %esp
`),
  hint: "Push the values right to left (sum, y, x), then the address of the format; remove 4 × 4 = 16 bytes afterwards.",
  tests: [
    { name: "2 + 3", vars: { x: 2, y: 3 }, expect: { stdout: "2 + 3 = 5" } },
    { name: "negative", vars: { x: -7, y: 2 }, expect: { stdout: "-7 + 2 = -5" } },
    { name: "zeros", vars: { x: 0, y: 0 }, expect: { stdout: "0 + 0 = 0" } }
  ]
},
{
  id: "e54", title: "scanf two numbers", level: 2, topic: "printf", lesson: "l13",
  task: ["Read two integers a and b with scanf and print `sum=S product=P` followed by a newline."],
  starter: start(R`
a: .long 0
b: .long 0
fin: .asciz "%ld %ld"
fout: .asciz "sum=%ld product=%ld\n"
`),
  solution: prog(R`
a: .long 0
b: .long 0
fin: .asciz "%ld %ld"
fout: .asciz "sum=%ld product=%ld\n"
`, R`
    pushl $b
    pushl $a
    pushl $fin
    call scanf
    addl $12, %esp
    movl a, %eax
    imull b, %eax
    pushl %eax
    movl a, %eax
    addl b, %eax
    pushl %eax
    pushl $fout
    call printf
    addl $12, %esp
    pushl $0
    call fflush
    addl $4, %esp
`),
  hint: "scanf gets addresses ($a, $b); printf gets values. Compute the product before the sum because you push right to left.",
  tests: [
    { name: "3 4", stdin: "3 4\n", expect: { stdout: "sum=7 product=12" } },
    { name: "negative", stdin: "-2 5\n", expect: { stdout: "sum=3 product=-10" } },
    { name: "zeros", stdin: "0 0\n", expect: { stdout: "sum=0 product=0" } }
  ]
},
{
  id: "e55", title: "Read n numbers, print the maximum", level: 3, topic: "printf", lesson: "l13",
  task: ["Read n (n ≥ 1), then n integers, with scanf. Print the largest of them followed by a newline.", "Remember that scanf and printf change %eax, %ecx and %edx."],
  starter: start(R`
n: .long 0
x: .long 0
mx: .long 0
fin: .asciz "%ld"
fout: .asciz "%ld\n"
`),
  solution: prog(R`
n: .long 0
x: .long 0
mx: .long 0
fin: .asciz "%ld"
fout: .asciz "%ld\n"
`, R`
    pushl $n
    pushl $fin
    call scanf
    addl $8, %esp
    movl $0x80000000, %eax
    movl %eax, mx
    xorl %esi, %esi
read_loop:
    cmpl n, %esi
    je print_max
    pushl $x
    pushl $fin
    call scanf
    addl $8, %esp
    movl x, %eax
    cmpl mx, %eax
    jle read_next
    movl %eax, mx
read_next:
    incl %esi
    jmp read_loop
print_max:
    pushl mx
    pushl $fout
    call printf
    addl $8, %esp
    pushl $0
    call fflush
    addl $4, %esp
`),
  hint: "Use %esi (callee-saved) as the counter, keep the maximum in memory, start it at the smallest int 0x80000000.",
  tests: [
    { name: "3 numbers", stdin: "3\n4 9 2\n", expect: { stdout: "9" } },
    { name: "one number", stdin: "1\n-5\n", expect: { stdout: "-5" } },
    { name: "all negative", stdin: "4\n-1 -2 -3 -4\n", expect: { stdout: "-1" } }
  ]
},
// ---------------- floating point ----------------
{
  id: "e56", title: "Average of floats (SSE)", level: 2, topic: "float", lesson: "l14",
  task: ["`v` holds `n` ≥ 1 floats. Compute their average with SSE (movss, addss, cvtsi2ss, divss) and print it with printf using the format \"%.2f\\n\"."],
  starter: start(R`
v: .float 1.0, 2.0, 3.0, 4.0
n: .long 4
zero: .float 0
fs: .asciz "%.2f\n"
`),
  solution: prog(R`
v: .float 1.0, 2.0, 3.0, 4.0
n: .long 4
zero: .float 0
fs: .asciz "%.2f\n"
`, R`
    lea v, %edi
    xorl %ecx, %ecx
    movss zero, %xmm0
avg_loop:
    cmpl n, %ecx
    je avg_div
    addss (%edi, %ecx, 4), %xmm0
    incl %ecx
    jmp avg_loop
avg_div:
    cvtsi2ss %ecx, %xmm1
    divss %xmm1, %xmm0
    cvtss2sd %xmm0, %xmm0
    subl $12, %esp
    movsd %xmm0, 4(%esp)
    movl $fs, 0(%esp)
    call printf
    addl $12, %esp
`),
  hint: "printf's %f takes a double: cvtss2sd, then 8 bytes for the double at 4(%esp) and the format at 0(%esp).",
  tests: [
    { name: "1 2 3 4", vars: { v: [1.0, 2.0, 3.0, 4.0], n: 4 }, expect: { stdout: "2.50" } },
    { name: "one value", vars: { v: [1.5], n: 1 }, expect: { stdout: "1.50" } },
    { name: "negatives", vars: { v: [-1.0, -2.0, 6.0], n: 3 }, expect: { stdout: "1.00" } }
  ]
},
{
  id: "e57", title: "Area of a circle (FPU)", level: 2, topic: "float", lesson: "l14",
  task: ["`r` is a float. Compute π·r² with the FPU (fldpi, flds, fmul…) and print it with printf using \"%.3f\\n\"."],
  starter: start(R`
r: .float 1.0
fs: .asciz "%.3f\n"
`),
  solution: prog(R`
r: .float 1.0
fs: .asciz "%.3f\n"
`, R`
    flds r
    fmuls r
    fldpi
    fmulp
    subl $12, %esp
    fstpl 4(%esp)
    movl $fs, 0(%esp)
    call printf
    addl $12, %esp
`),
  hint: "st(0) = r·r, push π, fmulp multiplies and pops; fstpl stores st(0) as a double straight onto the stack for printf.",
  tests: [
    { name: "r = 1", vars: { r: 1.0 }, expect: { stdout: "3.142" } },
    { name: "r = 2", vars: { r: 2.0 }, expect: { stdout: "12.566" } },
    { name: "r = 0.5", vars: { r: 0.5 }, expect: { stdout: "0.785" } },
    { name: "r = 0", vars: { r: 0.0 }, expect: { stdout: "0.000" } }
  ]
},
{
  id: "e58", title: "Celsius to Fahrenheit (SSE)", level: 2, topic: "float", lesson: "l14",
  task: ["`c` is an integer temperature in degrees Celsius. Compute F = c · 9 / 5 + 32 as a float with SSE and print it with \"%.1f\\n\"."],
  starter: start(R`
c: .long 100
nine: .float 9.0
five: .float 5.0
f32: .float 32.0
fs: .asciz "%.1f\n"
`),
  solution: prog(R`
c: .long 100
nine: .float 9.0
five: .float 5.0
f32: .float 32.0
fs: .asciz "%.1f\n"
`, R`
    movl c, %eax
    cvtsi2ss %eax, %xmm0
    mulss nine, %xmm0
    divss five, %xmm0
    addss f32, %xmm0
    cvtss2sd %xmm0, %xmm0
    subl $12, %esp
    movsd %xmm0, 4(%esp)
    movl $fs, 0(%esp)
    call printf
    addl $12, %esp
`),
  hint: "cvtsi2ss turns the integer into a float; then mulss, divss, addss with the constants from .data.",
  tests: [
    { name: "100", vars: { c: 100 }, expect: { stdout: "212.0" } },
    { name: "0", vars: { c: 0 }, expect: { stdout: "32.0" } },
    { name: "−40", vars: { c: -40 }, expect: { stdout: "-40.0" } },
    { name: "37", vars: { c: 37 }, expect: { stdout: "98.6" } }
  ]
},
{
  id: "e59", title: "Sum of floats, rounded to an integer (FPU)", level: 2, topic: "float", lesson: "l14",
  task: ["Add the `n` floats of `v` on the FPU and store the sum, rounded to the nearest integer, in the .long `r` (fistpl rounds; an exact .5 goes to the even neighbour)."],
  starter: start(R`
v: .float 1.5, 2.5
n: .long 2
r: .long 0
`),
  solution: prog(R`
v: .float 1.5, 2.5
n: .long 2
r: .long 0
`, R`
    lea v, %edi
    fldz
    xorl %ecx, %ecx
fsum_loop:
    cmpl n, %ecx
    je fsum_done
    fadds (%edi, %ecx, 4)
    incl %ecx
    jmp fsum_loop
fsum_done:
    fistpl r
`),
  hint: "fldz pushes 0.0; fadds adds a float from memory to st(0); fistpl stores st(0) as a rounded integer and pops.",
  tests: [
    { name: "1.5 + 2.5", vars: { v: [1.5, 2.5], n: 2 }, expect: { mem: { r: 4 } } },
    { name: "0.4 + 0.4", vars: { v: [0.4, 0.4], n: 2 }, expect: { mem: { r: 1 } } },
    { name: "−1.5 rounds to −2", vars: { v: [-1.5], n: 1 }, expect: { mem: { r: -2 } } },
    { name: "2.5 rounds to 2", vars: { v: [2.5], n: 1 }, expect: { mem: { r: 2 } } }
  ]
}
];
})();
