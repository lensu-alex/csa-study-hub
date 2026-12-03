// Plain-language explanations shown next to each slide: lectures 0x00 (admin), 0x01 (history, binary, two's complement)
// and 0x02 (information theory, entropy, Huffman, error detection).
// One entry per slide number. Each entry is a list of strings:
//   "text"        a paragraph            "- text"   a bullet
//   "    text"    a line of code         "! text"   a "remember this" box
// Inside text, `backticks` mark code, **stars** mark bold and *single stars* mark italics.

// ---------------- Lecture 0x00: administrative information ----------------
window.CSA_NOTES = Object.assign(window.CSA_NOTES || {}, {
c0: {
  1: [
    "Lecture 0x00 (the course numbers its lectures in hexadecimal, 0x00 = 0) is the administrative introduction to **Computer Systems Architecture (CSA)**, taught by Cristian Rusu and Bogdan Macovei."
  ],
  2: [
    "The plan for today: who teaches, how the course runs, how you are graded, what topics come up and which books to use."
  ],
  3: [
    "Who to contact. Cristian Rusu and Bogdan Macovei give the lectures and seminars; five people run the labs.",
    "- The course web page (cs.unibuc.ro/~crusu/asc_en) has the slides and materials.",
    "- For lab questions write to your lab assistant first."
  ],
  4: [
    "Each week: **2 hours of lecture** and **2 hours of lab**."
  ],
  5: [
    "How the grade is built:",
    "- **60% final exam**: written, in person, you may keep paper materials on the desk, but **no laptop**. Only this exam can be retaken in the resit session.",
    "- **40% lab**: 10% lab test (November), 10% lab activity during the semester (real work, not just showing up), 20% final lab assessment (last lab or lecture).",
    "- **10% extra**: optional group projects discussed during the course.",
    "! To pass you need over 50% on the lab part AND over 50% on the final exam. Fail the lab and you repeat it next academic year; the lab cannot be fixed in the resit."
  ],
  6: [
    "Practical advice: bring paper and pen, because some problems are solved together in lecture and seminar. You need a laptop for the lab.",
    "! Everything shown in lecture and lab can appear on the exam, unless a slide explicitly says it is not included."
  ],
  7: [
    "What the lab looks like:",
    "- Lots of programming, mostly in **x86 assembly** (AT&T syntax, the GNU style where the source operand comes first, e.g. `movl $5, %eax`) and **RISC-V assembly**.",
    "- You will also touch Linux, Git and C; there are setup and C tutorials.",
    "- Two parts of 5 labs each. After about a month you will know how hard the course is for you."
  ],
  8: [
    "The lecture is about **ideas and understanding**, not drilling the same problem type. The lab is where you practise with lots of individual work.",
    "Working together to understand is encouraged; copying is not."
  ],
  9: [
    "Plagiarism is taken very seriously: being caught copying means failing the course and a report to the ethics committee, with possible expulsion. Both the one who copies and the one who lets others copy are at risk."
  ],
  10: [
    "The topics of the course, in order:",
    "- **Digital circuits**: information theory, the digital abstraction (treating voltages as 0/1), logic functions and circuits.",
    "- **Computer architecture**: instruction sets, assembly language, compilers, pipelining (overlapping instructions), the memory hierarchy (registers, cache, RAM, disk).",
    "- **Computer organization**: the CPU (Central Processing Unit), performance, peripherals and interrupts, parallel computing.",
    "- Possibly modern topics: WebAssembly, TockOS, hardware for machine learning (GPU, TPU).",
    "The lab material (x86 and RISC-V assembly) starts from the architecture part."
  ],
  11: [
    "Almost nobody writes whole programs in assembly. But reading and writing x86 assembly is useful in: computer security, reverse engineering (RE: understanding a program without its source code), optimization, game development, ML (machine learning), debugging, embedded systems and operating system development."
  ],
  12: [
    "Where the course sits, as a stack of abstraction layers (from O. Mutlu, CMU): problem → algorithm → program → OS/VM (operating system / virtual machine) → **instruction set** → **microarchitecture** → **logic circuits** → electrons/physics.",
    "CSA covers the middle of this stack: how a program becomes instructions, and how instructions are carried out by circuits."
  ],
  13: [
    "Goals of the course:",
    "- Understand the principles of computer architecture: what designers aim for, the limits, and how they balance conflicting goals (speed, power, cost).",
    "- Know today's technology and its limits, what the computer actually executes when you run your program, and how to make programs faster.",
    "- Be able to use this later, even to design new hardware.",
    "You can give anonymous feedback halfway through the semester, and raise problems at any time."
  ],
  14: [
    "Same slide plus a quote from Richard Hamming: *“The purpose of computing is insight, not numbers.”* Hamming is the same person behind the Hamming distance you meet in lecture 0x02."
  ],
  15: [
    "How fast computing grew:",
    "- Before 1939, “computers” were people (often women) doing about 50 operations per second as a team; power was even measured in “kilo-girls”.",
    "- ENIAC (1947–1955 in service): about 1000 operations per second.",
    "- El Capitan (HPE Cray, 2025): over 11 million cores and about 2,746 peta operations per second (1 peta = 10^15)."
  ],
  16: [
    "Why hardware still matters today: DeepMind and OpenAI say progress needs both **better algorithms** and more **“compute”** (hardware).",
    "Example: AlphaZero, a machine-learning chess program, beat Stockfish (a classic search program using alpha/beta pruning, rated about 3500 Elo) with +155 wins, −6 losses, =839 draws. The human world champion is below 2900 Elo."
  ],
  17: [
    "AlphaZero trained for only 4 hours by playing against itself, but on DeepMind's huge hardware. The same training on a laptop would take about 30 years, and the hardware cost was around $20 million.",
    "Two ways to cut that cost: more efficient algorithms, or **specialized hardware** (like TPUs, chips built just for ML)."
  ],
  18: [
    "Architecture matters for everyday code too. The slide shows two versions of a short C loop and asks what they do."
  ],
  19: [
    "Answer: both versions multiply two n×n matrices, `C = A·B`. Next question: how many operations does that take?"
  ],
  20: [
    "Version A loops `i, j, k`; version B loops `j, i, k` (outer two loops swapped). Both compute",
    "    C[i][j] += A[i][k] * B[k][j];",
    "Complexity: O(n³). Exactly 2n³ operations: n³ multiplications plus n³ additions (for n = 1000 that is 2·10⁹)."
  ],
  21: [
    "Both versions compute exactly the same C: they are mathematically equivalent, only the order of the loops differs."
  ],
  22: [
    "So which one runs faster? Mathematically they should take the same time."
  ],
  23: [
    "Surprise: on the lecturer's machine version B is **4 times slower** than version A, with the same number of operations."
  ],
  24: [
    "The reason is the **order of memory accesses**. In C a matrix is stored row by row. Recently used data sits in the **cache** (a small, fast memory next to the CPU). In version A the outer loop fixes a row `i`, so the same row of A is reused for every `j` and stays in the cache, and C is filled left to right. In version B the middle loop changes `i` each time, so a different row of A is needed constantly and C is filled column by column; more data has to come from slow main memory.",
    "! Same algorithm, same operation count, different speed: the order in which instructions and memory accesses happen matters. Caches come later in the course."
  ],
  25: [
    "**Strassen's algorithm** multiplies matrices in O(n^2.8074), asymptotically better than O(n³), yet on modern machines it is usually slower than the classic method because of its memory access pattern and overhead.",
    "Conclusions: complexity matters but is not everything; what we compute on paper and what the machine executes efficiently are different things."
  ],
  26: [
    "Main books and sources:",
    "- **PH book**: Patterson and Hennessy, *Computer Organization and Design*.",
    "- **ASM book**: R. Blum, *Professional Assembly Language*.",
    "- MIT 6.004 Computation Structures (Chris Terman) and the MIT Computer Architecture Group.",
    "Each lecture ends with its own reading list."
  ],
  27: [
    "A demo of what this knowledge enables: the game Doom 3 running inside a web browser through **WebAssembly** (a low-level instruction format that browsers run almost at native speed)."
  ],
  28: [
    "Empty closing slide."
  ]
}
});

// ---------------- Lecture 0x01: history of computing, the binary system, two's complement ----------------
window.CSA_NOTES = Object.assign(window.CSA_NOTES || {}, {
c1: {
  1: [
    "Lecture 0x01: a short history of computing machines, then the **binary number system**, the base everything in a computer is built on."
  ],
  2: [
    "Plan: history of computing, binary numbers, converting between bases, **two's complement** (how negative integers are stored) and logic operations on bits."
  ],
  3: [
    "The people whose ideas led to today's computers: Pascal, Leibniz, Boole, Babbage, Lovelace, Zuse, Turing, von Neumann, Shannon. After 1945 progress came from large teams, so it is hard to credit single people.",
    "! Past exams ask “who did X?” questions about these people (e.g. who is the father of information theory, who wrote the first program)."
  ],
  4: [
    "**Blaise Pascal** built the **Pascaline** in 1642, before he was 19: a mechanical calculator that could add and subtract (made to help with tax calculations).",
    "It was not practical: fewer than 50 were built and nobles used it as a toy. The Pascal programming language is named after him."
  ],
  5: [
    "**Gottfried Wilhelm von Leibniz**, two contributions relevant here:",
    "- he studied the **binary system** (numbers written with only 0 and 1);",
    "- in 1673 he extended Pascal's machine with **multiplication and division** (still mechanical)."
  ],
  6: [
    "**George Boole** wrote *The Laws of Thought* (1854) and created **Boolean logic**: calculation with true/false values.",
    "Its basic operations: negation (NOT), conjunction (AND), disjunction (OR), exclusive disjunction (XOR). Every digital circuit is built from these."
  ],
  7: [
    "**Charles Babbage** designed the **Difference Engine No. 2**, the first programmable (mechanical) computing machine. It was only built in 1991, from his plans; even his prototypes weighed over 13 tons.",
    "! Babbage is called the “father of modern computers”."
  ],
  8: [
    "**Ada Lovelace**, Babbage's collaborator, wrote a sequence of steps for his machine to compute **Bernoulli numbers**. No programming languages existed yet, but this is considered the first program.",
    "! Ada Lovelace = the first “programmer”."
  ],
  9: [
    "**Konrad Zuse** built the Z1–Z4 computers (first prototypes 1940–1941), working almost alone in Germany (1936–1945).",
    "- they used the **binary system**;",
    "- instructions were stored on a tape;",
    "- he introduced **floating-point** numbers (a way to store real numbers, covered later in the course)."
  ],
  10: [
    "**Alan Turing**:",
    "- helped break the German **Enigma** code with the “Bombe” machine, which did a brute-force search to cut down the possible keys;",
    "- invented the **Turing Machine**, a theoretical model that can carry out any algorithm. A system is **Turing-complete** if it can simulate such a machine, i.e. compute anything computable (given unlimited memory);",
    "- proposed the **Turing Test** (“the imitation game”): can a machine's answers be told apart from a human's?"
  ],
  11: [
    "**John von Neumann** helped with **ENIAC** (Electronic Numerical Integrator And Computer), the first electronic computer, and with its successor **EDVAC** (Electronic Discrete Variable Automatic Computer), which was binary and kept its program in memory.",
    "! The **von Neumann architecture**: program and data are stored in the same memory. (The **Harvard architecture** keeps them in separate memories.)"
  ],
  12: [
    "**Claude Shannon**, the “father of information theory”:",
    "- showed that Boolean logic can be implemented with electronic circuits (switches);",
    "- the **Shannon–Nyquist sampling theorem**: how to turn an analog signal into digital samples and back without losing information;",
    "- founded **information theory** (next lecture: entropy, compression).",
    "! “Father of information theory” = Shannon (asked on a past exam)."
  ],
  13: [
    "The big ideas of this history:",
    "- from mechanical to electrical machines;",
    "- from a machine that does one fixed job to a **programmable** one;",
    "- **modular design** (build big systems from small parts);",
    "- theory about what these machines can and cannot do;",
    "- doing things optimally, without waste."
  ],
  14: [
    "After World War II computing research grew exponentially, driven by organizations (IEEE, ACM, Bell Labs) and states (e.g. the US through DARPA, the Defense Advanced Research Projects Agency). All of it rests on mathematics, starting with binary numbers."
  ],
  15: [
    "A photo quiz of famous computer scientists. Recognizable among them: al-Khwarizmi (the word “algorithm” comes from his name), Boole, Pascal, Babbage, von Neumann, Ada Lovelace, Turing, **Grace Hopper** (in navy uniform: pioneer of compilers and of the COBOL language), Bill Gates, Steve Jobs, Margaret Hamilton (next to the printed Apollo flight code), and in the bottom photos Bjarne Stroustrup (C++), Guido van Rossum (Python), Donald Knuth, Linus Torvalds (Linux) and Richard Stallman (GNU).",
    "! Past exams have asked to name some of these people (for example Grace Hopper)."
  ],
  16: [
    "A **bit** (binary digit) is a 0 or a 1. In base B = 2 there are only these two digits. Any natural number can be written with enough bits; real numbers may need infinitely many."
  ],
  17: [
    "A natural number in base 2: bit `b_i` is multiplied by 2^i (its position's weight) and everything is added:",
    "    x = b_(N-1)·2^(N-1) + ... + b_1·2^1 + b_0·2^0",
    "N is the number of bits. The slide's row of bits is `011110001`. Which number is it, and how many bits does it really need?"
  ],
  18: [
    "Worked out: `011110001` = 128 + 64 + 32 + 16 + 1 = **241**.",
    "The table uses N = 9 bits, but the leading 0 adds nothing: 241 needs only **N = 8** bits (since 2^7 = 128 ≤ 241 < 256 = 2^8)."
  ],
  19: [
    "The same idea works in any base B:",
    "- digits are 0 … B−1 (anything bigger is a *number*, written with several digits);",
    "- x = Σ b_i·B^i;",
    "- **LSB** (Least Significant Bit) = b_0, the rightmost bit with weight 1; **MSB** (Most Significant Bit) = b_(N−1), the leftmost bit.",
    "! Base 10 → base B: divide repeatedly by B and keep the remainders. The first remainder is the LSB, the last one the MSB, so read the remainders from bottom to top."
  ],
  20: [
    "Repeated division for 4215 → base 2: 4215/2 = 2107 r **1** (LSB), 2107/2 = 1053 r 1, 1053 → 526 r 1, 526 → 263 r 0, 263 → 131 r 1, 131 → 65 r 1, 65 → 32 r 1, 32 → 16 r 0, 16 → 8 r 0, 8 → 4 r 0, 4 → 2 r 0, 2 → 1 r 0, 1 → 0 r **1** (MSB).",
    "Reading the remainders bottom up: (4215)₁₀ = (1000001110111)₂. Check: 4096 + 64 + 32 + 16 + 4 + 2 + 1 = 4215."
  ],
  21: [
    "A warm-up in familiar base 10: what happens if we switch from base 10 to base 100? How many digits does base 100 have?"
  ],
  22: [
    "Base 100 has **100 digits**. (In general, base B has exactly B digits.) Which are they?"
  ],
  23: [
    "The digits of base 100 are “0”, “1”, …, “99”: each one is a single symbol even if we write it with two decimal characters. How do we write 4837103 in base 100?"
  ],
  24: [
    "Group the decimal digits in pairs **from the right**: 4 | 83 | 71 | 03 → (“4” “83” “71” “3”)₁₀₀. Pairs, because 100 = 10²: two base-10 digits make exactly one base-100 digit."
  ],
  25: [
    "! General rule: from base B to base B^p, group the digits into blocks of p, starting from the right (LSB side). Each block becomes one digit of the new base. Backwards, each digit expands into p digits.",
    "This is why binary ↔ base 4 (p = 2), base 8 (p = 3) and base 16 (p = 4) conversions are so easy."
  ],
  26: [
    "Trick question: “I spent 1,000,000 euros, an enormous digit!” Is 1,000,000 a digit?"
  ],
  27: [
    "No: in base 10 the digits are only 0–9; 1,000,000 is a **number** written with 7 digits. It could be a single digit only in a base B ≥ 1,000,001 (where digits go from 0 to B−1)."
  ],
  28: [
    "Example to convert: (1110111000001)₂ into base 4, 8 and 16 using the grouping rule. The table on the slide lists 0–F in hex, decimal, octal and 4-bit binary; it is worth knowing by heart."
  ],
  29: [
    "Base 4 = 2²: groups of 2 bits from the right: 1 | 11 | 01 | 11 | 00 | 00 | 01 → (1313001)₄."
  ],
  30: [
    "Base 8 (octal) = 2³: groups of 3 bits from the right: 1 | 110 | 111 | 000 | 001 → (16701)₈."
  ],
  31: [
    "Base 16 (hexadecimal) = 2⁴: groups of 4 bits: 1 | 1101 | 1100 | 0001 → (1DC1)₁₆. The digits 10–15 are written A–F.",
    "All of them equal 7617 in decimal.",
    "The side note: for bases bigger than 16 you need more single symbols; you could keep going through the extended ASCII (American Standard Code for Information Interchange) character table until digit 99, which would be “š”.",
    "! The leftmost group may have fewer bits: pad it with zeros on the left (for natural numbers)."
  ],
  32: [
    "Now negative integers. Everything so far was for natural numbers (≥ 0). What is the simplest idea to store a sign?"
  ],
  33: [
    "First idea, **sign and magnitude**: 1 bit for the sign (1 = negative), the rest for the absolute value. On 4 bits: `1101` = −5, `0101` = +5.",
    "Two problems:",
    "- zero has two forms, `0000` = +0 and `1000` = −0 (wasteful);",
    "- addition needs special circuits that look at the sign bits first and choose between adding and subtracting."
  ],
  34: [
    "The better idea: give the MSB a **negative weight**, −2^(N−1). On 8 bits the weights are −128, 64, 32, …, 1:",
    "    x = −b_(N−1)·2^(N−1) + Σ_{i=0..N−2} b_i·2^i",
    "Which number is `11110001`?"
  ],
  35: [
    "`11110001` on **8 bits** = −128 + 64 + 32 + 16 + 1 = **−15**.",
    "This is the **two's complement** representation, the one every modern computer uses for signed integers."
  ],
  36: [
    "Properties of two's complement on N bits:",
    "- range from **−2^(N−1) to 2^(N−1) − 1** (on 8 bits: −128 … 127; on 4 bits: −8 … 7);",
    "- only one zero, so no bit pattern is wasted;",
    "- MSB = 1 means negative, MSB = 0 means non-negative.",
    "The 4-bit table: the positive numbers 0–7 look as usual (`0xxx`); −1 is `1111`, −8 is `1000`.",
    "Question on the slide: in 4 bits, 7 + 1 = `0111` + `0001` = `1000` = **−8**. The numbers wrap around."
  ],
  37: [
    "The circle picture: the 16 patterns of 4 bits arranged like a clock. Adding 1 moves one step clockwise; after +7 (`0111`) comes −8 (`1000`), and after −1 (`1111`) comes 0 (`0000`). Overflow is just going “around the corner” of the circle."
  ],
  38: [
    "Writing a negative number x in two's complement (example x = −30 on 8 bits):",
    "- write |x| = 30 in binary: `0011110` (7 bits);",
    "- put 1 as the MSB and **invert** the other bits: `1 1100001`;",
    "- **add one**: `11100010`.",
    "So (−30)₁₀ = (11100010)₂. Check: −128 + 64 + 32 + 2 = −30.",
    "! Short version: write |x| on N bits, flip every bit, add 1."
  ],
  39: [
    "Reading a two's-complement number, example `10111010`:",
    "- MSB = 1, so it is negative;",
    "- invert the bits: `01000101`;",
    "- add one: `01000110` = 64 + 4 + 2 = 70.",
    "So `10111010` = **−70**. (Check with weights: −128 + 32 + 16 + 8 + 2 = −70.)"
  ],
  40: [
    "Binary addition of natural numbers works like decimal addition with carries (1 + 1 = 0 carry 1):",
    "    10110010   (178)",
    "  + 00110110   ( 54)",
    "  = 11101000   (232)"
  ],
  41: [
    "! Why two's complement? Adding signed numbers uses **exactly the same algorithm** (and the same adder circuit) as adding natural numbers. No sign checks needed; you just drop any carry out of the MSB."
  ],
  42: [
    "−39 + 92 (negative number smaller in size):",
    "    11011001   (−39)",
    "  + 01011100   ( 92)",
    "  = 00110101   ( 53)   the carry out of bit 7 is dropped",
    "How −39 was obtained: 39 = `00100111` → invert `11011000` → +1 `11011001`."
  ],
  43: [
    "−39 + 21 (negative number larger in size):",
    "    11011001   (−39)",
    "  + 00010101   ( 21)",
    "  = 11101110",
    "The MSB is 1, so the result is negative: invert `00010001`, add one `00010010` = 18, so the result is **−18**. Correct."
  ],
  44: [
    "−39 + (−18), both negative:",
    "    11011001   (−39)",
    "  + 11101110   (−18)",
    "  = 11000111   (carry dropped)",
    "Invert `00111000`, add one `00111001` = 57, so the result is **−57**. Correct."
  ],
  45: [
    "**Overflow**: 127 + 1 on 8 bits:",
    "    01111111 + 00000001 = 10000000",
    "The MSB is 1, so the machine reads it as negative. Invert `01111111`, add one `10000000` = 128, so the value is **−128**, not 128. (−128 is its own two's complement: same bit pattern.)",
    "! On 8 bits 128 does not exist; the result wraps around to −128."
  ],
  46: [
    "Another overflow: 119 + 75 = 194, but the largest 8-bit signed value is 127:",
    "    01110111 + 01001011 = 11000010",
    "MSB 1 → invert `00111101`, +1 `00111110` = 62, so the machine gets **−62**.",
    "! Overflow rule: adding two positives gives a negative, or two negatives give a positive. Mixed signs can never overflow."
  ],
  47: [
    "Intuition for −62: count around the circle. 194 is 194 − 127 = **67** steps past the maximum. The first extra step lands on −128, leaving 66 more: −128 + 66 = **−62**.",
    "Quick formula: wrong result = true result − 2^N = 194 − 256 = −62."
  ],
  48: [
    "Same intuition for 127 + 1: 128 − 127 = 1 step past the maximum; that step lands on −128 and nothing is left, so the result is −128. (128 − 256 = −128.)"
  ],
  49: [
    "Two large negatives: −119 + (−75) = −194, below the minimum −128:",
    "    10001001 + 10110101 = (1)00111110 = 62",
    "Intuition: 194 − 128 = 66 steps past the minimum; the first lands on 127, the remaining 65 go down: 127 − 65 = **62**. (Or: −194 + 256 = 62.)",
    "Going below the minimum is sometimes called underflow; for integers it is the same wrap-around as overflow."
  ],
  50: [
    "Extending a number to more bits. A natural number `011111` (6 bits, = 31) gets 2 more bits. What is the 8-bit form?"
  ],
  51: [
    "For a natural number, add zeros on the left: `00011111` (still 31). This is **zero extension**.",
    "Now `100011` on 6 bits in two's complement. Is `00100011` its correct 8-bit form?"
  ],
  52: [
    "No: `00100011` has MSB 0, so it is positive (35), while the original `100011` is negative (−32 + 2 + 1 = −29). Padding with zeros changed the value."
  ],
  53: [
    "! **Sign extension**: copy the sign bit (the MSB) into the new positions. `100011` (−29) → `11100011`, still −29 (−128 + 64 + 32 + 2 + 1).",
    "Positive numbers get zeros, negative numbers get ones. x86 has instructions that do this: `movsx` (in AT&T syntax `movsbl`, `movswl`, …) sign-extends, `movzx` (`movzbl`, …) zero-extends."
  ],
  54: [
    "Sign extension also matters when converting to octal. `10111` is 5 bits; octal groups need multiples of 3 bits.",
    "- Treat it as natural (pad with 0): `010 111` → (27)₈.",
    "- But if it is a two's-complement number (−9), padding must copy the sign: `110 111` → (67)₈. Seen as 6 bits, `110111` is still −9.",
    "Both answers are right under their assumption: (27)₈ if you know it has 5 bits, (67)₈ if two octal digits are read as 6 bits. The problem appears because 3 does not divide 5."
  ],
  55: [
    "Binary logic: 0 = False, 1 = True. Truth tables:",
    "- **NOT**: flips the bit (0 → 1, 1 → 0).",
    "- **AND**: 1 only if both inputs are 1.",
    "- **OR**: 1 if at least one input is 1.",
    "- **XOR** (exclusive OR): 1 if the inputs are different.",
    "On N-bit numbers they work **bit by bit** (bitwise): N separate operations, one per position."
  ],
  56: [
    "Example with 178 = `10110010` and 54 = `00110110`:",
    "    AND: 00110010 = 50",
    "    OR:  10110110 = 182",
    "    XOR: 10000100 = 132",
    "The decimal results look unrelated, but notice: OR tends to create 1s, AND removes them, XOR depends. Combinations of these operations will turn out to say useful things about numbers (e.g. `a + b = (a XOR b) + 2·(a AND b)`)."
  ],
  57: [
    "Summary: history of computing; binary representation of natural numbers; conversions between bases; two's complement for integers; bitwise logic operations. The seminar practises these."
  ],
  58: [
    "Next lecture: information theory (how to measure information, Shannon entropy). Later: multiplication, division and floating-point numbers."
  ],
  59: [
    "Reading: Patterson & Hennessy sections 2.4 (signed and unsigned numbers), 2.17 (x86 instructions), 3.2 (addition and subtraction); Thomas Finley's notes on two's complement; Computerphile videos on Turing machines and Turing completeness."
  ],
  60: [
    "Optional history videos (not part of the exam)."
  ],
  61: [
    "Empty closing slide."
  ]
}
});

// ---------------- Lecture 0x02: introduction to information theory ----------------
window.CSA_NOTES = Object.assign(window.CSA_NOTES || {}, {
c2: {
  1: [
    "Lecture 0x02: an introduction to **information theory**: what information is, how to measure it in bits, how to encode data efficiently (Huffman) and how to detect and correct errors (Hamming distance)."
  ],
  2: [
    "Recap of lecture 0x01: base conversions, two's complement, binary addition and logic operations. New question: where do the bits come from, and what is *information* in the first place?"
  ],
  3: [
    "Plan: what information is, measuring it, data encoding (compression), error detection and correction."
  ],
  4: [
    "**Information** = data that reduces our uncertainty about something.",
    "Puzzle with a 52-card deck: which tells you more about the drawn card, “it is a heart” or “it is a king”?"
  ],
  5: [
    "“King” tells you more. P(heart) = 13/52 = 1/4, P(king) = 4/52 = 1/13. The rarer the event, the more information you get when it happens.",
    "Another way to see it: after “heart” 13 cards remain possible, after “king” only 4, so you are closer to knowing the exact card."
  ],
  6: [
    "Formal setting: a random variable X takes values x₁ … x_N with probabilities p₁ … p_N. Seeing X = xᵢ gives",
    "    I(xᵢ) = log₂(1/pᵢ)  bits",
    "Smaller pᵢ means more information. For the king: I = log₂(1/(4/52)) = log₂(13) ≈ **3.7 bits**.",
    "! Information of one outcome: I = log₂(1/p) = −log₂ p, measured in bits."
  ],
  7: [
    "More examples:",
    "- king: log₂(52/4) ≈ 3.7 bits;",
    "- red card (the slide's label; with 13/52 it is really one suit, e.g. hearts): log₂(52/13) = 2 bits;",
    "- one exact card: log₂(52/1) ≈ 5.7 bits.",
    "And 5.7 = 3.7 + 2. Not a coincidence: knowing the rank (king) and the suit (hearts) together tells you exactly one card."
  ],
  8: [
    "Why the numbers add up:",
    "- one experiment may not give complete information, but information **accumulates** over several experiments (questions);",
    "- probability of an event = favourable outcomes / total outcomes;",
    "- for **independent** events P(A and B) = P(A)·P(B), and since log(a·b) = log a + log b, the information adds: I(A and B) = I(A) + I(B).",
    "Independence is often assumed to keep the math simple."
  ],
  9: [
    "General case: N equally likely outcomes, and an (imperfect) experiment tells us the result is one of M of them. The probability of that group is M·(1/N), so",
    "    I = log₂(1 / (M/N)) = log₂(N/M)",
    "Example: N = 52 cards, M = 13 hearts, I = log₂ 4 = 2 bits. What happens when M = 1, M = N, M > N?"
  ],
  10: [
    "- **M = 1**: we know the exact outcome: maximum information log₂ N.",
    "- **M = N**: we learned nothing: log₂ 1 = 0 bits.",
    "- **M > N**: log₂(N/M) < 0, “negative information”: we would be more uncertain than before."
  ],
  11: [
    "Exercise: a fair coin flip. What are N, M and I?"
  ],
  12: [
    "Coin: N = 2, M = 1, I = log₂ 2 = **1 bit**. This is what one bit means: the answer to one fair yes/no question.",
    "Next: a card turns out to be a heart."
  ],
  13: [
    "Heart: N = 52, M = 13, I = log₂ 4 = **2 bits**.",
    "Next: rolling two dice."
  ],
  14: [
    "Two dice, exact result (ordered pair): N = 6·6 = 36, M = 1, I = log₂ 36 ≈ **5.17 bits**.",
    "Next: Two-Face's coin from Batman, with heads on both sides."
  ],
  15: [
    "Two-headed coin: only one possible outcome, N = 1, M = 1, I = log₂ 1 = **0 bits**. If you already know the result, seeing it tells you nothing."
  ],
  16: [
    "**Entropy** = the *average* information you get from one observation of X:",
    "    H(X) = E[I(X)] = Σ pᵢ·log₂(1/pᵢ) = −Σ pᵢ·log₂ pᵢ",
    "E means expected value (probability-weighted average).",
    "Example: X ∈ {A, B, C, D} with probabilities {1/3, 1/2, 1/12, ?}. The missing one must make the sum 1: 1 − 1/3 − 1/2 − 1/12 = 1/12."
  ],
  17: [
    "So the probabilities are {1/3, 1/2, 1/12, 1/12}. What is the entropy?"
  ],
  18: [
    "Worked out:",
    "    H = 1/3·log₂3 + 1/2·log₂2 + 2·(1/12)·log₂12",
    "      = 0.528 + 0.5 + 0.598 = 1.626 bits",
    "Is that good?",
    "! Exam tip: with powers-of-two probabilities the logs are whole numbers. {1/2, 1/4, 1/8, 1/8}: H = 1/2·1 + 1/4·2 + 2·1/8·3 = 1.75 bits."
  ],
  19: [
    "X has 4 values, so a plain code needs 2 bits per value. The entropy is only 1.626 bits, because the values are not equally likely; so a cleverer code can use **fewer than 2 bits per value on average**."
  ],
  20: [
    "Entropy of a coin with P(heads) = p: H(p) = −p·log₂p − (1−p)·log₂(1−p).",
    "- p = 0.5 (fair coin): H = 1 bit, the maximum;",
    "- p = 0 or 1: H = 0, the result is certain;",
    "- e.g. p = 0.9: H ≈ 0.47 bits.",
    "! Entropy is largest when all outcomes are equally likely: for N outcomes the maximum is log₂ N."
  ],
  21: [
    "What the 1.626 bits means for {A, B, C, D}:",
    "- the fixed code 00, 01, 10, 11 (2 bits each) works but is wasteful;",
    "- no lossless code can use **fewer than 1.626 bits per symbol** on average;",
    "- squeezing into 1 bit per symbol is impossible: one bit distinguishes only 2 events, not 4, so you could not decode.",
    "! Entropy is the limit of lossless compression."
  ],
  22: [
    "Encodings for ABBC:",
    "- fixed: A=00, B=01, C=10, D=11 → `00 01 01 10`, 8 bits; decode 2 bits at a time.",
    "- variable length: A=01, B=1, C=000, D=001 → `01 1 1 000`, 7 bits. Decoding is still unique.",
    "- A=1, B=0, C=10, D=11 → `1 0 0 10`, only 5 bits, but broken: how do you decode `10010`?"
  ],
  23: [
    "`10010` could be ABBC (1|0|0|10), CBC (10|0|10), ABBAB (1|0|0|1|0) … Ambiguous, so the code is useless.",
    "! A variable-length code must be uniquely decodable. The easy way: a **prefix code**, where no codeword is the beginning of another (here A=1 is a prefix of C=10 and D=11)."
  ],
  24: [
    "Prefix codes come from a **binary tree**: symbols sit at the leaves, a left branch adds 0, a right branch adds 1. The code of a symbol is the path from the root.",
    "Here: B = `0`, A = `11`, C = `100`, D = `101`. Since symbols are only at leaves, no code is a prefix of another, so decoding is unique.",
    "The **Huffman algorithm** builds the best such tree from the probabilities: frequent symbols get short codes. If all symbols are equally likely, it cannot beat a fixed-length code."
  ],
  25: [
    "Exercise: decode `00100111010011` with B=0, A=11, C=100, D=101. Read bits from the left and walk down the tree until you hit a leaf, then start again at the root."
  ],
  26: [
    "Split: 0 | 0 | 100 | 11 | 101 | 0 | 0 | 11 → **B B C A D B B A**."
  ],
  27: [
    "How efficient is the code? Compute the **average code length**: Σ pᵢ · (length of code i)."
  ],
  28: [
    "Average length = 2·1/3 (A) + 1·1/2 (B) + 3·1/12 (C) + 3·1/12 (D) = 0.667 + 0.5 + 0.25 + 0.25 = **1.667 bits per symbol**.",
    "Close to the entropy 1.626 (the optimum) and much better than 2.",
    "! Always: entropy ≤ Huffman average length < entropy + 1."
  ],
  29: [
    "The number formats from lecture 0x01 are **fixed-length** codes: every value uses N bits. Advantages of fixed length vs. variable length?"
  ],
  30: [
    "Fixed length:",
    "- simple, the space needed is known in advance;",
    "- **direct access**: the i-th symbol starts at bit i·N;",
    "- the same circuits handle every value (32 or 64 bits);",
    "- optimal when all symbols are equally likely.",
    "Variable length: uses less storage when probabilities differ."
  ],
  31: [
    "The **Huffman algorithm** step by step for A=1/3, B=1/2, C=1/12, D=1/12:",
    "- take the two least probable: C and D; join them into a node CD with probability 1/12 + 1/12 = 1/6. Now {A: 1/3, B: 1/2, CD: 1/6};",
    "- the two least probable are now CD (1/6) and A (1/3): join into ACD = 1/2. Now {B: 1/2, ACD: 1/2};",
    "- join the last two into the root.",
    "Label each pair of branches 0/1 and read codes from the root: B = 0, A = 11, C = 100, D = 101.",
    "! Repeat: merge the two smallest probabilities, until one node is left. Ties can be broken either way; the average length stays the same."
  ],
  32: [
    "Huffman is optimal for coding **one symbol at a time**. Coding **pairs** of symbols does better:",
    "- 16 pairs: AA, AB, …, DD, with P(xy) = P(x)·P(y): AA = 1/9, DD = 1/144, DB = 1/24, AD = 1/36;",
    "- the entropy of pairs is a sum of 16 terms (exactly 2 × 1.626);",
    "- Huffman on pairs gives 1.646 bits per original symbol, better than 1.667 and closer to 1.626.",
    "Grouping more and more symbols gets closer and closer to the entropy."
  ],
  33: [
    "You can compress text, images, even programs (e.g. into a zip file). Why can't you compress the zip file again and again?"
  ],
  34: [
    "A well-compressed file looks **completely random**: all redundancy is gone, so its entropy is already maximal. Something perfectly compressed looks like **noise**, and noise cannot be compressed further.",
    "The same holds for encrypted text and hashes: they look random, so they don't compress."
  ],
  35: [
    "Errors: a stored or sent bit can flip (0 → 1 or 1 → 0). Example: `0110 0101` is corrupted into `1100 0001`.",
    "The **Hamming distance** between two strings of the same length = the number of positions where they differ. Here it is **3**.",
    "! Trick: Hamming distance = number of 1s in (a XOR b). `01100101 XOR 11000001 = 10100100` → three 1s."
  ],
  36: [
    "Pictures: 3-bit strings are the corners of a cube; 4-bit strings the corners of a 4-dimensional cube. Two corners joined by an edge differ in one bit (distance 1); the Hamming distance is the smallest number of edges between two corners."
  ],
  37: [
    "Problem: if **every** 8-bit string is a valid word, a corrupted word is still valid and the error goes unnoticed.",
    "Idea: allow only some strings (a dictionary of valid codewords). Receiving an invalid one means an error happened.",
    "Simplest version: repeat each bit, 0 → `00`, 1 → `11`. Only these two are valid."
  ],
  38: [
    "- Receive `01` or `10`: an error happened (**detected**).",
    "- Receive `00` or `11`: assume all is fine.",
    "We added **redundancy**: extra bits so we notice losses. The price: twice the storage.",
    "Two errors cannot be detected: `00` can become `11`, which looks valid."
  ],
  39: [
    "With more distance we can also **correct** errors. Use 3 bits: 0 → `000`, 1 → `111` (distance 3).",
    "- `001`, `010`, `100` are closest to `000`, decode as 0;",
    "- `110`, `101`, `011` are closest to `111`, decode as 1.",
    "! A minimum distance of **2E+1** between codewords lets you **correct** E errors."
  ],
  40: [
    "The intuition is **majority vote**: the most common bit wins.",
    "! To **detect** E errors you need minimum distance **E+1**; to **correct** E errors, **2E+1**.",
    "So `000`/`111` (distance 3) detects up to 2 errors or corrects 1, at the cost of 3 times the storage."
  ],
  41: [
    "An exercise about reading a damaged text…"
  ],
  42: [
    "A news paragraph with many letters replaced by `*`. Try to read it; most people can, despite the missing letters."
  ],
  43: [
    "The original text. You probably reconstructed almost all of it."
  ],
  44: [
    "Another exercise…"
  ],
  45: [
    "A text with the inner letters of each word scrambled (only the first and last letters are in place). Still readable."
  ],
  46: [
    "What is the point of these exercises?"
  ],
  47: [
    "- Natural languages (Romanian, English, all of them) are **redundant**: they contain more symbols than the minimum needed.",
    "- Our brain is a good decoder that uses this redundancy to fix errors.",
    "- Without redundancy we could not communicate over noisy channels (here, literally noise).",
    "! Any reliable communication or storage is redundant, the same idea as the error-detecting codes."
  ],
  48: [
    "Summary: information, Shannon entropy, encoding and decoding (Huffman), error detection and correction."
  ],
  49: [
    "Next lecture: the digital abstraction, electronic circuits, the transistor, and how basic operations are built from circuits."
  ],
  50: [
    "Reading: David MacKay, *Information Theory, Inference, and Learning Algorithms* (part I, Data Compression, first 3 chapters) and his lecture videos; a video on Huffman codes; UPX (Ultimate Packer for eXecutables), a tool that compresses programs."
  ],
  51: [
    "Optional videos (not part of the exam): the history of information theory, entropy, 3Blue1Brown on Hamming codes, Reed–Solomon codes."
  ],
  52: [
    "Empty closing slide."
  ]
}
});
