// RISC-V lessons for the lab section (RV32I + M + C, Ripes conventions: .text at 0, .data at 0x10000000 = gp, sp = 0x7ffffff0).
// window.RV_LESSONS = [ { id, title, blurb, ref: "docId page", body: [lines] } ]
// Line format: "text" paragraph · "- " bullet · "    " code line (a block with main: can be run) · "! " remember box · "## " heading.
// Every register value, output and encoding quoted below was checked by running it in assets/rv32.js.
(function () {
const R = String.raw;
// a code block: every line indented by 4 spaces
const C = s => s.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n').map(l => '    ' + l);

window.RV_LESSONS = [
{
  id: "r01", title: "Why RISC-V", ref: "lab2 3",
  blurb: "An open, modular RISC instruction set: load-store, fixed 32-bit instructions, a small base (RV32I) plus extensions. How it differs from x86.",
  body: [
    "RISC-V is a **RISC** instruction set architecture (ISA) designed at UC Berkeley in 2010. After x86 (a **CISC**: complex instructions, many addressing modes, variable length) it looks almost minimalist, and that is the point.",
    "## Three big ideas",
    "- **Open**: anyone can build a RISC-V processor without paying licence fees (unlike x86 and ARM). RISC-V International coordinates the standard.",
    "- **Modular**: a tiny base set plus optional extensions. A microcontroller implements only what it needs.",
    "- **Portable**: not tied to one chip; the same ISA runs on IoT chips and servers.",
    "## Base and extensions",
    "- **RV32I** / RV64I: the base integer set (add, sub, lw, sw, beq, jal, …). 32 means 32-bit registers.",
    "- **M**: multiply and divide (`mul`, `div`, `rem`). Without M there is no multiplication instruction at all.",
    "- **C**: compressed 16-bit versions of common instructions (smaller code).",
    "- **A**: atomics (`lr`/`sc`) for multithreading · **F** / **D**: single / double precision floating point · **V** vectors · **B** bit manipulation.",
    "- **G** = IMAFD (general purpose). A name like RV32IMC lists what a core implements. The lab uses RV32I + M (+ C).",
    "## RISC-V vs x86",
    "- Every RISC-V instruction is **4 bytes** (2 with C); an x86 instruction takes 1 to 15 bytes (prefixes, opcode, addressing mode, operands). Fixed formats are fast to decode and easy to pipeline.",
    "- **Load-store**: arithmetic works only on registers. Memory is touched only by loads (`lw`) and stores (`sw`). x86's `addl x, %eax` (memory operand) does not exist.",
    "- **32 registers** instead of 8, no partial registers (no `al`/`ah`/`ax`), and no flags register: a branch compares two registers itself.",
    "- No `push`/`pop`, no `mov`, no `cmp`, no `loop`: these are built from simpler instructions (or are assembler *pseudoinstructions*).",
    "- The return address of a call goes into a register (`ra`), not onto the stack.",
    "- The cost: sometimes more instructions for the same work, and lower code density than x86 (C helps).",
    "! Lab test (2024): *Why does RISC-V have many more registers than x86? Give at least 2 reasons.* Because it is load-store, every intermediate value must live in a register (there are no instructions that compute directly on memory), and simple instructions need more temporaries for one computation; also there are no overlapping variants (al/ah/ax/eax) of a register.",
    "! Lab test (2025, true/false): *In RISC-V, two different encodings always mean different behaviour.* **False.** `add a0, a1, zero` (0x00058533) and `addi a0, a1, 0` (0x00058513) do the same thing; so do `nop` = `addi zero, zero, 0` and any other instruction that writes x0.",
    "! Lab test (2025): *main is at 0xAF0AB024; what is the address of the next instruction `et`?* In RISC-V it is simply main + 4 = 0xAF0AB028, because every (uncompressed) instruction is 4 bytes. In x86 you have to know the length of the first instruction."
  ]
},
{
  id: "r02", title: "Registers and the Ripes environment", ref: "lab2 9",
  blurb: "x0–x31 with their ABI names, x0 is always 0, pc, which registers a procedure must preserve; how Ripes lays out a program and where it starts.",
  body: [
    "## 32 registers",
    "RISC-V has 32 general-purpose registers `x0`…`x31`, each 32 bits in RV32. In code we use their **ABI names**:",
    "- `zero` (x0): always 0. Writing it does nothing; reading it gives 0.",
    "- `ra` (x1): return address (set by `jal`/`call`).",
    "- `sp` (x2): stack pointer · `gp` (x3): global pointer (in Ripes it points at .data) · `tp` (x4): thread pointer.",
    "- `t0`–`t6` (x5–x7, x28–x31): temporaries.",
    "- `s0`–`s11` (x8, x9, x18–x27): saved registers; `s0` is also `fp`, the frame pointer.",
    "- `a0`–`a7` (x10–x17): arguments; `a0`/`a1` also return values; `a7` holds the system call number.",
    "There is also `pc`, the address of the current instruction (like `%eip`). It is not one of the 32 registers: you cannot write `add pc, …`. It grows by 4 per instruction unless you jump.",
    "## Who saves what",
    "- **Callee-saved** (a procedure must give them back unchanged): `s0`–`s11` and `sp`.",
    "- **Caller-saved** (a procedure may destroy them; the caller saves them if it needs them): `t0`–`t6`, `a0`–`a7`, `ra`.",
    "Compared to x86: `sp` ≈ `%esp`, `s0`/`fp` ≈ `%ebp`, `a0` ≈ `%eax` (return value), `ra` has no x86 equivalent (x86 keeps the return address on the stack).",
    "## Ripes",
    "The lab runs programs in **Ripes** (ripes.me), a visual RISC-V simulator; this site's simulator uses the same layout:",
    "- `.text` starts at address 0x00000000, `.data` at 0x10000000, and `gp` = 0x10000000 (the start of .data).",
    "- `sp` starts at 0x7ffffff0, near the top of memory; the stack grows downwards.",
    "- Execution starts at the **first instruction in .text**, whatever its label. So always put `main` first and the procedures after it.",
    "- A program may simply end (Ripes stops after the last instruction) or exit with `li a7, 10` + `ecall`, or `li a7, 93` + `li a0, <code>` + `ecall`.",
    "- To follow execution step by step, choose the *Single-cycle processor*. Each instruction in the editor is shown with its encoding.",
    ...C(R`
.data
x: .word 7
.text
.global main
main:
    lw t0, 0(gp)        # t0 = 7: gp points at the first variable
    addi zero, zero, 5  # does nothing: x0 stays 0
    add t1, zero, t0    # t1 = 0 + 7 = 7
    mv t2, sp           # t2 = 0x7ffffff0, the initial stack pointer
    mv t3, gp           # t3 = 0x10000000
    li a7, 10
    ecall               # exit
`),
    "! If a procedure comes before `main` in .text, Ripes starts by executing the procedure, not main. Put main first.",
    "! There are no `eax`/`ebx`-style register parts: `t0` is always all 32 bits. To work with a byte, load it with `lb`/`lbu`."
  ]
},
{
  id: "r03", title: "Data, directives and little endian", ref: "lab2 10",
  blurb: ".byte .half .word/.long .asciz in .data; how much memory each takes; little endian byte order; reaching variables by offset from gp.",
  body: [
    "## Directives",
    "- `.byte` 1 byte · `.half` 2 bytes (a *halfword*) · `.word` and `.long` 4 bytes · `.dword` 8 bytes.",
    "- `.ascii \"text\"` only the characters · `.asciz \"text\"` (same as `.string`) the characters plus a 0 byte.",
    "- `.space n` reserves n zero bytes; the handout notes that Ripes does **not** implement it, so the lab writes zeros instead: `list: .word 0, 0, 0, 0`.",
    "! Watch the name clash with x86: in x86 `.word` is 2 bytes, in RISC-V `.word` is **4 bytes** (a halfword is `.half`).",
    "## Variables by offset from gp",
    "In Ripes `gp` = 0x10000000 = the address of the first thing in .data, and the variables follow one after another. So you can reach data without names: `0(gp)` is the first word, `4(gp)` the second… The handout uses this a lot, even with unlabelled data. Its first exercise:",
    ...C(R`
.data
.long 5
.long 6
.text
.global main
main:
    lw a0, 0(gp)    # a0 = 5
    sw a0, 4(gp)    # the second word becomes 5: memory now holds 5, 5
`),
    "The values are placed consecutively (5 at 0x10000000, 6 at 0x10000004) and need no label; after the store both words are 5.",
    "## Little endian",
    "RISC-V (like x86) stores the **least significant byte at the lowest address**. `x: .word 0x12345678` is the bytes `78 56 34 12`:",
    ...C(R`
.data
x: .word 0x12345678
.text
.global main
main:
    lb a0, 0(gp)    # a0 = 0x78, the lowest byte comes first
    lb a1, 3(gp)    # a1 = 0x12
    lh a2, 2(gp)    # a2 = 0x1234, the upper halfword
    lw a3, 0(gp)    # a3 = 0x12345678
`),
    "! Order matters for offsets: put the `.word` variables first and the strings last, so every word stays at an address that is a multiple of 4 and the gp offsets are easy to count.",
    "! Size questions (lab test style): count elements × element size; for `.asciz` add 1 byte for the terminator; `\\n` is one byte. `v: .word 1, 2, 3` is 12 bytes, `s: .asciz \"abc\\n\"` is 5 bytes."
  ]
},
{
  id: "r04", title: "Arithmetic and logic", ref: "lab2 10",
  blurb: "Three-operand instructions on registers: add/sub/addi, and/or/xor, shifts, slt/sltu, and the M extension (mul, div, rem) with its no-exception division by zero.",
  body: [
    "Every arithmetic instruction has the form `op rd, rs1, rs2` (registers) or `opi rd, rs1, imm` (a 12-bit constant). The destination comes **first** (unlike AT&T x86) and the sources are not changed.",
    "- `add rd, rs1, rs2` · `sub rd, rs1, rs2` · `addi rd, rs1, imm`",
    "- `and`/`or`/`xor` and `andi`/`ori`/`xori`",
    "- `sll` shift left · `srl` shift right logical (fills with 0) · `sra` shift right arithmetic (copies the sign bit); immediate forms `slli`/`srli`/`srai`.",
    "- `slt rd, rs1, rs2`: rd = 1 if rs1 < rs2 (signed), else 0 · `sltu` the same, unsigned · `slti`/`sltiu` with a constant.",
    "- Pseudoinstructions: `mv rd, rs` = `addi rd, rs, 0`; `not rd, rs` = `xori rd, rs, -1`; `neg rd, rs` = `sub rd, zero, rs`; `seqz rd, rs` = `sltiu rd, rs, 1`; `nop` = `addi zero, zero, 0`.",
    "There is **no `subi`**: subtract a constant with `addi t0, t0, -5`. The immediate of an I-type instruction is 12 bits, two's complement: **−2048 … 2047**.",
    "## M extension: mul, div, rem",
    "- `mul rd, rs1, rs2`: the low 32 bits of the product · `mulh`/`mulhu`: the high 32 bits (signed / unsigned).",
    "- `div` / `divu`: quotient, rounded **toward zero** · `rem` / `remu`: remainder, with the **sign of the dividend**.",
    "- No `edx:eax` pairs as in x86: any registers, one result each.",
    ...C(R`
.text
.global main
main:
    li t0, -20
    li t1, 3
    div a0, t0, t1      # a0 = -6   (-6.67 rounded toward zero)
    rem a1, t0, t1      # a1 = -2   (-20 = 3 * -6 - 2)
    srai a2, t0, 2      # a2 = -5   (arithmetic shift keeps the sign)
    srli a3, t0, 28     # a3 = 15   (logical shift fills with zeros)
    slt a4, t0, t1      # a4 = 1    (-20 < 3 signed)
    sltu a5, t0, t1     # a5 = 0    (0xffffffec is huge unsigned)
    not a6, t1          # a6 = -4
    neg a7, t1          # a7 = -3
`),
    "## Division by zero and overflow: no exceptions",
    "RISC-V never traps on arithmetic. There are no flags either, so overflow is silent (0x7fffffff + 1 = 0x80000000).",
    ...C(R`
.text
.global main
main:
    li t0, 7
    div a0, t0, zero    # a0 = -1 (all ones): division by zero
    rem a1, t0, zero    # a1 = 7: the remainder is the dividend
    divu a2, t0, zero   # a2 = 0xffffffff
    li t1, 0x7fffffff
    addi a3, t1, 1      # a3 = 0x80000000 = -2147483648, no error
`),
    "! x86 habits that do not assemble: `mov` (use `mv` or `li`), `inc`/`dec` (use `addi t0, t0, 1` / `-1`), `subi` (use `addi` with a negative constant), `imul`/`idiv` (use `mul`/`div`).",
    "! Multiplying or dividing by a power of two: `slli t0, t0, 3` is × 8, `srai t0, t0, 1` is ÷ 2 for numbers that may be negative (it rounds down, `div` rounds toward zero), `srli` only for unsigned.",
    "! Lab test (2025): *Which immediate values can addi take?* [−2048, 2047] (12 bits, two's complement)."
  ]
},
{
  id: "r05", title: "li, la, lui, auipc and relocations", ref: "lab2 11",
  blurb: "How constants and addresses get into registers: li and la expand to two instructions, lui/auipc build the upper 20 bits, %hi/%lo and %pcrel; the auipc questions from the lab test.",
  body: [
    "An instruction is 32 bits, so it cannot hold a 32-bit constant. Big values are built in two steps: the upper 20 bits, then the lower 12.",
    "- `lui rd, imm` (load upper immediate): rd = imm << 12 (the low 12 bits become 0).",
    "- `auipc rd, imm` (add upper immediate to pc): rd = **pc of this instruction** + (imm << 12).",
    "## li and la are pseudoinstructions",
    "- `li rd, value`: if value fits in 12 bits (−2048…2047) it is one `addi rd, zero, value`; otherwise `lui` + `addi` (2 instructions, 8 bytes).",
    "- `la rd, label`: `auipc rd, …` + `addi rd, rd, …` (2 instructions), a pc-relative address.",
    "- `lw rd, label` (a load straight from a label) is also auipc + lw; `call f` is auipc + jalr.",
    "The `addi` adds a *signed* 12-bit value, so if bit 11 of the constant is 1, the assembler adds 1 to the upper part. Look at the second `li`:",
    ...C(R`
.text
.global main
main:
    li a0, 0x12345678   # lui a0, 0x12345  +  addi a0, a0, 0x678
    li a1, 0x12345fff   # lui a1, 0x12346  +  addi a1, a1, -1
    li a2, 2047         # one instruction: addi a2, zero, 2047
    li a3, 2048         # lui a3, 0x1  +  addi a3, a3, -2048
`),
    "All four registers end up with the requested value (a0 = 0x12345678, a1 = 0x12345fff, a2 = 2047, a3 = 2048); only the instruction count differs.",
    "## auipc arithmetic (a classic test question)",
    "pc starts at 0 and grows by 4 per instruction (8 for `li`/`la` with a big value, since they are two instructions). `auipc` uses the pc of **its own** instruction:",
    ...C(R`
.text
.global main
main:
    auipc a0, 0x12345   # pc = 0: a0 = 0x12345000
    srli a0, a0, 4      # pc = 4: a0 = 0x01234500
    auipc a1, 0x10000   # pc = 8: a1 = 0x10000008
    add a0, a0, a1      # a0 = 0x11234508
`),
    "This is the 2024 lab test question, answer 0x11234508. A second one from the same test:",
    ...C(R`
.text
.global main
main:
    auipc a0, 0x12345   # a0 = 0x12345000
    auipc a1, 0x12345   # a1 = 0x12345004 (pc is 4 here)
    beq a0, a1, label   # not equal: no jump
    slli a0, a1, 4      # a0 = 0x23450040 (the top hex digit 1 falls off)
    j final
label:
    srli a0, a1, 4
final:
`),
    "## Relocations: four ways to read a variable",
    "`%hi(sym)`/`%lo(sym)` split an **absolute** address into its upper 20 and lower 12 bits; `%pcrel_hi(sym)`/`%pcrel_lo(l)` split the **distance from the pc** (l is the label of the auipc). PC-relative code works wherever the program is loaded, which is why `la` and `lw rd, label` use it.",
    ...C(R`
.data
a: .long 5
.text
.global main
main:
    lui a0, %hi(a)              # Variant 1, absolute: a0 = 0x10000000
    lw a1, %lo(a)(a0)           # a1 = 5
l0:
    auipc a2, %pcrel_hi(a)      # Variant 2, pc-relative: pc = 8, a2 = 8 + 0x10000000
    lw a3, %pcrel_lo(l0)(a2)    # lw a3, -8(a2): a3 = 5
    lw a4, a                    # Variant 3: the assembler writes auipc + lw for you, a4 = 5
    lw a5, 0(gp)                # Variant 4, relative to gp: a5 = 5
`),
    "The lab uses Variant 3 (and gp offsets). The handout warns that the online Ripes mishandles Variant 2; the sequence itself is valid RISC-V, and this site's simulator runs it correctly (a3 = 5).",
    "! `la t0, v` puts the **address** of v in t0; `lw t0, v` puts the **value** stored at v. Mixing them up is the RISC-V version of x86's `$v` vs `v`.",
    "! For auipc questions count every instruction as 4 bytes, but remember that `la`, `call` and `li` with a big constant are 2 instructions (8 bytes)."
  ]
},
{
  id: "r06", title: "Loads and stores", ref: "lab2 11",
  blurb: "Load-store architecture: lw/lh/lb/lbu/lhu bring values into registers, sw/sh/sb write them back; offset(register) addressing; sign vs zero extension.",
  body: [
    "Arithmetic works only on registers. To use a value from memory you **load** it, compute, then **store** the result back.",
    "- `lw rd, offset(rs1)`: rd = the word at address rs1 + offset.",
    "- `sw rs2, offset(rs1)`: the word at address rs1 + offset = rs2. Note the order: the value comes first, the address second, for both.",
    "- `lh`/`lb`: halfword / byte, **sign-extended** to 32 bits · `lhu`/`lbu`: zero-extended · `sh`/`sb`: store the low 16 / 8 bits.",
    "- The only addressing form is `offset(register)`, offset 12-bit signed. No `(base, index, scale)` as in x86.",
    ...C(R`
.data
x: .word 10
y: .word 0
b: .byte -1, 0x80
.text
.global main
main:
    la t0, x            # t0 = address of x
    lw t1, 0(t0)        # t1 = 10
    addi t1, t1, 5
    sw t1, 4(t0)        # y = 15 (y is 4 bytes after x)
    lb a0, 8(t0)        # a0 = -1   (0xff sign-extended)
    lbu a1, 8(t0)       # a1 = 255  (0xff zero-extended)
    lb a2, 9(t0)        # a2 = -128
    lbu a3, 9(t0)       # a3 = 128
`),
    "## Storing to a label",
    "`lw rd, label` works (auipc + lw). A store needs a spare register for the address, so the full form is `sw rs, label, rt`; the tutoring notes say it does not work in Ripes, so the lab avoids it. The safe pattern is:",
    ...C(R`
.data
x: .word 3
r: .word 0
.text
.global main
main:
    lw t0, x            # t0 = 3
    slli t0, t0, 1      # t0 = 6
    la t1, r            # t1 = address of r
    sw t0, 0(t1)        # r = 6
`),
    "! There is no memory operand in `add`: `add t0, t0, x` does not exist. Load first: `lw t1, x` then `add t0, t0, t1`.",
    "! `lb` on a byte ≥ 0x80 gives a negative number. For characters and unsigned bytes use `lbu`.",
    "! `sw t0, 0(t1)` writes t0 **to** memory. Students often write `sw 0(t1), t0` (x86 order) or swap the registers."
  ]
},
{
  id: "r07", title: "Branches and jumps", ref: "lab2 14",
  blurb: "Compare-and-branch in one instruction (beq, bne, blt, bge, bltu, bgeu and the pseudo ones), signed vs unsigned, j/jal/jalr, if/else and loops.",
  body: [
    "There is no `cmp` and no flags: a branch compares two registers and jumps in the same instruction.",
    "- `beq rs1, rs2, label` (==) · `bne` (!=) · `blt` (<, signed) · `bge` (≥, signed) · `bltu` / `bgeu` (unsigned).",
    "- Pseudo: `bgt`, `ble`, `bgtu`, `bleu` (operands swapped), `beqz`/`bnez`/`bltz`/`bgez`/`blez`/`bgtz` (compare with zero).",
    "- `j label` = `jal zero, label`: an unconditional jump that throws away the return address.",
    "- `jal rd, label`: rd = pc + 4, then jump · `jalr rd, offset(rs1)`: rd = pc + 4, jump to rs1 + offset · `jr rs` = `jalr zero, 0(rs)`.",
    "Branch targets are stored as an offset from the branch's own pc (B-type: ±4 KiB); `jal` has a 20-bit offset (J-type: ±1 MiB). *B = short jumps, J = long jumps* (a 2025 test question).",
    "## Signed vs unsigned",
    "−1 is 0xffffffff. As a signed number it is less than 0; as an unsigned number it is the largest value. From the tutoring notes:",
    ...C(R`
.data
x: .word -1
y: .word 0
.text
.global main
main:
    lw t1, x
    lw t2, y
    li a0, 0
    li a1, 0
    bltu t1, t2, skip1  # unsigned: 4294967295 < 0 is false, no jump
    li a0, 1            # executed: a0 = 1
skip1:
    blt t1, t2, skip2   # signed: -1 < 0 is true, jump
    li a1, 1            # skipped: a1 stays 0
skip2:
`),
    "## if / else",
    "The handout's example: print which message applies.",
    ...C(R`
.data
.long 6
.long 7
equal_msg: .asciz "The numbers are equal\n"
different_msg: .asciz "The numbers are different\n"
.text
.global main
main:
    lw a0, 0(gp)
    lw a1, 4(gp)
    beq a0, a1, equal
    li a7, 4
    la a0, different_msg
    ecall               # prints "The numbers are different"
    j end
equal:
    li a7, 4
    la a0, equal_msg
    ecall
end:
    li a7, 93
    li a0, 0
    ecall
`),
    "## A loop",
    "Sum 1 + 2 + … + n with a counter going down; the loop condition is checked at the top:",
    ...C(R`
.data
n: .word 5
.text
.global main
main:
    lw t0, n            # counter
    li a0, 0            # sum
loop:
    beqz t0, done       # while (t0 != 0)
    add a0, a0, t0
    addi t0, t0, -1
    j loop
done:                   # a0 = 15
`),
    "! Pick the branch by the type of the data: `blt`/`bge` for signed numbers, `bltu`/`bgeu` for addresses, sizes and unsigned values.",
    "! `beq t0, 5, label` does not exist: both operands of a branch are registers. Put the constant in a register first (`li t1, 5`), or compare with `zero`.",
    "! `j` jumps without saving anything; use `jal`/`call` only when you want to come back (they overwrite `ra`)."
  ]
},
{
  id: "r08", title: "Arrays", ref: "lab2 16",
  blurb: "No indexed addressing: compute the address with slli + add, or walk a pointer 4 bytes at a time. The handout's sum example and its variants.",
  body: [
    "x86's `(%edi, %ecx, 4)` does not exist. Two ways to reach v[i]:",
    "- **index**: address = v + 4·i, computed with `slli t, i, 2` and `add`, then `lw t, 0(t)`;",
    "- **pointer**: keep the address of the current element in a register and add 4 each step (the tutoring notes recommend it).",
    "The handout's example (index version), with the data reached through gp:",
    ...C(R`
.data
n: .long 5
s: .long 0
v: .long 1, 2, 3, 4, 5
.text
.global main
main:
    lw a0, 0(gp)        # n
    addi a1, gp, 8      # a1 = address of v
    li a2, 0            # sum
    li a3, 0            # index
begin:
    bge a3, a0, final
    slli a4, a3, 2      # a4 = 4 * index
    add a4, a4, a1      # a4 = address of v[index]
    lw a4, 0(a4)
    add a2, a2, a4
    addi a3, a3, 1
    j begin
final:
    sw a2, 4(gp)        # s = 15
    li a7, 93
    li a0, 0
    ecall
`),
    "The pointer version stops when the pointer reaches the end address v + 4n:",
    ...C(R`
.data
n: .word 5
v: .word 1, 2, 3, 4, 5
.text
.global main
main:
    la t0, v            # pointer to the current element
    lw t1, n
    slli t1, t1, 2
    add t1, t1, t0      # t1 = address just past the end
    li a0, 0
loop:
    bgeu t0, t1, done   # addresses: compare unsigned
    lw t2, 0(t0)
    add a0, a0, t2
    addi t0, t0, 4
    j loop
done:                   # a0 = 15
`),
    "Handout exercises built on this: replace n by 4n and step the index by 4 (no `slli` in the loop), or walk from the last element (index 4(n−1)) down to 0.",
    "! The step is the element size: 4 for `.word`, 2 for `.half` (`lh`), 1 for `.byte` (`lb`/`lbu`). Forgetting the `slli` reads v[i/4]-ish garbage.",
    "! `la a1, v` (or `addi a1, gp, 8` when you know the offset) gives the address; `lw a1, v` would load v[0]."
  ]
},
{
  id: "r09", title: "System calls", ref: "lab2 13",
  blurb: "ecall with the call number in a7 and arguments in a0: print an integer, a string, a character, hex; exit.",
  body: [
    "`ecall` asks the environment for a service. The number goes in **a7**, the arguments in **a0**… (x86 used `%eax` and `int $0x80`).",
    "- 1: print the integer in a0 · 4: print the string at address a0 (until the 0 byte) · 11: print the character in a0",
    "- 34: print a0 in hex (0x0000002a) · 36: print a0 as unsigned",
    "- 10: exit · 93: exit with the code in a0 (the handout's `exit(0)`: `li a7, 93`, `li a0, 0`, `ecall`)",
    "The list for Ripes is under *Help > System calls*. Ripes has no keyboard input calls, so the lab's programs take their data from .data. (This site also accepts 5 = read int into a0 and 12 = read char, but the lab never needs them.)",
    "The handout's exercise: declare a string and an integer and print both.",
    ...C(R`
.data
x: .word 42
msg: .asciz "x = "
.text
.global main
main:
    li a7, 4
    la a0, msg
    ecall           # x =
    li a7, 1
    lw a0, x
    ecall           # 42
    li a7, 11
    li a0, '\n'
    ecall           # newline
    li a7, 34
    lw a0, x
    ecall           # 0x0000002a
    li a7, 10
    ecall
`),
    "Output: `x = 42` and then `0x0000002a` on the next line.",
    "! `ecall` uses a0 for its argument, and many programs also keep data in a0. Set a0 **right before** the ecall and do not expect your old a0 back afterwards if you were using it for something else.",
    "! For print string a0 must be the **address** (`la a0, msg`), for print int the **value** (`lw a0, x` or `mv a0, t0`).",
    "! Print char (11) prints the low byte of a0 as a character: `li a0, 65` then ecall 11 prints `A`, while ecall 1 with the same a0 prints `65`."
  ]
},
{
  id: "r10", title: "Procedures: call, ret, arguments", ref: "lab2 19",
  blurb: "jal/call put the return address in ra, ret jumps back through it; arguments in a0–a7, results in a0/a1; why nested calls must save ra; jal with another register.",
  body: [
    "- `call proc` (= `auipc ra, …` + `jalr ra, …`, any distance) or `jal proc` (= `jal ra, proc`): ra = address of the next instruction, then jump.",
    "- `ret` = `jr ra` = `jalr zero, 0(ra)`: jump to the address in ra.",
    "- Arguments: a0, a1, … a7 (more than 8 go on the stack). Return value: a0 (and a1 for a second one).",
    "The handout's `proc(x, y, &sum)`: stores x + y at the address in a2 and returns x − y.",
    ...C(R`
.data
x: .long 3
y: .long 2
sum: .long 0
dif: .long 0
.text
.global main
main:
    lw a0, 0(gp)        # x
    lw a1, 4(gp)        # y
    addi a2, gp, 8      # &sum
    call proc
    sw a0, 12(gp)       # dif = 1, and proc stored sum = 5
    li a7, 93
    li a0, 0
    ecall
proc:
    add a3, a0, a1
    sw a3, 0(a2)
    sub a0, a0, a1
    ret
`),
    "## ret works anywhere (in a leaf procedure)",
    "The return address lives in ra, not on the stack, so a `ret` placed anywhere in a procedure that does not call others and does not touch ra returns correctly, even after pushing things on the stack. In x86 `ret` pops whatever is on top of the stack, so it only works when esp points at the return address. (2024 lab test.)",
    "## Nested calls must save ra",
    "A procedure that calls another one overwrites ra with its own call. Save ra on the stack first and restore it before `ret`, or the procedure returns to itself forever.",
    ...C(R`
.text
.global main
main:
    li a0, 5
    call twice_plus_one     # a0 = 11
    li a7, 10
    ecall
twice_plus_one:
    addi sp, sp, -16
    sw ra, 12(sp)           # save the return address to main
    call twice              # this overwrites ra
    addi a0, a0, 1
    lw ra, 12(sp)           # get it back
    addi sp, sp, 16
    ret
twice:
    add a0, a0, a0
    ret
`),
    "## jal with another link register",
    "`jal a7, func` puts pc + 4 in **a7** instead of ra, and `jalr a7, a2, 0` jumps to the address in a2 and puts pc + 4 in a7. Then `ret` (which uses ra) would go to the wrong place. The procedure must return with `jr a7` and not change a7 in between (or save a7 on the stack like ra). This is a 2024 test question.",
    ...C(R`
.text
.global main
main:
    li a0, 4
    jal a7, func        # a7 = address of the next instruction
    mv s1, a0           # s1 = 12
    li a7, 10
    ecall
func:
    slli t0, a0, 1
    add a0, a0, t0      # a0 = 3 * a0
    jr a7               # return through a7, not ra
`),
    "! x86 habit: `call` in x86 pushes the return address; in RISC-V it only writes ra. *How does call differ between x86 and RISC-V?* (2025 test): the return address goes on the stack in x86, into the register ra in RISC-V.",
    "! A procedure must not end with `li a7, 93; ecall` (that ends the whole program) and must not fall through into the next procedure: end every path with `ret`."
  ]
},
{
  id: "r11", title: "The stack and call frames", ref: "lab2 21",
  blurb: "No push/pop: addi sp + sw/lw. The frame with ra and s0, saving s-registers, 16-byte alignment, and drawing the stack at its maximum depth.",
  body: [
    "The stack grows downwards from 0x7ffffff0. There are no `push`/`pop` instructions; you write them out:",
    "- push s0: `addi sp, sp, -4` then `sw s0, 0(sp)`",
    "- pop s0: `lw s0, 0(sp)` then `addi sp, sp, 4`",
    "Usually a procedure moves sp **once** and stores everything at offsets. The handout's skeleton (s0 = fp is the frame pointer, set to the sp at entry):",
    ...C(R`
proc:
    addi sp, sp, -8
    sw ra, 4(sp)
    sw s0, 0(sp)
    addi s0, sp, 8
    # procedure body: locals at -12(s0), -16(s0), ...
    lw s0, 0(sp)
    lw ra, 4(sp)
    addi sp, sp, 8
    ret
`),
    "The 2025 lab test solutions use a slightly different variant: `add s0, sp, x0` after saving, so s0 points at the saved s0, then they push the s-registers they use, and restore everything through s0 at the end (`lw s1, -4(s0)`, `lw ra, 4(s0)`, `lw s0, 0(s0)`). Both are fine as long as every save has its restore.",
    "## Saving s-registers",
    "s0–s11 are callee-saved: if a procedure uses s1, it saves s1 at the start and restores it before returning. Here `sumsq(n)` returns 1² + … + n² and uses s1, s2 (a test can check they come back unchanged):",
    ...C(R`
.text
.global main
main:
    li s1, 100          # main's own values in s1, s2
    li s2, 200
    li a0, 3
    call sumsq          # a0 = 14
    add t0, s1, s2      # t0 = 300: s1, s2 survived the call
    li a7, 10
    ecall
sumsq:
    addi sp, sp, -16
    sw ra, 12(sp)
    sw s0, 8(sp)
    sw s1, 4(sp)
    sw s2, 0(sp)
    addi s0, sp, 16
    li s1, 0            # sum
    mv s2, a0           # counter
sumsq_loop:
    beqz s2, sumsq_done
    mul t0, s2, s2
    add s1, s1, t0
    addi s2, s2, -1
    j sumsq_loop
sumsq_done:
    mv a0, s1
    lw s2, 0(sp)
    lw s1, 4(sp)
    lw s0, 8(sp)
    lw ra, 12(sp)
    addi sp, sp, 16
    ret
`),
    "## Alignment",
    "The RISC-V calling convention keeps sp a **multiple of 16**, so real code allocates frames in steps of 16 (as above, even if only 12 bytes are needed). The handout's small examples use −4 / −8 to show the mechanism; the simulator accepts both.",
    "## Drawing the stack at its maximum depth (2025 tests)",
    "The test asks you to draw the stack at the deepest point of your procedure. For the 2025 solution of sumEvenDigits (frame of 8 bytes for ra and s0, then 4 more for s1), relative to the sp at entry:",
    "- sp − 4: ra (return address into main)",
    "- sp − 8: old s0 ← s0 points here",
    "- sp − 12: old s1 ← sp at maximum depth",
    "For a recursive procedure, the deepest moment is the base case: one such frame per active call, stacked downwards.",
    "! x86 habit: `push ra` and `pop ra` do not assemble. Write `addi sp, sp, -4` + `sw ra, 0(sp)` and `lw ra, 0(sp)` + `addi sp, sp, 4`, and remember the order: move sp down **before** storing, read **before** moving it back up.",
    "! The handout's exercise: allocate all 12 bytes at once (`addi sp, sp, -12`, then `sw ra, 8(sp)`, `sw s0, 4(sp)`, `sw s3, 0(sp)`) instead of −8 and −4 separately; then every offset changes accordingly.",
    "! Restore in the same places you saved, and give back exactly what you took from sp. An `addi sp, sp, 16` that does not match the `-16` breaks the caller even if the result in a0 is right.",
    "! t-registers are **not** preserved by a call: if main keeps a value in t5 across `call proc`, proc is allowed to destroy it (the handout's s3/t5 exercise shows exactly this). Keep long-lived values in s-registers, or save the t-register yourself around the call."
  ]
},
{
  id: "r12", title: "Instruction encoding", ref: "lab2 4",
  blurb: "The six formats R, I, S, B, U, J; building the 32-bit word field by field (add a0, a1, a2 = 0x00c58533), B-type immediates with negative offsets, decoding a hex word.",
  body: [
    "Every RV32I instruction is one 32-bit word. The opcode is always in bits 6–0, rd in 11–7, funct3 in 14–12, rs1 in 19–15, rs2 in 24–20, so the decoder can read registers before it knows the instruction.",
    "- **R** (register-register: add, sub, and, mul…): `funct7[31:25] rs2[24:20] rs1[19:15] funct3[14:12] rd[11:7] opcode[6:0]`",
    "- **I** (immediate, loads, jalr): `imm[11:0][31:20] rs1 funct3 rd opcode`",
    "- **S** (stores): `imm[11:5] rs2 rs1 funct3 imm[4:0] opcode`",
    "- **B** (branches): `imm[12|10:5] rs2 rs1 funct3 imm[4:1|11] opcode` (the offset is even, bit 0 is not stored)",
    "- **U** (lui, auipc): `imm[31:12] rd opcode`",
    "- **J** (jal): `imm[20|10:1|11|19:12] rd opcode`",
    "Register numbers: zero 0, ra 1, sp 2, gp 3, tp 4, t0–t2 5–7, s0 8, s1 9, a0–a7 10–17, s2–s11 18–27, t3–t6 28–31. Opcodes: 0110011 R-type ALU, 0010011 I-type ALU, 0000011 loads, 0100011 stores, 1100011 branches, 1101111 jal.",
    "## R-type: add a0, a1, a2",
    "funct7 = 0000000, rs2 = a2 = 12 = 01100, rs1 = a1 = 11 = 01011, funct3 = 000, rd = a0 = 10 = 01010, opcode = 0110011:",
    "    0000000 01100 01011 000 01010 0110011",
    "    0000 0000 1100 0101 1000 0101 0011 0011  =  0x00c58533",
    "The handout's exercise *addi a0, a1, 15* (I-type, opcode 0010011): imm = 000000001111, rs1 = 01011, funct3 = 000, rd = 01010 → **0x00f58513**. Lab 9's *and t0, s1, a5* (R-type, funct3 = 111): rs2 = 15, rs1 = 9, rd = 5 → **0x00f4f2b3**.",
    "With shifts you can build an encoding in a program (rd << 7, rs1 << 15, rs2 << 20, OR them with the opcode):",
    ...C(R`
.text
.global main
main:
    li t0, 10           # rd  = a0
    li t1, 11           # rs1 = a1
    li t2, 12           # rs2 = a2
    li a0, 0x33         # opcode 0110011, funct3 = funct7 = 0
    slli t0, t0, 7
    or a0, a0, t0
    slli t1, t1, 15
    or a0, a0, t1
    slli t2, t2, 20
    or a0, a0, t2       # a0 = 0x00c58533 = add a0, a1, a2
`),
    "## B-type with a negative offset (2025 test)",
    "`et: addi t0, t0, 0` at 0x4 and `beq t0, x0, et` at 0x8: the offset is et − pc = −4. In 13 bits two's complement −4 = 1 1111 1111 1100. imm[12|10:5] = 1 111111, imm[4:1|11] = 1110 1, rs2 = 0, rs1 = t0 = 5, funct3 = 000, opcode 1100011:",
    "`1111111 00000 00101 000 11101 1100011` = 1111 1110 0000 0010 1000 1110 1110 0011 = **0xfe028ee3**. Check it in the simulator:",
    ...C(R`
.text
.global main
main:
    addi t0, t0, 1      # t0 = 1, so the branch below is not taken
et: addi t0, t0, 0
    beq t0, x0, et      # encoded as 0xfe028ee3 (Ripes shows it next to the line)
`),
    "(The test's version starts with `addi t0, t0, 0`; the first instruction does not change the branch's encoding, only whether it is taken.)",
    "## Decoding",
    "Go the other way: split the hex into bits, read the opcode (low 7 bits) to know the format, then the fields. 0x00f28293 = 000000001111 00101 000 00101 0010011: opcode 0010011 (I-type ALU), funct3 000 (addi), rd = 5, rs1 = 5, imm = 15 → `addi t0, t0, 15`.",
    "That is the 2024 test question: `x: .long 0x00f28293` in .data, `la a0, x` and `jr a0`. With no protection the processor jumps into .data and executes the word as an instruction: t0 = t0 + 15. The next word (0) is not a valid instruction, so execution then fails (illegal instruction / segfault).",
    "## Why custom extensions must not overlap (2024 test)",
    "A design adds `instr1` (R-type, opcode 0000111, funct3 000, funct7 1111111) and `instr2` (U-type, same opcode 0000111). Bad idea: U-type has no funct fields, so every pattern with that opcode is an instr2. `instr1 a0, a1, a2` and `instr2 a0, 0xfec58` both encode to **0xfec58507**, and the decoder cannot tell them apart.",
    "! In B and J formats the immediate bits are scrambled and bit 0 is dropped (offsets are even). Write the full 13-bit (B) or 21-bit (J) two's complement value first, then pick the bits.",
    "! The offset of a branch is relative to the **branch's own address**, not to the next instruction (x86 uses the next one)."
  ]
},
{
  id: "r13", title: "Compressed instructions (RV32C)", ref: "lab2 17",
  blurb: "16-bit versions of common instructions: when an instruction can be compressed, how to recognise a compressed word (low 2 bits ≠ 11), and the code-size savings.",
  body: [
    "The C extension adds 16-bit encodings for the most frequent instructions. Code gets smaller (better density, less instruction fetch). An instruction can be compressed when:",
    "- the immediate / offset is small enough;",
    "- one of the registers is x0, ra or sp;",
    "- the destination is also the first source (`addi t0, t0, 1` → `c.addi t0, 1`);",
    "- the registers are among the 8 with 3-bit codes: s0, s1, a0–a5 (x8–x15), for c.lw, c.sw and other 'prime' forms.",
    "Examples from the handout: `lw t0, 4(sp)` → `c.lwsp t0, 4(sp)` (uses sp); `addi t0, t0, 1` → `c.addi t0, 1` (rd = rs1); `lw a0, 4(s0)` → `c.lw a0, 4(s0)` (compressible registers); `lw t0, 516(sp)` cannot be compressed (c.lwsp reaches only 0…252).",
    ...C(R`
.text
.global main
main:
    c.li a0, 5          # 2 bytes: 0x4515
    c.addi a0, 3        # a0 = 8
    c.mv a1, a0         # a1 = 8
    c.add a1, a0        # a1 = 16
    addi a2, a1, 100    # 4 bytes: imm too big for c.addi (-32..31) and rd != rs1
    c.swsp a1, 12(sp)   # store relative to sp
    c.lwsp a3, 12(sp)   # a3 = 16
`),
    "## Recognising compressed instructions",
    "Every 32-bit instruction has its two lowest bits = **11**. Compressed ones end in 00, 01 or 10, so the fetch stage knows from the first halfword whether the instruction is 2 or 4 bytes. With C enabled, pc can be a multiple of 2 (not only 4), and the next pc is pc + 2 or pc + 4.",
    "## Code size",
    "The handout asks for the size of .text before and after compressing. The backwards array sum below is 15 instructions = 60 bytes in plain RV32I; written with c.* where possible it is 46 bytes: `li a2, 0`, `slli`, `lw a4, 0(a4)`, the `add` into a2, `addi a3, a3, -4`, `j` and `li a0, 0` shrink to 2 bytes each; the gp accesses, `bltz`, the three-register `add` and `li a7, 93` (93 > 31) stay 4 bytes.",
    ...C(R`
.data
n: .long 5
s: .long 0
v: .long 1, 2, 3, 4, 5
.text
.global main
main:
    lw a0, 0(gp)        # n
    addi a1, gp, 8      # address of v
    li a2, 0            # sum
    addi a3, a0, -1
    slli a3, a3, 2      # index = 4(n-1)
begin:
    bltz a3, final
    add a4, a3, a1
    lw a4, 0(a4)
    add a2, a2, a4
    addi a3, a3, -4
    j begin
final:
    sw a2, 4(gp)        # s = 15
    li a7, 93
    li a0, 0
    ecall
`),
    "! Compressed instructions are written explicitly here (`c.addi`, `c.lw`…). They are not a different ISA: each one expands to exactly one 32-bit instruction in the decode stage.",
    "! `c.lw`/`c.sw` accept only x8–x15 (s0, s1, a0–a5); with t0 the assembler refuses. `c.addi` takes −32…31."
  ]
},
{
  id: "r14", title: "Pipeline, hazards and performance", ref: "lab2 23",
  blurb: "The 5 stages IF ID EX MEM WB, data/control/structural hazards, stalls vs forwarding, counting cycles in a table, CPI, IPC and comparing two designs.",
  body: [
    "A 5-stage pipeline works on 5 instructions at once, each in a different stage:",
    "- **IF** fetch the instruction at pc · **ID** decode and read the registers · **EX** ALU · **MEM** load/store · **WB** write the result into the register.",
    "Without hazards, n instructions take **n + 4** cycles (the first needs 5, then one finishes per cycle). Four instructions: 8 cycles.",
    "## Hazards",
    "- **Data hazard** (RAW, read after write): an instruction needs a register that an earlier one has not written yet. Fixes: stalls, forwarding (bypassing), out-of-order execution.",
    "- **Control hazard**: after a branch the processor does not know which instruction comes next. Fix: branch prediction, flush on mispredict.",
    "- **Structural hazard**: two instructions need the same hardware unit in the same cycle (e.g. one memory port). Fix: more hardware.",
    "## Counting cycles: stalls only (no forwarding)",
    "Rule used in the lab tests: the register is written in the first half of WB and read in the second half of ID, so the dependent instruction's **ID may be in the same cycle as the producer's WB**, not earlier. Everything behind a stalled instruction waits too.",
    "The 2025 test: `lw t0, 4(gp)` · `lw s1, 12(gp)` · `add t0, t0, s1` · `sw t0, 0(gp)`.",
    "    cycle   1   2   3   4   5   6   7   8   9   10  11  12",
    "    lw t0   IF  ID  EX  MEM WB",
    "    lw s1       IF  ID  EX  MEM WB",
    "    add             IF  S   S   ID  EX  MEM WB",
    "    sw                  IF  S   S   S   S   ID  EX  MEM WB",
    "add needs s1, written in cycle 6, so its ID is in cycle 6; sw needs t0 from add (WB in 9), so its ID is in 9. Total **12 cycles** (the official answer). Without hazards it would be 8.",
    "The 2024 test: `lw a0, 0(gp)` · `add a1, a0, a2` · `sw a1, 4(gp)`: two RAW hazards (a0, then a1), total **11 cycles** (no hazards: 7).",
    "## With forwarding",
    "Ripes' *5-stage processor* forwards results from EX/MEM to the next instruction's EX, so ALU → ALU dependences cost nothing. Only a **load-use** dependence still costs 1 stall: the loaded value exists only after MEM. For the 2025 sequence: one stall (add right after lw s1), 9 cycles.",
    "Lab 11, exercise 1: 4 instructions, no hazards: 8 cycles; a data hazard between instructions 1 and 2 (an ALU result, stalls only) adds 2 stalls: 10 cycles; with forwarding: 8.",
    "## CPI and IPC",
    "**CPI** (cycles per instruction) = Σ frequency × cycles. **IPC** = 1 / CPI. Lower CPI (higher IPC) is better for the same instructions and clock. A superscalar processor can reach IPC > 1.",
    "- Handout example: equal thirds of 4, 5 and 6 cycles: CPI = 5, IPC = 0.2.",
    "- Lab 11, exercise 2: ALU 50% × 1, load 20% × 5, store 10% × 1, branch 20% × 2: CPI = 0.5 + 1 + 0.1 + 0.4 = **2.0**. Branch prediction (branch → 1 cycle): 1.8. Data cache (load → 3 cycles): 0.5 + 0.6 + 0.1 + 0.4 = **1.6**, so the cache is the better change.",
    "- 2025 test: system 1: 20% × 3, 30% × 5, 50% × (4 + 5) → CPI 6.6, IPC ≈ 0.1515; system 2: 20% × 3, 30% × 3, 50% × 10 → CPI 6.5, IPC ≈ 0.1538: system 2 is faster.",
    "- 2024 test: a speed-up in percent is (CPI_old − CPI_new) / CPI_old × 100.",
    "! An 'instruction that also does a memory access' costs its cycles **plus** the memory access cycles (the 4 + 5 above). Read the statement carefully.",
    "! When counting with stalls, the instruction after a stalled one cannot move ahead of it: it waits in IF (in-order pipeline).",
    "! Throughput = instructions completed per cycle; latency = cycles for one instruction from IF to WB (5 here). Pipelining improves throughput, not latency."
  ]
},
{
  id: "r15", title: "Cache memory", ref: "lab2 27",
  blurb: "Blocks and lines, direct-mapped vs fully associative vs set-associative, splitting an address into tag | index | offset, LRU/FIFO replacement, hit rate, write-through vs write-back.",
  body: [
    "The cache is a small fast memory next to the processor that keeps recently used **blocks** of main memory. It works because of **temporal locality** (data used now is used again soon) and **spatial locality** (neighbours of used data are used soon). Ripes simulates an L1 cache.",
    "## Counting blocks and lines",
    "- blocks in main memory = memory size / block size · lines in the cache = cache size / block size.",
    "- Handout: 32-bit system (2^32 bytes), 16 KiB cache, 32-byte blocks: 2^32 / 2^5 = 2^27 blocks in memory, 2^14 / 2^5 = 2^9 = 512 lines.",
    "## Mapping",
    "- **Direct mapped**: a block can go in exactly one line: line = block number mod number of lines. Simple, but two blocks with the same index keep evicting each other.",
    "- **Fully associative**: any block in any line; flexible, expensive search (compare all tags).",
    "- **k-way set associative**: lines grouped in sets of k; the index picks the set, the block can go in any of its k lines.",
    "## Splitting an address",
    "From the low bits up: **offset** = log2(block size) bits, **index** = log2(number of lines, or sets) bits, **tag** = the rest. The cache stores the tag next to each line and compares it to check for a hit.",
    "Lab 11, exercise 4: memory 2^16 bytes, cache 1 KiB, 32-byte blocks → 2^16/2^5 = 2048 blocks, 2^10/2^5 = 32 lines; offset 5 bits, index 5 bits, tag 6 bits. 0x3A7F = 001110 10011 11111: tag 0b001110 = 14, **line 19**, offset 31.",
    "2024 test: memory 2^16, cache 4 KiB, 64-byte blocks → 1024 blocks, 64 lines; 0x2F3C = 0010 111100 111100: offset 0x3c (word 15), **line 60**, tag 0010.",
    "2025 test: memory 2^22, cache 16 KiB, 512-byte blocks → 2^13 blocks, 2^5 = 32 lines; 0xFEAB: offset (9 bits) 0x0AB, index (5 bits) 0x1F, tag 0b11.",
    "The reverse (2024): line 42, tag 0b001101, offset 20, with 2^20 memory and 16 KiB / 64-byte blocks (offset 6 bits, index 8 bits): concatenate tag | index | offset = 001101 00101010 010100 = 0x34A94.",
    "## Replacement and writes",
    "- When the set is full: **LRU** evicts the least recently used block, **FIFO** the oldest one loaded, **Random** any.",
    "- Lab 11, exercise 5 (2-way, 4 sets, 1-byte lines, LRU): 0x01, 0x05, 0x21, 0x05, 0x45 all map to set 1 (address mod 4). 0x01 miss, 0x05 miss (set full), 0x21 miss → evicts 0x01 (LRU), 0x05 hit, 0x45 miss → evicts **0x21** (0x05 was used more recently).",
    "- **Write-through**: every write goes to the cache and to memory. **Write-back**: write only the cache and set a *dirty bit*; the block is written to memory when it is evicted. **Write allocate**: on a write miss, bring the block into the cache first (no write allocate: write straight to memory). Ripes does not model write policies.",
    "- Performance: **hit rate** = hits / accesses; miss penalty = extra time to fetch from the next level; latency grows L1 < L2 < L3 < RAM.",
    "! The offset counts **bytes** inside the block. If the question wants the word inside the block, divide the byte offset by 4 (offset 0x3c = word 15).",
    "! In a set-associative cache the index has log2(number of **sets**) bits, not log2(lines). 4 lines, 2-way = 2 sets = 1 index bit.",
    "! Bigger lines help spatial locality (neighbours come for free); more lines help temporal locality (blocks stay longer)."
  ]
}
];
})();
