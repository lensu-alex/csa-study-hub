// RISC-V exercises (RV32IM, Ripes conventions) with tests run in assets/rv32.js.
// window.RV_EX = [ { id, title, level, topic, lesson, task: [lines], starter, solution, hint, tests: [...], at? } ]
// Procedure exercises use call tests: the checker calls the procedure directly and checks that s0–s11 and sp come back unchanged.
// Every solution was run against all of its tests (node tools/rv-check.js).
(function () {
const R = String.raw;
const EXIT = "et_exit:\n    li a7, 93\n    li a0, 0\n    ecall\n";
const HOLE = "    # write your code here\n\n";
const trim = s => (s || "").replace(/^\n/, "");
// a full program: .data, main first, the et_exit block, then the procedures
const prog = (data, code, procs) => ".data\n" + trim(data) + ".text\n.global main\nmain:\n" + trim(code) + EXIT + trim(procs);
const start = (data, pre) => prog(data, trim(pre) + HOLE);
// starter for a procedure exercise: main is given, the procedure is an empty stub
const stub = name => name + ":\n" + HOLE + "    ret\n";

window.RV_EX = [
// ---------------- data ----------------
{
  id: "v01", title: "Swap x and y", level: 1, topic: "data", lesson: "r06",
  task: ["Lab 9, exercise 1. Swap the values of the variables `x` and `y` (both .word).", "After the program, `x` holds the old `y` and `y` the old `x`."],
  starter: start(R`
x: .word 5
y: .word 9
`),
  solution: prog(R`
x: .word 5
y: .word 9
`, R`
    lw t0, x
    lw t1, y
    la t2, x
    sw t1, 0(t2)
    la t2, y
    sw t0, 0(t2)
`),
  hint: "Load both into registers, then store them crosswise; a store needs the address in a register (la).",
  tests: [
    { name: "example", vars: { x: 5, y: 9 }, expect: { mem: { x: 9, y: 5 } } },
    { name: "zero and negative", vars: { x: 0, y: -1 }, expect: { mem: { x: -1, y: 0 } } },
    { name: "equal values", vars: { x: 7, y: 7 }, expect: { mem: { x: 7, y: 7 } } }
  ]
},
{
  id: "v02", title: "Reverse the byte order", level: 2, topic: "data", lesson: "r03",
  task: ["`x` is a .word. Store in `r` the same four bytes in the opposite order.", "Example: x = 0x12345678 gives r = 0x78563412 (little endian: the byte at address x is 0x78)."],
  starter: start(R`
x: .word 0x12345678
r: .word 0
`),
  solution: prog(R`
x: .word 0x12345678
r: .word 0
`, R`
    la t0, x
    la t1, r
    lbu t2, 0(t0)
    sb t2, 3(t1)
    lbu t2, 1(t0)
    sb t2, 2(t1)
    lbu t2, 2(t0)
    sb t2, 1(t1)
    lbu t2, 3(t0)
    sb t2, 0(t1)
`),
  hint: "Copy byte k of x into byte 3 − k of r with lbu / sb.",
  tests: [
    { name: "example", vars: { x: 0x12345678 }, expect: { mem: { r: 0x78563412 } } },
    { name: "one low byte", vars: { x: 0xff }, expect: { mem: { r: 0xff000000 } } },
    { name: "0x80000001", vars: { x: 0x80000001 }, expect: { mem: { r: 0x01000080 } } },
    { name: "zero", vars: { x: 0 }, expect: { mem: { r: 0 } } }
  ]
},
{
  id: "v03", title: "Signed or unsigned halfword", level: 1, topic: "data", lesson: "r06",
  task: ["`h` is a .half. Store it in `s` read as a **signed** number and in `u` read as an **unsigned** number (both .word).", "Example: h = −2 (0xfffe) gives s = −2 and u = 65534."],
  starter: start(R`
s: .word 0
u: .word 0
h: .half -2
`),
  solution: prog(R`
s: .word 0
u: .word 0
h: .half -2
`, R`
    la t0, h
    lh t1, 0(t0)
    lhu t2, 0(t0)
    la t0, s
    sw t1, 0(t0)
    sw t2, 4(t0)
`),
  hint: "lh sign-extends, lhu fills the upper 16 bits with zeros.",
  tests: [
    { name: "example", vars: { h: -2 }, expect: { mem: { s: -2, u: 65534 } } },
    { name: "small positive", vars: { h: 1000 }, expect: { mem: { s: 1000, u: 1000 } } },
    { name: "0x8000", vars: { h: 0x8000 }, expect: { mem: { s: -32768, u: 32768 } } }
  ]
},
// ---------------- arithmetic ----------------
{
  id: "v04", title: "(((a + b + 5) · 2) << c) | d", level: 1, topic: "arithmetic", lesson: "r04",
  task: ["Lab 9, exercise 2. Compute (((a + b + 5) · 2) << c) | d and **print** it (print int, ecall 1).", "Example: a = 1, b = 2, c = 3, d = 1 prints 129."],
  starter: start(R`
a: .word 1
b: .word 2
c: .word 3
d: .word 1
`),
  solution: prog(R`
a: .word 1
b: .word 2
c: .word 3
d: .word 1
`, R`
    lw t0, a
    lw t1, b
    add t0, t0, t1
    addi t0, t0, 5
    slli t0, t0, 1
    lw t1, c
    sll t0, t0, t1
    lw t1, d
    or t0, t0, t1
    li a7, 1
    mv a0, t0
    ecall
`),
  hint: "·2 is slli by 1; the shift by c needs sll with c in a register.",
  tests: [
    { name: "example", vars: { a: 1, b: 2, c: 3, d: 1 }, expect: { stdout: "129" } },
    { name: "all zero", vars: { a: 0, b: 0, c: 0, d: 0 }, expect: { stdout: "10" } },
    { name: "a + b + 5 = 0", vars: { a: -5, b: 0, c: 1, d: 2 }, expect: { stdout: "2" } },
    { name: "3, 4, 2, 5", vars: { a: 3, b: 4, c: 2, d: 5 }, expect: { stdout: "101" } }
  ]
},
{
  id: "v05", title: "3x − 2y + 7 without mul", level: 1, topic: "arithmetic", lesson: "r04",
  task: ["Compute 3x − 2y + 7 and store it in `r`, **without** mul: use shifts and additions."],
  starter: start(R`
x: .word 4
y: .word 5
r: .word 0
`),
  solution: prog(R`
x: .word 4
y: .word 5
r: .word 0
`, R`
    lw t0, x
    lw t1, y
    slli t2, t0, 1
    add t2, t2, t0
    slli t1, t1, 1
    sub t2, t2, t1
    addi t2, t2, 7
    la t0, r
    sw t2, 0(t0)
`),
  hint: "3x = (x << 1) + x and 2y = y << 1; there is no subi, so + 7 is addi.",
  tests: [
    { name: "example", vars: { x: 4, y: 5 }, expect: { mem: { r: 9 } } },
    { name: "zeros", vars: { x: 0, y: 0 }, expect: { mem: { r: 7 } } },
    { name: "negative x", vars: { x: -3, y: 10 }, expect: { mem: { r: -22 } } }
  ]
},
{
  id: "v06", title: "Quotient and remainder", level: 1, topic: "muldiv", lesson: "r04",
  task: ["Store x / y in `q` and x % y in `r` (signed, as `div` and `rem` compute them).", "Check the signs: the quotient is rounded toward zero, the remainder has the sign of x."],
  starter: start(R`
x: .word 17
y: .word 5
q: .word 0
r: .word 0
`),
  solution: prog(R`
x: .word 17
y: .word 5
q: .word 0
r: .word 0
`, R`
    lw t0, x
    lw t1, y
    div t2, t0, t1
    rem t3, t0, t1
    la t0, q
    sw t2, 0(t0)
    sw t3, 4(t0)
`),
  hint: "div and rem take any two registers; no edx:eax as in x86.",
  tests: [
    { name: "17 / 5", vars: { x: 17, y: 5 }, expect: { mem: { q: 3, r: 2 } } },
    { name: "-17 / 5", vars: { x: -17, y: 5 }, expect: { mem: { q: -3, r: -2 } } },
    { name: "17 / -5", vars: { x: 17, y: -5 }, expect: { mem: { q: -3, r: 2 } } },
    { name: "0 / 3", vars: { x: 0, y: 3 }, expect: { mem: { q: 0, r: 0 } } }
  ]
},
{
  id: "v07", title: "Division with a zero check", level: 2, topic: "muldiv", lesson: "r04",
  task: ["Store x / y in `q` and 0 in `err`. If y = 0, store q = 0 and err = 1 instead.", "RISC-V does not trap on division by zero (div gives −1), so the program has to check."],
  starter: start(R`
x: .word 10
y: .word 2
q: .word 0
err: .word 0
`),
  solution: prog(R`
x: .word 10
y: .word 2
q: .word 0
err: .word 0
`, R`
    lw t0, x
    lw t1, y
    la t3, q
    beqz t1, zero_div
    div t2, t0, t1
    sw t2, 0(t3)
    sw zero, 4(t3)
    j et_exit
zero_div:
    sw zero, 0(t3)
    li t2, 1
    sw t2, 4(t3)
`),
  hint: "beqz on y before dividing; zero is a register you can store directly (sw zero, …).",
  tests: [
    { name: "10 / 2", vars: { x: 10, y: 2 }, expect: { mem: { q: 5, err: 0 } } },
    { name: "10 / 0", vars: { x: 10, y: 0 }, expect: { mem: { q: 0, err: 1 } } },
    { name: "-7 / 2", vars: { x: -7, y: 2 }, expect: { mem: { q: -3, err: 0 } } },
    { name: "0 / 0", vars: { x: 0, y: 0, err: 0 }, expect: { mem: { q: 0, err: 1 } } }
  ]
},
{
  id: "v08", title: "Seconds to h:m:s", level: 1, topic: "muldiv", lesson: "r04",
  task: ["`t` is a number of seconds (0 ≤ t < 86400). Store the hours in `h`, the minutes in `m` and the seconds in `s`.", "Example: 3661 → 1 h 1 m 1 s."],
  starter: start(R`
t: .word 3661
h: .word 0
m: .word 0
s: .word 0
`),
  solution: prog(R`
t: .word 3661
h: .word 0
m: .word 0
s: .word 0
`, R`
    lw t0, t
    li t1, 60
    rem t2, t0, t1      # seconds
    div t0, t0, t1      # total minutes
    rem t3, t0, t1      # minutes
    div t0, t0, t1      # hours
    la t4, h
    sw t0, 0(t4)
    sw t3, 4(t4)
    sw t2, 8(t4)
`),
  hint: "Divide by 60 twice; the remainders are the seconds and the minutes.",
  tests: [
    { name: "3661", vars: { t: 3661 }, expect: { mem: { h: 1, m: 1, s: 1 } } },
    { name: "59", vars: { t: 59 }, expect: { mem: { h: 0, m: 0, s: 59 } } },
    { name: "86399", vars: { t: 86399 }, expect: { mem: { h: 23, m: 59, s: 59 } } },
    { name: "0", vars: { t: 0 }, expect: { mem: { h: 0, m: 0, s: 0 } } }
  ]
},
// ---------------- logic ----------------
{
  id: "v09", title: "Count the 1 bits", level: 2, topic: "logic", lesson: "r04",
  task: ["Store in `c` the number of bits equal to 1 in `x` (all 32 bits, so −1 has 32)."],
  starter: start(R`
x: .word 11
c: .word 0
`),
  solution: prog(R`
x: .word 11
c: .word 0
`, R`
    lw t0, x
    li t1, 0
loop:
    beqz t0, done
    andi t2, t0, 1
    add t1, t1, t2
    srli t0, t0, 1
    j loop
done:
    la t2, c
    sw t1, 0(t2)
`),
  hint: "andi with 1 reads the lowest bit; srli (not srai) so that negative numbers end at 0.",
  tests: [
    { name: "11 = 0b1011", vars: { x: 11 }, expect: { mem: { c: 3 } } },
    { name: "zero", vars: { x: 0 }, expect: { mem: { c: 0 } } },
    { name: "-1", vars: { x: -1 }, expect: { mem: { c: 32 } } },
    { name: "0x80000000", vars: { x: 0x80000000 }, expect: { mem: { c: 1 } } }
  ]
},
{
  id: "v10", title: "Power of two?", level: 2, topic: "logic", lesson: "r04",
  task: ["Store 1 in `p` if `x` is a power of two (1, 2, 4, …; x > 0), otherwise 0.", "Use the trick: a positive x is a power of two exactly when x & (x − 1) = 0."],
  starter: start(R`
x: .word 64
p: .word 0
`),
  solution: prog(R`
x: .word 64
p: .word 0
`, R`
    lw t0, x
    li t2, 0
    blez t0, store
    addi t1, t0, -1
    and t1, t1, t0
    seqz t2, t1
store:
    la t1, p
    sw t2, 0(t1)
`),
  hint: "Rule out x ≤ 0 with blez first; seqz turns 'is zero' into 1/0.",
  tests: [
    { name: "64", vars: { x: 64 }, expect: { mem: { p: 1 } } },
    { name: "96", vars: { x: 96 }, expect: { mem: { p: 0 } } },
    { name: "1", vars: { x: 1 }, expect: { mem: { p: 1 } } },
    { name: "0", vars: { x: 0 }, expect: { mem: { p: 0 } } },
    { name: "0x80000000 is negative", vars: { x: 0x80000000 }, expect: { mem: { p: 0 } } }
  ]
},
{
  id: "v11", title: "Set, clear and flip bit k", level: 1, topic: "logic", lesson: "r04",
  task: ["Given `x` and `k` (0 ≤ k ≤ 31): store in `a` x with bit k set to 1, in `b` x with bit k cleared, and in `c` x with bit k flipped."],
  starter: start(R`
x: .word 10
k: .word 1
a: .word 0
b: .word 0
c: .word 0
`),
  solution: prog(R`
x: .word 10
k: .word 1
a: .word 0
b: .word 0
c: .word 0
`, R`
    lw t0, x
    lw t1, k
    li t2, 1
    sll t2, t2, t1      # mask = 1 << k
    la t3, a
    or t4, t0, t2
    sw t4, 0(t3)
    not t5, t2
    and t4, t0, t5
    sw t4, 4(t3)
    xor t4, t0, t2
    sw t4, 8(t3)
`),
  hint: "Build the mask 1 << k with sll; or sets, and with not(mask) clears, xor flips.",
  tests: [
    { name: "x = 10, k = 1", vars: { x: 10, k: 1 }, expect: { mem: { a: 10, b: 8, c: 8 } } },
    { name: "x = 10, k = 0", vars: { x: 10, k: 0 }, expect: { mem: { a: 11, b: 10, c: 11 } } },
    { name: "x = -1, k = 31", vars: { x: -1, k: 31 }, expect: { mem: { a: -1, b: 0x7fffffff, c: 0x7fffffff } } }
  ]
},
// ---------------- branches ----------------
{
  id: "v12", title: "Maximum of three", level: 1, topic: "branches", lesson: "r07",
  task: ["Store in `m` the largest of `a`, `b`, `c` (signed)."],
  starter: start(R`
a: .word 3
b: .word 9
c: .word 5
m: .word 0
`),
  solution: prog(R`
a: .word 3
b: .word 9
c: .word 5
m: .word 0
`, R`
    lw t0, a
    lw t1, b
    lw t2, c
    bge t0, t1, keep1
    mv t0, t1
keep1:
    bge t0, t2, keep2
    mv t0, t2
keep2:
    la t1, m
    sw t0, 0(t1)
`),
  hint: "Keep the current maximum in one register and replace it when blt/bge says so.",
  tests: [
    { name: "3 9 5", vars: { a: 3, b: 9, c: 5 }, expect: { mem: { m: 9 } } },
    { name: "negatives", vars: { a: -1, b: -5, c: -3 }, expect: { mem: { m: -1 } } },
    { name: "all equal", vars: { a: 7, b: 7, c: 7 }, expect: { mem: { m: 7 } } },
    { name: "minimum int", vars: { a: 0, b: 0x80000000, c: 5 }, expect: { mem: { m: 5 } } }
  ]
},
{
  id: "v13", title: "Signed or unsigned less-than", level: 1, topic: "branches", lesson: "r07",
  task: ["Using branches (not slt): store in `s` 1 if x < y as **signed** numbers (else 0), and in `u` 1 if x < y as **unsigned** numbers (else 0)."],
  starter: start(R`
x: .word -1
y: .word 0
s: .word 0
u: .word 0
`),
  solution: prog(R`
x: .word -1
y: .word 0
s: .word 0
u: .word 0
`, R`
    lw t0, x
    lw t1, y
    li t2, 0
    li t3, 0
    bge t0, t1, not_signed
    li t2, 1
not_signed:
    bgeu t0, t1, not_unsigned
    li t3, 1
not_unsigned:
    la t4, s
    sw t2, 0(t4)
    sw t3, 4(t4)
`),
  hint: "blt/bge compare signed, bltu/bgeu unsigned; −1 is 0xffffffff, the largest unsigned value.",
  tests: [
    { name: "-1 and 0", vars: { x: -1, y: 0 }, expect: { mem: { s: 1, u: 0 } } },
    { name: "3 and 5", vars: { x: 3, y: 5 }, expect: { mem: { s: 1, u: 1 } } },
    { name: "5 and 3", vars: { x: 5, y: 3 }, expect: { mem: { s: 0, u: 0 } } },
    { name: "0 and -1", vars: { x: 0, y: -1 }, expect: { mem: { s: 0, u: 1 } } }
  ]
},
{
  id: "v14", title: "Absolute difference", level: 1, topic: "branches", lesson: "r07",
  task: ["Store |x − y| in `d`."],
  starter: start(R`
x: .word 3
y: .word 10
d: .word 0
`),
  solution: prog(R`
x: .word 3
y: .word 10
d: .word 0
`, R`
    lw t0, x
    lw t1, y
    sub t2, t0, t1
    bgez t2, positive
    neg t2, t2
positive:
    la t0, d
    sw t2, 0(t0)
`),
  hint: "Subtract, then negate when the result is negative (bgez skips the neg).",
  tests: [
    { name: "3 and 10", vars: { x: 3, y: 10 }, expect: { mem: { d: 7 } } },
    { name: "10 and 3", vars: { x: 10, y: 3 }, expect: { mem: { d: 7 } } },
    { name: "-5 and 5", vars: { x: -5, y: 5 }, expect: { mem: { d: 10 } } },
    { name: "equal", vars: { x: 4, y: 4 }, expect: { mem: { d: 0 } } }
  ]
},
{
  id: "v15", title: "Leap year", level: 2, topic: "branches", lesson: "r07",
  task: ["Store 1 in `leap` if the year `y` is a leap year, else 0.", "A year is a leap year if it is divisible by 4 but not by 100, or if it is divisible by 400."],
  starter: start(R`
y: .word 2024
leap: .word 0
`),
  solution: prog(R`
y: .word 2024
leap: .word 0
`, R`
    lw t0, y
    li t2, 0
    li t1, 400
    rem t3, t0, t1
    beqz t3, yes
    li t1, 100
    rem t3, t0, t1
    beqz t3, store
    andi t3, t0, 3
    bnez t3, store
yes:
    li t2, 1
store:
    la t1, leap
    sw t2, 0(t1)
`),
  hint: "Test 400 first, then 100, then 4 (andi with 3 is the remainder by 4).",
  tests: [
    { name: "2024", vars: { y: 2024 }, expect: { mem: { leap: 1 } } },
    { name: "1900", vars: { y: 1900 }, expect: { mem: { leap: 0 } } },
    { name: "2000", vars: { y: 2000 }, expect: { mem: { leap: 1 } } },
    { name: "2023", vars: { y: 2023 }, expect: { mem: { leap: 0 } } }
  ]
},
// ---------------- loops ----------------
{
  id: "v16", title: "Sum 1 + 2 + … + n", level: 1, topic: "loops", lesson: "r07",
  task: ["Store 1 + 2 + … + n in `s` (n ≥ 0; for n = 0 the sum is 0). Use a loop."],
  starter: start(R`
n: .word 5
s: .word 0
`),
  solution: prog(R`
n: .word 5
s: .word 0
`, R`
    lw t0, n
    li t1, 0
loop:
    beqz t0, done
    add t1, t1, t0
    addi t0, t0, -1
    j loop
done:
    la t0, s
    sw t1, 0(t0)
`),
  hint: "Count n down to 0 with addi −1 and test with beqz at the top of the loop.",
  tests: [
    { name: "n = 5", vars: { n: 5 }, expect: { mem: { s: 15 } } },
    { name: "n = 0", vars: { n: 0 }, expect: { mem: { s: 0 } } },
    { name: "n = 1", vars: { n: 1 }, expect: { mem: { s: 1 } } },
    { name: "n = 100", vars: { n: 100 }, expect: { mem: { s: 5050 } } }
  ]
},
{
  id: "v17", title: "Digits: how many and their sum", level: 1, topic: "loops", lesson: "r04",
  task: ["For n ≥ 0, store the number of decimal digits in `d` and their sum in `s`.", "0 has one digit."],
  starter: start(R`
n: .word 1234
d: .word 0
s: .word 0
`),
  solution: prog(R`
n: .word 1234
d: .word 0
s: .word 0
`, R`
    lw t0, n
    li t1, 10
    li t2, 0            # digits
    li t3, 0            # sum
loop:
    rem t4, t0, t1
    add t3, t3, t4
    addi t2, t2, 1
    div t0, t0, t1
    bnez t0, loop       # test at the bottom: 0 still counts one digit
    la t4, d
    sw t2, 0(t4)
    sw t3, 4(t4)
`),
  hint: "rem by 10 gives the last digit, div by 10 removes it; test at the end of the loop so that 0 has one digit.",
  tests: [
    { name: "1234", vars: { n: 1234 }, expect: { mem: { d: 4, s: 10 } } },
    { name: "0", vars: { n: 0 }, expect: { mem: { d: 1, s: 0 } } },
    { name: "7", vars: { n: 7 }, expect: { mem: { d: 1, s: 7 } } },
    { name: "1000000", vars: { n: 1000000 }, expect: { mem: { d: 7, s: 1 } } }
  ]
},
{
  id: "v18", title: "The divisors of a number", level: 2, topic: "loops", lesson: "r09",
  task: ["Lab 10, exercise 1. Print the number of divisors of `n` (n ≥ 1), followed by the list of divisors, exactly in this format:", "    The number 6 has 4 divisors: 1, 2, 3, 6", "The strings are in .data. Print the divisors separated by `, ` (no comma after the last one)."],
  starter: start(R`
n: .word 6
str1: .asciz "The number "
str2: .asciz " has "
str3: .asciz " divisors: "
sep: .asciz ", "
`),
  solution: prog(R`
n: .word 6
str1: .asciz "The number "
str2: .asciz " has "
str3: .asciz " divisors: "
sep: .asciz ", "
`, R`
    lw s1, n
    li s2, 0            # count
    li t1, 1
count:
    bgt t1, s1, print
    rem t2, s1, t1
    bnez t2, next1
    addi s2, s2, 1
next1:
    addi t1, t1, 1
    j count
print:
    li a7, 4
    la a0, str1
    ecall
    li a7, 1
    mv a0, s1
    ecall
    li a7, 4
    la a0, str2
    ecall
    li a7, 1
    mv a0, s2
    ecall
    li a7, 4
    la a0, str3
    ecall
    li a7, 1
    li a0, 1
    ecall               # 1 is always the first divisor
    li t1, 2
list:
    bgt t1, s1, et_exit
    rem t2, s1, t1
    bnez t2, next2
    li a7, 4
    la a0, sep
    ecall
    li a7, 1
    mv a0, t1
    ecall
next2:
    addi t1, t1, 1
    j list
`),
  hint: "Two loops: one counts the divisors (rem = 0), the second prints them; print the separator before every divisor except the first.",
  tests: [
    { name: "6", vars: { n: 6 }, expect: { stdout: "The number 6 has 4 divisors: 1, 2, 3, 6" } },
    { name: "1", vars: { n: 1 }, expect: { stdout: "The number 1 has 1 divisors: 1" } },
    { name: "7 (prime)", vars: { n: 7 }, expect: { stdout: "The number 7 has 2 divisors: 1, 7" } },
    { name: "12", vars: { n: 12 }, expect: { stdout: "The number 12 has 6 divisors: 1, 2, 3, 4, 6, 12" } }
  ]
},
{
  id: "v19", title: "Greatest common divisor", level: 2, topic: "loops", lesson: "r07",
  task: ["Store gcd(a, b) in `g` (a, b ≥ 0, not both 0), with Euclid's algorithm: while b ≠ 0: (a, b) = (b, a mod b)."],
  starter: start(R`
a: .word 12
b: .word 18
g: .word 0
`),
  solution: prog(R`
a: .word 12
b: .word 18
g: .word 0
`, R`
    lw t0, a
    lw t1, b
loop:
    beqz t1, done
    rem t2, t0, t1
    mv t0, t1
    mv t1, t2
    j loop
done:
    la t1, g
    sw t0, 0(t1)
`),
  hint: "Three registers: rem into a temporary, then shift the pair with two mv.",
  tests: [
    { name: "12, 18", vars: { a: 12, b: 18 }, expect: { mem: { g: 6 } } },
    { name: "coprime", vars: { a: 7, b: 13 }, expect: { mem: { g: 1 } } },
    { name: "a = 0", vars: { a: 0, b: 5 }, expect: { mem: { g: 5 } } },
    { name: "equal", vars: { a: 20, b: 20 }, expect: { mem: { g: 20 } } }
  ]
},
{
  id: "v20", title: "Prime or not", level: 2, topic: "loops", lesson: "r07",
  task: ["Store 1 in `p` if `n` is prime, else 0 (n ≥ 0; 0 and 1 are not prime)."],
  starter: start(R`
n: .word 97
p: .word 0
`),
  solution: prog(R`
n: .word 97
p: .word 0
`, R`
    lw t0, n
    li t3, 0
    li t1, 2
    blt t0, t1, store   # 0 and 1
loop:
    mul t2, t1, t1
    bgt t2, t0, prime   # d * d > n: no divisor found
    rem t2, t0, t1
    beqz t2, store
    addi t1, t1, 1
    j loop
prime:
    li t3, 1
store:
    la t1, p
    sw t3, 0(t1)
`),
  hint: "Try d = 2, 3, … while d · d ≤ n; any rem = 0 means not prime.",
  tests: [
    { name: "97", vars: { n: 97 }, expect: { mem: { p: 1 } } },
    { name: "91 = 7 · 13", vars: { n: 91 }, expect: { mem: { p: 0 } } },
    { name: "2", vars: { n: 2 }, expect: { mem: { p: 1 } } },
    { name: "1", vars: { n: 1 }, expect: { mem: { p: 0 } } },
    { name: "0", vars: { n: 0 }, expect: { mem: { p: 0 } } }
  ]
},
{
  id: "v21", title: "Fibonacci", level: 2, topic: "loops", lesson: "r07",
  task: ["Store F(n) in `f`, where F(0) = 0, F(1) = 1, F(k) = F(k−1) + F(k−2)."],
  starter: start(R`
n: .word 10
f: .word 0
`),
  solution: prog(R`
n: .word 10
f: .word 0
`, R`
    lw t0, n
    li t1, 0            # F(k)
    li t2, 1            # F(k+1)
loop:
    beqz t0, done
    add t3, t1, t2
    mv t1, t2
    mv t2, t3
    addi t0, t0, -1
    j loop
done:
    la t0, f
    sw t1, 0(t0)
`),
  hint: "Keep two consecutive terms and step them n times.",
  tests: [
    { name: "n = 10", vars: { n: 10 }, expect: { mem: { f: 55 } } },
    { name: "n = 0", vars: { n: 0 }, expect: { mem: { f: 0 } } },
    { name: "n = 1", vars: { n: 1 }, expect: { mem: { f: 1 } } },
    { name: "n = 30", vars: { n: 30 }, expect: { mem: { f: 832040 } } }
  ]
},
{
  id: "v22", title: "Collatz steps", level: 2, topic: "loops", lesson: "r07",
  task: ["Starting from n ≥ 1, repeat: if n is even n = n / 2, else n = 3n + 1, until n = 1. Store the number of steps in `steps`.", "Example: 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 is 8 steps."],
  starter: start(R`
n: .word 6
steps: .word 0
`),
  solution: prog(R`
n: .word 6
steps: .word 0
`, R`
    lw t0, n
    li t1, 0
    li t3, 1
loop:
    beq t0, t3, done
    andi t2, t0, 1
    bnez t2, odd
    srli t0, t0, 1
    j next
odd:
    slli t2, t0, 1
    add t0, t0, t2
    addi t0, t0, 1
next:
    addi t1, t1, 1
    j loop
done:
    la t0, steps
    sw t1, 0(t0)
`),
  hint: "andi with 1 tests odd/even; 3n + 1 is (n << 1) + n + 1.",
  tests: [
    { name: "6", vars: { n: 6 }, expect: { mem: { steps: 8 } } },
    { name: "1", vars: { n: 1 }, expect: { mem: { steps: 0 } } },
    { name: "27", vars: { n: 27 }, expect: { mem: { steps: 111 } } }
  ]
},
// ---------------- arrays ----------------
{
  id: "v23", title: "Array sum, from the end", level: 1, topic: "arrays", lesson: "r08",
  task: ["The handout's exercise: compute the sum of the n elements of `v` into `s`, walking the array **from the last element to the first**, with the byte index starting at 4(n − 1) and going down by 4.", "The data is laid out as in the handout: n at 0(gp), s at 4(gp), v from 8(gp)."],
  starter: start(R`
n: .long 5
s: .long 0
v: .long 1, 2, 3, 4, 5
`),
  solution: prog(R`
n: .long 5
s: .long 0
v: .long 1, 2, 3, 4, 5
`, R`
    lw a0, 0(gp)
    addi a1, gp, 8
    li a2, 0
    addi a3, a0, -1
    slli a3, a3, 2      # index = 4(n - 1)
begin:
    bltz a3, final
    add a4, a3, a1
    lw a4, 0(a4)
    add a2, a2, a4
    addi a3, a3, -4
    j begin
final:
    sw a2, 4(gp)
`),
  hint: "Stop when the byte index becomes negative (bltz); the address is v + index, no slli needed inside the loop.",
  tests: [
    { name: "1..5", vars: { n: 5, v: [1, 2, 3, 4, 5] }, expect: { mem: { s: 15 } } },
    { name: "one element", vars: { n: 1, v: [-7] }, expect: { mem: { s: -7 } } },
    { name: "mixed", vars: { n: 4, v: [10, -10, 3, 0] }, expect: { mem: { s: 3 } } }
  ]
},
{
  id: "v24", title: "Maximum and its position", level: 2, topic: "arrays", lesson: "r08",
  task: ["Store the largest element of `v` (n ≥ 1 elements, signed) in `mx` and the index of its **first** occurrence in `pos`."],
  starter: start(R`
n: .word 4
mx: .word 0
pos: .word 0
v: .word 3, 9, 2, 9
`),
  solution: prog(R`
n: .word 4
mx: .word 0
pos: .word 0
v: .word 3, 9, 2, 9
`, R`
    lw t0, n
    la t1, v
    lw t2, 0(t1)        # max = v[0]
    li t3, 0            # its index
    li t4, 1            # i
loop:
    bge t4, t0, done
    slli t5, t4, 2
    add t5, t5, t1
    lw t5, 0(t5)
    ble t5, t2, next    # only a strictly larger value moves the position
    mv t2, t5
    mv t3, t4
next:
    addi t4, t4, 1
    j loop
done:
    la t5, mx
    sw t2, 0(t5)
    sw t3, 4(t5)
`),
  hint: "Start with v[0] and index 0; update only on a strictly larger element so the first occurrence wins.",
  tests: [
    { name: "3 9 2 9", vars: { n: 4, v: [3, 9, 2, 9] }, expect: { mem: { mx: 9, pos: 1 } } },
    { name: "all negative", vars: { n: 3, v: [-5, -2, -8] }, expect: { mem: { mx: -2, pos: 1 } } },
    { name: "one element", vars: { n: 1, v: [42] }, expect: { mem: { mx: 42, pos: 0 } } },
    { name: "max at the end", vars: { n: 5, v: [1, 2, 3, 4, 50] }, expect: { mem: { mx: 50, pos: 4 } } }
  ]
},
{
  id: "v25", title: "Count the even elements", level: 1, topic: "arrays", lesson: "r08",
  task: ["Store in `c` how many elements of `v` (n of them, n ≥ 1) are even. Negative numbers count too (−2 is even)."],
  starter: start(R`
n: .word 5
c: .word 0
v: .word 1, 2, 3, 4, 6
`),
  solution: prog(R`
n: .word 5
c: .word 0
v: .word 1, 2, 3, 4, 6
`, R`
    lw t0, n
    la t1, v
    li t2, 0
loop:
    beqz t0, done
    lw t3, 0(t1)
    andi t3, t3, 1
    bnez t3, next
    addi t2, t2, 1
next:
    addi t1, t1, 4
    addi t0, t0, -1
    j loop
done:
    la t3, c
    sw t2, 0(t3)
`),
  hint: "Walk a pointer 4 bytes at a time; the lowest bit is 0 for even numbers, also negative ones.",
  tests: [
    { name: "1 2 3 4 6", vars: { n: 5, v: [1, 2, 3, 4, 6] }, expect: { mem: { c: 3 } } },
    { name: "negatives", vars: { n: 2, v: [-2, -3] }, expect: { mem: { c: 1 } } },
    { name: "one odd", vars: { n: 1, v: [7] }, expect: { mem: { c: 0 } } }
  ]
},
{
  id: "v26", title: "Reverse an array in place", level: 2, topic: "arrays", lesson: "r08",
  task: ["Reverse the n elements of `v` in place (v[0] ↔ v[n−1], v[1] ↔ v[n−2], …)."],
  starter: start(R`
n: .word 5
v: .word 1, 2, 3, 4, 5
`),
  solution: prog(R`
n: .word 5
v: .word 1, 2, 3, 4, 5
`, R`
    lw t0, n
    la t1, v            # left pointer
    addi t0, t0, -1
    slli t0, t0, 2
    add t2, t1, t0      # right pointer = &v[n-1]
loop:
    bgeu t1, t2, et_exit
    lw t3, 0(t1)
    lw t4, 0(t2)
    sw t4, 0(t1)
    sw t3, 0(t2)
    addi t1, t1, 4
    addi t2, t2, -4
    j loop
`),
  hint: "Two pointers moving toward each other; stop when they meet or cross (addresses: compare unsigned).",
  tests: [
    { name: "5 elements", vars: { n: 5, v: [1, 2, 3, 4, 5] }, expect: { mem: { v: [5, 4, 3, 2, 1] } } },
    { name: "2 elements", vars: { n: 2, v: [1, 2] }, expect: { mem: { v: [2, 1] } } },
    { name: "1 element", vars: { n: 1, v: [9] }, expect: { mem: { v: [9] } } },
    { name: "even count", vars: { n: 4, v: [-1, 0, 7, 8] }, expect: { mem: { v: [8, 7, 0, -1] } } }
  ]
},
{
  id: "v27", title: "Copy the positive elements", level: 2, topic: "arrays", lesson: "r08",
  task: ["Copy the strictly positive elements of `v` (n elements) into `w`, in order, and store how many there are in `m`.", "`w` has room for 10 elements (Ripes has no .space, so it is declared with zeros)."],
  starter: start(R`
n: .word 6
m: .word 0
w: .word 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
v: .word 3, -1, 0, 5, -2, 8
`),
  solution: prog(R`
n: .word 6
m: .word 0
w: .word 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
v: .word 3, -1, 0, 5, -2, 8
`, R`
    lw t0, n
    la t1, v
    la t2, w
    li t3, 0
loop:
    beqz t0, done
    lw t4, 0(t1)
    blez t4, next
    sw t4, 0(t2)
    addi t2, t2, 4
    addi t3, t3, 1
next:
    addi t1, t1, 4
    addi t0, t0, -1
    j loop
done:
    la t4, m
    sw t3, 0(t4)
`),
  hint: "Two pointers: one walks v every step, the other walks w only when an element is copied.",
  tests: [
    { name: "example", vars: { n: 6, v: [3, -1, 0, 5, -2, 8] }, expect: { mem: { m: 3, w: [3, 5, 8, 0] } } },
    { name: "none positive", vars: { n: 3, v: [-1, 0, -7] }, expect: { mem: { m: 0, w: [0] } } },
    { name: "one element", vars: { n: 1, v: [1] }, expect: { mem: { m: 1, w: [1, 0] } } }
  ]
},
{
  id: "v28", title: "Bubble sort", level: 3, topic: "arrays", lesson: "r08",
  task: ["Sort the n elements of `v` in ascending order (signed), in place."],
  starter: start(R`
n: .word 5
v: .word 5, 1, 4, 2, 8
`),
  solution: prog(R`
n: .word 5
v: .word 5, 1, 4, 2, 8
`, R`
    lw t0, n
    addi t0, t0, -1     # passes left
outer:
    blez t0, et_exit
    la t1, v
    mv t2, t0           # comparisons in this pass
inner:
    beqz t2, end_pass
    lw t3, 0(t1)
    lw t4, 4(t1)
    ble t3, t4, no_swap
    sw t4, 0(t1)
    sw t3, 4(t1)
no_swap:
    addi t1, t1, 4
    addi t2, t2, -1
    j inner
end_pass:
    addi t0, t0, -1
    j outer
`),
  hint: "Pass k compares neighbours v[i], v[i+1] (lw 0 and 4 from the same pointer) and swaps them when out of order.",
  tests: [
    { name: "5 1 4 2 8", vars: { n: 5, v: [5, 1, 4, 2, 8] }, expect: { mem: { v: [1, 2, 4, 5, 8] } } },
    { name: "negatives, duplicates", vars: { n: 3, v: [3, -1, -1] }, expect: { mem: { v: [-1, -1, 3] } } },
    { name: "one element", vars: { n: 1, v: [4] }, expect: { mem: { v: [4] } } },
    { name: "reversed", vars: { n: 4, v: [4, 3, 2, 1] }, expect: { mem: { v: [1, 2, 3, 4] } } }
  ]
},
{
  id: "v29", title: "Sum of signed bytes", level: 2, topic: "arrays", lesson: "r06",
  task: ["`v` is an array of n **signed bytes** (.byte). Store their sum in `s` (.word)."],
  starter: start(R`
n: .word 3
s: .word 0
v: .byte 1, 2, 3
`),
  solution: prog(R`
n: .word 3
s: .word 0
v: .byte 1, 2, 3
`, R`
    lw t0, n
    la t1, v
    li t2, 0
loop:
    beqz t0, done
    lb t3, 0(t1)
    add t2, t2, t3
    addi t1, t1, 1
    addi t0, t0, -1
    j loop
done:
    la t3, s
    sw t2, 0(t3)
`),
  hint: "Element size 1: step by 1 and use lb so that bytes ≥ 0x80 count as negative.",
  tests: [
    { name: "1 2 3", vars: { n: 3, v: [1, 2, 3] }, expect: { mem: { s: 6 } } },
    { name: "negative bytes", vars: { n: 3, v: [-1, -1, 100] }, expect: { mem: { s: 98 } } },
    { name: "extremes", vars: { n: 3, v: [127, 127, -128] }, expect: { mem: { s: 126 } } },
    { name: "one byte", vars: { n: 1, v: [-5] }, expect: { mem: { s: -5 } } }
  ]
},
// ---------------- strings ----------------
{
  id: "v30", title: "String length", level: 1, topic: "strings", lesson: "r06",
  task: ["Store in `len` the number of characters of the .asciz string `s` (without the 0 byte)."],
  starter: start(R`
len: .word 0
s: .asciz "hello"
`),
  solution: prog(R`
len: .word 0
s: .asciz "hello"
`, R`
    la t0, s
    li t1, 0
loop:
    lbu t2, 0(t0)
    beqz t2, done
    addi t1, t1, 1
    addi t0, t0, 1
    j loop
done:
    la t0, len
    sw t1, 0(t0)
`),
  hint: "Read one byte at a time with lbu until the 0 terminator.",
  tests: [
    { name: "hello", vars: { s: "hello" }, expect: { mem: { len: 5 } } },
    { name: "empty", vars: { s: "" }, expect: { mem: { len: 0 } } },
    { name: "with spaces and newline", vars: { s: "a b\n" }, expect: { mem: { len: 4 } } }
  ]
},
{
  id: "v31", title: "Count a character", level: 1, topic: "strings", lesson: "r06",
  task: ["Store in `cnt` how many times the character `ch` (a .word with its ASCII code) appears in the string `s`."],
  starter: start(R`
ch: .word 'a'
cnt: .word 0
s: .asciz "banana"
`),
  solution: prog(R`
ch: .word 'a'
cnt: .word 0
s: .asciz "banana"
`, R`
    lw t0, ch
    la t1, s
    li t2, 0
loop:
    lbu t3, 0(t1)
    beqz t3, done
    bne t3, t0, next
    addi t2, t2, 1
next:
    addi t1, t1, 1
    j loop
done:
    la t3, cnt
    sw t2, 0(t3)
`),
  hint: "Compare each byte with ch using bne; both are registers.",
  tests: [
    { name: "banana / a", vars: { ch: 97, s: "banana" }, expect: { mem: { cnt: 3 } } },
    { name: "empty string", vars: { ch: 120, s: "" }, expect: { mem: { cnt: 0 } } },
    { name: "not present", vars: { ch: 113, s: "xyz" }, expect: { mem: { cnt: 0 } } },
    { name: "all of them", vars: { ch: 97, s: "aaaa" }, expect: { mem: { cnt: 4 } } }
  ]
},
{
  id: "v32", title: "To upper case", level: 2, topic: "strings", lesson: "r06",
  task: ["Turn every lowercase letter of the string `s` into uppercase, in place. Other characters stay as they are.", "'a' = 97 … 'z' = 122; the uppercase letter is 32 less."],
  starter: start(R`
s: .asciz "hello world!"
`),
  solution: prog(R`
s: .asciz "hello world!"
`, R`
    la t0, s
    li t2, 'a'
    li t3, 'z'
loop:
    lbu t1, 0(t0)
    beqz t1, et_exit
    blt t1, t2, next
    bgt t1, t3, next
    addi t1, t1, -32
    sb t1, 0(t0)
next:
    addi t0, t0, 1
    j loop
`),
  hint: "Check 'a' ≤ c ≤ 'z' with two branches, then addi −32 and sb back.",
  tests: [
    { name: "hello world!", vars: { s: "hello world!" }, expect: { mem: { s: "HELLO WORLD!" } } },
    { name: "mixed", vars: { s: "ABC xyz 123" }, expect: { mem: { s: "ABC XYZ 123" } } },
    { name: "edges a z { `", vars: { s: "az{`" }, expect: { mem: { s: "AZ{`" } } },
    { name: "empty", vars: { s: "" }, expect: { mem: { s: "\u0000" } } }
  ]
},
{
  id: "v33", title: "Palindrome", level: 3, topic: "strings", lesson: "r08",
  task: ["Store 1 in `p` if the string `s` reads the same forwards and backwards, else 0. The empty string is a palindrome."],
  starter: start(R`
p: .word 0
s: .asciz "level"
`),
  solution: prog(R`
p: .word 0
s: .asciz "level"
`, R`
    la t0, s
    mv t1, t0
find_end:
    lbu t2, 0(t1)
    beqz t2, found
    addi t1, t1, 1
    j find_end
found:
    addi t1, t1, -1     # last character
    li t4, 1
check:
    bgeu t0, t1, store
    lbu t2, 0(t0)
    lbu t3, 0(t1)
    bne t2, t3, no
    addi t0, t0, 1
    addi t1, t1, -1
    j check
no:
    li t4, 0
store:
    la t2, p
    sw t4, 0(t2)
`),
  hint: "Find the end first, then move two pointers toward each other comparing bytes.",
  tests: [
    { name: "level", vars: { s: "level" }, expect: { mem: { p: 1 } } },
    { name: "ab", vars: { s: "ab" }, expect: { mem: { p: 0 } } },
    { name: "abba", vars: { s: "abba" }, expect: { mem: { p: 1 } } },
    { name: "one char", vars: { s: "a" }, expect: { mem: { p: 1 } } },
    { name: "empty", vars: { s: "" }, expect: { mem: { p: 1 } } },
    { name: "almost", vars: { s: "abca" }, expect: { mem: { p: 0 } } }
  ]
},
// ---------------- syscalls ----------------
{
  id: "v34", title: "Print a string and a number", level: 1, topic: "syscalls", lesson: "r09",
  task: ["The handout's exercise: print the string `msg` followed by the integer `x`, e.g. `x = 42`."],
  starter: start(R`
x: .word 42
msg: .asciz "x = "
`),
  solution: prog(R`
x: .word 42
msg: .asciz "x = "
`, R`
    li a7, 4
    la a0, msg
    ecall
    li a7, 1
    lw a0, x
    ecall
`),
  hint: "Print string (4) needs the address in a0 (la), print int (1) the value (lw).",
  tests: [
    { name: "42", vars: { x: 42 }, expect: { stdout: "x = 42" } },
    { name: "negative", vars: { x: -7 }, expect: { stdout: "x = -7" } },
    { name: "zero", vars: { x: 0 }, expect: { stdout: "x = 0" } }
  ]
},
{
  id: "v35", title: "Print an array", level: 1, topic: "syscalls", lesson: "r09",
  task: ["Print the n elements of `v` on one line, separated by spaces (as in the tutoring example): `1 2 3 4`."],
  starter: start(R`
n: .word 4
v: .word 1, 2, 3, 4
space: .asciz " "
`),
  solution: prog(R`
n: .word 4
v: .word 1, 2, 3, 4
space: .asciz " "
`, R`
    la t0, v
    lw t1, n
loop:
    beqz t1, et_exit
    li a7, 1
    lw a0, 0(t0)
    ecall
    li a7, 4
    la a0, space
    ecall
    addi t0, t0, 4
    addi t1, t1, -1
    j loop
`),
  hint: "Keep the pointer and the counter in t-registers; a0 and a7 are reloaded before every ecall. (A trailing space is fine.)",
  tests: [
    { name: "1 2 3 4", expect: { stdout: "1 2 3 4" } },
    { name: "one element", vars: { n: 1, v: [7] }, expect: { stdout: "7" } },
    { name: "negatives", vars: { n: 3, v: [-1, 0, -20] }, expect: { stdout: "-1 0 -20" } }
  ]
},
{
  id: "v36", title: "Print in binary", level: 3, topic: "syscalls", lesson: "r09",
  task: ["Print `x` in base 2 **without** leading zeros, one character at a time (print char, ecall 11). x is treated as unsigned; 0 prints `0`.", "Example: 5 prints `101`."],
  starter: start(R`
x: .word 5
`),
  solution: prog(R`
x: .word 5
`, R`
    lw t0, x
    li t1, 31           # bit position
skip:                   # find the highest 1 bit
    beqz t1, print
    srl t2, t0, t1
    bnez t2, print
    addi t1, t1, -1
    j skip
print:
    bltz t1, et_exit
    srl t2, t0, t1
    andi t2, t2, 1
    addi a0, t2, '0'
    li a7, 11
    ecall
    addi t1, t1, -1
    j print
`),
  hint: "Find the highest 1 bit (srl until non-zero, stopping at bit 0), then print bit by bit as '0' + bit.",
  tests: [
    { name: "5", vars: { x: 5 }, expect: { stdout: "101" } },
    { name: "0", vars: { x: 0 }, expect: { stdout: "0" } },
    { name: "1", vars: { x: 1 }, expect: { stdout: "1" } },
    { name: "-1 (unsigned)", vars: { x: -1 }, expect: { stdout: "11111111111111111111111111111111" } },
    { name: "0x80000000", vars: { x: 0x80000000 }, expect: { stdout: "10000000000000000000000000000000" } }
  ]
},
// ---------------- procedures ----------------
{
  id: "v37", title: "proc(x, y, &sum)", level: 1, topic: "procedures", lesson: "r10",
  task: ["The handout's example: write `proc(x, y, &sum)` that stores x + y at the address it receives in a2 and **returns** x − y in a0.", "main is given; the tests call proc directly."],
  starter: prog(R`
x: .long 3
y: .long 2
sum: .long 0
dif: .long 0
`, R`
    lw a0, 0(gp)
    lw a1, 4(gp)
    addi a2, gp, 8
    call proc
    sw a0, 12(gp)
`, stub("proc")),
  solution: prog(R`
x: .long 3
y: .long 2
sum: .long 0
dif: .long 0
`, R`
    lw a0, 0(gp)
    lw a1, 4(gp)
    addi a2, gp, 8
    call proc
    sw a0, 12(gp)
`, R`
proc:
    add t0, a0, a1
    sw t0, 0(a2)
    sub a0, a0, a1
    ret
`),
  hint: "Arguments arrive in a0, a1, a2; a2 is an address, so store through it with sw t0, 0(a2).",
  tests: [
    { name: "3, 2", call: "proc", args: [3, 2, "&sum"], expect: { regs: { a0: 1 }, mem: { sum: 5 } } },
    { name: "2, 3", call: "proc", args: [2, 3, "&sum"], expect: { regs: { a0: -1 }, mem: { sum: 5 } } },
    { name: "negative", call: "proc", args: [-4, 6, "&sum"], expect: { regs: { a0: -10 }, mem: { sum: 2 } } },
    { name: "whole program", vars: { x: 10, y: 4 }, expect: { mem: { sum: 14, dif: 6 } } }
  ]
},
{
  id: "v38", title: "divisors(x)", level: 2, topic: "procedures", lesson: "r10",
  task: ["Lab 10, exercise 2. Write the procedure `divisors(x)` (x ≥ 1) that **returns** in a0 the number of divisors of x.", "If you use s-registers, save and restore them (the tests check)."],
  starter: prog(R`
x: .word 6
`, R`
    lw a0, x
    call divisors
    li a7, 1
    ecall
`, stub("divisors")),
  solution: prog(R`
x: .word 6
`, R`
    lw a0, x
    call divisors
    li a7, 1
    ecall
`, R`
divisors:
    li t0, 1            # candidate
    li t1, 0            # count
divisors_loop:
    bgt t0, a0, divisors_done
    rem t2, a0, t0
    bnez t2, divisors_next
    addi t1, t1, 1
divisors_next:
    addi t0, t0, 1
    j divisors_loop
divisors_done:
    mv a0, t1
    ret
`),
  hint: "A leaf procedure can work only with t-registers and needs no frame; return the count in a0.",
  tests: [
    { name: "6", call: "divisors", args: [6], expect: { regs: { a0: 4 } } },
    { name: "1", call: "divisors", args: [1], expect: { regs: { a0: 1 } } },
    { name: "7", call: "divisors", args: [7], expect: { regs: { a0: 2 } } },
    { name: "36", call: "divisors", args: [36], expect: { regs: { a0: 9 } } },
    { name: "main prints", vars: { x: 12 }, expect: { stdout: "6" } }
  ]
},
{
  id: "v39", title: "elements_with_divisors(v, n, k)", level: 3, topic: "procedures", lesson: "r11",
  task: ["Lab 10, exercise 3. Write `elements_with_divisors(v, n, k)`: it walks the array v of n elements and **returns** how many elements have exactly k divisors. It must call `divisors(x)` (given) for each element.", "main prints `There are nr elements with exactly k divisors` (given).", "This is a nested call: save ra, and keep v, n, k and the counter in s-registers (saved and restored), because divisors may destroy t- and a-registers."],
  starter: prog(R`
n: .word 5
k: .word 4
v: .word 6, 7, 4, 9, 10
str1: .asciz "There are "
str2: .asciz " elements with exactly "
str3: .asciz " divisors"
`, R`
    la a0, v
    lw a1, n
    lw a2, k
    call elements_with_divisors
    mv t0, a0
    li a7, 4
    la a0, str1
    ecall
    li a7, 1
    mv a0, t0
    ecall
    li a7, 4
    la a0, str2
    ecall
    li a7, 1
    lw a0, k
    ecall
    li a7, 4
    la a0, str3
    ecall
`, R`
divisors:
    li t0, 1
    li t1, 0
divisors_loop:
    bgt t0, a0, divisors_done
    rem t2, a0, t0
    bnez t2, divisors_next
    addi t1, t1, 1
divisors_next:
    addi t0, t0, 1
    j divisors_loop
divisors_done:
    mv a0, t1
    ret
` + stub("elements_with_divisors")),
  solution: prog(R`
n: .word 5
k: .word 4
v: .word 6, 7, 4, 9, 10
str1: .asciz "There are "
str2: .asciz " elements with exactly "
str3: .asciz " divisors"
`, R`
    la a0, v
    lw a1, n
    lw a2, k
    call elements_with_divisors
    mv t0, a0
    li a7, 4
    la a0, str1
    ecall
    li a7, 1
    mv a0, t0
    ecall
    li a7, 4
    la a0, str2
    ecall
    li a7, 1
    lw a0, k
    ecall
    li a7, 4
    la a0, str3
    ecall
`, R`
divisors:
    li t0, 1
    li t1, 0
divisors_loop:
    bgt t0, a0, divisors_done
    rem t2, a0, t0
    bnez t2, divisors_next
    addi t1, t1, 1
divisors_next:
    addi t0, t0, 1
    j divisors_loop
divisors_done:
    mv a0, t1
    ret
elements_with_divisors:
    addi sp, sp, -32
    sw ra, 28(sp)
    sw s0, 24(sp)
    sw s1, 20(sp)
    sw s2, 16(sp)
    sw s3, 12(sp)
    sw s4, 8(sp)
    addi s0, sp, 32
    mv s1, a0           # pointer into v
    mv s2, a1           # elements left
    mv s3, a2           # k
    li s4, 0            # counter
ewd_loop:
    beqz s2, ewd_done
    lw a0, 0(s1)
    call divisors       # destroys ra, a0, t0-t2
    bne a0, s3, ewd_next
    addi s4, s4, 1
ewd_next:
    addi s1, s1, 4
    addi s2, s2, -1
    j ewd_loop
ewd_done:
    mv a0, s4
    lw s4, 8(sp)
    lw s3, 12(sp)
    lw s2, 16(sp)
    lw s1, 20(sp)
    lw s0, 24(sp)
    lw ra, 28(sp)
    addi sp, sp, 32
    ret
`),
  hint: "Save ra and the s-registers you use in one frame; after each `call divisors` only s-registers still hold your values.",
  tests: [
    { name: "k = 4", call: "elements_with_divisors", args: ["&v", 5, 4], expect: { regs: { a0: 2 } } },
    { name: "k = 3", call: "elements_with_divisors", args: ["&v", 5, 3], expect: { regs: { a0: 2 } } },
    { name: "k = 5 (none)", call: "elements_with_divisors", args: ["&v", 5, 5], expect: { regs: { a0: 0 } } },
    { name: "n = 1", vars: { v: [13] }, call: "elements_with_divisors", args: ["&v", 1, 2], expect: { regs: { a0: 1 } } },
    { name: "main prints", vars: { k: 2 }, expect: { stdout: "There are 1 elements with exactly 2 divisors" } }
  ]
},
{
  id: "v40", title: "sumEvenDigits(n)", level: 2, topic: "procedures", lesson: "r11",
  task: ["2025 lab test (practice data). Write `sumEvenDigits(n)` (n ≥ 0) that returns the sum of the **even** digits of n.", "Use at least one register among s1–s11 for your values (not only t0–t6), with a proper frame; then draw the stack at its maximum depth."],
  starter: prog(R`
n: .word 123456
`, R`
    lw a0, n
    call sumEvenDigits
    li a7, 1
    ecall
`, stub("sumEvenDigits")),
  solution: prog(R`
n: .word 123456
`, R`
    lw a0, n
    call sumEvenDigits
    li a7, 1
    ecall
`, R`
sumEvenDigits:
    addi sp, sp, -8
    sw ra, 4(sp)
    sw s0, 0(sp)
    add s0, sp, x0
    addi sp, sp, -4
    sw s1, 0(sp)
    li s1, 0            # sum
    li t0, 10
sumEvenDigitsLoop:
    beqz a0, sumEvenDigitsExit
    rem t2, a0, t0      # last digit
    andi t3, t2, 1
    bnez t3, sumEvenDigitsNext
    add s1, s1, t2
sumEvenDigitsNext:
    div a0, a0, t0
    j sumEvenDigitsLoop
sumEvenDigitsExit:
    mv a0, s1
    lw s1, -4(s0)
    lw ra, 4(s0)
    lw s0, 0(s0)
    addi sp, sp, 12
    ret
`),
  hint: "The 2025 frame: save ra and s0, set s0 = sp, push s1; at the end restore through s0 and give back all 12 bytes.",
  tests: [
    { name: "123456", call: "sumEvenDigits", args: [123456], expect: { regs: { a0: 12 } } },
    { name: "0", call: "sumEvenDigits", args: [0], expect: { regs: { a0: 0 } } },
    { name: "only odd digits", call: "sumEvenDigits", args: [13579], expect: { regs: { a0: 0 } } },
    { name: "2048", call: "sumEvenDigits", args: [2048], expect: { regs: { a0: 14 } } },
    { name: "main prints", vars: { n: 86 }, expect: { stdout: "14" } }
  ]
},
{
  id: "v41", title: "productOddDigits(n)", level: 2, topic: "procedures", lesson: "r11",
  task: ["2025 lab test (practice data). Write `productOddDigits(n)` (n ≥ 0) that returns the product of the **odd** digits of n. If there are none, the product is 1.", "Use at least one register among s1–s11, saved and restored."],
  starter: prog(R`
n: .word 12345
`, R`
    lw a0, n
    call productOddDigits
    li a7, 1
    ecall
`, stub("productOddDigits")),
  solution: prog(R`
n: .word 12345
`, R`
    lw a0, n
    call productOddDigits
    li a7, 1
    ecall
`, R`
productOddDigits:
    addi sp, sp, -16
    sw ra, 12(sp)
    sw s0, 8(sp)
    sw s1, 4(sp)
    addi s0, sp, 16
    li s1, 1            # product
    li t0, 10
podLoop:
    beqz a0, podExit
    rem t2, a0, t0
    andi t3, t2, 1
    beqz t3, podNext
    mul s1, s1, t2
podNext:
    div a0, a0, t0
    j podLoop
podExit:
    mv a0, s1
    lw s1, 4(sp)
    lw s0, 8(sp)
    lw ra, 12(sp)
    addi sp, sp, 16
    ret
`),
  hint: "Start the product at 1; andi with 1 says whether the digit is odd.",
  tests: [
    { name: "12345", call: "productOddDigits", args: [12345], expect: { regs: { a0: 15 } } },
    { name: "no odd digits", call: "productOddDigits", args: [2468], expect: { regs: { a0: 1 } } },
    { name: "0", call: "productOddDigits", args: [0], expect: { regs: { a0: 1 } } },
    { name: "1003", call: "productOddDigits", args: [1003], expect: { regs: { a0: 3 } } },
    { name: "99999", call: "productOddDigits", args: [99999], expect: { regs: { a0: 59049 } } }
  ]
},
{
  id: "v42", title: "productNotFixedPoints(v, n), only s-registers", level: 3, topic: "procedures", lesson: "r11",
  task: ["2025 lab test (practice data). Write `productNotFixedPoints(v, n)`: the product of the elements with v[i] ≠ i (indices from 0). If there are none, return 1.", "**Constraint from the test:** for your own values use only s0–s11 (no t0–t6). Save and restore every s-register you use; draw the stack at its maximum depth."],
  starter: prog(R`
n: .word 5
v: .word 0, 5, 2, 4, 1
`, R`
    la a0, v
    lw a1, n
    call productNotFixedPoints
    li a7, 1
    ecall
`, stub("productNotFixedPoints")),
  solution: prog(R`
n: .word 5
v: .word 0, 5, 2, 4, 1
`, R`
    la a0, v
    lw a1, n
    call productNotFixedPoints
    li a7, 1
    ecall
`, R`
productNotFixedPoints:
    addi sp, sp, -8
    sw ra, 4(sp)
    sw s0, 0(sp)
    add s0, sp, x0
    addi sp, sp, -12
    sw s1, 8(sp)
    sw s2, 4(sp)
    sw s3, 0(sp)
    li s1, 0            # index
    li s2, 1            # product
pnfLoop:
    beq s1, a1, pnfExit
    lw s3, 0(a0)
    beq s3, s1, pnfNext # fixed point: skip
    mul s2, s2, s3
pnfNext:
    addi s1, s1, 1
    addi a0, a0, 4
    j pnfLoop
pnfExit:
    mv a0, s2
    lw s3, -12(s0)
    lw s2, -8(s0)
    lw s1, -4(s0)
    lw ra, 4(s0)
    lw s0, 0(s0)
    addi sp, sp, 20
    ret
`),
  hint: "Index in s1, product in s2, current element in s3; walk a0 itself as the pointer. Restore through s0 as in the official solution.",
  tests: [
    { name: "0 5 2 4 1", call: "productNotFixedPoints", args: ["&v", 5], expect: { regs: { a0: 20 } } },
    { name: "all fixed", vars: { v: [0, 1, 2] }, call: "productNotFixedPoints", args: ["&v", 3], expect: { regs: { a0: 1 } } },
    { name: "none fixed", vars: { v: [3, 3, 3] }, call: "productNotFixedPoints", args: ["&v", 3], expect: { regs: { a0: 27 } } },
    { name: "negative", vars: { v: [-1, 1] }, call: "productNotFixedPoints", args: ["&v", 2], expect: { regs: { a0: -1 } } },
    { name: "n = 0", call: "productNotFixedPoints", args: ["&v", 0], expect: { regs: { a0: 1 } } }
  ]
},
{
  id: "v43", title: "maxArray(v, n): two return values", level: 2, topic: "procedures", lesson: "r10",
  task: ["Write `maxArray(v, n)` (n ≥ 1) that returns the largest element in **a0** and the index of its first occurrence in **a1**."],
  starter: prog(R`
n: .word 4
v: .word 3, 9, 2, 9
`, R`
    la a0, v
    lw a1, n
    call maxArray
    li a7, 1
    ecall
`, stub("maxArray")),
  solution: prog(R`
n: .word 4
v: .word 3, 9, 2, 9
`, R`
    la a0, v
    lw a1, n
    call maxArray
    li a7, 1
    ecall
`, R`
maxArray:
    lw t0, 0(a0)        # max
    li t1, 0            # its index
    li t2, 1            # i
maxArray_loop:
    bge t2, a1, maxArray_done
    slli t3, t2, 2
    add t3, t3, a0
    lw t3, 0(t3)
    ble t3, t0, maxArray_next
    mv t0, t3
    mv t1, t2
maxArray_next:
    addi t2, t2, 1
    j maxArray_loop
maxArray_done:
    mv a0, t0
    mv a1, t1
    ret
`),
  hint: "Keep v's address in a0 until the end, then overwrite a0 and a1 with the two results just before ret.",
  tests: [
    { name: "3 9 2 9", call: "maxArray", args: ["&v", 4], expect: { regs: { a0: 9, a1: 1 } } },
    { name: "one element", vars: { v: [-3] }, call: "maxArray", args: ["&v", 1], expect: { regs: { a0: -3, a1: 0 } } },
    { name: "max last", vars: { v: [-9, -8, -1] }, call: "maxArray", args: ["&v", 3], expect: { regs: { a0: -1, a1: 2 } } }
  ]
},
{
  id: "v44", title: "Recursive factorial", level: 3, topic: "stack", lesson: "r11",
  task: ["Write a **recursive** procedure `fact(n)` (n ≥ 0): fact(0) = 1, fact(n) = n · fact(n − 1).", "Each call needs its own frame: ra (it calls itself) and the n it must multiply by after the recursive call returns."],
  starter: prog(R`
n: .word 5
`, R`
    lw a0, n
    call fact
    li a7, 1
    ecall
`, stub("fact")),
  solution: prog(R`
n: .word 5
`, R`
    lw a0, n
    call fact
    li a7, 1
    ecall
`, R`
fact:
    bnez a0, fact_rec
    li a0, 1
    ret
fact_rec:
    addi sp, sp, -16
    sw ra, 12(sp)
    sw s1, 8(sp)
    mv s1, a0           # keep n across the call
    addi a0, a0, -1
    call fact
    mul a0, a0, s1
    lw s1, 8(sp)
    lw ra, 12(sp)
    addi sp, sp, 16
    ret
`),
  hint: "Base case returns 1 without a frame; otherwise save ra and an s-register holding n, call fact(n − 1), multiply.",
  tests: [
    { name: "5", call: "fact", args: [5], expect: { regs: { a0: 120 } } },
    { name: "0", call: "fact", args: [0], expect: { regs: { a0: 1 } } },
    { name: "1", call: "fact", args: [1], expect: { regs: { a0: 1 } } },
    { name: "10", call: "fact", args: [10], expect: { regs: { a0: 3628800 } } },
    { name: "main prints", vars: { n: 6 }, expect: { stdout: "720" } }
  ]
},
{
  id: "v45", title: "countInRange, only s-registers", level: 2, topic: "procedures", lesson: "r11",
  task: ["Write `countInRange(v, n, lo, hi)` that returns how many elements x of v satisfy lo ≤ x ≤ hi.", "**Constraint:** like in the 2025 test, use only s-registers for your own values (no t0–t6), and restore all of them."],
  starter: prog(R`
n: .word 6
v: .word 5, -2, 10, 7, 0, 3
`, R`
    la a0, v
    lw a1, n
    li a2, 0
    li a3, 5
    call countInRange
    li a7, 1
    ecall
`, stub("countInRange")),
  solution: prog(R`
n: .word 6
v: .word 5, -2, 10, 7, 0, 3
`, R`
    la a0, v
    lw a1, n
    li a2, 0
    li a3, 5
    call countInRange
    li a7, 1
    ecall
`, R`
countInRange:
    addi sp, sp, -16
    sw s0, 12(sp)
    sw s1, 8(sp)
    sw s2, 4(sp)
    li s0, 0            # count
    li s1, 0            # i
cir_loop:
    bge s1, a1, cir_done
    lw s2, 0(a0)
    blt s2, a2, cir_next
    bgt s2, a3, cir_next
    addi s0, s0, 1
cir_next:
    addi a0, a0, 4
    addi s1, s1, 1
    j cir_loop
cir_done:
    mv a0, s0
    lw s2, 4(sp)
    lw s1, 8(sp)
    lw s0, 12(sp)
    addi sp, sp, 16
    ret
`),
  hint: "Two branches skip the element (x < lo or x > hi); a leaf procedure needs to save only the s-registers it uses.",
  tests: [
    { name: "[0, 5]", call: "countInRange", args: ["&v", 6, 0, 5], expect: { regs: { a0: 3 } } },
    { name: "negative range", call: "countInRange", args: ["&v", 6, -5, -1], expect: { regs: { a0: 1 } } },
    { name: "empty range", call: "countInRange", args: ["&v", 6, 8, 9], expect: { regs: { a0: 0 } } },
    { name: "lo = hi", call: "countInRange", args: ["&v", 6, 10, 10], expect: { regs: { a0: 1 } } }
  ]
},
{
  id: "v46", title: "Called with jal a7", level: 2, topic: "procedures", lesson: "r10",
  task: ["2024 lab test idea. main (given) calls `triple` with `jal a7, triple`, so the return address is in **a7**, not ra.", "Write `triple`: it returns 3 · a0 in a0 and must return correctly to main. Results are checked in s1 and s2 at `et_exit`."],
  starter: prog(R`
x: .word 4
y: .word -5
`, R`
    lw a0, x
    jal a7, triple
    mv s1, a0
    lw a0, y
    jal a7, triple
    mv s2, a0
`, R`
triple:
    # write your code here

    ret
`),
  solution: prog(R`
x: .word 4
y: .word -5
`, R`
    lw a0, x
    jal a7, triple
    mv s1, a0
    lw a0, y
    jal a7, triple
    mv s2, a0
`, R`
triple:
    slli t0, a0, 1
    add a0, a0, t0
    jr a7
`),
  hint: "ret means jr ra, but ra was not set by this call: return with jr a7 and leave a7 untouched.",
  at: "et_exit",
  tests: [
    { name: "4 and -5", vars: { x: 4, y: -5 }, expect: { regs: { s1: 12, s2: -15 } } },
    { name: "zeros", vars: { x: 0, y: 1 }, expect: { regs: { s1: 0, s2: 3 } } },
    { name: "big", vars: { x: 100000, y: -1 }, expect: { regs: { s1: 300000, s2: -3 } } }
  ]
},
{
  id: "v47", title: "Reverse a string with the stack", level: 2, topic: "stack", lesson: "r11",
  task: ["Reverse the string `s` in place **using the stack**: push every character (one word each: addi sp, sp, −4 + sw), then pop them back into the string from the start.", "sp must be back to its initial value at the end."],
  starter: start(R`
s: .asciz "abc"
`),
  solution: prog(R`
s: .asciz "abc"
`, R`
    la t0, s
    li t2, 0            # characters pushed
push:
    lbu t1, 0(t0)
    beqz t1, pop_start
    addi sp, sp, -4
    sw t1, 0(sp)
    addi t0, t0, 1
    addi t2, t2, 1
    j push
pop_start:
    la t0, s
pop:
    beqz t2, et_exit
    lw t1, 0(sp)
    addi sp, sp, 4
    sb t1, 0(t0)
    addi t0, t0, 1
    addi t2, t2, -1
    j pop
`),
  hint: "Push = addi sp, sp, −4 then sw; pop = lw then addi sp, sp, 4. Count the pushes so you pop exactly as many.",
  at: "et_exit",
  tests: [
    { name: "abc", vars: { s: "abc" }, expect: { mem: { s: "cba" }, regs: { sp: 0x7ffffff0 } } },
    { name: "one char", vars: { s: "a" }, expect: { mem: { s: "a" }, regs: { sp: 0x7ffffff0 } } },
    { name: "empty", vars: { s: "" }, expect: { mem: { s: "\u0000" }, regs: { sp: 0x7ffffff0 } } },
    { name: "racecar!", vars: { s: "racecar!" }, expect: { mem: { s: "!racecar" }, regs: { sp: 0x7ffffff0 } } }
  ]
},
// ---------------- encoding ----------------
{
  id: "v48", title: "Encode an R-type instruction", level: 2, topic: "encoding", lesson: "r12",
  task: ["Lab 9, exercise 3, done by a program. Given the fields `rd`, `rs1`, `rs2`, `f3`, `f7` (numbers), store in `code` the encoding of the R-type instruction with opcode 0110011:", "    funct7[31:25] rs2[24:20] rs1[19:15] funct3[14:12] rd[11:7] opcode[6:0]", "Example: rd = 10, rs1 = 11, rs2 = 12, f3 = 0, f7 = 0 is `add a0, a1, a2` = 0x00c58533."],
  starter: start(R`
rd: .word 10
rs1: .word 11
rs2: .word 12
f3: .word 0
f7: .word 0
code: .word 0
`),
  solution: prog(R`
rd: .word 10
rs1: .word 11
rs2: .word 12
f3: .word 0
f7: .word 0
code: .word 0
`, R`
    li a0, 0x33         # opcode
    lw t0, rd
    slli t0, t0, 7
    or a0, a0, t0
    lw t0, f3
    slli t0, t0, 12
    or a0, a0, t0
    lw t0, rs1
    slli t0, t0, 15
    or a0, a0, t0
    lw t0, rs2
    slli t0, t0, 20
    or a0, a0, t0
    lw t0, f7
    slli t0, t0, 25
    or a0, a0, t0
    la t0, code
    sw a0, 0(t0)
`),
  hint: "Shift each field to its position (7, 12, 15, 20, 25) and or it into the opcode.",
  tests: [
    { name: "add a0, a1, a2", vars: { rd: 10, rs1: 11, rs2: 12, f3: 0, f7: 0 }, expect: { mem: { code: 0x00c58533 } } },
    { name: "and t0, s1, a5", vars: { rd: 5, rs1: 9, rs2: 15, f3: 7, f7: 0 }, expect: { mem: { code: 0x00f4f2b3 } } },
    { name: "sub a0, a1, a2", vars: { rd: 10, rs1: 11, rs2: 12, f3: 0, f7: 32 }, expect: { mem: { code: 0x40c58533 } } },
    { name: "mul a0, a1, a2", vars: { rd: 10, rs1: 11, rs2: 12, f3: 0, f7: 1 }, expect: { mem: { code: 0x02c58533 } } },
    { name: "add t6, t6, t6", vars: { rd: 31, rs1: 31, rs2: 31, f3: 0, f7: 0 }, expect: { mem: { code: 0x01ff8fb3 } } }
  ]
},
{
  id: "v49", title: "Encode addi (negative immediates too)", level: 2, topic: "encoding", lesson: "r12",
  task: ["Store in `code` the encoding of `addi rd, rs1, imm` (I-type, opcode 0010011, funct3 000) for the given `rd`, `rs1` and `imm` (−2048 ≤ imm ≤ 2047):", "    imm[11:0][31:20] rs1[19:15] funct3[14:12] rd[11:7] opcode[6:0]", "The handout's exercise: addi a0, a1, 15 = 0x00f58513."],
  starter: start(R`
rd: .word 10
rs1: .word 11
imm: .word 15
code: .word 0
`),
  solution: prog(R`
rd: .word 10
rs1: .word 11
imm: .word 15
code: .word 0
`, R`
    li a0, 0x13
    lw t0, rd
    slli t0, t0, 7
    or a0, a0, t0
    lw t0, rs1
    slli t0, t0, 15
    or a0, a0, t0
    lw t0, imm
    slli t0, t0, 20     # the 12 low bits go to 31..20; the sign bits fall off the top
    or a0, a0, t0
    la t0, code
    sw a0, 0(t0)
`),
  hint: "Shifting imm left by 20 keeps exactly its low 12 bits, so negative values need no extra masking.",
  tests: [
    { name: "addi a0, a1, 15", vars: { rd: 10, rs1: 11, imm: 15 }, expect: { mem: { code: 0x00f58513 } } },
    { name: "addi t0, t0, 15", vars: { rd: 5, rs1: 5, imm: 15 }, expect: { mem: { code: 0x00f28293 } } },
    { name: "addi sp, sp, -16", vars: { rd: 2, rs1: 2, imm: -16 }, expect: { mem: { code: 0xff010113 } } },
    { name: "nop", vars: { rd: 0, rs1: 0, imm: 0 }, expect: { mem: { code: 0x00000013 } } },
    { name: "li a0, -2048", vars: { rd: 10, rs1: 0, imm: -2048 }, expect: { mem: { code: 0x80000513 } } }
  ]
},
{
  id: "v50", title: "Decode the fields of an instruction", level: 2, topic: "encoding", lesson: "r12",
  task: ["`w` is a 32-bit instruction. Store its fields in the variables `op` (bits 6–0), `rd` (11–7), `f3` (14–12), `rs1` (19–15) and `rs2` (24–20).", "(For formats that have no rd or rs2 the bits are still extracted the same way.)"],
  starter: start(R`
w: .word 0x00c58533
op: .word 0
rd: .word 0
f3: .word 0
rs1: .word 0
rs2: .word 0
`),
  solution: prog(R`
w: .word 0x00c58533
op: .word 0
rd: .word 0
f3: .word 0
rs1: .word 0
rs2: .word 0
`, R`
    lw t0, w
    la t1, op
    andi t2, t0, 0x7f
    sw t2, 0(t1)
    srli t2, t0, 7
    andi t2, t2, 31
    sw t2, 4(t1)
    srli t2, t0, 12
    andi t2, t2, 7
    sw t2, 8(t1)
    srli t2, t0, 15
    andi t2, t2, 31
    sw t2, 12(t1)
    srli t2, t0, 20
    andi t2, t2, 31
    sw t2, 16(t1)
`),
  hint: "srli by the field's lowest bit, then andi with a mask of its width (0x7f, 31, 7).",
  tests: [
    { name: "add a0, a1, a2", vars: { w: 0x00c58533 }, expect: { mem: { op: 0x33, rd: 10, f3: 0, rs1: 11, rs2: 12 } } },
    { name: "and t0, s1, a5", vars: { w: 0x00f4f2b3 }, expect: { mem: { op: 0x33, rd: 5, f3: 7, rs1: 9, rs2: 15 } } },
    { name: "beq t0, x0, -4", vars: { w: 0xfe028ee3 }, expect: { mem: { op: 0x63, rd: 29, f3: 0, rs1: 5, rs2: 0 } } },
    { name: "addi t0, t0, 15", vars: { w: 0x00f28293 }, expect: { mem: { op: 0x13, rd: 5, f3: 0, rs1: 5, rs2: 15 } } }
  ]
},
{
  id: "v51", title: "Encode a beq with any offset", level: 3, topic: "encoding", lesson: "r12",
  task: ["Store in `code` the encoding of `beq rs1, rs2, off` (B-type, opcode 1100011, funct3 000), where `off` is an even byte offset in −4096 … 4094 (negative = backwards).", "    imm[12] imm[10:5] rs2 rs1 funct3 imm[4:1] imm[11] opcode  (bits 31, 30–25, 24–20, 19–15, 14–12, 11–8, 7, 6–0)", "2025 test: beq t0, x0, −4 = 0xfe028ee3."],
  starter: start(R`
rs1: .word 5
rs2: .word 0
off: .word -4
code: .word 0
`),
  solution: prog(R`
rs1: .word 5
rs2: .word 0
off: .word -4
code: .word 0
`, R`
    lw t0, off
    li a0, 0x63
    lw t1, rs1
    slli t1, t1, 15
    or a0, a0, t1
    lw t1, rs2
    slli t1, t1, 20
    or a0, a0, t1
    srli t1, t0, 12     # imm[12] -> bit 31
    andi t1, t1, 1
    slli t1, t1, 31
    or a0, a0, t1
    srli t1, t0, 5      # imm[10:5] -> bits 30..25
    andi t1, t1, 0x3f
    slli t1, t1, 25
    or a0, a0, t1
    srli t1, t0, 1      # imm[4:1] -> bits 11..8
    andi t1, t1, 0xf
    slli t1, t1, 8
    or a0, a0, t1
    srli t1, t0, 11     # imm[11] -> bit 7
    andi t1, t1, 1
    slli t1, t1, 7
    or a0, a0, t1
    la t1, code
    sw a0, 0(t1)
`),
  hint: "For each piece: srli to bring it down, andi to keep its width, slli to its place, or. Two's complement makes negative offsets work by themselves.",
  tests: [
    { name: "beq t0, x0, -4", vars: { rs1: 5, rs2: 0, off: -4 }, expect: { mem: { code: 0xfe028ee3 } } },
    { name: "beq a0, a1, 8", vars: { rs1: 10, rs2: 11, off: 8 }, expect: { mem: { code: 0x00b50463 } } },
    { name: "beq x0, x0, -2048", vars: { rs1: 0, rs2: 0, off: -2048 }, expect: { mem: { code: 0x800000e3 } } },
    { name: "beq ra, sp, 4094", vars: { rs1: 1, rs2: 2, off: 4094 }, expect: { mem: { code: 0x7e208fe3 } } }
  ]
},
{
  id: "v52", title: "Build a procedure in .data", level: 3, topic: "encoding", lesson: "r12",
  task: ["Like the 2024 test, where a program jumps into .data and the processor executes a word as an instruction. Here you build a tiny procedure there yourself:", "- store in `code[0]` the encoding of `addi a0, a0, k` (k from the variable `k`, −2048 ≤ k ≤ 2047) and in `code[1]` the encoding of `ret` (= jalr zero, 0(ra) = 0x00008067);", "- then put `x` in a0, call the code with `jalr ra, 0(t0)` (t0 = address of code) and store the result in `r`."],
  starter: start(R`
x: .word 10
k: .word 5
r: .word 0
code: .word 0, 0
`),
  solution: prog(R`
x: .word 10
k: .word 5
r: .word 0
code: .word 0, 0
`, R`
    lw t1, k
    slli t1, t1, 20
    li t2, 0x00050513   # addi a0, a0, 0
    or t1, t1, t2
    la t0, code
    sw t1, 0(t0)
    li t2, 0x00008067   # ret
    sw t2, 4(t0)
    lw a0, x
    jalr ra, 0(t0)
    la t1, r
    sw a0, 0(t1)
`),
  hint: "addi a0, a0, 0 is 0x00050513; or in k << 20. After jalr the code's ret brings you back to the next instruction.",
  tests: [
    { name: "10 + 5", vars: { x: 10, k: 5 }, expect: { mem: { r: 15, code: [0x00550513, 0x00008067] } } },
    { name: "k = -1", vars: { x: 0, k: -1 }, expect: { mem: { r: -1, code: [0xfff50513, 0x00008067] } } },
    { name: "k = 2047", vars: { x: 100, k: 2047 }, expect: { mem: { r: 2147, code: [0x7ff50513, 0x00008067] } } }
  ]
},
{
  id: "v53", title: "Count instructions in mixed 16/32-bit code", level: 3, topic: "encoding", lesson: "r13",
  task: ["`code` holds n halfwords (.half) of machine code that mixes compressed (16-bit) and normal (32-bit) instructions, little endian.", "A halfword whose two lowest bits are 11 starts a 32-bit instruction (it takes this halfword and the next); otherwise it is a whole 16-bit instruction. Store the number of instructions in `cnt`.", "Example: c.li a0, 5 (0x4515), c.addi a0, 3 (0x050d), addi a2, a1, 100 (0x06458613 = halfwords 0x8613, 0x0645) is 3 instructions in 4 halfwords."],
  starter: start(R`
n: .word 4
cnt: .word 0
code: .half 0x4515, 0x050d, 0x8613, 0x0645
`),
  solution: prog(R`
n: .word 4
cnt: .word 0
code: .half 0x4515, 0x050d, 0x8613, 0x0645
`, R`
    lw t0, n
    la t1, code
    slli t0, t0, 1
    add t0, t0, t1      # end address
    li t2, 0
    li t4, 3
loop:
    bgeu t1, t0, done
    lhu t3, 0(t1)
    andi t3, t3, 3
    addi t2, t2, 1
    addi t1, t1, 2
    bne t3, t4, loop    # 16-bit: next halfword
    addi t1, t1, 2      # 32-bit: skip its second half
    j loop
done:
    la t3, cnt
    sw t2, 0(t3)
`),
  hint: "Walk a pointer by 2 bytes, and by 2 more when the low bits are 11; compare addresses with bgeu.",
  tests: [
    { name: "example", vars: { n: 4, code: [0x4515, 0x050d, 0x8613, 0x0645] }, expect: { mem: { cnt: 3 } } },
    { name: "one 32-bit (li a0, 10)", vars: { n: 2, code: [0x0513, 0x00a0] }, expect: { mem: { cnt: 1 } } },
    { name: "all compressed", vars: { n: 3, code: [0x4515, 0x050d, 0x85aa] }, expect: { mem: { cnt: 3 } } },
    { name: "sum loop (handout, compressed)", vars: { n: 23, code: [0xa503, 0x0001, 0x8593, 0x0081, 0x4601, 0x0693, 0xfff5, 0x068a, 0xc863, 0x0006, 0x8733, 0x00b6, 0x4318, 0x963a, 0x16f1, 0xbfcd, 0xa223, 0x00c1, 0x0893, 0x05d0, 0x4501, 0x0073, 0x0000] }, expect: { mem: { cnt: 15 } } }
  ]
}
];
})();
