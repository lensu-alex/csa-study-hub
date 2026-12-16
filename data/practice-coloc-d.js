/* Colocviu practice: RISC-V instruction encoding (rv-enc) and procedures and the stack (rv-proc).
   Format: tools/PRACTICE-GUIDE.md. Every encoding comes from the site's assembler (assets/rv32.js) and was
   re-derived by hand; every procedure was run with tools/rv-run.js (--call checks the callee-saved registers). */
window.CSA_PRACTICE = (window.CSA_PRACTICE || []).concat([
 {
  "id": "c-rv-enc-1",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 1,
  "like": "Lab test 3, 2025 · RISC-V 0x02 (encoding in hex)",
  "doc": "lab2",
  "p": 4,
  "topic": "I-type encoding",
  "q": "Write in hex the encoding of `addi t2, sp, 20`. It is an I-type instruction with opcode = 0010011 (0x13) and funct3 = 000. Register numbers: t2 = x7, sp = x2.\nThe I format, from bit 31 down to bit 0:\n```\nimm[11:0] (12) | rs1 (5) | funct3 (3) | rd (5) | opcode (7)\n```",
  "hints": [
   "Write each field in binary with exactly its width: the immediate on 12 bits, each register on 5 bits.",
   "Glue the 32 bits together and cut them into groups of 4 from the left."
  ],
  "a": "The fields:\n- imm[11:0] = 20 = **000000010100** (12 bits)\n- rs1 = sp = x2 = **00010**\n- funct3 = **000**\n- rd = t2 = x7 = **00111**\n- opcode = **0010011**\n```\n000000010100 | 00010 | 000 | 00111 | 0010011\n0000 0001 0100 0001 0000 0011 1001 0011\n   0    1    4    1    0    3    9    3\n```\nThe encoding is **0x01410393**. Open the program in the simulator: the machine code column shows the same word.\nCheck yourself: the low 7 bits 0x13 are the opcode of every OP-IMM instruction (addi, andi, slli, …), and the top 3 hex digits 0x014 are the immediate 20.",
  "ans": "0x01410393",
  "run": {
   "sim": "rv",
   "code": "main:\n    addi t2, sp, 20       # machine code 0x01410393\n"
  }
 },
 {
  "id": "c-rv-enc-2",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 1,
  "like": "Lab test 1, 2025 · RISC-V part II, 0x04 (range of addi)",
  "doc": "lab2",
  "p": 14,
  "topic": "immediate ranges of each format",
  "q": "For each line, say whether the assembler can encode it as **one** 32-bit RV32I instruction. If not, say which field is too small.\n```\na) addi a0, a0, 2048\nb) addi a0, a0, -2048\nc) andi a0, a0, 0xFFF\nd) lui  a0, 0xFFFFF\ne) slli a0, a0, 32\nf) sw   a0, 2048(sp)\ng) beq  a0, a1, L      # L is 4096 bytes after the beq\nh) jal  ra, f         # f is 512 KiB = 2^19 bytes after the jal\ni) jal  ra, f         # f is 1 MiB = 2^20 bytes after the jal\n```",
  "hints": [
   "I and S immediates are 12-bit two’s complement numbers; shifts use only 5 bits.",
   "B and J offsets are 13 and 21 bits long, but bit 0 is always 0 and is not stored, so they are always even."
  ],
  "a": "The ranges (signed two’s complement unless said otherwise):\n```\nformat  instructions          stored bits   range\nI, S    addi, andi, lw, sw    12            -2048 … 2047\nI       slli, srli, srai      5 (shamt)     0 … 31\nU       lui, auipc            20            0 … 0xFFFFF (the upper 20 bits)\nB       beq, bne, blt, …      12 (+imm[0])  -4096 … 4094, even\nJ       jal                   20 (+imm[0])  -1048576 … 1048574, even\n```\n- a) **No.** 2048 = 2¹¹ needs 13 bits signed; the largest 12-bit value is 2047.\n- b) **Yes.** -2048 = 1000 0000 0000 is the smallest 12-bit value (encoding 0x80050513).\n- c) **No.** 0xFFF = 4095 > 2047. Careful: `andi a0, a0, -1` is legal, but -1 is sign-extended to 0xFFFFFFFF, so it keeps all 32 bits, not the low 12. To keep the low 12 bits you need `li t0, 0xFFF` then `and a0, a0, t0`.\n- d) **Yes.** 0xFFFFF fits in the 20-bit field (encoding 0xFFFFF537, a0 = 0xFFFFF000).\n- e) **No.** A 32-bit register can only be shifted by 0 … 31; the shift amount field has 5 bits.\n- f) **No.** Same 12-bit limit as addi (the S format only splits the immediate into imm[11:5] and imm[4:0]).\n- g) **No.** The B offset reaches at most +4094 bytes; 4096 is too far (the simulator says \"branch offset 4096 is out of range\").\n- h) **Yes.** 2¹⁹ = 524288 < 1048574 (encoding 0x000800EF).\n- i) **No.** 2²⁰ = 1048576 is one step past the largest J offset, 2²⁰ - 2.",
  "ans": "Only b, d and h fit; a, c, f are over 2047, e is over 31, g is over 4094, i is over 1048574."
 },
 {
  "id": "c-rv-enc-3",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 1,
  "like": "Lab test 4, 2025 · RISC-V part II, 0x01 (why imm[0] is not stored, J-type)",
  "doc": "lab2",
  "p": 4,
  "topic": "why imm[0] is not stored",
  "q": "a) In the B and J formats the bit imm[0] of the offset is not stored. Why?\nb) Without the C extension every instruction is 4 bytes long, so a branch offset is always a multiple of 4 and imm[1] is also 0. Why does RISC-V still store imm[1]?\nc) What does dropping imm[0] gain for `jal`? Give its range.",
  "hints": [
   "Where can an instruction start? Can a jump target be at an odd address?",
   "Think of the 2-byte compressed instructions."
  ],
  "a": "a) Branch and jump targets are addresses of instructions, and instructions always start at **even** addresses. So every offset is even and imm[0] is always 0: storing it would waste a bit. The hardware puts the 0 back when it builds the offset. (A negative even number is also even in two’s complement, so this works for backward jumps too.)\nb) Because of the **C extension**: compressed instructions are 2 bytes long, so an instruction can start at any multiple of 2 (for example 0x06). The same 32-bit B and J formats must be able to reach such targets, so the offset unit is 2 bytes, not 4. The base ISA was designed so that adding C changes nothing in the 32-bit encodings.\nc) The J format has 20 immediate bits. Because they are imm[20:1], the offset is a 21-bit signed number: **-2²⁰ … 2²⁰ - 2 = -1048576 … 1048574**, about ±1 MiB, twice the range you would get if imm[0] were stored.",
  "ans": "Targets are always even (2-byte aligned because of the C extension), so imm[0] = 0 is implied; jal reaches -1048576 … 1048574."
 },
 {
  "id": "c-rv-enc-4",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 3, 2025 · RISC-V 0x02 (encoding in hex)",
  "doc": "lab2",
  "p": 4,
  "topic": "R-type encoding",
  "q": "Write in hex the encoding of `sub s2, a3, t4`. It is R-type with opcode = 0110011, funct3 = 000 and funct7 = 0100000. Register numbers: s2 = x18, a3 = x13, t4 = x29.\n```\nfunct7 (7) | rs2 (5) | rs1 (5) | funct3 (3) | rd (5) | opcode (7)\n```\nWhich single bit tells this word apart from `add s2, a3, t4`?",
  "hints": [
   "In `sub rd, rs1, rs2` the result is rs1 - rs2: a3 is rs1, t4 is rs2.",
   "Write 18, 13 and 29 on 5 bits each."
  ],
  "a": "- funct7 = **0100000**\n- rs2 = t4 = 29 = **11101**\n- rs1 = a3 = 13 = **01101**\n- funct3 = **000**\n- rd = s2 = 18 = **10010**\n- opcode = **0110011**\n```\n0100000 | 11101 | 01101 | 000 | 10010 | 0110011\n0100 0001 1101 0110 1000 1001 0011 0011\n   4    1    D    6    8    9    3    3\n```\nThe encoding is **0x41D68933**.\n`add` and `sub` have the same opcode and funct3; only funct7 differs (0000000 vs 0100000), that is **bit 30**. `add s2, a3, t4` is 0x41D68933 - 0x40000000 = 0x01D68933.",
  "ans": "0x41D68933 (add differs only in bit 30: 0x01D68933)",
  "run": {
   "sim": "rv",
   "code": "main:\n    sub s2, a3, t4        # 0x41d68933\n    add s2, a3, t4        # 0x01d68933\n"
  }
 },
 {
  "id": "c-rv-enc-5",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 3, 2025 · RISC-V 0x02 (encoding in hex), with an S-type store",
  "doc": "lab2",
  "p": 4,
  "topic": "S-type encoding with a negative offset",
  "q": "Write in hex the encoding of `sb t1, -9(s0)`. It is S-type with opcode = 0100011 (0x23) and funct3 = 000 (sb). t1 = x6, s0 = x8.\n```\nimm[11:5] (7) | rs2 (5) | rs1 (5) | funct3 (3) | imm[4:0] (5) | opcode (7)\n```",
  "hints": [
   "In a store, rs2 is the register whose value is stored (t1) and rs1 is the base address register (s0).",
   "Write -9 in two’s complement on 12 bits, then split it into the high 7 bits and the low 5 bits."
  ],
  "a": "-9 on 12 bits: 9 = 0000 0000 1001 → invert 1111 1111 0110 → +1 = **1111 1111 0111**.\nSplit: imm[11:5] = **1111111**, imm[4:0] = **10111**.\n```\n1111111 | 00110 | 01000 | 000 | 10111 | 0100011\n1111 1110 0110 0100 0000 1011 1010 0011\n   F    E    6    4    0    B    A    3\n```\nThe encoding is **0xFE640BA3**.\nThe S format puts rs1, rs2 and funct3 in the same places as the R format and moves the low immediate bits to where rd would be: a store has no destination register.",
  "ans": "0xFE640BA3",
  "run": {
   "sim": "rv",
   "code": "main:\n    mv s0, sp             # point s0 at the stack so the store has a valid address\n    li t1, 0x41\n    sb t1, -9(s0)         # 0xfe640ba3\n    lb a0, -9(s0)         # a0 = 0x41\n"
  }
 },
 {
  "id": "c-rv-enc-6",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 3, 2025 · RISC-V 0x02 (beq to a label above)",
  "doc": "lab2",
  "p": 4,
  "topic": "B-type encoding, backward branch",
  "q": "Write in hex the encoding of `blt a0, t1, top` in the code below. It is B-type with opcode = 1100011 (0x63) and funct3 = 100. a0 = x10, t1 = x6.\n```\n0x00  main:  li a0, 0\n0x04         li t1, 3\n0x08  top:   addi a0, a0, 1\n0x0C         slli t2, a0, 1\n0x10         add t3, t3, t2\n0x14         nop\n0x18         blt a0, t1, top\n```\n```\nimm[12|10:5] (7) | rs2 (5) | rs1 (5) | funct3 (3) | imm[4:1|11] (5) | opcode (7)\n```",
  "hints": [
   "The offset is target - address of the branch itself.",
   "Write the offset on 13 bits (imm[12] … imm[0]) and pick out the bits in the order the format asks for."
  ],
  "a": "Offset = 0x08 - 0x18 = **-16**. On 13 bits: 16 = 0 0000 0001 0000 → invert 1 1111 1110 1111 → +1 = **1 1111 1111 0000**.\nSo imm[12] = 1, imm[11] = 1, imm[10:5] = 111111, imm[4:1] = 1000 (imm[0] = 0 is not stored).\n- first field imm[12|10:5] = 1 111111 = **1111111**\n- rs2 = t1 = **00110**, rs1 = a0 = **01010**, funct3 = **100**\n- field imm[4:1|11] = 1000 1 = **10001**\n```\n1111111 | 00110 | 01010 | 100 | 10001 | 1100011\n1111 1110 0110 0101 0100 1000 1110 0011\n   F    E    6    5    4    8    E    3\n```\nThe encoding is **0xFE6548E3**. The program runs the loop 3 times and ends with a0 = 3.",
  "ans": "0xFE6548E3",
  "run": {
   "sim": "rv",
   "code": "main:\n  li a0, 0\n  li t1, 3\ntop:\n  addi a0, a0, 1\n  slli t2, a0, 1\n  add t3, t3, t2\n  nop\n  blt a0, t1, top\n"
  }
 },
 {
  "id": "c-rv-enc-7",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 3, 2025 · RISC-V 0x02 (encoding in hex), with a J-type jump",
  "doc": "lab2",
  "p": 4,
  "topic": "J-type encoding, forward jump",
  "q": "In the program below, write in hex the encoding of `j done`. `j` is the pseudo-instruction `jal x0, done` (J-type, opcode = 1101111).\n```\n0x00  main:  li a0, 7\n0x04         j done\n0x08         addi a0, a0, 1\n0x0C         addi a0, a0, 2\n0x10         addi a0, a0, 3\n0x14         addi a0, a0, 4\n0x18  done:  addi a0, a0, 10\n```\n```\nimm[20|10:1|11|19:12] (20) | rd (5) | opcode (7)\n```\nWhat is a0 at the end? How does the encoding change if you write `jal ra, done` instead?",
  "hints": [
   "The offset is 0x18 - 0x04.",
   "Write it on 21 bits (imm[20] … imm[0]); the 20-bit field is imm[20], then imm[10:1], then imm[11], then imm[19:12]."
  ],
  "a": "Offset = 0x18 - 0x04 = **20** = 0 0000 0000 0000 0001 0100 on 21 bits.\n- imm[20] = **0**\n- imm[10:1] = **0000001010**\n- imm[11] = **0**\n- imm[19:12] = **00000000**\n- rd = x0 = **00000**, opcode = **1101111**\n```\n0 | 0000001010 | 0 | 00000000 | 00000 | 1101111\n0000 0001 0100 0000 0000 0000 0110 1111\n   0    1    4    0    0    0    6    F\n```\n`j done` = **0x0140006F**. The jump skips the four `addi` lines, so a0 = 7 + 10 = **17**.\nWith `jal ra, done` only rd changes: ra = x1 = 00001, so bit 7 becomes 1: **0x014000EF** (and ra would get 0x08).",
  "ans": "0x0140006F; a0 = 17; jal ra, done = 0x014000EF",
  "run": {
   "sim": "rv",
   "code": "main:\n  li a0, 7\n  j done\n  addi a0, a0, 1\n  addi a0, a0, 2\n  addi a0, a0, 3\n  addi a0, a0, 4\ndone:\n  addi a0, a0, 10\n"
  }
 },
 {
  "id": "c-rv-enc-8",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 1, 2024 · RISC-V b (a machine-code word stored in .data)",
  "doc": "lab2",
  "p": 4,
  "topic": "decoding R, I and S words",
  "q": "Decode the three words below (write each as an assembly instruction). The opcodes you need:\n```\nopcode    format  instructions\n0110011   R       funct3 101: srl (funct7 0000000) / sra (funct7 0100000)\n0000011   I       loads: funct3 010 = lw\n0100011   S       stores: funct3 010 = sw\n```\n```\na) 0x40D75733\nb) 0xFEC42783\nc) 0x00C6A023\n```",
  "hints": [
   "Write each word in binary, then cut off the opcode (bits 6:0) first: it tells you the format and so how to cut the rest.",
   "Register numbers: x8 = s0, x10–x17 = a0–a7."
  ],
  "a": "a) 0x40D75733 = 0100 0000 1101 0111 0101 0111 0011 0011. Opcode 0110011 → R.\n```\n0100000 | 01101 | 01110 | 101 | 01110 | 0110011\nfunct7    rs2=13  rs1=14  f3     rd=14   R\n```\nfunct3 101 with funct7 0100000 is sra → **sra a4, a4, a3** (x14 = a4, x13 = a3).\nb) 0xFEC42783 = 1111 1110 1100 0100 0010 0111 1000 0011. Opcode 0000011 → load, I format.\n```\n111111101100 | 01000 | 010 | 01111 | 0000011\nimm = -20      rs1=8   lw    rd=15\n```\nimm = 1111 1110 1100 = -(0000 0001 0100) = -20 → **lw a5, -20(s0)**.\nc) 0x00C6A023 = 0000 0000 1100 0110 1010 0000 0010 0011. Opcode 0100011 → S.\n```\n0000000 | 01100 | 01101 | 010 | 00000 | 0100011\nimm[11:5] rs2=12  rs1=13  sw    imm[4:0]\n```\nimm = 0 → **sw a2, 0(a3)**.\nThe simulator assembles these three instructions into exactly these words.",
  "ans": "a) sra a4, a4, a3  b) lw a5, -20(s0)  c) sw a2, 0(a3)",
  "run": {
   "sim": "rv",
   "code": "main:\n    li a4, -64\n    li a3, 3\n    sra a4, a4, a3        # 0x40d75733: a4 = -64 >> 3 = -8\n    mv s0, sp\n    lw a5, -20(s0)        # 0xfec42783\n    mv a3, gp\n    li a2, 7\n    sw a2, 0(a3)          # 0x00c6a023: the word at gp becomes 7\n"
  }
 },
 {
  "id": "c-rv-enc-9",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 3,
  "like": "Lab test 3, 2025 · RISC-V 0x02 (B-type with a backward label), in reverse",
  "doc": "lab2",
  "p": 4,
  "topic": "decoding a branch and finding its target",
  "q": "At address 0x40 of a program you find the word **0xFE0716E3**. The opcode 1100011 means a branch (B-type); funct3 000 = beq, 001 = bne, 100 = blt, 101 = bge. Which instruction is it, and to which address does it jump when the branch is taken?\n```\nimm[12|10:5] (7) | rs2 (5) | rs1 (5) | funct3 (3) | imm[4:1|11] (5) | opcode (7)\n```",
  "hints": [
   "Collect imm[12], imm[11], imm[10:5], imm[4:1] from their places and add imm[0] = 0.",
   "The 13-bit offset starts with 1, so it is negative: the branch jumps backwards."
  ],
  "a": "0xFE0716E3 = 1111 1110 0000 0111 0001 0110 1110 0011.\n```\n1111111 | 00000 | 01110 | 001 | 01101 | 1100011\n```\n- rs2 = 00000 = x0, rs1 = 01110 = x14 = a4, funct3 = 001 → **bne**\n- bit 31 = imm[12] = 1; bits 30:25 = imm[10:5] = 111111\n- bits 11:8 = imm[4:1] = 0110; bit 7 = imm[11] = 1\nOffset imm[12:0] = imm[12] imm[11] imm[10:5] imm[4:1] 0 = 1 1 111111 0110 0 = 1 1111 1110 1100 (13 bits). It is negative: invert 0 0000 0001 0011, +1 = 0 0000 0001 0100 = 20, so the offset is **-20**.\nThe instruction is **bne a4, x0, -20** (that is `bnez a4, …`), and it jumps to 0x40 - 20 = 0x40 - 0x14 = **0x2C**.\nThe attached program has a loop label at 0x2C and `bnez a4, loop` at 0x40; the simulator assembles it to 0xFE0716E3.",
  "ans": "bne a4, x0, -20 (bnez a4), target 0x2C",
  "run": {
   "sim": "rv",
   "code": "main:\n    li a4, 3\n    li a0, 0\n    nop\n    nop\n    nop\n    nop\n    nop\n    nop\n    nop\n    nop\n    nop\nloop:\n    addi a0, a0, 2\n    addi a4, a4, -1\n    nop\n    nop\n    nop\n    bnez a4, loop\n"
  }
 },
 {
  "id": "c-rv-enc-10",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 3,
  "like": "Lab test 2, 2024 · RISC-V b (custom extension, R and U formats with the same opcode)",
  "doc": "lab2",
  "p": 5,
  "topic": "opcode clash in a custom extension",
  "q": "You design a custom RISC-V extension with two new instructions:\n- `instr1 rd, rs1, rs2`: R format, opcode = 0001011, funct3 = 000, funct7 = 0000000;\n- `instr2 rd, label`: J format (like jal: rd gets the return address, then jump by the offset), opcode = 0001011.\na) Is this a good decision? Explain.\nb) Find one `instr1` and one `instr2` that have exactly the same 32-bit encoding. Start from `instr1 t0, t1, t2` (t0 = x5, t1 = x6, t2 = x7).\nc) How would you fix it?",
  "hints": [
   "The decoder looks at the opcode first to know the format. What does it do if two formats share an opcode?",
   "Write the word of instr1 t0, t1, t2, then read its bits 31:12 with the J layout imm[20|10:1|11|19:12]."
  ],
  "a": "a) **No.** The opcode (bits 6:0) is what tells the decoder the format, and so how to cut the other 25 bits. The J format has no funct3 or funct7 to separate the two, so the decoder cannot know whether a word with opcode 0001011 is `instr1` or `instr2`: **every** such word is both a valid instr1 and a valid instr2.\nb) `instr1 t0, t1, t2`:\n```\n0000000 | 00111 | 00110 | 000 | 00101 | 0001011\n0000 0000 0111 0011 0000 0010 1000 1011 = 0x0073028B\n```\nRead the same bits as J format: rd = bits 11:7 = 00101 = t0, and bits 31:12 = 0 | 0000000011 | 1 | 00110000:\n- imm[20] = 0, imm[10:1] = 0000000011, imm[11] = 1, imm[19:12] = 00110000\n- offset = 0 00110000 1 0000000011 0 = 0x30806 = **198662**\nSo **0x0073028B** is both `instr1 t0, t1, t2` and `instr2 t0, 0x30806` (jump 198662 bytes forward and put the return address in t0). One does arithmetic, the other jumps: the processor cannot do both.\nc) Give `instr2` its own opcode (for example the other opcode RISC-V reserves for custom extensions, custom-1 = 0101011, while custom-0 = 0001011 stays for instr1). Instructions may share an opcode only when they have the **same format** and differ in funct3/funct7 (like add and sub).",
  "ans": "Bad: the same opcode cannot say which format to use; 0x0073028B = instr1 t0, t1, t2 = instr2 t0, +0x30806 (198662). Use a different opcode for instr2."
 },
 {
  "id": "c-rv-enc-11",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 1, 2025 · RISC-V part II, 0x00 (two encodings, two behaviours?)",
  "doc": "lab2",
  "p": 4,
  "topic": "different encodings, same behaviour",
  "q": "True or false: \"In RISC-V, two different instruction encodings always mean two different behaviours.\"\nTo decide, encode these three instructions and compare what they do (a0 = x10; opcode 0010011 for addi/ori with funct3 000/110, opcode 0110011 for add with funct3 000, funct7 0000000):\n```\naddi a0, a0, 0\nadd  a0, a0, x0\nori  a0, a0, 0\n```",
  "hints": [
   "What does each of the three do to a0?",
   "Any instruction whose destination is x0 also does nothing visible."
  ],
  "a": "- `addi a0, a0, 0`: imm 000000000000 | 01010 | 000 | 01010 | 0010011 = **0x00050513**\n- `add a0, a0, x0`: 0000000 | 00000 | 01010 | 000 | 01010 | 0110011 = **0x00050533**\n- `ori a0, a0, 0`: 000000000000 | 01010 | 110 | 01010 | 0010011 = **0x00056513**\nThree different words, and all three do the same thing: a0 stays a0 (a0 + 0 = a0 | 0 = a0).\nMore examples: `addi x0, t0, 3` (0x00328013) and `nop` (= `addi x0, x0, 0`, 0x00000013) both do nothing, because writes to x0 are ignored.\nSo the statement is **false**. The other direction is what the ISA guarantees: one encoding means exactly one instruction (that is why custom extensions must not reuse an opcode with another format).",
  "ans": "False (e.g. 0x00050513, 0x00050533, 0x00056513 all leave a0 unchanged)",
  "run": {
   "sim": "rv",
   "code": "main:\n    li a0, 42\n    addi a0, a0, 0        # 0x00050513\n    add a0, a0, x0        # 0x00050533\n    ori a0, a0, 0         # 0x00056513\n    addi x0, t0, 3        # 0x00328013, does nothing\n    # a0 is still 42\n"
  }
 },
 {
  "id": "c-rv-enc-12",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 3,
  "like": "Lab test 3, 2025 · RISC-V part II, 0x05 (why RISC-V decoding can be parallelised)",
  "doc": "lab2",
  "p": 17,
  "topic": "instruction lengths with the C extension",
  "q": "A RISC-V processor with the C (compressed) extension fetches these 16 bytes of .text, in memory order (the byte at address 0 first):\n```\naddr: 00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F\nbyte: 0d 45 93 05 45 06 2e 95 fd 15 23 a0 a1 00 2a 86\n```\na) At which addresses do instructions start, and how many instructions are there? Which ones are 16-bit?\nb) Explain why a RISC-V decoder can find these boundaries (and decode several instructions in the same cycle) far more easily than an x86 decoder.",
  "hints": [
   "Little endian: the lowest-addressed byte holds the low bits of the instruction.",
   "Look only at the two lowest bits of the first byte of each instruction: 11 means 32-bit, anything else means 16-bit."
  ],
  "a": "a) Start at address 0 and look at the low 2 bits of the byte at the current address:\n```\naddr  byte  low 2 bits  length  instruction\n0x0   0d    01          2       c.li a0, 3        (0x450d)\n0x2   93    11          4       addi a1, a0, 100  (0x06450593)\n0x6   2e    10          2       c.add a0, a1      (0x952e)\n0x8   fd    01          2       c.addi a1, -1     (0x15fd)\n0xA   23    11          4       sw a0, 0(gp)      (0x00a1a023)\n0xE   2a    10          2       c.mv a2, a0       (0x862a)\n```\n**6 instructions**, starting at 0x0, 0x2, 0x6, 0x8, 0xA, 0xE; four are 16-bit. (Running it gives a0 = 106, a1 = 102, a2 = 106.)\nb) In RISC-V the length is in **2 fixed bits** at a fixed place: without C every instruction is 4 bytes, so the boundaries are known before decoding anything; with C, the decoder only checks bits 1:0 of each 16-bit chunk, which hardware can do for all chunks at once and chain cheaply. The fields (opcode, rd, rs1, rs2, funct3) are also always in the same bit positions, so several instructions can be decoded in parallel.\nAn x86 instruction is 1 to 15 bytes long (prefixes, opcode, ModRM, SIB, displacement, immediate). Its length is only known after decoding most of it, so you cannot know where the next instruction starts without decoding the current one: decoding is sequential and the decoder is big.",
  "ans": "6 instructions at 0x0, 0x2, 0x6, 0x8, 0xA, 0xE (16-bit at 0x0, 0x6, 0x8, 0xE); length is given by the 2 low bits, x86 length needs decoding.",
  "run": {
   "sim": "rv",
   "code": "main:\n  c.li a0, 3\n  addi a1, a0, 100\n  c.add a0, a1\n  c.addi a1, -1\n  sw a0, 0(gp)\n  c.mv a2, a0\n"
  }
 },
 {
  "id": "c-rv-enc-13",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 1, 2025 · RISC-V part II, 0x01 (B-type b label vs J-type j label)",
  "doc": "lab2",
  "p": 14,
  "topic": "branch range vs jump range",
  "q": "In a program, `beq a0, a1, far` is at address 0x0000 and the label `far` is at address 0x1800.\na) The assembler refuses the `beq`. Why?\nb) Would `j far` at address 0x0000 be accepted? Give its encoding (J-type, opcode 1101111, rd = x0).\nc) Rewrite the conditional jump so that it works (jump to far only when a0 = a1).",
  "hints": [
   "0x1800 = 6144. Compare it with the range of a B-type offset and of a J-type offset.",
   "Turn the condition around: a short branch skips over a long jump."
  ],
  "a": "a) The B-type offset has 12 stored bits (imm[12:1]), so it reaches only **-4096 … 4094** bytes from the branch. 0x1800 = 6144 is too far.\nb) **Yes.** The J-type offset has 20 stored bits (imm[20:1]): **-1048576 … 1048574**. Offset 6144 = 0x1800 → imm[20] = 0, imm[10:1] = 0000000000, imm[11] = 1, imm[19:12] = 00000001:\n```\n0 | 0000000000 | 1 | 00000001 | 00000 | 1101111\n0000 0000 0001 0000 0001 0000 0110 1111 = 0x0010106F\n```\nc) Branch on the **opposite** condition over a `j`:\n```\n0x0000        bne a0, a1, skip    # not equal: do not jump far\n0x0004        j far               # equal: the long jump (offset 0x17FC)\n0x0008  skip: ...\n```\nSo the difference: a B-type `b label` is conditional but short (±4 KiB), a J-type `j label` is unconditional and long (±1 MiB). `jal` can spend 20 bits on the offset because it needs only one register (rd), while a branch needs two source registers and funct3.",
  "ans": "B offset range -4096…4094 < 6144; j far works (0x0010106F, range ±1 MiB); use bne a0, a1, skip / j far / skip:"
 },
 {
  "id": "c-rv-enc-14",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 2,
  "like": "Lab test 4, 2024 · RISC-V a (compressed instructions)",
  "doc": "lab2",
  "p": 17,
  "topic": "compressed CI-format encoding",
  "q": "The compressed instructions `c.li` and `c.addi` use the 16-bit CI format:\n```\nfunct3 (3) | imm[5] (1) | rd (5) | imm[4:0] (5) | op (2)\nbits 15:13   bit 12       11:7     6:2            1:0\n```\nFor both, op = 01; funct3 = 010 for c.li and 000 for c.addi. a0 = x10.\na) Encode `c.li a0, 5` and `c.addi a0, -1` in hex (16 bits each).\nb) How does the processor know that these are 16-bit instructions?\nc) Can `li a0, 40` be written as `c.li`? Why?",
  "hints": [
   "The immediate is 6 bits signed: imm[5] goes to bit 12, imm[4:0] to bits 6:2.",
   "-1 on 6 bits is 111111."
  ],
  "a": "a) `c.li a0, 5`: imm = 5 = 000101 → imm[5] = 0, imm[4:0] = 00101.\n```\n010 | 0 | 01010 | 00101 | 01\n0100 0101 0001 0101 = 0x4515\n```\n`c.addi a0, -1`: imm = -1 = 111111 → imm[5] = 1, imm[4:0] = 11111.\n```\n000 | 1 | 01010 | 11111 | 01\n0001 0101 0111 1101 = 0x157D\n```\nThe 32-bit `addi a0, x0, 5` is 0x00500513: c.li saves 2 bytes.\nb) The two lowest bits are **01**, not 11. Every 32-bit instruction ends in 11; 00, 01 and 10 mark a 16-bit one.\nc) **No.** The CI immediate has 6 bits, so c.li accepts only **-32 … 31**; 40 does not fit (the simulator says \"immediate 40 is out of range (-32 … 31)\"). Use the 32-bit `addi a0, x0, 40`.",
  "ans": "c.li a0, 5 = 0x4515, c.addi a0, -1 = 0x157D; low bits 01 ≠ 11; 40 is outside -32…31",
  "run": {
   "sim": "rv",
   "code": "main:\n    c.li a0, 5            # 0x4515\n    c.addi a0, -1         # 0x157d\n    addi a1, x0, 5        # 0x00500513, the 32-bit form of c.li a1, 5\n"
  }
 },
 {
  "id": "c-rv-enc-15",
  "set": "coloc",
  "ch": "rv-enc",
  "lvl": 3,
  "like": "Lab test 3, 2025 · RISC-V 0x02 (encoding in hex), with a U-type instruction",
  "doc": "lab2",
  "p": 12,
  "topic": "li with lui + addi, U-type encoding",
  "q": "The assembler expands `li a0, 0x12345FFF` into two instructions, `lui a0, X` and `addi a0, a0, Y`.\na) Find X and Y. (Careful: X is **not** 0x12345.)\nb) Encode both instructions in hex. lui is U-type, opcode 0110111: `imm[31:12] (20) | rd (5) | opcode (7)`. addi is I-type, opcode 0010011, funct3 000.",
  "hints": [
   "addi sign-extends its 12-bit immediate. The low 12 bits are 0xFFF; as a signed 12-bit number, what is that?",
   "If Y is negative, lui must load one more than the top 20 bits to compensate."
  ],
  "a": "a) The low 12 bits are 0xFFF. addi’s immediate is signed, so 0xFFF means **-1**, not 4095 (4095 does not even fit). To get 0x12345FFF = 0x12346000 - 1, lui must load **0x12346**:\n```\nlui  a0, 0x12346       # a0 = 0x12346000\naddi a0, a0, -1        # a0 = 0x12345FFF\n```\nX = **0x12346**, Y = **-1**. (Rule: if bit 11 of the constant is 1, add 1 to the upper part.)\nb) `lui a0, 0x12346`:\n```\n0001 0010 0011 0100 0110 | 01010 | 0110111\n0001 0010 0011 0100 0110 0101 0011 0111 = 0x12346537\n```\n`addi a0, a0, -1`:\n```\n111111111111 | 01010 | 000 | 01010 | 0010011\n1111 1111 1111 0101 0000 0101 0001 0011 = 0xFFF50513\n```\nThe simulator expands `li a1, 0x12345FFF` into the same two instructions (with rd = a1) and both a0 and a1 end as 0x12345FFF.",
  "ans": "lui a0, 0x12346 = 0x12346537; addi a0, a0, -1 = 0xFFF50513",
  "run": {
   "sim": "rv",
   "code": "main:\n    lui a0, 0x12346\n    addi a0, a0, -1\n    li a1, 0x12345FFF\n"
  }
 },
 {
  "id": "c-rv-proc-1",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 1,
  "like": "Lab test 3, 2025 · RISC-V part II, 0x00 (s-registers keep values across calls)",
  "doc": "lab2",
  "p": 9,
  "topic": "caller-saved vs callee-saved registers",
  "q": "True or false? Justify each answer in one line.\na) After `call f` returns, t2 still holds the value it had before the call.\nb) A procedure that calls nothing and uses only t0–t6 and a0–a7 needs no stack frame at all.\nc) If a procedure writes s3, it must restore s3 before `ret`, even if its caller never uses s3.\nd) ra is callee-saved, so every procedure must save it on the stack.\ne) When a procedure returns, sp must have the same value as when it was entered.\nf) A value needed after a call can stay in a t-register if you save it on the stack before the call and load it back after.",
  "hints": [
   "Callee-saved (s0–s11, sp): the called procedure promises to give them back unchanged. Caller-saved (t0–t6, a0–a7, ra): the called procedure may destroy them.",
   "Who writes ra? Only a call does."
  ],
  "a": "- a) **False.** t2 is caller-saved: f is allowed to change it. You can only count on it if you saved it yourself.\n- b) **True.** It changes no callee-saved register, and since it makes no call, ra is never overwritten, so `ret` still works. Nothing has to be saved.\n- c) **True.** The procedure does not know who calls it; the convention says s-registers come back unchanged, always.\n- d) **False.** ra is caller-saved (Table 2 of the handout: \"Callee-saved: No\"). A procedure saves ra only when it makes a call itself, because its own `call` overwrites ra.\n- e) **True.** sp is callee-saved: everything a procedure pushes it must pop (`addi sp, sp, -k` at the start, `addi sp, sp, k` at the end).\n- f) **True.** That is exactly what \"caller-saved\" means: the caller saves what it still needs. Using an s-register is usually simpler (save it once in the prologue instead of around every call).",
  "ans": "a F, b T, c T, d F, e T, f T"
 },
 {
  "id": "c-rv-proc-2",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 1,
  "like": "Lab test 2, 2024 · RISC-V a (a simple procedure that calls nothing)",
  "doc": "lab2",
  "p": 20,
  "topic": "leaf procedure with two return values",
  "q": "Write a procedure `minMax` that receives two integers x (a0) and y (a1) and returns the smaller one in a0 and the larger one in a1. Does it need a prologue and an epilogue (saving ra, s0 on the stack)? Write a main that calls it with 9 and -4 and prints both results.",
  "hints": [
   "a0 and a1 are both argument and return registers.",
   "If x ≤ y there is nothing to do; otherwise swap a0 and a1 through a t-register."
  ],
  "a": "```\nminMax:                 # a0 = x, a1 = y -> a0 = min, a1 = max\n    ble a0, a1, mmEnd   # already in order\n    mv t0, a0           # swap through t0\n    mv a0, a1\n    mv a1, t0\nmmEnd:\n    ret\n```\n**No prologue is needed.** minMax calls nothing, so ra is never overwritten; it uses only t0, a0, a1, which are caller-saved, so nothing must be restored. The stack is not touched at all.\nThe convention allows two return values: a0 and a1. The attached program prints `-4 9` (main copies a1 to t0 before the print calls, since `ecall` uses a0 and a7).",
  "ans": "ble a0, a1 → ret; else swap a0, a1 through t0; no stack frame needed (leaf, only caller-saved registers)",
  "run": {
   "sim": "rv",
   "code": ".text\n.global main\nmain:\n    li a0, 9\n    li a1, -4\n    call minMax\n    mv t0, a1             # keep the maximum\n    li a7, 1\n    ecall                 # prints -4 (the minimum, in a0)\n    li a0, 32\n    li a7, 11\n    ecall                 # a space\n    mv a0, t0\n    li a7, 1\n    ecall                 # prints 9 (the maximum, in a1)\n    li a7, 10\n    ecall\n\nminMax:                   # a0 = x, a1 = y  ->  a0 = min, a1 = max (leaf: no frame needed)\n    ble a0, a1, mmEnd     # already in order\n    mv t0, a0             # swap a0 and a1 through t0\n    mv a0, a1\n    mv a1, t0\nmmEnd:\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-3",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 1,
  "like": "Lab test 3, 2024 · RISC-V d (what does this procedure skeleton do?)",
  "doc": "lab2",
  "p": 21,
  "topic": "reading a prologue and epilogue",
  "q": "Here is a procedure skeleton. What does each part do? Draw the frame (addresses relative to S = sp at entry). Which stack word is not used, and why might the frame still be 16 bytes? Why must `lw s0` be the last of the three loads?\n```\nproc:\n    addi sp, sp, -16\n    sw ra, 12(sp)\n    sw s0, 8(sp)\n    sw s1, 4(sp)\n    addi s0, sp, 16\n    # body (does not change sp)\n    lw ra, -4(s0)\n    lw s1, -12(s0)\n    lw s0, -8(s0)\n    addi sp, sp, 16\n    ret\n```",
  "hints": [
   "After `addi sp, sp, -16`, the word at 12(sp) is S - 4.",
   "The epilogue reads through s0. What happens to the later loads once s0 has been overwritten?"
  ],
  "a": "- `addi sp, sp, -16`: reserves 16 bytes (4 words) on the stack.\n- `sw ra / s0 / s1`: saves the return address and the caller’s s0 and s1, so the procedure may call others and may use s0, s1.\n- `addi s0, sp, 16`: s0 (= fp, the frame pointer) = S, the value sp had at entry: a fixed reference for the frame.\n- Epilogue: reloads ra, s1 and s0 **through s0**, frees the 16 bytes, returns to ra.\n```\naddress   content\nS - 4     ra                <- 12(sp) = -4(s0)\nS - 8     caller's s0       <-  8(sp) = -8(s0)\nS - 12    caller's s1       <-  4(sp) = -12(s0)\nS - 16    (not used)        <- sp, 0(sp)\n```\ns0 points at S (the top of the frame), sp at S - 16.\nThe word at S - 16 is unused: only 12 bytes are needed. The frame is 16 bytes anyway because the RISC-V calling convention keeps **sp aligned to 16 bytes** (the handout’s note).\n`lw s0, -8(s0)` must come last: it replaces s0 with the caller’s value, and any `lw …(s0)` after it would read from the caller’s frame instead of this one.\nThe attached program fills the body with `s1 = 4x, a0 = s1 - x` (a0 = 3x); main keeps 50 in s1 and still has it after the call: it prints 21 + 50 = 71.",
  "ans": "Saves ra, s0, s1 in a 16-byte frame (S-4, S-8, S-12; S-16 unused for 16-byte alignment), sets fp s0 = S, restores through s0 with s0 last, frees 16 bytes, returns.",
  "run": {
   "sim": "rv",
   "code": ".text\n.global main\nmain:\n    li s1, 50\n    li a0, 7\n    call triple\n    add a0, a0, s1        # s1 is still 50: prints 21 + 50 = 71\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall\n\ntriple:                   # a0 = x  ->  a0 = 3x\n    addi sp, sp, -16\n    sw ra, 12(sp)\n    sw s0, 8(sp)\n    sw s1, 4(sp)\n    addi s0, sp, 16\n    slli s1, a0, 2        # body: s1 = 4x\n    sub a0, s1, a0        #       a0 = 4x - x\n    lw ra, -4(s0)\n    lw s1, -12(s0)\n    lw s0, -8(s0)\n    addi sp, sp, 16\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-4",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 2,
  "like": "Lab test 4, 2024 · RISC-V d (what does this procedure skeleton do?)",
  "doc": "lab2",
  "p": 21,
  "topic": "a broken prologue",
  "q": "`addSquare(x)` should return x·x + x. main keeps 100 in s0 and expects it to survive the call:\n```\nmain:\n    li s0, 100\n    li a0, 4\n    call addSquare\n    add a0, a0, s0        # expects 20 + 100 = 120\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall\n\naddSquare:\n    addi sp, sp, -12\n    addi s0, sp, 12\n    sw ra, -4(s0)\n    sw s0, -8(s0)\n    sw s1, -12(s0)\n    mul s1, a0, a0\n    add a0, s1, a0\n    lw s1, -12(s0)\n    lw ra, -4(s0)\n    lw s0, -8(s0)\n    addi sp, sp, 12\n    ret\n```\nThe program prints `-2147483644` instead of `120`. Find the bug, explain the printed number (sp = 0x7FFFFFF0 when main starts), and fix the prologue.",
  "hints": [
   "Which value of s0 does `sw s0, -8(s0)` store?",
   "0x7FFFFFF0 = 2147483632. What happens when you add 20 to it in 32 bits?"
  ],
  "a": "**The bug:** s0 is overwritten (`addi s0, sp, 12`) **before** it is saved. `sw s0, -8(s0)` then stores the new s0, the frame address S = 0x7FFFFFF0, not main’s 100. The epilogue \"restores\" s0 = 0x7FFFFFF0 and main’s value is lost: s0 is callee-saved and the procedure broke the convention.\n**The number:** after the call a0 = 4·4 + 4 = 20 and s0 = 0x7FFFFFF0 = 2147483632. 20 + 2147483632 = 2147483652 > 2³¹ - 1, so it wraps around: 2147483652 - 2³² = **-2147483644**.\n**Fix:** save first, through sp, and only then move s0:\n```\naddSquare:\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)          # still main's s0\n    addi s0, sp, 12       # only now s0 = frame pointer\n    sw s1, -12(s0)\n    ...                   # the epilogue can stay as it was\n```\nThe fixed program (attached) prints **120**, and the simulator’s procedure check no longer reports \"s0 not preserved\".",
  "ans": "s0 is saved after it was overwritten, so main gets back 0x7FFFFFF0: 20 + 0x7FFFFFF0 wraps to -2147483644. Save s0 (sw s0, 4(sp)) before addi s0, sp, 12.",
  "run": {
   "sim": "rv",
   "code": ".text\n.global main\nmain:\n    li s0, 100            # main keeps something in s0\n    li a0, 4\n    call addSquare\n    add a0, a0, s0        # s0 = 100 again: prints 4*4 + 4 + 100 = 120\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall\n\naddSquare:                # a0 = x  ->  a0 = x*x + x\n    addi sp, sp, -12\n    sw ra, 8(sp)          # save through sp first ...\n    sw s0, 4(sp)          # ... so this is still the caller's s0\n    addi s0, sp, 12       # only now move s0\n    sw s1, -12(s0)\n    mul s1, a0, a0\n    add a0, s1, a0\n    lw s1, -12(s0)\n    lw ra, -4(s0)\n    lw s0, -8(s0)\n    addi sp, sp, 12\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-5",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 2,
  "like": "Lab test 1, 2024 · RISC-V d (what must change so the procedure returns correctly?)",
  "doc": "lab2",
  "p": 21,
  "topic": "nested call without saving ra",
  "q": "What does this program do? Explain step by step, then fix it.\n```\n0x00  main:  li a0, 5\n0x04         call f            # auipc + jalr: 8 bytes\n0x0C         li a7, 1\n0x10         ecall\n0x14         li a7, 10\n0x18         ecall\n0x1C  f:     addi a0, a0, 1\n0x20         call g            # auipc + jalr: 8 bytes\n0x28         slli a0, a0, 1\n0x2C         ret\n0x30  g:     addi a0, a0, 3\n0x34         ret\n```",
  "hints": [
   "What is in ra right after `call f`? And right after `call g`?",
   "In RISC-V the return address is in a register, not on the stack: what does the second call do to the first one?"
  ],
  "a": "- `call f` sets ra = 0x0C (the instruction after the call) and jumps to f.\n- f: a0 = 6. `call g` sets **ra = 0x28**: the return address into main is overwritten and lost.\n- g: a0 = 9, `ret` jumps to ra = 0x28. Correct so far.\n- f: a0 = 18, `ret` jumps to ra … which is still **0x28**, not 0x0C.\n- So it runs `slli a0, a0, 1; ret` again and again: a0 = 36, 72, 144, … (after 32 more doublings a0 is 0). The program **never returns to main** and never prints anything; the simulator stops it after 2 000 000 instructions (\"probably an endless loop\").\nIn x86 the same code works, because `call` pushes the return address on the stack, and each `ret` pops its own one. In RISC-V, a procedure that makes a call must save ra itself.\n**Fix** (in f):\n```\nf:\n    addi sp, sp, -4\n    sw ra, 0(sp)          # save the return address into main\n    addi a0, a0, 1\n    call g                # overwrites ra\n    slli a0, a0, 1\n    lw ra, 0(sp)          # get it back\n    addi sp, sp, 4\n    ret\n```\nNow main prints **18** ((5 + 1 + 3) · 2). (A full frame with a 16-byte aligned sp is the cleaner form; 4 bytes is enough to show the idea.)",
  "ans": "call g overwrites ra, so f’s ret jumps back to 0x28 forever (a0 doubles, nothing is printed); save ra on the stack in f, then it prints 18.",
  "run": {
   "sim": "rv",
   "code": ".text\n.global main\nmain:\n    li a0, 5\n    call f\n    li a7, 1              # prints 18\n    ecall\n    li a7, 10\n    ecall\n\nf:\n    addi sp, sp, -4\n    sw ra, 0(sp)          # save the return address into main\n    addi a0, a0, 1\n    call g                # overwrites ra\n    slli a0, a0, 1\n    lw ra, 0(sp)          # get it back\n    addi sp, sp, 4\n    ret\n\ng:\n    addi a0, a0, 3\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-6",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 2,
  "like": "Lab test 1, 2025 · RISC-V 0x00 (productNotFixedPoints, only s-registers)",
  "doc": "lab2",
  "p": 21,
  "topic": "array procedure using only s-registers",
  "q": "Write a RISC-V procedure `countFixedPoints` that receives the address of an integer array (a0) and its length n (a1), and returns in a0 how many elements are **fixed points**, that is v[i] = i (indexing from 0). For the extra values you need, use **only s-registers** (none of t0–t6), and respect the calling convention. Write a main that calls it for v = [0, 5, 2, 3, -1, 5].\nThen draw the stack at the moment it reaches its maximum depth.",
  "hints": [
   "You need an index i, a counter and the current element: three s-registers, plus s0 if you use a frame pointer. All of them must be saved first.",
   "Walk the array with the pointer a0 (+4 each step) while i goes 0, 1, 2, …"
  ],
  "a": "```\ncountFixedPoints:\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 20       # s0 = frame pointer (sp at entry)\n    li s1, 0              # s1 = i\n    li s2, 0              # s2 = count\ncfpLoop:\n    bge s1, a1, cfpDone   # i >= n: stop\n    lw s3, 0(a0)          # s3 = v[i]\n    bne s3, s1, cfpNext\n    addi s2, s2, 1        # v[i] == i\ncfpNext:\n    addi a0, a0, 4        # next element\n    addi s1, s1, 1\n    j cfpLoop\ncfpDone:\n    mv a0, s2\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n```\nFor v = [0, 5, 2, 3, -1, 5] the fixed points are v[0] = 0, v[2] = 2, v[3] = 3, v[5] = 5: the result is **4**. (n = 0 gives 0, and `bge` is a signed compare, so negative elements are fine.)\nStack at maximum depth (S = sp at entry; countFixedPoints calls nothing, so its own frame is the deepest point):\n```\naddress   content\nS - 4     ra (return address into main)\nS - 8     main's s0          <- s0 points at S\nS - 12    main's s1\nS - 16    main's s2\nS - 20    main's s3          <- sp\n```\nSaving ra is not required here (the procedure makes no call), but it does no harm; the 2025 official solutions always save it. Your drawing must match your own program.",
  "ans": "Loop with s1 = i, s2 = count, s3 = v[i], all saved in a 20-byte frame with ra and s0; result 4 for [0, 5, 2, 3, -1, 5].",
  "run": {
   "sim": "rv",
   "code": ".data\nv: .word 0, 5, 2, 3, -1, 5\nn: .word 6\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call countFixedPoints\n    li a7, 1              # print the result (expected 4)\n    ecall\n    li a7, 10\n    ecall\n\ncountFixedPoints:\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 20       # s0 = frame pointer (sp at entry)\n    li s1, 0              # s1 = i\n    li s2, 0              # s2 = count\ncfpLoop:\n    bge s1, a1, cfpDone   # i >= n: stop\n    lw s3, 0(a0)          # s3 = v[i]\n    bne s3, s1, cfpNext\n    addi s2, s2, 1        # v[i] == i\ncfpNext:\n    addi a0, a0, 4        # next element\n    addi s1, s1, 1\n    j cfpLoop\ncfpDone:\n    mv a0, s2\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-7",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 2,
  "like": "Lab test 3, 2025 · RISC-V 0x00 (sumEvenDigits)",
  "doc": "lab2",
  "p": 21,
  "topic": "digit procedure with an s-register",
  "q": "Write a RISC-V procedure `diffEvenOdd` that receives a natural number x (a0) and returns (sum of its even digits) - (sum of its odd digits). Example: 52871 → (2 + 8) - (5 + 7 + 1) = -3. Use **at least one register among s1–s11** for the extra values, and respect the calling convention. Then draw the stack at its maximum depth.",
  "hints": [
   "`rem t1, a0, t0` with t0 = 10 gives the last digit, `div a0, a0, t0` drops it; stop when a0 = 0.",
   "A digit is odd when `andi digit, digit, 1` is 1. Keep the running result in s1 (and save s1 first)."
  ],
  "a": "```\ndiffEvenOdd:\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    sw s1, 0(sp)\n    addi s0, sp, 12       # s0 = frame pointer\n    li s1, 0              # s1 = result\n    li t0, 10\ndeoLoop:\n    beqz a0, deoDone\n    rem t1, a0, t0        # t1 = last digit\n    div a0, a0, t0        # drop it\n    andi t2, t1, 1        # t2 = 1 if the digit is odd\n    bnez t2, deoOdd\n    add s1, s1, t1        # even digit: add it\n    j deoLoop\ndeoOdd:\n    sub s1, s1, t1        # odd digit: subtract it\n    j deoLoop\ndeoDone:\n    mv a0, s1\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n```\nChecks: 52871 → **-3**, 2468 → 20, 13579 → -25, 100 → 0 + 0 - 1 = -1, 0 → 0 (the loop does not run).\nStack at maximum depth (S = sp at entry; no calls inside, so this is the deepest point):\n```\naddress   content\nS - 4     ra (return address into main)\nS - 8     main's s0          <- s0 points at S\nS - 12    main's s1          <- sp\n```\nThe constant 10 and the digits are short-lived, so t-registers are fine for them; the result lives in s1, which is why s1 is saved.",
  "ans": "Digit loop with rem/div by 10, s1 += even digit, s1 -= odd digit; 52871 → -3; frame: ra, s0, s1 (12 bytes).",
  "run": {
   "sim": "rv",
   "code": ".text\n.global main\nmain:\n    li a0, 52871\n    call diffEvenOdd\n    li a7, 1              # print the result (expected -3)\n    ecall\n    li a7, 10\n    ecall\n\ndiffEvenOdd:\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    sw s1, 0(sp)\n    addi s0, sp, 12       # s0 = frame pointer\n    li s1, 0              # s1 = result\n    li t0, 10\ndeoLoop:\n    beqz a0, deoDone\n    rem t1, a0, t0        # t1 = last digit\n    div a0, a0, t0        # drop it\n    andi t2, t1, 1        # t2 = 1 if the digit is odd\n    bnez t2, deoOdd\n    add s1, s1, t1        # even digit: add it\n    j deoLoop\ndeoOdd:\n    sub s1, s1, t1        # odd digit: subtract it\n    j deoLoop\ndeoDone:\n    mv a0, s1\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-8",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 2,
  "like": "Lab test 1, 2025 · RISC-V 0x00 (array procedure with s-registers) and its stack drawing",
  "doc": "lab2",
  "p": 21,
  "topic": "array procedure, no ra needed",
  "q": "Write a procedure `alternatingSum` that receives the address of an integer array (a0) and its length n (a1) and returns v[0] - v[1] + v[2] - v[3] + … in a0. Keep the sum, the sign and the number of elements left in **s-registers**. Does this procedure need to save ra? Draw the stack at its maximum depth. Test: v = [10, 4, 7, -2, 1] → 16.",
  "hints": [
   "Keep a sign register that is +1 or -1 and flip it with `sub s2, x0, s2`.",
   "ra must be saved only by a procedure that itself calls another one."
  ],
  "a": "```\nalternatingSum:\n    addi sp, sp, -16\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 16       # s0 = frame pointer\n    li s1, 0              # s1 = sum\n    li s2, 1              # s2 = sign: +1, -1, +1, ...\n    mv s3, a1             # s3 = elements left\naltLoop:\n    beqz s3, altDone\n    lw t0, 0(a0)          # t0 = v[i]\n    mul t0, t0, s2        # +v[i] or -v[i]\n    add s1, s1, t0\n    sub s2, x0, s2        # flip the sign\n    addi a0, a0, 4\n    addi s3, s3, -1\n    j altLoop\naltDone:\n    mv a0, s1\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    addi sp, sp, 16\n    ret\n```\n10 - 4 + 7 - (-2) + 1 = **16**; n = 1 gives v[0], n = 0 gives 0.\n**ra is not saved**: alternatingSum calls nothing, so ra keeps the return address into main the whole time. It must save s0 (frame pointer) and s1–s3, because they are callee-saved.\nStack at maximum depth (S = sp at entry):\n```\naddress   content\nS - 4     main's s0          <- s0 points at S\nS - 8     main's s1\nS - 12    main's s2\nS - 16    main's s3          <- sp\n```\n16 bytes: the frame also keeps sp aligned to 16.",
  "ans": "Sum with a ±1 sign in s2, saved s0–s3 (16 bytes); ra need not be saved (leaf); result 16.",
  "run": {
   "sim": "rv",
   "code": ".data\nv: .word 10, 4, 7, -2, 1\nn: .word 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call alternatingSum\n    li a7, 1              # print the result (expected 16)\n    ecall\n    li a7, 10\n    ecall\n\nalternatingSum:\n    addi sp, sp, -16\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 16       # s0 = frame pointer\n    li s1, 0              # s1 = sum\n    li s2, 1              # s2 = sign: +1, -1, +1, ...\n    mv s3, a1             # s3 = elements left\naltLoop:\n    beqz s3, altDone\n    lw t0, 0(a0)          # t0 = v[i]\n    mul t0, t0, s2        # +v[i] or -v[i]\n    add s1, s1, t0\n    sub s2, x0, s2        # flip the sign\n    addi a0, a0, 4\n    addi s3, s3, -1\n    j altLoop\naltDone:\n    mv a0, s1\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    addi sp, sp, 16\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-9",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 2,
  "like": "Lab test 3, 2025 · RISC-V 0x00 (draw the stack at its maximum depth)",
  "doc": "lab2",
  "p": 22,
  "topic": "stack drawing for a nested call",
  "q": "sp = 0x7FFFFFF0 and s0 = 0 when main starts. Draw the stack (address and content of every word) at the moment it reaches its maximum depth, and give sp and s0 at that moment.\n```\n0x00  main:  li s1, 11\n0x04         li s2, 22\n0x08         li a0, 4\n0x0C         call f              # auipc + jalr: 8 bytes\n0x14         li a7, 1\n0x18         ecall\n0x1C         li a7, 10\n0x20         ecall\n0x24  f:     addi sp, sp, -12\n0x28         sw ra, 8(sp)\n0x2C         sw s0, 4(sp)\n0x30         sw s1, 0(sp)\n0x34         addi s0, sp, 12\n0x38         mv s1, a0\n0x3C         call g              # auipc + jalr: 8 bytes\n0x44         add a0, a0, s1\n0x48         addi a0, a0, 1\n0x4C         lw s1, 0(sp)\n0x50         lw s0, 4(sp)\n0x54         lw ra, 8(sp)\n0x58         addi sp, sp, 12\n0x5C         ret\n0x60  g:     addi sp, sp, -4\n0x64         sw s2, 0(sp)\n0x68         mul s2, a0, a0\n0x6C         mv a0, s2\n0x70         lw s2, 0(sp)\n0x74         addi sp, sp, 4\n0x78         ret\n```\nWhat does the program print?",
  "hints": [
   "The deepest point is inside g, after its `sw s2`.",
   "`call` puts in ra the address right after the 8-byte call."
  ],
  "a": "main calls f with sp = 0x7FFFFFF0; f takes 12 bytes, then calls g, which takes 4 more. At 0x68 (inside g):\n```\naddress      content\n0x7FFFFFEC   0x14   ra: return address into main (saved by f)\n0x7FFFFFE8   0      main's s0 (saved by f)\n0x7FFFFFE4   11     main's s1 (saved by f)\n0x7FFFFFE0   22     main's s2 (saved by g)   <- sp\n```\nsp = **0x7FFFFFE0**, s0 = **0x7FFFFFF0** (f set it to its entry sp; g does not touch s0). ra = 0x44 at this moment, but that value is in the register only: g is a leaf, so it does not save ra.\nf(4) = g(4) + 4 + 1 = 16 + 5, so the program prints **21**. s1 = 11 and s2 = 22 are back in main afterwards. (Check it in the simulator with a breakpoint on the `mul` in g and look at memory from sp.)",
  "ans": "0x7FFFFFEC: 0x14 (ra), 0x7FFFFFE8: 0 (s0), 0x7FFFFFE4: 11 (s1), 0x7FFFFFE0: 22 (s2); sp = 0x7FFFFFE0, s0 = 0x7FFFFFF0; prints 21.",
  "run": {
   "sim": "rv",
   "code": ".text\n.global main\nmain:\n    li s1, 11\n    li s2, 22\n    li a0, 4\n    call f\n    li a7, 1              # prints f(4) = 4*4 + 4 + 1 = 21\n    ecall\n    li a7, 10\n    ecall\n\nf:                        # f(x) = g(x) + x + 1\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    sw s1, 0(sp)\n    addi s0, sp, 12\n    mv s1, a0             # keep x across the call\n    call g\n    add a0, a0, s1\n    addi a0, a0, 1\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n\ng:                        # g(x) = x*x, a leaf that uses s2\n    addi sp, sp, -4\n    sw s2, 0(sp)\n    mul s2, a0, a0\n    mv a0, s2\n    lw s2, 0(sp)\n    addi sp, sp, 4\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-10",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 2,
  "like": "Lab test 3, 2024 · RISC-V d (prologue and epilogue with a frame pointer)",
  "doc": "lab2",
  "p": 21,
  "topic": "writing the prologue and epilogue",
  "q": "Below is the body of `maxAbs(v, n)`, which returns the largest absolute value in the array (0 if n = 0). It calls `absVal(x)`, a leaf that returns |x| and uses only a0.\n```\n    mv s2, a0\n    mv s3, a1\n    li s4, 0\nmaLoop:\n    beqz s3, maDone\n    lw a0, 0(s2)\n    call absVal\n    ble a0, s4, maNext\n    mv s4, a0\nmaNext:\n    addi s2, s2, 4\n    addi s3, s3, -1\n    j maLoop\nmaDone:\n    mv a0, s4\n```\nWhich registers must maxAbs save? Write its prologue and epilogue, with s0 as frame pointer (s0 = sp at entry), restoring through s0. How big is the frame?",
  "hints": [
   "Look for s-registers written by the body, and for a `call`.",
   "One word per saved register; restore s0 last."
  ],
  "a": "- **ra**: the body makes a `call`, which overwrites ra.\n- **s2, s3, s4**: written by the body; callee-saved.\n- **s0**: we use it as frame pointer.\nThat is 5 words = **20 bytes**. (For strict 16-byte alignment you would reserve 32; 20 works in the lab and in the simulator.)\n```\nmaxAbs:\n    addi sp, sp, -20      # prologue\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s2, 8(sp)\n    sw s3, 4(sp)\n    sw s4, 0(sp)\n    addi s0, sp, 20       # s0 = sp at entry\n    # ... body ...\n    lw s4, -20(s0)        # epilogue: same cells, seen from s0\n    lw s3, -16(s0)\n    lw s2, -12(s0)\n    lw ra, -4(s0)\n    lw s0, -8(s0)         # last: after it, s0 no longer points at this frame\n    addi sp, sp, 20\n    ret\n```\nNote that the values that must survive `call absVal` (pointer, counter, best so far) are exactly the ones the body keeps in s-registers. For v = [3, -8, 5, 7, -2] the attached program prints **8**.",
  "ans": "Save ra, s0, s2, s3, s4 (20 bytes); sw at 16, 12, 8, 4, 0(sp); s0 = sp + 20; restore at -4, -12, -16, -20(s0) and s0 from -8(s0) last.",
  "run": {
   "sim": "rv",
   "code": ".data\nv: .word 3, -8, 5, 7, -2\nn: .word 5\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call maxAbs\n    li a7, 1              # prints 8\n    ecall\n    li a7, 10\n    ecall\n\nabsVal:                   # a0 = x  ->  a0 = |x|  (leaf, no frame)\n    bgez a0, absEnd\n    sub a0, x0, a0\nabsEnd:\n    ret\n\nmaxAbs:                   # a0 = &v, a1 = n  ->  a0 = max |v[i]| (0 if n = 0)\n    addi sp, sp, -20      # prologue: 5 registers\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s2, 8(sp)\n    sw s3, 4(sp)\n    sw s4, 0(sp)\n    addi s0, sp, 20       # s0 = frame pointer\n    mv s2, a0             # body (given)\n    mv s3, a1\n    li s4, 0\nmaLoop:\n    beqz s3, maDone\n    lw a0, 0(s2)\n    call absVal\n    ble a0, s4, maNext\n    mv s4, a0\nmaNext:\n    addi s2, s2, 4\n    addi s3, s3, -1\n    j maLoop\nmaDone:\n    mv a0, s4\n    lw s4, -20(s0)        # epilogue: restore through s0, s0 last\n    lw s3, -16(s0)\n    lw s2, -12(s0)\n    lw ra, -4(s0)\n    lw s0, -8(s0)\n    addi sp, sp, 20\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-11",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 3,
  "like": "Lab test 4, 2025 · RISC-V 0x00 + stack drawing, with recursion",
  "doc": "lab2",
  "p": 22,
  "topic": "recursive procedure and its stack",
  "q": "Write a **recursive** procedure `powRec(b, e)` (a0 = b, a1 = e ≥ 0) that returns bᵉ, using b⁰ = 1 and bᵉ = b · bᵉ⁻¹. Values needed after the recursive call must be kept in s-registers, and the calling convention must be respected.\nThen, for main calling `powRec(3, 2)` with sp = 0x7FFFFFF0, s0 = s1 = 0, and the return address into main = 0x10, draw the stack at its maximum depth (address and content).",
  "hints": [
   "After the recursive call you still need b: copy it into s1 before the call. Each call saves ra, s0 and s1.",
   "powRec(3, 2) calls powRec(3, 1), which calls powRec(3, 0): three frames are on the stack at the deepest point."
  ],
  "a": "```\npowRec:                   # a0 = b, a1 = e >= 0  ->  a0 = b^e\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    sw s1, 0(sp)\n    addi s0, sp, 12       # s0 = frame pointer\n    mv s1, a0             # s1 = b, needed after the recursive call\n    bnez a1, powStep\n    li a0, 1              # b^0 = 1\n    j powEnd\npowStep:\n    addi a1, a1, -1\n    call powRec           # a0 = b^(e-1)  (a0 is still b)\n    mul a0, a0, s1        # b^e = b^(e-1) * b\npowEnd:\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n```\nIn the attached program `call powRec` inside powRec is at 0x48 (auipc) / 0x4C (jalr), so the return address into powRec is **0x50**. Each call has a 12-byte frame: ra, s0, s1. The deepest point is in powRec(3, 0), at `powEnd`:\n```\naddress      content\n0x7FFFFFEC   0x10         ra into main          } powRec(3, 2)\n0x7FFFFFE8   0            main's s0             }   s0 = 0x7FFFFFF0\n0x7FFFFFE4   0            main's s1             }\n0x7FFFFFE0   0x50         ra into powRec        } powRec(3, 1)\n0x7FFFFFDC   0x7FFFFFF0   s0 of powRec(3, 2)    }   s0 = 0x7FFFFFE4\n0x7FFFFFD8   3            s1 = b                }\n0x7FFFFFD4   0x50         ra into powRec        } powRec(3, 0)\n0x7FFFFFD0   0x7FFFFFE4   s0 of powRec(3, 1)    }   s0 = 0x7FFFFFD8\n0x7FFFFFCC   3            s1 = b                }   <- sp\n```\n36 bytes = 3 frames × 12. Then the calls return: 1 → 1·3 = 3 → 3·3 = **9**. Other checks: powRec(2, 10) = 1024, powRec(-2, 3) = -8, powRec(5, 0) = 1.",
  "ans": "Recursive with ra, s0, s1 (= b) saved per call; 3² = 9; max depth 3 frames × 12 = 36 bytes, sp = 0x7FFFFFCC.",
  "run": {
   "sim": "rv",
   "code": ".text\n.global main\nmain:\n    li a0, 3              # b = 3\n    li a1, 2              # e = 2\n    call powRec\n    li a7, 1              # print the result (expected 9)\n    ecall\n    li a7, 10\n    ecall\n\npowRec:                   # a0 = b, a1 = e >= 0  ->  a0 = b^e\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    sw s1, 0(sp)\n    addi s0, sp, 12       # s0 = frame pointer\n    mv s1, a0             # s1 = b, needed after the recursive call\n    bnez a1, powStep\n    li a0, 1              # b^0 = 1\n    j powEnd\npowStep:\n    addi a1, a1, -1\n    call powRec           # a0 = b^(e-1)  (a0 is still b)\n    mul a0, a0, s1        # b^e = b^(e-1) * b\npowEnd:\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-12",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 3,
  "like": "Lab test 1, 2025 · RISC-V 0x00 + stack drawing, with a nested call",
  "doc": "lab2",
  "p": 22,
  "topic": "procedure that calls another procedure",
  "q": "Write two procedures:\n- `isPrime(x)`: returns 1 in a0 if x is prime, 0 otherwise (x < 2 is not prime). It calls nothing.\n- `countPrimes(v, n)`: returns how many of the n elements of the array v are prime. It **must call** isPrime for every element.\nRespect the calling convention: whatever must survive a call goes in s-registers that you save and restore. Test with v = [7, 1, 9, 2, 13, 0, 21, 29]. Then draw the stack at its maximum depth.",
  "hints": [
   "isPrime: try divisors d = 2, 3, … while d·d ≤ x; it can use only t-registers and needs no frame.",
   "countPrimes: the pointer, the number of elements left and the count must survive `call isPrime`, so they go in s1, s2, s3; and ra must be saved."
  ],
  "a": "```\nisPrime:                  # a0 = x  ->  a0 = 1 if x is prime, else 0 (leaf: t-registers only, no frame)\n    li t0, 2\n    blt a0, t0, ipNo      # 0, 1 and negatives are not prime\nipLoop:\n    mul t1, t0, t0\n    bgt t1, a0, ipYes     # d*d > x: no divisor found\n    rem t1, a0, t0\n    beqz t1, ipNo         # d divides x\n    addi t0, t0, 1\n    j ipLoop\nipYes:\n    li a0, 1\n    ret\nipNo:\n    li a0, 0\n    ret\n\ncountPrimes:              # a0 = &v, a1 = n  ->  a0 = how many v[i] are prime\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 20       # s0 = frame pointer\n    mv s1, a0             # s1 = pointer into v   (must survive the calls)\n    mv s2, a1             # s2 = elements left\n    li s3, 0              # s3 = count\ncpLoop:\n    beqz s2, cpDone\n    lw a0, 0(s1)\n    call isPrime          # destroys ra, t0, t1, a0\n    add s3, s3, a0\n    addi s1, s1, 4\n    addi s2, s2, -1\n    j cpLoop\ncpDone:\n    mv a0, s3\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n```\nThe primes in v are 7, 2, 13, 29: the result is **4**. (isPrime(1) = isPrime(0) = 0, isPrime(9) = isPrime(21) = 0; n = 0 gives 0.)\nWhy not keep the pointer in t1? isPrime uses t0 and t1, so after the call it would be destroyed (caller-saved). s1–s3 are guaranteed to survive.\nStack at maximum depth (S = sp when countPrimes is entered; isPrime has no frame, so the deepest point is the same inside isPrime):\n```\naddress   content\nS - 4     ra (return address into main)\nS - 8     main's s0          <- s0 points at S\nS - 12    main's s1\nS - 16    main's s2\nS - 20    main's s3          <- sp\n```\nWhile isPrime runs, ra holds the return address into countPrimes; it is not on the stack because isPrime makes no call.",
  "ans": "isPrime as a frameless leaf (t-registers); countPrimes keeps pointer, count left and result in s1–s3, saves ra, s0–s3 (20 bytes); result 4.",
  "run": {
   "sim": "rv",
   "code": ".data\nv: .word 7, 1, 9, 2, 13, 0, 21, 29\nn: .word 8\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call countPrimes\n    li a7, 1              # print the result (expected 4)\n    ecall\n    li a7, 10\n    ecall\n\nisPrime:                  # a0 = x  ->  a0 = 1 if x is prime, else 0 (leaf: t-registers only, no frame)\n    li t0, 2\n    blt a0, t0, ipNo      # 0, 1 and negatives are not prime\nipLoop:\n    mul t1, t0, t0\n    bgt t1, a0, ipYes     # d*d > x: no divisor found\n    rem t1, a0, t0\n    beqz t1, ipNo         # d divides x\n    addi t0, t0, 1\n    j ipLoop\nipYes:\n    li a0, 1\n    ret\nipNo:\n    li a0, 0\n    ret\n\ncountPrimes:              # a0 = &v, a1 = n  ->  a0 = how many v[i] are prime\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 20       # s0 = frame pointer\n    mv s1, a0             # s1 = pointer into v   (must survive the calls)\n    mv s2, a1             # s2 = elements left\n    li s3, 0              # s3 = count\ncpLoop:\n    beqz s2, cpDone\n    lw a0, 0(s1)\n    call isPrime          # destroys ra, t0, t1, a0\n    add s3, s3, a0\n    addi s1, s1, 4\n    addi s2, s2, -1\n    j cpLoop\ncpDone:\n    mv a0, s3\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n"
  }
 },
 {
  "id": "c-rv-proc-13",
  "set": "coloc",
  "ch": "rv-proc",
  "lvl": 3,
  "like": "Lab test 3, 2025 · RISC-V part II, 0x00 (s-registers survive calls, t-registers do not)",
  "doc": "lab2",
  "p": 9,
  "topic": "loop state in t-registers across a call",
  "q": "`sumSquares(v, n)` should return v[0]² + … + v[n-1]². Its prologue and epilogue are correct (ra, s0 and s1 are saved). With v = [1, 2, 3], n = 3 it returns **1** instead of 14. Why? Trace it, then fix it.\n```\nsquare:                   # a0 = x -> a0 = x*x\n    mul t0, a0, a0\n    mv a0, t0\n    ret\n\nsumSquares:\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    sw s1, 0(sp)\n    addi s0, sp, 12\n    li s1, 0              # s1 = sum\n    mv t1, a0             # t1 = pointer\n    mv t0, a1             # t0 = elements left\nssLoop:\n    beqz t0, ssDone\n    lw a0, 0(t1)\n    call square\n    add s1, s1, a0\n    addi t1, t1, 4\n    addi t0, t0, -1\n    j ssLoop\nssDone:\n    mv a0, s1\n    lw s1, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n```",
  "hints": [
   "Which registers does square change?",
   "Trace t0 through the first iteration."
  ],
  "a": "The loop counter lives in **t0**, a caller-saved register, and square uses t0 for its own result.\n- Iteration 1: t0 = 3, a0 = v[0] = 1. `call square`: t0 = 1·1 = 1, a0 = 1. s1 = 1. Then `addi t0, t0, -1` → t0 = **0**.\n- `beqz t0` exits: the result is **1**. Two elements were never added.\nWith other data it is worse: for v = [2, 5, 7] the counter becomes 4 - 1 = 3 after the first element, then 25 - 1 = 24, so the loop reads far past the array and never stops (the simulator stops it as an endless loop). square is not wrong: it may use t0. The caller is wrong to expect t0 to survive a call.\n**Fix:** keep the loop state in s-registers and save them:\n```\nsumSquares:\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 20\n    li s1, 0              # sum\n    mv s2, a0             # pointer       (survives the call)\n    mv s3, a1             # elements left (survives the call)\nssLoop:\n    beqz s3, ssDone\n    lw a0, 0(s2)\n    call square\n    add s1, s1, a0\n    addi s2, s2, 4\n    addi s3, s3, -1\n    j ssLoop\nssDone:\n    mv a0, s1\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n```\nNow it returns 1 + 4 + 9 = **14**. (The other fix, saving t0 and t1 on the stack around every call, also works but is longer.)",
  "ans": "square overwrites t0 (caller-saved), so the counter becomes 1 - 1 = 0 after the first element: result 1. Keep pointer and counter in saved s-registers → 14.",
  "run": {
   "sim": "rv",
   "code": ".data\nv: .word 1, 2, 3\nn: .word 3\n.text\n.global main\nmain:\n    la a0, v\n    lw a1, n\n    call sumSquares\n    li a7, 1              # prints 14\n    ecall\n    li a7, 10\n    ecall\n\nsquare:                   # a0 = x  ->  a0 = x*x\n    mul t0, a0, a0\n    mv a0, t0\n    ret\n\nsumSquares:               # a0 = &v, a1 = n  ->  a0 = v[0]^2 + ... + v[n-1]^2\n    addi sp, sp, -20\n    sw ra, 16(sp)\n    sw s0, 12(sp)\n    sw s1, 8(sp)\n    sw s2, 4(sp)\n    sw s3, 0(sp)\n    addi s0, sp, 20\n    li s1, 0              # s1 = sum\n    mv s2, a0             # s2 = pointer      (s-register: survives the call)\n    mv s3, a1             # s3 = elements left (s-register: survives the call)\nssLoop:\n    beqz s3, ssDone\n    lw a0, 0(s2)\n    call square\n    add s1, s1, a0\n    addi s2, s2, 4\n    addi s3, s3, -1\n    j ssLoop\nssDone:\n    mv a0, s1\n    lw s3, 0(sp)\n    lw s2, 4(sp)\n    lw s1, 8(sp)\n    lw s0, 12(sp)\n    lw ra, 16(sp)\n    addi sp, sp, 20\n    ret\n"
  }
 }
]);
