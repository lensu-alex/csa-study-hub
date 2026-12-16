/* Practice page (index.html#/practice): the two sets and their chapters. Exercises live in data/practice-*.js
   (format: tools/PRACTICE-GUIDE.md). Chapter order here is the order on the page. */
window.CSA_PRACTICE_SETS = {
  final: {
    title: 'Final exam',
    blurb: 'Written exercises for the final exam, chapter by chapter. Every exercise worked in Rusu’s seminars 0x00–0x05 is here, marked “From Seminar”, with its solution typed out; the rest are new exercises of the same kinds, including the kinds the past finals ask.',
    chapters: [
      { id: 'num', t: 'Number representation', sub: 'bases, unsigned and two’s complement, overflow, bitwise operations', docs: ['c1', 's0'] },
      { id: 'info', t: 'Information and entropy', sub: 'information, entropy, Huffman, error-detecting and correcting codes', docs: ['c2', 's1'] },
      { id: 'logic', t: 'Logic and circuits', sub: 'Boolean algebra, simplification, gates, adders, MUX, flip-flops, counters', docs: ['c3', 's2'] },
      { id: 'arith', t: 'Arithmetic and floating point', sub: 'multiplication, division, IEEE 754, other float formats', docs: ['c5', 's3'] },
      { id: 'isa', t: 'Instruction sets, x86 code and pipelining', sub: 'ISAs, reading x86, branch-free code, pipeline hazards, branch prediction', docs: ['c6', 'c7', 'c8', 's4'] },
      { id: 'mem', t: 'Memory hierarchy and performance', sub: 'caches, access times, Amdahl, CPI, benchmarks and averages', docs: ['c9', 'c10', 's5'] },
      { id: 'bin', t: 'Executing binaries and booting', sub: 'ELF, linking and loading, system calls, the boot process', docs: ['c11', 'c12'] }
    ]
  },
  coloc: {
    title: 'Colocviu',
    blurb: 'Written exercises in the style of the January lab assessment (colocviu), one chapter per kind of question found in the past papers 2020–2025. Each exercise says which past question it is like. For whole timed papers, use the Colocviu page.',
    chapters: [
      { id: 'x86-data', t: 'x86: data, memory and addressing', sub: '.data sizes, little endian, $ and addressing modes, lea vs mov, labels', docs: ['lab0'] },
      { id: 'x86-arith', t: 'x86: arithmetic, flags and jumps', sub: 'mul/div and %edx:%eax, flags, signed vs unsigned jumps, tracing with gdb', docs: ['lab0'] },
      { id: 'x86-sys', t: 'x86: system calls, printf and scanf', sub: 'int $0x80, write/read/exit, flags in octal, printf/scanf arguments', docs: ['lab0', 'lab1'] },
      { id: 'x86-proc', t: 'x86: procedures and the stack', sub: 'calling convention, stack frames, recursion depth, drawing the stack, writing procedures', docs: ['lab1'] },
      { id: 'x86-objdump', t: 'x86: reading compiled code (objdump)', sub: 'number and type of arguments, loops, what the code computes, machine code bytes', docs: ['lab1'] },
      { id: 'x86-float', t: 'x86: floating point', sub: 'IEEE 754 by hand, the FPU stack, SSE, printing floats', docs: ['lab1'] },
      { id: 'rv-basics', t: 'RISC-V: instructions, data and jumps', sub: 'registers, lui/auipc/addi, loads from .data, pseudo-instructions, jal/jalr, compressed', docs: ['lab2'] },
      { id: 'rv-enc', t: 'RISC-V: instruction encoding', sub: 'R/I/S/B/U/J formats, immediate ranges, encoding and decoding by hand', docs: ['lab2'] },
      { id: 'rv-proc', t: 'RISC-V: procedures and the stack', sub: 'calling convention, s-registers, prologue and epilogue, drawing the stack', docs: ['lab2'] },
      { id: 'pipe', t: 'Pipelining and hazards', sub: '5-stage pipeline, stalls vs forwarding, counting cycles', docs: ['lab2', 'c8'] },
      { id: 'perf', t: 'Performance and cache', sub: 'instruction mix and CPI, execution time, blocks, lines and address fields', docs: ['c9', 'c10'] }
    ]
  }
};
