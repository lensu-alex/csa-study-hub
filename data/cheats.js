// Cheat sheet: x86 lab instructions, syntax, gdb, conventions, and the key formulas/facts of the theory lectures.
// window.CSA_CMDS = [ [what, meaning, docId, page, kind] ]
//   page  = PDF page for labs, slide number for lectures
//   kind  omitted = instruction, "s" = syntax/directive, "f" = formula, "n" = fact/number, "g" = gdb command
window.CSA_CMDS = [
  // ---------- program structure and syntax (lab 0x00) ----------
  [".data", "Section with the variables (declared as name: .type value)", "lab0", 11, "s"],
  [".text", "Section with the code (instructions)", "lab0", 11, "s"],
  [".global main", "Makes the label main visible to the linker: the program starts at main", "lab0", 11, "s"],
  ["%eax", "A register is written with % in AT&T syntax", "lab0", 10, "s"],
  ["$4", "A constant (immediate) is written with $; $x is the ADDRESS of variable x", "lab0", 10, "s"],
  ["b / w / l suffix", "Operand size: byte (8 bits), word (16), long (32); required when no register gives the size (movl $5, x)", "lab0", 12, "s"],
  ["# or //", "Comment until the end of the line (the lab also writes ;// )", "lab1", 4, "s"],
  [".byte", "1-byte integer(s), e.g. b: .byte 's', 't', 0", "lab0", 11, "s"],
  [".word", "2-byte (16-bit) integer(s)", "lab0", 11, "s"],
  [".long", "4-byte (32-bit) integer(s); a list makes an array: v: .long 10, 20, 30", "lab0", 11, "s"],
  [".float / .single", "4-byte IEEE 754 single-precision real number", "lab0", 11, "s"],
  [".double", "8-byte IEEE 754 double-precision real number", "lab1", 19, "s"],
  [".ascii \"text\"", "Characters only, no terminator (length = number of characters)", "lab0", 11, "s"],
  [".asciz \"text\"", "Characters plus a 0 byte at the end (length + 1 bytes)", "lab0", 11, "s"],
  [".space n", "Reserves n bytes set to 0 (for results computed later)", "lab0", 11, "s"],
  ["(%eax)", "Memory at the address in %eax", "lab0", 10, "s"],
  ["16(%eax, %edx, 4)", "Memory at %eax + 4·%edx + 16 (scale 1, 2, 4 or 8)", "lab0", 10, "s"],
  ["a(b, c, d)", "General address form: b + c·d + a; array element i = (%edi, %ecx, 4) for .long", "lab0", 26, "s"],
  ["gcc -m32 prog.s -o prog", "Assemble and link a 32-bit program (rename .asm to .s if gcc rejects the file)", "lab0", 14, "s"],
  ["-no-pie", "gcc flag: fixed addresses, removes the DT_TEXTREL / PIE warnings", "lab0", 14, "s"],
  ["-lm", "gcc flag: link the math library (logf, sqrtf, expf)", "lab1", 19, "s"],
  ["__asm__ ( \"…\" )", "Inline assembly inside a C file", "lab0", 29, "s"],

  // ---------- registers and flags ----------
  ["%eax %ebx %ecx %edx", "General registers: accumulator, base, counter, data (32 bits each)", "lab0", 9, "n"],
  ["%esi %edi", "Source index and destination index (arrays, strings)", "lab0", 9, "n"],
  ["%esp %ebp", "Stack pointer (top of the stack) and base pointer (base of the current frame)", "lab0", 9, "n"],
  ["%ax %ah %al", "Low 16 bits of %eax; its high byte (bits 8–15) and low byte (bits 0–7)", "lab0", 9, "n"],
  ["%eip", "Instruction pointer: address of the next instruction (saved by call)", "lab1", 5, "n"],
  ["CF", "Carry flag: unsigned result did not fit (carry or borrow)", "lab0", 10, "n"],
  ["ZF", "Zero flag: the result was 0", "lab0", 10, "n"],
  ["SF", "Sign flag: the top bit of the result is 1 (negative)", "lab0", 10, "n"],
  ["OF", "Overflow flag: the signed result did not fit", "lab0", 10, "n"],
  ["PF", "Parity flag: even number of 1 bits in the low byte of the result", "lab0", 10, "n"],
  ["little endian", "x86 stores the lowest byte first: .long 0x12345678 is 78 56 34 12 in memory", "lab0", 11, "n"],

  // ---------- data movement ----------
  ["mov src, dst", "dst = src; at most one memory operand; destination never a constant", "lab0", 12],
  ["movl $x, %eax", "Puts the address of x in %eax (a pointer)", "lab0", 17],
  ["lea src, dst", "dst = address of src (no memory read): lea v, %edi; lea 4(%eax,%ebx,2), %ecx", "lab0", 26],
  ["movzwl / movzbl", "Load a word/byte into a 32-bit register, filling with zeros", "lab0", 26],

  // ---------- arithmetic ----------
  ["add s, d", "d = d + s", "lab0", 18],
  ["sub s, d", "d = d − s (second minus first)", "lab0", 18],
  ["inc d / dec d", "d = d + 1 / d − 1 (CF unchanged); incl n for a variable", "lab0", 25],
  ["neg d", "d = −d (two's complement)", "lab0", 18],
  ["mul op", "edx:eax = eax × op (unsigned); op is a register or memory, never a constant", "lab0", 18],
  ["imul op", "edx:eax = eax × op (signed); also imull src, dst (32-bit result)", "lab0", 18],
  ["div op", "eax = edx:eax / op, edx = remainder (unsigned); clear edx first", "lab0", 18],
  ["idiv op", "Signed division of edx:eax by op; quotient in eax, remainder in edx", "lab0", 18],
  ["cltd (cdq)", "edx = sign extension of eax (all 0s or all 1s); use before idiv", "lab0", 18],
  ["SIGFPE", "Division by 0, or a quotient that does not fit in 32 bits (edx not cleared)", "lab0", 18, "n"],

  // ---------- logic and shifts ----------
  ["not d", "d = ~d (flip every bit)", "lab0", 19],
  ["and s, d", "d = d & s (keep the bits where s has 1s: masks)", "lab0", 19],
  ["or s, d", "d = d | s (set bits)", "lab0", 19],
  ["xor s, d", "d = d ^ s; xorl %eax, %eax sets eax to 0", "lab0", 19],
  ["test s, d", "Computes d & s, sets the flags, discards the result", "lab0", 19],
  ["shl k, d / sal k, d", "Shift left k bits: d × 2^k", "lab0", 20],
  ["shr k, d", "Logical shift right: zeros enter, unsigned d / 2^k", "lab0", 20],
  ["sar k, d", "Arithmetic shift right: sign bit is copied, signed d / 2^k", "lab0", 20],

  // ---------- jumps and loops ----------
  ["jmp et", "Always jump to label et", "lab0", 21],
  ["cmp a, b", "Computes b − a, sets the flags, discards the result; then jcc compares b with a", "lab0", 22],
  ["je / jne", "Jump if equal / not equal (jz / jnz: ZF set / clear)", "lab0", 22],
  ["jl / jle / jg / jge", "Signed comparisons: less, less or equal, greater, greater or equal", "lab0", 22],
  ["jb / jbe / ja / jae", "Unsigned comparisons: below, below or equal, above, above or equal", "lab0", 22],
  ["jc / jnc / jo / jno / js / jns", "Jump on a single flag: carry, overflow, sign", "lab0", 22],
  ["loop et", "ecx = ecx − 1; jump to et if ecx ≠ 0 (body runs ecx times; ecx = 0 means 2^32 times)", "lab0", 24],
  ["jecxz et", "Jump if ecx = 0 (guard before a loop)", "lab0", 24],

  // ---------- system calls ----------
  ["int $0x80", "System call: number in eax, arguments in ebx, ecx, edx; result in eax", "lab0", 12],
  ["eax = 1 (exit)", "ebx = exit code: movl $1, %eax; xorl %ebx, %ebx; int $0x80", "lab0", 13, "n"],
  ["eax = 4 (write)", "ebx = 1 (stdout), ecx = address of text ($msg), edx = length in bytes", "lab0", 17, "n"],
  ["eax = 3 (read)", "ebx = 0 (stdin), ecx = buffer address, edx = max bytes; eax = bytes read", "lab0", 30, "n"],

  // ---------- stack and procedures (lab 0x01) ----------
  ["push op", "esp = esp − 4, then store op at (%esp); only words and longs", "lab1", 2],
  ["pop op", "Copy (%esp) into op, then esp = esp + 4", "lab1", 2],
  ["LIFO", "Last In, First Out: the stack grows down, toward lower addresses", "lab1", 2, "n"],
  ["0(%esp)", "The value on top of the stack; 4(%esp) is the one below it", "lab1", 3, "s"],
  ["call proc", "Push the return address (eip), jump to proc", "lab1", 5],
  ["ret", "Pop the return address and jump to it", "lab1", 5],
  ["pushl %ebp; movl %esp, %ebp", "Prologue: build the stack frame", "lab1", 7, "s"],
  ["popl %ebp; ret", "Epilogue: restore the caller's frame and return (leave = movl %ebp, %esp; popl %ebp)", "lab1", 7, "s"],
  ["8(%ebp), 12(%ebp), 16(%ebp)", "First, second, third argument (4(%ebp) = return address, 0(%ebp) = old ebp)", "lab1", 8, "n"],
  ["cdecl: arguments", "Pushed right to left (last argument first); the caller removes them: addl $4k, %esp", "lab1", 5, "n"],
  ["callee-saved", "ebx, esi, edi, ebp, esp: a procedure must restore them", "lab1", 9, "n"],
  ["caller-saved", "eax, ecx, edx: may be changed by any call, printf and scanf included (save them yourself)", "lab1", 9, "n"],
  ["return value", "In eax (then ecx, edx); floats in st(0) (FPU) or xmm0 (SSE)", "lab1", 11, "n"],

  // ---------- printf / scanf ----------
  ["call printf", "pushl values right to left, pushl $fmt last; call printf; addl $4k, %esp", "lab1", 12],
  ["%d %ld %hu %s", "printf formats: int, long, unsigned short, string (pass its address)", "lab1", 12, "s"],
  ["call scanf", "Push ADDRESSES ($x), then $fmt: scanf(\"%ld\", &x)", "lab1", 14],
  ["call fflush", "pushl $0; call fflush; popl %ebx: print the buffered printf output", "lab1", 13],
  ["%f in printf", "Always takes a double (8 bytes): cvtss2sd, subl $12, %esp, movsd %xmm0, 4(%esp)", "lab1", 21, "n"],

  // ---------- floating point ----------
  ["st(0) … st(7)", "The 8 FPU registers, used as a stack (st(0) = top)", "lab1", 19, "n"],
  ["flds mem / fldl mem", "Push a float / a double onto the FPU stack", "lab1", 19],
  ["fildl mem", "Push a .long integer onto the FPU stack (converted)", "lab1", 19],
  ["fstps mem / fstpl mem", "Store st(0) as float / double and pop", "lab1", 19],
  ["fistpl mem", "Store st(0) as a rounded integer and pop", "lab1", 19],
  ["fadds / fmuls / fdivs mem", "st(0) = st(0) op float in memory", "lab1", 19],
  ["faddp / fmulp", "st(1) = st(1) op st(0), then pop", "lab1", 19],
  ["fldz / fld1 / fldpi", "Push 0.0, 1.0, π", "lab1", 19],
  ["%xmm0 … %xmm7", "SSE registers (128 bits; the lab uses one float in the low 32 bits)", "lab1", 20, "n"],
  ["movss src, dst", "Move a scalar float (movsd: a double)", "lab1", 20],
  ["addss / subss / mulss / divss", "dst = dst op src (floats)", "lab1", 20],
  ["sqrtss src, dst", "dst = √src", "lab1", 20],
  ["minss / maxss", "dst = min / max(dst, src)", "lab1", 20],
  ["cvtsi2ss src, dst", "Convert a long to float", "lab1", 20],
  ["cvtss2sd src, dst", "Convert a float to double (for printf %f)", "lab1", 20],
  ["cvttss2si src, reg", "Convert a float to an integer, truncating", "lab1", 20],

  // ---------- gdb ----------
  ["gdb prog", "Start the debugger on the executable", "lab0", 15, "g"],
  ["b main / b et_exit", "Breakpoint: stop before the instruction at that label", "lab0", 15, "g"],
  ["run", "Start the program; stops at the first breakpoint", "lab0", 15, "g"],
  ["stepi (si)", "Execute one instruction (nexti steps over a call)", "lab0", 15, "g"],
  ["i r / i r eax", "info registers: name, hex value, decimal value", "lab0", 15, "g"],
  ["c", "Continue until the next breakpoint", "lab0", 28, "g"],
  ["print (long) sum", "Print a variable gdb has no type for (also p (int) s)", "lab0", 19, "g"],
  ["print (float) r", "Print a float variable", "lab1", 20, "g"],
  ["p $eax / p/x $eax", "Print a register in decimal / hex", "lab0", 15, "g"],
  ["x/4dw &v", "Examine memory: 4 words (4 bytes) in decimal starting at v; x/s &msg for a string", "lab0", 28, "g"],
  ["i r eflags", "Show which flags are set, e.g. [ CF ZF ]", "lab0", 15, "g"],

  // ---------- lecture 0x01: binary numbers ----------
  ["(b_{N−1} … b_1 b_0)_B = Σ b_i·B^i", "Value of a number in base B; b_0 = LSB, b_{N−1} = MSB", "c1", 19, "f"],
  ["base 10 → base B", "Repeated division by B, the remainders read bottom-up are the digits", "c1", 19, "n"],
  ["B → B^p", "Group digits in blocks of p: binary → hex in groups of 4, → octal in groups of 3", "c1", 25, "n"],
  ["natural numbers on N bits", "0 … 2^N − 1", "c1", 17, "f"],
  ["two's complement range", "−2^(N−1) … 2^(N−1) − 1 (8 bits: −128 … 127)", "c1", 36, "f"],
  ["MSB weight", "In two's complement the MSB counts −2^(N−1)", "c1", 35, "f"],
  ["−x", "Invert all bits of x and add 1", "c1", 38, "f"],
  ["127 + 1 = −128 (8 bits)", "Signed overflow wraps around", "c1", 45, "n"],
  ["sign extension", "Widen a two's complement number by copying the MSB (10 0011 → 1110 0011)", "c1", 53, "n"],

  // ---------- lecture 0x02: information theory ----------
  ["I = log2(N / M)", "Information (bits) when N equally likely cases shrink to M", "c2", 9, "f"],
  ["coin = 1 bit, heart = 2 bits, two dice = 5.17 bits", "log2(2), log2(52/13), log2(36)", "c2", 14, "n"],
  ["H(X) = −Σ p_i log2 p_i", "Entropy: average information (bits per symbol) = minimum average code length", "c2", 16, "f"],
  ["H({1/3, 1/2, 1/12, 1/12}) = 1.626", "Entropy example from the lecture", "c2", 21, "n"],
  ["Huffman", "Repeatedly merge the two least probable symbols; the tree gives a prefix code", "c2", 31, "n"],
  ["B = 0, A = 11, C = 100, D = 101", "Huffman code for {1/3, 1/2, 1/12, 1/12}", "c2", 24, "n"],
  ["2·1/3 + 1·1/2 + 3·1/12 + 3·1/12 = 1.667 bits", "Average Huffman code length vs entropy 1.626 (optimal)", "c2", 28, "f"],
  ["Hamming distance", "Number of positions where two bit strings differ", "c2", 36, "n"],
  ["parity bit", "Extra bit that makes one error detectable", "c2", 38, "n"],
  ["detect E errors", "Codes need Hamming distance E + 1; 000/111 (distance 3) detects 2 and corrects 1", "c2", 40, "f"],

  // ---------- lecture 0x03-0x04: circuits ----------
  ["t_p,total = Σ t_p (longest path)", "Propagation delay of combinational circuits in series", "c3", 11, "f"],
  ["1 GHz → 1 ns", "Clock period = 1 / frequency", "c3", 17, "f"],
  ["s = a ⊕ b ⊕ c_in", "Full adder sum bit", "c3", 48, "f"],
  ["c_out = ab + (a + b)c_in", "Full adder carry out", "c3", 48, "f"],
  ["ripple-carry: N·t_p", "N chained 1-bit adders wait for each carry", "c3", 51, "f"],
  ["g_i = a_i b_i, p_i = a_i + b_i", "Carry generate / propagate", "c3", 52, "f"],
  ["carry-select: O(log2 N)", "Compute both carry cases in parallel and pick with a MUX", "c3", 60, "f"],
  ["AC + BC + AD + BD = (A + B)(C + D)", "Factoring reduces the number of gates", "c3", 36, "f"],

  // ---------- lecture 0x05: multiplication, division, IEEE 754 ----------
  ["N bits × N bits → 2N bits", "Product size (that is why mul uses edx:eax)", "c5", 19, "f"],
  ["a = q·b + r, sign(r) = sign(a)", "Signed integer division", "c5", 38, "f"],
  ["x = (−1)^s · 1.m · 2^(e − 127)", "IEEE 754 single: 1 sign bit, 8 exponent bits, 23 mantissa bits, bias 127", "c5", 43, "f"],
  ["0.15625 = 1.25 · 2^−3", "Exponent 124 = 0b01111100, mantissa .0100…", "c5", 43, "n"],
  ["±∞", "Exponent 11111111, mantissa 0", "c5", 43, "n"],
  ["NaN", "Exponent 11111111, mantissa ≠ 0; quiet NaN from 0x7FC00000, signaling 0x7F800001–0x7FBFFFFF", "c5", 44, "n"],
  ["0.1 + 0.2 ≠ 0.3", "Floats are rounded: compare with a tolerance", "c5", 41, "n"],

  // ---------- lecture 0x09: multi-core and memory hierarchy ----------
  ["S = 1 / ((1 − p) + p/s)", "Amdahl's law: speed-up with s processors when a fraction p is parallel", "c9", 16, "f"],
  ["S = 1 − p + s·p", "Gustafson's law: speed-up when the problem grows with s", "c9", 16, "f"],
  ["SISD, SIMD, MISD, MIMD", "Flynn's taxonomy (single/multiple instruction × single/multiple data)", "c9", 8, "n"],
  ["t = t_L1 + miss_L1 · t_next", "Average access time with a cache: 1 ns + 0.1 × 50 ns = 6 ns", "c9", 22, "f"],
  ["L1 useless above 98% miss", "1 + p·50 = 50 gives p = 49/50", "c9", 28, "n"],
  ["locality", "Neighbouring data is loaded with each miss, so sequential access hits; random access does not", "c9", 30, "n"],

  // ---------- lecture 0x0A: performance ----------
  ["performance = 1 / execution time", "X is n times faster than Y: perf_X / perf_Y = time_Y / time_X = n", "c10", 13, "f"],
  ["clock cycle = 1 / frequency", "4 GHz → 250 ps", "c10", 15, "f"],
  ["CPU time = clock cycles / frequency", "Time the CPU spent on the program", "c10", 15, "f"],
  ["clock cycles = IC × CPI", "Instruction count × average cycles per instruction", "c10", 16, "f"],
  ["CPU time = IC × CPI / f", "The performance equation", "c10", 18, "f"],
  ["add 1 cycle, mul 3, div 20–80", "Rough cycle costs of integer instructions", "c10", 16, "n"],
  ["P = O(V² × f)", "Dynamic power grows with voltage squared and frequency (the power wall)", "c10", 21, "f"],
  ["CISC vs RISC", "Complex instructions (x86) vs simple load/store instructions (ARM, RISC-V, MIPS)", "c10", 30, "n"]
];
