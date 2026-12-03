// Plain-language explanations shown next to each slide: lectures 0x09–0x0C (c9–c12).
// The slides are in Romanian; every note starts with a short translation, then explains in English.
// One entry per slide number. Each entry is a list of strings:
//   "text"        a paragraph            "- text"   a bullet
//   "    text"    a line of code         "! text"   a "remember this" box
// Inside text, `backticks` mark code, **stars** mark bold and *single stars* mark italics.
window.CSA_NOTES = Object.assign(window.CSA_NOTES || {}, {

c9: {
  1: [
    "**Curs 0x09: Sisteme multi-procesor, ierarhia memoriei** = Lecture 0x09: multiprocessor systems and the memory hierarchy.",
    "Two big ideas today: several cores working at once, and the ladder of memories (registers, caches, RAM, disk) that keeps those cores fed with data."
  ],
  2: [
    "**Data trecută** = last time: pipelining, branch prediction and out-of-order execution (lecture 0x08). All of these make *one* core faster; today we add more cores."
  ],
  3: [
    "**Cuprins** = contents: multiprocessor systems, the memory hierarchy, caching."
  ],
  4: [
    "**Arhitectura de bază** = the basic (von Neumann) architecture: one CPU (Central Processing Unit) with its control unit, ALU (Arithmetic Logic Unit) and registers, plus main memory, storage and input/output devices, all on one **bus**.",
    "Red note: “rularea simultană a programelor este *simulată*” = with one core, running programs “at the same time” is only simulated: the OS switches between them very fast."
  ],
  5: [
    "**Arhitectura multi-core**: the CPU now contains several **cores** (core 0..3), each able to run its own instruction stream. They still share the same bus, memory and peripherals.",
    "Red note: now running programs simultaneously is **real**, not simulated."
  ],
  6: [
    "Photo of a real multi-core die (Intel 8-core Haswell-E). You can see the cores repeated side by side, with the shared cache and memory controller around them."
  ],
  7: [
    "Layout of an Intel Core i7 chip. Red note: “e bine că avem multe core-uri, noua problemă: să aducem datele la core-uri” = having many cores is good; the new problem is **getting the data to the cores** fast enough."
  ],
  8: [
    "**Taxonomia Flynn** = Flynn's taxonomy: classify machines by how many instruction streams and how many data streams they handle at once.",
    "- **SISD** (Single Instruction, Single Data): any single-core system (“orice sistem uni-core”).",
    "- **SIMD** (Single Instruction, Multiple Data): one instruction applied to many values at once, e.g. x86 `xmm` registers (SSE), GPUs.",
    "- **MISD** (Multiple Instruction, Single Data): rare; used to **check computations** (“verificare calcule”), e.g. redundant units in aircraft computers.",
    "- **MIMD** (Multiple Instruction, Multiple Data): superscalar and multi-core CPUs, distributed systems.",
    "! SIMD = Single Instruction Multiple Data (asked in past finals). Multi-core = MIMD."
  ],
  9: [
    "**The problem with multi-core**:",
    "- every core surely wants instructions, probably wants memory, sometimes wants I/O (Input/Output);",
    "- they all talk on the **same bus**: access conflicts, a priority queue for access.",
    "**The solution**: give each core a small local memory it can reach quickly (a **cache**), i.e. build a **memory hierarchy**."
  ],
  10: [
    "**Tipuri de paralelism** = kinds of parallelism:",
    "- **bit level**: wider processor words (16 → 32 → 64 bits), so one operation handles more bits;",
    "- **instruction level**: pipelines (lecture 0x08);",
    "- **task level**: multi-thread, multi-process;",
    "- **block (data) level**: vectorised operations (SIMD), operations on whole blocks."
  ],
  11: [
    "**Multi-core systems**: one processor package = several (2, 4, …) compute units. Each core has its own registers, ALU, FPU (Floating-Point Unit) and L1/L2 cache, but some resources are **shared**: the L3 cache and the memory controller.",
    "- advantage (as the slide puts it): the shared parts help keep caches coherent;",
    "- disadvantage: you need special (parallel) software to use the extra cores."
  ],
  12: [
    "**Multi-threading in hardware** (Intel **Hyper-Threading**, Chip Multi-threading): one physical core runs 2 threads. Each thread has its **own registers only**; everything else (ALU, FPU, caches) is shared.",
    "- advantage: if a unit is free, the second thread uses it instead of letting it sit idle;",
    "- disadvantage: the two threads compete for the same units and block each other.",
    "! Hyper-threading cores = **logical cores**. 20 physical cores with HT show up as 40 logical processors."
  ],
  13: [
    "**ILP (Instruction-Level Parallelism)**: tricks that let one core work on several instructions at once. The list: pipelining, register renaming, speculative execution, branch prediction, value prediction, memory-dependence prediction, cache-latency prediction, out-of-order execution, dataflow execution. Most of these you saw in lecture 0x08."
  ],
  14: [
    "**Task parallelism** (the slide's “(ILP)” is a typo): split work into threads or processes.",
    "Diagram: a single-threaded process has code, data, files, one set of registers and one stack. A multithreaded process **shares code, data and files** but each thread has its **own registers and own stack**.",
    "! Threads of a process share memory (code/data/files); each thread has private registers + stack. Separate processes share nothing by default."
  ],
  15: [
    "Windows Task Manager on a server: Intel Xeon Silver 4210, **2 sockets, 20 cores, 40 logical processors** (hyper-threading), L1 1.2 MB, L2 20 MB, L3 27.5 MB in total. Each small graph is one logical processor's load."
  ],
  16: [
    "**Performanța multi-core** = multi-core performance. With *s* processors and a fraction *p* of the program that can be parallelised (the rest is purely sequential):",
    "    Amdahl:    S = 1 / ((1 - p) + p/s)",
    "    Gustafson: S = (1 - p) + s·p",
    "**Amdahl** keeps the problem size fixed: the sequential part limits you. Even with s → ∞, S → 1/(1 − p).",
    "**Gustafson** assumes a bigger machine gets a bigger problem, so speed-up grows almost linearly with s.",
    "Worked example (past final): s = 4, p = 0.8: S = 1 / (0.2 + 0.8/4) = 1 / 0.4 = **2.5**. With infinitely many cores: 1/0.2 = 5.",
    "Another: the parallel part is 4× shorter than the sequential part, so p = 1/5 = 0.2; with s = 2: S = 1 / (0.8 + 0.1) = **1.11**.",
    "Last bullet: parallel code must also exchange data, and that communication can dominate the computation.",
    "! Amdahl: S = 1 / ((1−p) + p/s); upper limit 1/(1−p). Past finals ask exactly this computation, sometimes with an extra overhead term added in the denominator."
  ],
  17: [
    "**Ierarhizarea memoriei** = memory hierarchy (picture from Wikipedia's “Cache hierarchy”): the CPU talks to L1, which falls back to L2, then L3, then main memory."
  ],
  18: [
    "Types of memory, from fastest/smallest to slowest/largest (the slide's typical numbers):",
    "- CPU registers: immediate access, 100–1000 bytes;",
    "- L0 cache: very fast, 5–20 KB;",
    "- L1 cache (split into instruction and data cache): ~700 GB/s, 100–500 KB;",
    "- L2 cache: ~200 GB/s, 500–1000 KB;",
    "- L3 cache (usually **shared** by all cores): ~100 GB/s, 1–5 MB;",
    "- main memory RAM (Random Access Memory): 2–64 GB;",
    "- disk HDD/SSD (Hard Disk Drive / Solid-State Drive): ~1 TB, much slower.",
    "! The closer to the CPU, the faster, smaller and more expensive per byte. L1 is faster than L3."
  ],
  19: [
    "The memory pyramid. Top: registers and cache (very fast, very expensive, small, lose data at power-off). Middle: RAM (fast, affordable). Bottom: flash/USB, hard drives, tape (slow, cheap, huge, keep data with power off).",
    "Red arrows “bine” = good: going **up** is good for speed, going **down** is good for capacity and price."
  ],
  20: [
    "**Why is cache good?** Assumed access times:",
    "- main memory: 50 ns;",
    "- L1: 1 ns, but 10% of the time the data is not there (**miss rate** 10%);",
    "- L2: 5 ns, miss rate 1%;",
    "- L3: 10 ns, miss rate 0.2%.",
    "How long does one memory access cost if we look only in RAM? Next slides build the answer."
  ],
  21: [
    "Only RAM: every access costs **50 ns**."
  ],
  22: [
    "With L1 in front of RAM: we always pay the L1 time; on a miss (10%) we also pay the RAM time:",
    "    t = 1 + 0.1 × 50 = 6 ns",
    "Already about 8× better than 50 ns."
  ],
  23: [
    "With L1 + L2: on an L1 miss we go to L2 (5 ns), and only on an L2 miss (1%) to RAM:",
    "    t = 1 + 0.1 × (5 + 0.01 × 50) = 1 + 0.1 × 5.5 = 1.55 ns"
  ],
  24: [
    "With L1 + L2 + L3:",
    "    t = 1 + 0.1 × (5 + 0.01 × (10 + 0.002 × 50)) = 1.5101 ns",
    "Pattern: **t = hit time + miss rate × (time of the next level)**, applied from the inside out.",
    "Red note: notice the trade-off between access speed and miss rate. The question: what is the miss rate of RAM?",
    "! This is the **average memory access time (AMAT)**. Work from the bottom up: RAM = 50; L3 level = 10 + 0.002·50 = 10.1; L2 level = 5 + 0.01·10.1 = 5.101; L1 level = 1 + 0.1·5.101 = 1.5101 ns."
  ],
  25: [
    "Answer: the miss rate of RAM is **0%**: the data is certainly in RAM (we ignore disk here). Next question: what is the miss rate related to?"
  ],
  26: [
    "Answer: the miss rate depends on the **size** of the memory. A small cache holds less, so it misses more often; a bigger one misses less but is slower.",
    "! Minimum possible access time on such a system = the L1 hit time (1 ns), when the data is found in L1. Past finals ask this."
  ],
  27: [
    "With a 10% miss rate, L1 is clearly worth it (6 ns instead of 50 ns). Question: at what miss rate is L1 **no longer worth it**?"
  ],
  28: [
    "Set the L1 time equal to the RAM-only time: 1 + p × 50 = 50, so **p = 49/50 = 98%**.",
    "Only if L1 missed more than 98% of the time would it be slower than going straight to RAM."
  ],
  29: [
    "**Example**: RAM 1 GB, L1 cache 128 KB. RAM is about 8000× bigger than L1 (1 GB / 128 KB = 8192). So how can L1 miss only 10% of the time?",
    "We rely on the **principle of locality**: programs reuse data they used recently (temporal locality) and data stored next to it (spatial locality)."
  ],
  30: [
    "**Principiul de localizare** = the principle of locality, with a 1000-element array in RAM and empty L1 and L2.",
    "Read `a0`: not in L1, not in L2, so we go to RAM. But after reading it we copy a **whole segment** of the array (a cache **block/line**) into L1 and L2."
  ],
  31: [
    "Now L1 holds a0..a3 (4 elements) and L2 holds a0..a9 (10 elements). Reading `a1`: already in L1, **cache hit!**"
  ],
  32: [
    "Reading `a2`: in L1, cache hit."
  ],
  33: [
    "Reading `a3`: in L1, cache hit."
  ],
  34: [
    "Reading `a4`: not in L1 (**cache miss**), but it is in L2, so we read it from there and refresh L1 with a4..a7."
  ],
  35: [
    "Reading `a5`: hit in L1. When L2 also misses (at a10), we go back to RAM and load the next chunk a10..a19."
  ],
  36: [
    "Question: what are the miss rates for L1 and L2 in this sequential scan?"
  ],
  37: [
    "- L1 holds 4 elements per load: 1 miss every 4 reads = **25%** miss rate;",
    "- L2 holds 10 elements per load: 1 miss every 10 reads = **10%** miss rate.",
    "! Sequential access, block of B elements: miss rate = 1/B. With 64-byte lines and 4-byte ints: 16 ints per line, so 1 miss then 15 hits (miss rate 1/16 = 6.25%)."
  ],
  38: [
    "We accessed the array **sequentially**. With **random** access the whole benefit is lost: each read likely lands in a block that is not cached.",
    "Joke on the slide: even though the memory is called RAM (*Random* Access Memory), accessing it completely at random is a bad idea.",
    "! This is why arrays are cache-friendly and linked lists (nodes scattered in memory) are not; a past final asks exactly this."
  ],
  39: [
    "**Corespondența** = the mapping between a location in cache and a location in RAM is kept in a **table**: each cache entry stores the data plus a **tag** saying which RAM address it came from."
  ],
  40: [
    "Diagram: main memory (index 0..3 with data xyz, pdq, abc, rgf) and a 2-entry cache. Cache entry 0 has tag 2 (holds `abc`, a copy of RAM[2]); entry 1 has tag 0 (holds `xyz`).",
    "**General algorithm** (flowchart):",
    "- **read, hit**: return the data from cache;",
    "- **read, miss**: pick a cache block to use (evict something), read the data from the lower memory into it, return it;",
    "- **write, hit**: write into the cache block, then into lower memory;",
    "- **write, miss**: write directly into lower memory.",
    "**Exam extra (asked in finals, not on this slide): splitting an address into tag | index | offset.** For a **direct-mapped** cache (each block can go in exactly one line):",
    "- offset bits = log2(line size), choose the byte inside a line;",
    "- index bits = log2(number of lines), number of lines = cache size / line size;",
    "- tag bits = address bits − index − offset, stored to tell which block is there.",
    "Worked example: 8 KB direct-mapped cache, 64 B lines, 32-bit addresses. Offset = log2(64) = 6 bits. Lines = 8192/64 = 128, index = 7 bits. Tag = 32 − 7 − 6 = 19 bits.",
    "    address 0x12345678 = 0001 0010 0011 0100 0101 0110 0111 1000",
    "    offset = low 6 bits = 0x38 (56)   index = next 7 bits = 0x59 (89)   tag = top 19 bits = 0x91A2",
    "! offset = log2(line size); index = log2(cache size / line size) for direct-mapped (for k-way: log2(lines / k)); tag = the rest."
  ],
  41: [
    "**Reads never cause problems; writes do.** A write goes into the cache, and the other copies (L1/L2/L3/RAM) must learn the new value (write-through = write to the next level right away, write-back = only when the block is evicted).",
    "With a separate cache per core it gets worse: if core 0 changes x in its L1, core 1's copy of x is stale. **Cache coherence** = the protocol that keeps all the caches consistent."
  ],
  42: [
    "When you program you don't see the hierarchy. Who is responsible for what?",
    "- **the programmer**: moving data between disk (HDD/SSD) and RAM (reading files);",
    "- **hardware logic**: moving data between RAM and the caches;",
    "- **the compiler**: generates code that uses the cache well.",
    "As long as performance is acceptable all is fine; when it is not, you go down to Assembly."
  ],
  43: [
    "**SMP (Symmetric Multiprocessing)**: all processors are equal and share one main memory with **UMA (Uniform Memory Access)**: every CPU reaches every address in the same time.",
    "Different processes run on different CPUs, but a single program has to be rewritten to run in parallel. Disadvantage: **cache coherence** (keeping each CPU's cache consistent)."
  ],
  44: [
    "**Asymmetric multiprocessing (AMP)**: each processor has a different job, e.g. one runs programs, another only handles I/O."
  ],
  45: [
    "**NUMA (Non-Uniform Memory Access)**: each processor has its own local memory (and cache). Local memory is fast, another processor's memory is slower to reach, hence “non-uniform”.",
    "It solves the bottleneck of many processors fighting over one memory: processors wait less for their data."
  ],
  46: [
    "**Ce am făcut astăzi** = today: the multi-core structure of computers, the memory hierarchy, the benefits of caches."
  ],
  47: [
    "**Lectură suplimentară** = further reading: PH (Patterson & Hennessy) book, chapter 5 “Large and Fast: Exploiting Memory Hierarchy” and 6.6 “Introduction to GPUs”. Erik Demaine's cache-oblivious algorithms videos are **not in the exam**."
  ],
  48: [
    "Empty closing slide."
  ]
},

c10: {
  1: [
    "**Curs 0x0A: Performanța sistemelor de calcul** = Lecture 0x0A: performance of computer systems."
  ],
  2: [
    "**Data trecută** = last time: multiprocessor systems, the memory hierarchy, caching."
  ],
  3: [
    "**Cuprins** = contents: GPUs, what “performance” means and how to measure it, CPU performance, performance of programming languages, CISC vs RISC, energy consumption, and a demo at the end."
  ],
  4: [
    "**GPU (Graphics Processing Unit)**: a separate compute unit attached to the bus that complements the CPU.",
    "- It has a **huge number of simple processing units**, perfect for applying the same operation to a big block of data.",
    "- Specialised instruction set: it can't do everything a CPU can, but what it can do, it does much faster.",
    "- Uses SIMD/MIMD, hardware multithreading and ILP (Instruction-Level Parallelism).",
    "- It has its **own memory** (comparable to the CPU's RAM, usually smaller) with a simpler hierarchy.",
    "! For a GPU, **bandwidth** (how many bytes per second) matters more than access time (latency). GPU memory is GDDR (Graphics DDR)."
  ],
  5: [
    "Diagram comparing CPU and GPU: the CPU spends its chip area on a few powerful cores with big caches and control logic; the GPU spends it on thousands of small ALUs."
  ],
  6: [
    "GPUs are excellent for **“embarrassingly parallel”** problems (many independent identical pieces of work):",
    "- matrix-vector and matrix-matrix products, Fourier transforms, image processing;",
    "- CNNs (Convolutional Neural Networks) in machine learning;",
    "- brute-force search, hyper-parameter search, crypto mining;",
    "- numerical integration, physics simulations with many different starting conditions;",
    "- **ray tracing**: computing light in a scene in real time (asked in past finals)."
  ],
  7: [
    "Try it: Google Colab, Edit → Notebook settings → Hardware accelerator: GPU. Exercise: write your own matrix multiplication in plain Python and compare its time with the GPU version."
  ],
  8: [
    "**(Review) basic architecture**: CPU (control unit, ALU, registers), main memory, storage, input and output devices on one bus."
  ],
  9: [
    "**(Review) multi-core architecture**: the CPU contains cores 0..3, still sharing the bus and memory."
  ],
  10: [
    "**Multi-core + GPU**: the GPU(s) sit on the same bus as another, very parallel compute unit."
  ],
  11: [
    "**Cum definim performanța?** = how do we define performance?",
    "- number of instructions executed? But not all instructions are equally fast;",
    "- execution time of a program? Run it several times: average, fastest, slowest?",
    "- which program? Each program uses the architecture differently; some naturally exploit parallelism, others don't."
  ],
  12: [
    "In general it is **very hard** to define performance clearly: programs vary a lot, a “representative” program is hard to pick, modern CPUs are very complicated, and the criteria differ:",
    "- fast response (which itself includes disk → RAM → CPU → RAM/I/O)?",
    "- as many programs running at once as possible (throughput)?",
    "- fast I/O? fast arithmetic? games with a good frame rate? a mix?"
  ],
  13: [
    "**Timpul de execuție** = execution time. First definition:",
    "    performance_X = 1 / (execution time of A on X)",
    "Less time, more performance. “X is n times faster than Y” means:",
    "    performance_X / performance_Y = time_Y / time_X = n",
    "Measured in seconds; called **wall-clock time, response time or elapsed time**: time in the real world.",
    "Worked example: A runs in 10 s on X and 15 s on Y. X is 15/10 = **1.5 times faster** than Y.",
    "Question on the slide: why is it complicated? Do we have several kinds of time?"
  ],
  14: [
    "Answer: yes. A processor runs many programs at once (taking turns), so wall-clock time includes waiting for others.",
    "! **CPU time** = the time the CPU actually spent executing *this* program. Past finals: “the time a process spends running on the processor is called …” → CPU time."
  ],
  15: [
    "**Performanța CPU** = CPU performance.",
    "- **clock rate** (frecvența), e.g. 4 GHz;",
    "- **clock cycle** (ciclu de ceas) = 1 / clock rate, e.g. 1 / 4 GHz = **250 ps** (picoseconds).",
    "    CPU time(A) = clock cycles(A) / clock rate = clock cycles(A) × cycle time",
    "So to make A faster: need fewer cycles, or raise the frequency."
  ],
  16: [
    "What does a CPU do? It executes instructions, and they don't all cost the same. Typical x86 latencies (table):",
    "- integer/bit operations (`add sub and or xor sar sal lea`): **1** cycle;",
    "- integer multiply (`mul imul`): **3**;",
    "- integer divide (`div idiv`): 20–80, depends;",
    "- FP add (`addss addsd`): **3**; FP multiply (`mulss mulsd`): **5**; FP divide (`divss divsd`): 20–80;",
    "- FP fused multiply-add (`vfmadd…`, c ← c + a × b in one instruction): **5**.",
    "    clock cycles(A) = instruction count(A) × CPI",
    "**CPI (Cycles Per Instruction)** = the *average* number of cycles per instruction.",
    "Worked example: a program is 60% integer ops (1 cycle), 30% FP adds (3), 10% FP multiplies (5). CPI = 0.6·1 + 0.3·3 + 0.1·5 = **2.0**.",
    "! FMA (Fused Multiply-Add) computes c ← c + a × b in a single instruction (past-final question)."
  ],
  17: [
    "Measured times per element for loops over `double` arrays x, y, z:",
    "- `z[i] = x[i]`: 51.5 ps; `z[i] += x[i]`: 60 ps; `z[i] = x[i] + y[i]`: 69 ps; `z[i] += x[i] + y[i]`: 74.5 ps;",
    "- `z[i] = x[i] * y[i]`: 75 ps; `z[i] += x[i] * y[i]`: 93 ps;",
    "- divide: **1120 ps**; `sqrt`: **2050 ps**; `log`: 4200 ps; `exp`: 5600 ps; `rand()`: 1850 ps.",
    "How to measure: for a code fragment, read the clock before and after; for a whole executable on Linux, `time ./program`.",
    "Worked example (past final): 1/sqrt(x² + y² + z²) done sequentially = 3 multiplies + 2 adds + 1 sqrt + 1 divide ≈ 3·75 + 2·69 + 2050 + 1120 = **3533 ps**. The sqrt and the divide dominate."
  ],
  18: [
    "Put the two formulas together, the **CPU performance equation**:",
    "    CPU time(A) = instruction count(A) × CPI / clock rate",
    "What affects which factor:",
    "- **algorithm**: instruction count (sometimes CPI too);",
    "- **programming language**: instruction count, CPI;",
    "- **compiler**: instruction count, CPI;",
    "- **ISA (Instruction Set Architecture)**: instruction count, CPI and clock rate.",
    "Worked example: 10⁹ instructions, CPI 2, 4 GHz: time = 10⁹ × 2 / (4 × 10⁹) = **0.5 s**.",
    "Compare: P1 at 2 GHz with CPI 1.5 versus P2 at 3 GHz with CPI 2.5, same 10⁹ instructions. P1: 0.75 s, P2: 0.833 s. P1 is faster (by 0.833/0.75 ≈ **1.11×**) despite the lower clock.",
    "! CPU time = IC × CPI / f = IC × CPI × T_cycle. A higher GHz alone does not mean faster."
  ],
  19: [
    "Instructions are a trade-off: you can use few instructions, but each may need many cycles.",
    "The frequency is simpler: higher frequency, more performance. So why don't we have 10 GHz processors?"
  ],
  20: [
    "Answer (PH book page 40): **energy consumption and cooling**. Faster clocks burn more power and the chip overheats."
  ],
  21: [
    "**Power ∝ voltage² × frequency** (dynamic power, P ≈ C·V²·f).",
    "Graph (Intel CPUs 1982–2012): clock went from 25 MHz to 2000 MHz (~×100), but power only from ~5 W to 103 W (~×20). How? The supply **voltage dropped from 5 V to 1 V**, and since power goes with V², that saved a factor of 25.",
    "After 2004 (Pentium 4 Prescott, 3.6 GHz, 103 W) clocks stopped rising: the **power wall**. Industry switched to more cores instead.",
    "Why can't we go much below 1 V? (next slide)",
    "! Halving the voltage at the same frequency cuts dynamic power to 1/4. **Dennard scaling** (smaller transistors → lower voltage → same power density) ended around 2005."
  ],
  22: [
    "Answer: **noise** (zgomot). With very low voltages, the difference between 0 and 1 becomes too small compared to electrical noise and leakage, so bits get misread."
  ],
  23: [
    "Two more problems at 10 GHz:",
    "- all the other hardware would have to keep up, otherwise the CPU always waits;",
    "- (1 / 10 GHz) × 299 792 458 m/s = **2.99 cm**. What does this number mean?"
  ],
  24: [
    "It is the (ideal, maximum) distance an electrical signal can travel during **one clock cycle** at 10 GHz, before the CPU emits the next signal. A signal could not even cross a motherboard in one cycle."
  ],
  25: [
    "**Moore's law**: the number of transistors on a chip doubles about every two years (graph 1971–2018, from ~2000 transistors in the Intel 4004 to tens of billions).",
    "Red note: more transistors = the CPU can do more things (at the same time) and more complex things."
  ],
  26: [
    "**Current technology** (transistor size): **5 nm** = 50 Å."
  ],
  27: [
    "Å = **Ångström** = 10⁻¹⁰ m. So 5 nm = 50 Å."
  ],
  28: [
    "One atom has a diameter of about **1 Ångström**. A 5 nm transistor feature is only ~50 atoms wide."
  ],
  29: [
    "At this scale **quantum mechanics** kicks in: we no longer know exactly where the electron is, so the transistor cannot always work correctly. We cannot keep shrinking transistors and keep them reliable.",
    "Note: quantum computers have nothing to do with this problem."
  ],
  30: [
    "**CISC (Complex Instruction Set Computer) vs RISC (Reduced Instruction Set Computer)**:",
    "- CISC is the original style of ISA; RISC appeared in the 1980s and is popular again now (RISC-V);",
    "- CISC: complicated hardware; RISC: complicated software (compiler does more work);",
    "- CISC: complex instructions needing several cycles, **variable length**; RISC: simple instructions, ~1 cycle each, **fixed length**;",
    "- CISC: many operations memory-to-memory (load/store built into instructions); RISC: register-to-register (load/store architecture);",
    "- CISC: many addressing modes; RISC: few, simple ones;",
    "- CISC: short code (few instructions); RISC: long code (many instructions);",
    "- CISC: complex logic (many transistors for decoding); RISC: simple logic, transistors go to registers/cache.",
    "! RISC = fixed-length, simple, one-cycle, load/store; CISC = variable-length, complex, memory operands."
  ],
  31: [
    "Examples. **CISC**: x86, Motorola (68000). **RISC**: MIPS (Microprocessor without Interlocked Pipelined Stages), PowerPC, Atmel AVR (Harvard machines, as in Arduino), PIC Microchip, ARM (Advanced RISC Machine), RISC-V.",
    "Careful: this MIPS is not MIPS = Millions of Instructions Per Second."
  ],
  32: [
    "Example: multiply two numbers in memory, MEM_LOC2 = MEM_LOC1 × MEM_LOC2.",
    "CISC, one instruction:",
    "    MUL MEM_LOC_1, MEM_LOC_2",
    "RISC, four simple instructions:",
    "    LOAD  MEM_LOC1, R1",
    "    LOAD  MEM_LOC2, R2",
    "    MUL   R1, R2",
    "    STORE R2, MEM_LOC2",
    "Same work; RISC has more instructions (higher instruction count) but each is simple (low CPI) and pipelines well."
  ],
  33: [
    "**Performanța per watt** = performance per watt: a new criterion, the energy consumed. Critical for battery devices: laptops, tablets, smartphones, embedded systems and IoT (Internet of Things).",
    "All these devices change their clock frequency dynamically to balance power, cooling and performance.",
    "! Here **RISC clearly beats CISC** (ARM in phones, Apple M chips, RISC-V). Past finals: “the architecture known for performance per watt” → RISC."
  ],
  34: [
    "**Optimizarea compilatorului** = compiler optimisation. The compiler does a lot for us while keeping the result the same:",
    "- if a computation is deterministic, it computes the answer at compile time and stores it (constant folding);",
    "- chooses which functions to call (e.g. `printf` → `puts`);",
    "- decides whether to use special instructions (SIMD, replacing `div`/`mul` by shifts, etc.).",
    "Compilers are usually better than most programmers (decades of tricks); the Assembly they produce can be harder for humans to read but faster. Still, a compiler is not perfect, not always correct, and cannot (yet) replace a good programmer."
  ],
  35: [
    "GCC (GNU Compiler Collection) optimisation levels (− = reduces, + = increases):",
    "- `-O0`: default, no optimisation, fastest compilation;",
    "- `-O1` / `-O`: optimise code size and execution time a bit;",
    "- `-O2`: more; `-O3`: even more (execution time −−−, compile time +++);",
    "- `-Os`: optimise for **code size**;",
    "- `-Ofast`: `-O3` plus fast but not exactly accurate floating-point math."
  ],
  36: [
    "What optimisations does *your* CPU support? On Linux: `cat /proc/cpuinfo`. The `flags` line lists instruction-set extensions, e.g. `sse sse2 ssse3 sse4_1 sse4_2 avx avx2 fma aes` (SIMD and crypto instructions), `ht` (hyper-threading), `lm` (long mode = 64-bit)."
  ],
  37: [
    "**Dimensiunea fișierelor** = file size. The size of the executable is a decent indicator of the number of instructions, though the compiler/OS always add a header, runtime-environment information, etc. For gcc, the flag that optimises for code size is `-Os`."
  ],
  38: [
    "Three “Hello World” programs and their executable sizes:",
    "- C with `printf` and the standard library: **18 KB**;",
    "- C with raw `syscall(SYS_write…)` and `syscall(SYS_exit…)`, no `main`: **14 KB**;",
    "- hand-written assembly with two `int $0x80` system calls (write = 4, exit = 1): **8 KB**.",
    "With tricks a Hello World ELF can be under 1 KB."
  ],
  39: [
    "**Performanța limbajelor de programare** = performance of programming languages, on matrix-matrix multiplication: Python, Java, C, then C with loop optimisation, compiler flags, parallelisation, cache-friendly blocking and SIMD floating point."
  ],
  40: [
    "Why the differences:",
    "- **Python**: interpreted;",
    "- **Java**: compiled to **bytecode**, then run by the Java VM (Virtual Machine);",
    "- **C**: compiled to native machine code;",
    "- then each optimisation step (loop order, `-O` flags, parallel cores, cache use, SIMD FP) adds speed.",
    "Red note: the final C version is **53 292 times faster** than the Python code (MIT 6.172, Charles Leiserson).",
    "! Java source compiles to bytecode, not directly to assembly (past-final question)."
  ],
  41: [
    "**Performanță vs. securitate** = performance vs security: there is usually a trade-off between them. Why?"
  ],
  42: [
    "Because security costs work:",
    "- extra checks on user input;",
    "- extra checks on variable/buffer sizes (bounds checks);",
    "- memory address randomisation (ASLR, Address Space Layout Randomization);",
    "- encrypting/decrypting data."
  ],
  43: [
    "**Performanța totală** = overall performance is found in practice by:",
    "- simulating the predicted workload;",
    "- running standard test programs: **benchmarking**.",
    "**SPEC (Standard Performance Evaluation Corporation)** provides standardised benchmarks (e.g. SPEC CPU2017) for compute performance and energy use.",
    "! SPEC summarises the speed-up ratios of many programs with the **geometric mean**, the right mean for averaging ratios."
  ],
  44: [
    "Is performance deterministic? If I run the same executable on the same machine with the same settings and the same starting state (RAM, cache), do I get the same time? **No.** Why?"
  ],
  45: [
    "Remember **error detection and correction** (e.g. ECC memory, retransmissions): errors happen randomly, and fixing them costs time. So your computer (with high probability) never does exactly the same operations twice. (Also: interrupts, other processes, temperature-driven clock changes.)"
  ],
  46: [
    "**Ce am făcut astăzi** = today: computer performance: CPU, multi-core, compiler, programming language, CISC vs RISC, energy consumption."
  ],
  47: [
    "**Demo**: a **64k demo**, a whole real-time graphics and music show in a 64 KB executable."
  ],
  48: [
    "The demo shown: farbrausch “fr-08: .the .product” (2000), plus the lecturer's favourites (Mercury “fermi paradox”, Conspiracy “Darkness Lay Your Eyes Upon Me”).",
    "The point: not that you should write such programs, but what you can achieve when you understand what you are doing."
  ],
  49: [
    "Further reading, PH book 1.2 **Eight Great Ideas in Computer Architecture**:",
    "- design for Moore's law; use abstraction to simplify design; make the common case fast;",
    "- performance via parallelism; via pipelining; via prediction;",
    "- hierarchy of memories; dependability via redundancy.",
    "Also 1.6 Performance, 1.7 The Power Wall, 1.9 Benchmarking the Intel Core i7. Interviews: Jim Keller, David Patterson (the “P” in the PH book).",
    "! Past finals ask you to name one of the eight great ideas."
  ],
  50: [
    "Extra reading, **not in the exam**: GPU programming intro, “Performance matters”, a C++17 Commodore 64 game, “Don't use lists”, the Voyager computer, an overview of computer architecture."
  ],
  51: [
    "Empty closing slide."
  ]
},

c11: {
  1: [
    "**Curs 0x0B: Execuția fișierelor binare** = Lecture 0x0B: executing binary files. What is inside an executable, and what the OS does to run it."
  ],
  2: [
    "**Data trecută** = last time: we finished the “computer architecture” part of the course. The list recaps lectures 0x00–0x0A (binary, information theory, circuits, IEEE FP, modern architecture, source to execution, pipelining, multi-core and memory hierarchy, performance, the Eight Great Ideas)."
  ],
  3: [
    "**Cuprins** = contents: the structure of executable files; ELF files."
  ],
  4: [
    "**De la cod sursă la execuție** = from source code to execution, in general (not only for Assembly):",
    "    source code --compile--> assembly --assemble--> object file --link (+ libraries)--> binary file --load--> process",
    "Red note: today we focus on the **binary file** (the executable produced by the linker)."
  ],
  5: [
    "**ELF (Executable and Linkable Format)**: the standard format for executables on Linux. An ELF file has a **header**, then content organised as **segments** and **sections**, holding instructions and data.",
    "- standard since 1999 (designed in the '80s, for UNIX System V);",
    "- used for executables, libraries (`.so`), object files (`.o`), core dumps.",
    "! ELF = Executable and Linkable Format (past-final question)."
  ],
  6: [
    "**ELF structure**: ELF header, program header table, then the contents (`.text`, `.rodata`, …, `.data`), then the section header table.",
    "- **Linker** view: uses the **section header table**, which points to **sections**. Not important at run time.",
    "- **Loader** view: uses the **program header table**, which points to **segments** (groups of sections). Only this is used at execution.",
    "! Sections = for the linker; segments = for the loader (execution)."
  ],
  7: [
    "Detailed map: the ELF header holds the **entry point** and where the program header table and section header table are. Program headers say which parts are Executable, Read & Write, or Read Only. Main sections:",
    "- `.text`: the **machine code**;",
    "- `.rodata`: read-only data (string constants);",
    "- `.data`: initialised global data;",
    "- `.bss`: uninitialised global data (takes no space in the file, zeroed at load);",
    "- `.init`: initialisation code run before `main()`;",
    "- `.plt`: Procedure Linkage Table (the slide says “Linking”): stubs to call functions in shared libraries;",
    "- `.got`: Global Offset Table: addresses of external variables/functions, filled at run time;",
    "- `.interp`: path of the “interpreter”, the dynamic loader (e.g. `/lib64/ld-linux-x86-64.so.2`).",
    "! Machine code to execute lives in `.text` (past-final question)."
  ],
  8: [
    "**readelf: program headers** of our executable `a2.out` (`readelf --program-headers a2.out`): type DYN (shared object, i.e. PIE), entry point `0x3a17e0`, 11 program headers starting at offset 64.",
    "- `PHDR`: the program header table itself;",
    "- `INTERP`: requests the interpreter `/lib64/ld-linux-x86-64.so.2`;",
    "- `LOAD` (×4): pieces of the file mapped into memory, with flags `R`, `R E` (read + execute = code), `R`, `RW` (data); alignment `0x1000` = 4 KB pages;",
    "- `DYNAMIC`: info for the dynamic linker; `NOTE`: extra notes."
  ],
  9: [
    "Continuation: the rest of the program header listing and the **section-to-segment mapping** (which sections go into which LOAD segment)."
  ],
  10: [
    "**readelf: section headers** (`readelf --section-headers a2.out`): 37 section headers starting at offset `0x4aaed0`. Each has a number, name, type, address, offset, size, flags (A = allocate in memory). First ones: `[0]` NULL, `[1] .interp`, `.note.*`, `.gnu.hash`, `.dynsym` (dynamic symbols), `.dynstr` (their names), `.rela.dyn` (relocations)…"
  ],
  11: [
    "Continuation of the section list (further down you find `.init`, `.plt`, `.text`, `.rodata`, `.data`, `.bss`, …)."
  ],
  12: [
    "**readelf: the ELF header** (`readelf -h a2.out`):",
    "- **Magic**: `7f 45 4c 46` = 0x7F then the ASCII letters `E L F` (hence the red “.ELF…”);",
    "- Class ELF64; Data: two's complement, **little endian**; OS/ABI: UNIX System V;",
    "- Type DYN; Machine: AMD x86-64; **Entry point** `0x3a17e0`;",
    "- start of program headers: 64 bytes into the file; start of section headers: 4894416;",
    "- size of this header: 64 B; each program header 56 B (11 of them); each section header 64 B (37 of them); section-name string table index 36.",
    "! An ELF file starts with the 4 bytes `0x7F 'E' 'L' 'F'`."
  ],
  13: [
    "Adds `hexdump a2.out -n 64`: the raw first 64 bytes. Shown as little-endian 16-bit words, so `457f 464c` is the bytes `7f 45 4c 46`. You can find every header field in these bytes, e.g. `17e0 003a` = entry point 0x3a17e0, `aed0 004a` = 0x4aaed0 = 4894416."
  ],
  14: [
    "Adds `file a2.out`: “ELF 64-bit LSB shared object, x86-64, dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, … with debug_info, not stripped”. LSB here means Least Significant Byte first = little endian."
  ],
  15: [
    "**Un exercițiu** = an exercise: `ls -al` says the file is 4896784 bytes. Using the header (start of section headers = 4894416, size of a section header = 64 B), **where is the header of the `.text` section?**"
  ],
  16: [
    "Solution:",
    "- `readelf -S a2.out` gives the index of `.text`: **14**;",
    "- start of section headers (StOSH) = 4894416 = `0x4AAED0`; size of one section header (SiOSH) = 64;",
    "    .text header = StOSH + 14 × SiOSH = 4894416 + 896 = 4895312 = 0x4AB250",
    "At that offset is a structure (`Elf32_Shdr` or `Elf64_Shdr`, from `linux/elf.h`) describing the section: name, type, flags, address, offset, size…",
    "! Header of section i = start of section headers + i × size of a section header."
  ],
  17: [
    "**Executing a static binary**:",
    "- a system call from the **exec** family (`execve`) starts it;",
    "- the kernel reads the file's header;",
    "- all **LOAD** directives (segments) are carried out, i.e. mapped into memory;",
    "- execution jumps to the **entry point address**: `_start`, which later calls `main()`.",
    "! Syscall to run an ELF binary on Linux: `exec` (`execve`)."
  ],
  18: [
    "**Symbols** = names (references) of functions and variables in a binary. `nm a2.out` lists them; in gdb, `break main` uses the symbol `main`.",
    "- Names stay in the binary but are not needed for execution. `strip` removes them: debugging and reverse engineering become much harder, the file gets smaller.",
    "- **Static linking** (`gcc test.c -o test -static`): the code of the library functions is copied into the binary at link time.",
    "- **Dynamic linking**: only references to library symbols are added at link time; at run time the **loader** resolves them (resolving symbols at runtime)."
  ],
  19: [
    "**Dynamic linking** details, e.g. `libc.so`, done by the **dynamic linker**. The common machine code sits in a shared memory area used by all programs.",
    "When are symbol addresses computed (**binding**)?",
    "- when the program starts: **immediate binding**;",
    "- the first time the symbol is used: **lazy binding**.",
    "**Shared library** names: `lib` + name + `-major.minor` + `.so` (e.g. `libc-2.31.so`) or `lib` + name + `.so.` + major (e.g. `libc.so.6`)."
  ],
  20: [
    "So several “times” are involved:",
    "- **compile time**: once; the code is **absolute** (addresses fixed);",
    "- **load time**: at each run; the code is **relocatable**, some addresses are computed when the binary is loaded;",
    "- **execute time**: affected by lazy binding (the first call to a library function is slower)."
  ],
  21: [
    "Confusing point: **libraries** themselves come in two kinds:",
    "- **static** (`.a`): added to the binary at compile/link time;",
    "- **dynamic/shared** (`.so`): linked in at run time; no recompilation needed when the library updates; lives in shared memory; needs **PIC (Position Independent Code)** and the **GOT (Global Offset Table)**."
  ],
  22: [
    "**Procese** = processes. A process = a binary in execution (many more details in the Operating Systems course). Memory layout of a process, from low to high addresses:",
    "- `.text` (machine code), `.data` (initialised data), `.bss` (uninitialised data): the **static** zone;",
    "- **heap**: for dynamic allocation (`malloc`), grows **up**;",
    "- **stack**: for function calls (which are not free), grows **down**;",
    "- command-line arguments (and environment) at the top.",
    "Red note: this layout cannot exist for all programs at once in the same physical memory."
  ],
  23: [
    "Two processes in memory, both laid out the same way, using the same addresses. How can both use the same addresses? They can't, physically: each process uses **virtual (logical) addresses**, not physical ones."
  ],
  24: [
    "Each process “believes” it can access the whole memory, so both can use e.g. `0x0000ABCD`. But there is only one physical memory:",
    "- process 1: logical `0x0000ABCD` → physical `0x0043FFDE`;",
    "- process 2: logical `0x0000ABCD` → physical `0x0A567BCE`.",
    "The OS kernel manages this **address translation**, and hardware does the actual computation for speed.",
    "! Virtual (logical) address → physical address, per process."
  ],
  25: [
    "Picture: each process's virtual pages are mapped to (scattered) physical frames."
  ],
  26: [
    "**In hardware**: the CPU emits a virtual address; the **MMU (Memory Management Unit)** translates it into a physical address that goes on the bus to memory. The **TLB (Translation Lookaside Buffer)** is a small **cache of recent translations**, so translating is fast.",
    "! TLB = a cache for virtual→physical address translations."
  ],
  27: [
    "How the OS sees physical memory: the OS at the top, then pieces of processes 2, 3, 1, 3, 8 with free gaps between them. Notice **fragmentation** (free memory split into small holes) and that one process (3) can be in several pieces: that is what **paging** allows. Details in the 2nd-year Operating Systems course."
  ],
  28: [
    "With shared libraries: two processes map the **same physical copy** of a library (e.g. libc) into their own virtual address spaces, so it is in RAM only once."
  ],
  29: [
    "**PIE (Position Independent Executable) vs no PIE**: compare the two memory layouts on the next slide."
  ],
  30: [
    "- **No PIE**: `.text`, `.data`, `.bss`, heap, stack are packed at fixed, predictable addresses.",
    "- **PIE**: the executable can be loaded at any address, so the loader places segments at **random** offsets (grey gaps). This enables **ASLR** (Address Space Layout Randomization), which makes attacks harder. `readelf` reports PIE executables as type DYN."
  ],
  31: [
    "**Alinierea memoriei** = memory alignment. `struct { char Data1; short Data2; int Data3; char Data4; }` has 1+2+4+1 = 8 bytes of data, but compiled on 32-bit x86 it takes **12 bytes**:",
    "    char  Data1;        // 1 byte  (offset 0)",
    "    char  Padding1[1];  // 1 byte so the short starts at an even address",
    "    short Data2;        // 2 bytes (offset 2)",
    "    int   Data3;        // 4 bytes (offset 4)",
    "    char  Data4;        // 1 byte  (offset 8)",
    "    char  Padding2[3];  // 3 bytes: total 12, a multiple of 4",
    "Why? The CPU reads memory in **blocks** and wants them **aligned** (a 4-byte int at an address divisible by 4).",
    "! Each member is aligned to its own size; the struct size is rounded up to a multiple of its largest member. Reordering members (largest first) can save space."
  ],
  32: [
    "How do we compute the padding? Let `start` = the start address and `align` = the wanted alignment (a power of 2). padding = … (built up over the next slides)."
  ],
  33: [
    "    padding = (align − (start mod align)) mod align",
    "Example: start = 13, align = 8: 13 mod 8 = 5, (8 − 5) mod 8 = **3** bytes. The outer `mod align` makes the padding 0 when start is already aligned."
  ],
  34: [
    "Because align is a power of 2, `x mod align` = `x & (align − 1)` (keep the low bits):",
    "    padding = (align − (start & (align − 1))) & (align − 1)"
  ],
  35: [
    "Shortest form, using two's complement (−start = ~start + 1):",
    "    padding = −start & (align − 1)",
    "Check: start = 13, align = 8: −13 in binary ends in …0011, AND 0111 gives **3**."
  ],
  36: [
    "Now the aligned address itself: aligned = … (next slides)."
  ],
  37: [
    "    aligned = start + padding"
  ],
  38: [
    "    aligned = start + ((align − (start mod align)) mod align)"
  ],
  39: [
    "    aligned = (start + (align − 1)) & ~(align − 1)",
    "Add align − 1, then clear the low bits (round down to a multiple of align). Example: (13 + 7) & ~7 = 20 & ~7 = **16**."
  ],
  40: [
    "And since ~(align − 1) = −align in two's complement:",
    "    aligned = (start + (align − 1)) & −align",
    "More examples: start = 21, align = 4: padding 3, aligned 24. start = 0x1003, align = 0x1000 (4 KB page): aligned = 0x2000.",
    "! padding = −start & (align−1); aligned = (start + align − 1) & −align. Works only when align is a power of 2."
  ],
  41: [
    "This was for **data**. Also:",
    "- **instructions** must be aligned (where did we see this? e.g. fixed-length RISC instructions on 4-byte boundaries, and `.p2align`/`.align` directives in assembly);",
    "- **memory pages** must be aligned.",
    "The price of alignment: wasted space (in the worst case, double)."
  ],
  42: [
    "Some CPUs **refuse** to execute instructions or access data that is not aligned (they throw exceptions).",
    "Example: with 4 KB pages (2¹² bytes), we want virtual address `0x2CFC7000` to map to physical `0x12345000`: both end in `000`, i.e. the low 12 bits (the offset inside the page) are zero, and only the page number changes in translation.",
    "! 4 KB page → the low 12 bits (3 hex digits) are the page offset and are not changed by translation."
  ],
  43: [
    "**Ce am făcut astăzi** = today: ELF binaries, static and dynamic binaries, processes (memory space, virtual and physical), memory alignment."
  ],
  44: [
    "**Data viitoare** = next time: a simple bootloader."
  ],
  45: [
    "Further reading, **not in the exam**: videos on ELF in depth, hand-made Linux x86 executables, creating static and shared libraries with gcc, “Performance matters”."
  ],
  46: [
    "“Handmade Linux x86 executables”: your first program from Lab 0x00, written **by hand** as raw bytes (ELF header + machine code), no assembler at all."
  ],
  47: [
    "Empty closing slide."
  ]
},

c12: {
  1: [
    "**Curs 0x0C: Bootloader**: what happens between pressing the power button and the operating system starting, and how to write a tiny bootloader yourself."
  ],
  2: [
    "**Data trecută** = last time: ELF binary files; the operating system, processes and their memory space."
  ],
  3: [
    "**Cuprins** = contents: the boot sequence in detail; a simple bootloader. Today we use **NASM (Netwide Assembler)** (Intel syntax, not the AT&T syntax of the labs) and Windows."
  ],
  4: [
    "**Secvența de boot** = the boot sequence:",
    "- at power-on the **BIOS (Basic Input/Output System)** runs (the slide says it is “in RAM”; it is actually stored in a ROM/flash chip on the motherboard and runs from there);",
    "- it performs the **POST (Power-On Self Test)**: checks that the hardware works;",
    "- it loads the **bootloader**, whose job is to find the operating system and start it. The OS is searched on HDD/SSD/CD-ROM/USB/floppy.",
    "- Where is the bootloader? In the **first sector (the first 512 bytes)** of the device.",
    "- How do we know it is a bootloader? **Magic number `0xAA55`** at the end of that sector.",
    "- The bootloader found is loaded into memory at address **`0x7C00`**.",
    "! 512 bytes, ends with 0xAA55, loaded at 0x7C00. POST = Power-On Self Test. All asked in past finals."
  ],
  5: [
    "Because the “first” bootloader is limited to 512 bytes, it usually just loads a **second-stage bootloader** that has no such limit (e.g. GRUB on Linux). On Windows the slide names `Windows\\System32\\ntoskrnl.exe` (that is actually the NT kernel, which the Windows boot manager loads).",
    "During all this the processor runs in **16-bit mode** (real mode), like an original 8086."
  ],
  6: [
    "The smallest bootloader (`bootloader-dev.asm`), built with `nasm -f bin bootloader-dev.asm -o bootloader.bin` (raw binary, no ELF header):",
    "    bits 16                 ; generate 16-bit code",
    "    loop:",
    "        jmp loop            ; infinite loop",
    "    times 510 - ($-$$) db 0 ; pad with zero bytes up to byte 510",
    "    dw 0xaa55               ; the 2-byte magic number",
    "- `$` = address of the current instruction; `$$` = address of the start of the section. So `$-$$` = bytes written so far, and `510 - ($-$$)` = how many zeros are still needed.",
    "! `dw 0xaa55` is stored little-endian, so the last two bytes of the sector (offsets 510 and 511) are `55 AA`."
  ],
  7: [
    "Layout of the 512 bytes:",
    "- **our bootloader**: `jmp loop` (2 bytes) + 508 zero bytes + `0xaa55` (2 bytes) = 512;",
    "- **a proper bootloader** (MBR, Master Boot Record): code (440 bytes) + disk signature (4) + nulls (2) + **partition table (64 bytes**, 4 entries of 16) + `0xaa55` (2) = 512."
  ],
  8: [
    "**HxD**: a hex editor for viewing/editing raw disks (HDD/SSD), files and process memory. We use it to look at the boot sector."
  ],
  9: [
    "HxD showing sector 0 of a real Windows `C:` drive (NTFS). The decoded text includes messages like “A disk read error occurred”, “BOOTMGR is compressed”, “Press Ctrl+Alt+Del to restart”, and the sector ends with `55 AA` at offset 0x1FE."
  ],
  10: [
    "Same dump, larger: sector 0 is the boot sector (starts with `EB 52 90` = a short jump over the data area, then `NTFS`), sector 1 continues with “BOOTMGR” and “An operating system wasn't found…”."
  ],
  11: [
    "**QEMU (Quick Emulator)**: open-source emulator of a processor and its peripherals. It uses **dynamic binary translation** (translates guest machine code into host code on the fly). With it we can test our boot sequence without rebooting a real PC."
  ],
  12: [
    "Run our bootloader in QEMU: `qemu-system-x86_64.exe bootloader.bin`. It boots and then loops forever (nothing visible yet)."
  ],
  13: [
    "**Memoria la boot** = memory at boot time (real mode, first 1 MB):",
    "- `0x0`–`0x400`: Interrupt Vector Table (1 KB);",
    "- `0x400`–`0x500`: BIOS Data Area (256 bytes);",
    "- free space, with the **loaded boot sector at `0x7C00`–`0x7E00`** (512 bytes);",
    "- up to `0x9FC00`: free (~638 KB); then the Extended BIOS Data Area;",
    "- `0xA0000`–`0xC0000`: video memory (128 KB);",
    "- `0xC0000`–`0x100000`: BIOS (256 KB); above 1 MB: free.",
    "! 0x7C00 + 512 = 0x7E00."
  ],
  14: [
    "Bootloader that prints a character (`bootloader-x.asm`):",
    "    bits 16",
    "    x:  db \"B\"            ; the character to print",
    "        mov bx, x           ; offset of x inside our code",
    "        add bx, 0x7c00      ; BIOS loaded us at 0x7C00",
    "        mov al, [bx]        ; al = 'B'",
    "        mov ah, 0x0e        ; BIOS function 0x0E: write character (TTY mode)",
    "        int 0x10            ; BIOS video interrupt",
    "    times 510 - ($-$$) db 0",
    "    dw 0xaa55",
    "The label `x` is an offset relative to the start of the file (0), so we must add `0x7C00` to get its real address in memory."
  ],
  15: [
    "Proof: in HxD (memory of the QEMU process) the bytes of `bootloader.bin` (`42 BB 00 00 8A 07 B4 0E CD 10…`, `42` = 'B') appear at an address ending in `7C00`, and the QEMU screen shows “Booting from Hard Disk…” followed by **B**.",
    "Fun detail: the data byte `42` sits first, so the CPU also executes it as an instruction (`inc dx` in 16-bit mode), harmless here."
  ],
  16: [
    "**Afișare la boot** = printing at boot. Cleaner version: `org 0x7c00` tells NASM the code will be loaded at 0x7C00, so all label addresses already include it and the `add bx, 0x7c00` line is no longer needed (commented out).",
    "BIOS services are called with software interrupts: `int 0x10` = video services, function chosen in `ah` (0x0E = teletype output of the character in `al`)."
  ],
  17: [
    "Bigger bootloader with colours and a banner:",
    "- `mov ah, 0x06` / `int 0x10`: clear/scroll the screen; `al = 0` clears everything; `cx = 0` upper-left corner, `dx = 0x184f` lower-right (row 24, column 79); `bh = 0x4e` = colour attribute: **background 4 (red), foreground E (yellow)**;",
    "- then a loop prints the string `bootloaderBanner` (ASCII art, `13,10` = CR LF newline) character by character:",
    "    mov si, bootloaderBanner",
    "    mov ah, 0x0e",
    "    loop: lodsb          ; al = [si], si++",
    "          test al, al    ; end of C string (0 byte)?",
    "          jz end",
    "          int 0x10       ; print al",
    "          jmp loop",
    "    end:  hlt            ; halt until the next interrupt",
    "Still padded to 510 bytes and ending in `dw 0xaa55`."
  ],
  18: [
    "**Sectorul de boot copiat** = the copied boot sector: the hex dump of the final `bootloader.bin`. It starts with the code (`B4 06 30 C0 31 C9 BA 4F 18 B7 4E CD 10 …` = `mov ah,6; xor al,al; xor cx,cx; mov dx,0x184f; mov bh,0x4e; int 0x10`), then the ASCII-art banner (`20` spaces, `55` 'U', `75` 'u', `0D 0A` newlines), the text “Hacked by @spotheplanet at ired.team”, zeros, and finally **`55 AA`** at offsets 0x1FE–0x1FF."
  ],
  19: [
    "**Ce am făcut astăzi** = today: the detailed boot sequence, the QEMU tool, a simple bootloader."
  ],
  20: [
    "**Data viitoare** = next time: the lab evaluation."
  ],
  21: [
    "Further reading: Nick Blundell's “Writing a Simple Operating System from Scratch” (os-dev.pdf), “Writing a Custom Bootloader” (ired.team), and the cfenollosa/os-tutorial lessons 00–03 (environment, boot sector, printing, memory)."
  ],
  22: [
    "Closing slide: `\\0`, the null byte that ends a C string (and this course)."
  ]
}

});
