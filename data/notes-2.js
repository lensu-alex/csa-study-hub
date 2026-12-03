// Plain-language explanations shown next to each slide: lectures 0x03-0x04 (deck c3) and 0x05 (deck c5).
// One entry per slide number. Each entry is a list of strings:
//   "text"        a paragraph            "- text"   a bullet
//   "    text"    a line of code         "! text"   a "remember this" box
// Inside text, `backticks` mark code and **stars** mark bold.
// Notation in these notes: A' means NOT A (the slides draw a bar over the letter), AB means A AND B, A + B means A OR B.
window.CSA_NOTES = Object.assign(window.CSA_NOTES || {}, {

c3: {
  1: [
    "**Lectures 0x03 and 0x04 in one deck:** how bits become voltages, how logic gates combine them (combinational circuits), and how circuits get memory (sequential circuits: latches, flip-flops, counters).",
    "This is the bridge between the math of bits (lectures 1–2) and real hardware. Boolean simplification and small circuits are a standard final-exam question."
  ],
  2: [
    "Recap of lecture 0x02: information, Shannon entropy, Huffman coding, Hamming distance. Today: how the bits are physically built."
  ],
  3: [
    "Roadmap: digital abstraction (voltages → 0/1), gates, transistors, combinational circuits, Boolean simplification, the adder, then circuits with memory (sequential)."
  ],
  4: [
    "A wire carries a **continuous** voltage, but we want only two values. Simplest rule: one threshold at 5 V, below it is “0”, above it is “1”.",
    "Problem: a voltage of 4.9 V or 5.1 V is a coin flip. A tiny bit of noise flips the bit."
  ],
  5: [
    "Better: **two thresholds**. 0–3 V means “0”, 7–10 V means “1”, and 3–7 V is a forbidden zone (“no man's land”): the receiver waits until the signal settles on one side.",
    "Still not perfect: a “0” sitting right at 3 V needs only 4 V of noise to look like 7 V, a “1”."
  ],
  6: [
    "When one circuit feeds another, noise is added on the wire between them. Fix: make the **output** rules stricter than the **input** rules.",
    "- outputs must be below 2 V for “0” and above 8 V for “1”",
    "- inputs accept anything below 3 V as “0” and above 7 V as “1”",
    "The 1 V gap on each side (2→3 V, 8→7 V) is the **noise margin**: noise up to 1 V on the wire cannot change the bit.",
    "! Outputs have stricter thresholds than inputs; the difference is the noise margin."
  ],
  7: [
    "A **combinational digital circuit**: a box with digital inputs and digital outputs. The next slide lists its properties."
  ],
  8: [
    "Properties of a combinational circuit:",
    "- any number of inputs and outputs",
    "- **no internal state (no memory)**: the output depends only on the current inputs",
    "- **propagation time tp**: the maximum delay between valid inputs and valid outputs",
    "The name: the output is a *combination* (a logical function) of the inputs.",
    "! Combinational = output is a function of the current inputs only, plus a delay tp."
  ],
  9: [
    "Since the output is a pure function of the inputs, you can describe the whole circuit by a **truth table**: one row per input combination (3 inputs → 2³ = 8 rows), listing the outputs.",
    "This table (A, B, C → X, Y) is used for the next 15 slides. Look at it: X is 1 when an odd number of inputs are 1, and Y is always the opposite of X."
  ],
  10: [
    "Bigger combinational devices are built from smaller ones (CDC = combinational digital circuit). Rules: every input is wired to exactly one output or a constant, and the wiring has **no cycles** (no feedback loops).",
    "Reading the diagram gives the function: Y = f3(f1(A, B), f2(f1(A, B), C))."
  ],
  11: [
    "Delay of the whole device: add the delays along the **longest path** from an input to the output. Here the path A → CDC1 → CDC2 → CDC3 is the longest, so tp,total = tp,1 + tp,2 + tp,3.",
    "Example: if each block takes 2 ns, the device needs 6 ns (not 4 ns, which is the shorter path through CDC1 and CDC3 only)."
  ],
  12: [
    "Same slide, adds the definition: tp is the **maximum** time to get a valid output after valid inputs.",
    "! Total propagation time = sum of the delays on the longest (critical) path."
  ],
  13: [
    "The seven basic gates and their symbols:",
    "- **NOT** (triangle + bubble), **AND** (flat back, round front), **OR** (curved back, pointed front), **XOR** (OR with an extra curved line)",
    "- **NAND, NOR, XNOR** = AND, OR, XOR followed by NOT; the small circle (bubble) on the output means “negated”."
  ],
  14: [
    "Every gate is built from **transistors**, which act as electrically controlled switches.",
    "The AND example: two transistors T1 and T2 in series between the supply (+Vcc) and the output. Current reaches OUT only if A **and** B both turn their transistor on, so Q = AB.",
    "(Two switches in series = AND; two in parallel would give OR.)"
  ],
  15: [
    "A reminder that real signals are analog: when the NOT gate's input jumps, the output does not flip instantly. It slides down or up and is only valid after a delay of at most **tp**."
  ],
  16: [
    "Question on the slide: why does tp matter for architecture? Answer on the next slide."
  ],
  17: [
    "A 1 GHz processor starts a new operation every 1 ns (1/10⁹ s). Every signal must pass through all its gates and settle within that 1 ns.",
    "So gate delays limit the clock speed: the slowest (longest) path decides how fast the whole chip can run.",
    "! Clock period = 1 / frequency: 1 GHz → 1 ns, 2 GHz → 0.5 ns. The critical path must fit in one period."
  ],
  18: [
    "Two big questions: why digital instead of analog, and why base 2 instead of, say, base 16? Answers on the next slide."
  ],
  19: [
    "- **Digital, because of noise.** In an analog system noise adds up from stage to stage. In a digital system every gate restores a clean 0 or 1 (thanks to the noise margins), so noise does not accumulate.",
    "- **Binary, because two levels are easy to tell apart.** A hex wire would carry 4 bits at once (4× more information) but would need 16 distinct voltage levels, each with its own noise margins: too tight. 4 levels (base 4, 2 bits per wire) might be feasible and would be 2× as efficient.",
    "! Digital wins because noise does not accumulate; binary wins because 2 voltage levels have the widest noise margins."
  ],
  20: [
    "**NOT**: the output is the opposite of the input (0→1, 1→0).",
    "Many notations for NOT A: A with a bar, ¬A, ~A (C bitwise), !A (C logical), A' (prime). These notes use A'."
  ],
  21: [
    "**AND**: output 1 only when both inputs are 1.",
    "Written like multiplication (A·B, A×B, AB), or A ∧ B in logic, `A & B` (bitwise) and `A && B` (logical) in C.",
    "It really behaves like multiplying 0s and 1s: any 0 makes the result 0."
  ],
  22: [
    "**OR**: output 1 when at least one input is 1.",
    "Written A + B (like addition, but 1 + 1 = 1), A ∨ B, `A | B` and `A || B` in C."
  ],
  23: [
    "**XOR** (exclusive OR): output 1 when the inputs are **different**. Written A ⊕ B, `A ^ B` in C.",
    "The slide asks whether `^^` (a logical XOR) exists in C: it does not."
  ],
  24: [
    "Answer: for logical (true/false) values, `A != B` is the logical XOR in C: it is true exactly when the two differ.",
    "! XOR = 1 when inputs differ. A ⊕ 0 = A, A ⊕ 1 = A', A ⊕ A = 0."
  ],
  25: [
    "From truth table to formula: take every row where X = 1, write it as an AND of the inputs (negating those that are 0), then OR the rows together.",
    "    X = A'B'C + A'BC' + AB'C' + ABC",
    "Row 001 gives A'B'C, row 010 gives A'BC', row 100 gives AB'C', row 111 gives ABC. This is the **sum of products** (SOP) normal form.",
    "Exercise for Y: Y = 1 in rows 000, 011, 101, 110, so Y = A'B'C' + A'BC + AB'C + ABC'."
  ],
  26: [
    "**Conclusion:** NOT, AND and OR are **universal**: any truth table can be written as a sum of products, so any combinational circuit can be built from these three gates alone.",
    "Question: why don't we need XOR in the basic set? Next slide."
  ],
  27: [
    "Because XOR itself is a sum of products: A ⊕ B = A'B + AB' (rows 01 and 10 of its truth table).",
    "! NOT + AND + OR are universal. XOR = A'B + AB'."
  ],
  28: [
    "The catch: with N inputs the sum of products can get very long. How many terms at most? Next slide."
  ],
  29: [
    "The slide's answer is 2^(N−1): that is what a function like X (odd number of 1s, the parity function) needs, since exactly half of the 2^N rows are 1 and none can be merged.",
    "(A function that is 1 on every row would have 2^N terms, but it simplifies to the constant 1.) Either way the size grows exponentially with N."
  ],
  30: [
    "General solution: look for a **minimal** representation, with fewer and smaller terms, so the circuit has fewer gates."
  ],
  31: [
    "Let's minimise X. The steps follow on the next slides."
  ],
  32: [
    "Start from the sum of products. Nothing done yet."
  ],
  33: [
    "Step 1: group terms by A' and A (factor them out, like in algebra):",
    "    X = A'(B'C + BC') + A(B'C' + BC)"
  ],
  34: [
    "Step 2: recognise XOR and XNOR. B'C + BC' = B ⊕ C, and B'C' + BC = (B ⊕ C)' (they are 1 when B and C are equal).",
    "    X = A'(B ⊕ C) + A(B ⊕ C)'"
  ],
  35: [
    "Step 3: the pattern A'Z + AZ' is exactly A ⊕ Z, with Z = B ⊕ C. So",
    "    X = A ⊕ B ⊕ C",
    "Two XOR gates instead of four 3-input ANDs and a 4-input OR. And Y = (A ⊕ B ⊕ C)', an XNOR of the three.",
    "! A ⊕ B ⊕ C is 1 when an odd number of inputs are 1 (parity). This is also the sum bit of a full adder."
  ],
  36: [
    "Another simplification, by factoring like ordinary algebra:",
    "    X = AC + BC + AD + BD = (A + B)C + (A + B)D = (A + B)(C + D)",
    "The circuit: two OR gates feeding one AND gate. The original needed four ANDs and a 4-input OR."
  ],
  37: [
    "Compare the half-way form (A + B)C + (A + B)D (top: 1 OR, 2 ANDs, 1 OR = 4 gates, 3 levels deep) with the fully factored (A + B)(C + D) (bottom: 3 gates, 2 levels).",
    "Usually factoring all the way is best, but the real goal is a trade-off: number of gates vs number of stages (= propagation time) vs which gate types are available."
  ],
  38: [
    "Key message: everything a computer does (adding, comparing, jumping, storing) is ultimately logic gates. At this level nothing else exists.",
    "! Everything reduces to gates."
  ],
  39: [
    "Now a real circuit: adding two N-bit numbers a and b. First question: how many bits does the sum need?"
  ],
  40: [
    "**N + 1 bits**: the largest sum is (2^N − 1) + (2^N − 1) = 2^(N+1) − 2, which needs one extra bit (the final carry). E.g. 4 bits: 15 + 15 = 30 = `11110`, 5 bits."
  ],
  41: [
    "If we built the adder as one big truth table: 2N inputs, N + 1 outputs, 2^(2N) rows. Each output as a sum of products can need up to about 2^(2N−1) terms, so roughly (N + 1)·2^(2N−1) terms in total.",
    "For N = 32 that is about 33 · 2⁶³: impossible to build. We need a smarter structure.",
    "! N-bit + N-bit → N+1-bit sum; 2N inputs, N+1 outputs."
  ],
  42: [
    "How we add by hand: column by column from the right, carrying. Example a = 1110 (14), b = 0111 (7). The c row holds the carries.",
    "Column 0: 0 + 1 = 1, carry 0."
  ],
  43: [
    "Column 1: 1 + 1 = 10 in binary, write 0, carry 1."
  ],
  44: [
    "Column 2: 1 + 1 + carry 1 = 11, write 1, carry 1."
  ],
  45: [
    "Column 3: 1 + 0 + carry 1 = 10, write 0, carry 1."
  ],
  46: [
    "The final carry becomes the fifth bit: s = 10101 = 21 = 14 + 7. ✓",
    "Every column does the same job: add three bits (aᵢ, bᵢ, carry in), produce one sum bit and one carry out."
  ],
  47: [
    "So build that one job as a block: the **1-bit full adder**, with inputs aᵢ, bᵢ, cᵢ (carry in) and outputs sᵢ and cᵢ₊₁ (carry out). Its truth table has 8 rows: sᵢ is the last bit of aᵢ + bᵢ + cᵢ, carry out is the first bit."
  ],
  48: [
    "Reading the table:",
    "    s_i  = a_i ⊕ b_i ⊕ c_in",
    "    c_out = a_i b_i + (a_i + b_i) c_in",
    "sᵢ is 1 when an odd number of the three inputs are 1 (the parity formula from slide 35). The carry is 1 when at least two inputs are 1 (both a and b, or one of them plus the carry in).",
    "! Full adder: s = a ⊕ b ⊕ c, cout = ab + (a + b)c = ab + ac + bc (majority)."
  ],
  49: [
    "Chain N full adders: the carry out of bit i is the carry in of bit i + 1, c₀ = 0, and the last carry c_N is the top bit s_N. This is the **ripple-carry adder**: small (N blocks) instead of the gigantic truth table."
  ],
  50: [
    "Question: how long does this chain take to give a valid answer?"
  ],
  51: [
    "**N · tp** (tp of one 1-bit adder): bit i cannot finish until the carry from bit i − 1 arrives, so the carry “ripples” through all N blocks.",
    "! Ripple-carry adder delay grows linearly: N · tp."
  ],
  52: [
    "The bottleneck is waiting for carries. Name two helper signals per bit:",
    "- **generate** gᵢ = aᵢbᵢ: if 1, this bit produces a carry no matter what comes in",
    "- **propagate** pᵢ = aᵢ + bᵢ: if 1 (and g = 0), this bit passes the incoming carry on",
    "- g = 0 and p = 0: carry out is 0 for sure",
    "Since g and p depend only on a and b, they are all known immediately; this is the idea behind carry-lookahead adders."
  ],
  53: [
    "A **multiplexer (MUX)** picks one of several inputs and copies it to the output, based on select signals. With 2 select bits s₁s₀ it chooses among 4 inputs: 00 → I0, 01 → I1, 10 → I2, 11 → I3.",
    "As a formula: Y = I0·s₁'s₀' + I1·s₁'s₀ + I2·s₁s₀' + I3·s₁s₀."
  ],
  54: [
    "Why useful:",
    "- it is the hardware version of `if` / `switch` (`case`): compute all options, the MUX chooses one",
    "- it implements shifts (choose, for each output bit, which input bit goes there)",
    "! A MUX with k select bits chooses among 2^k inputs. A 2-input MUX: Y = I0·s' + I1·s."
  ],
  55: [
    "Back to the ripple-carry adder: the problem is still waiting for the carry bits."
  ],
  56: [
    "The red arrow shows the critical path: the carry crawls from bit 0 to bit N. Delay N · tp. How can we do better?"
  ],
  57: [
    "**Carry-select adder** for 32 bits: split into two 16-bit halves.",
    "- the low half (bits 0–15) is added normally, producing carry c₁₆",
    "- the high half is added **twice at the same time**: once assuming carry-in 0, once assuming carry-in 1",
    "- when c₁₆ is known, a MUX picks the right high result",
    "All three 16-bit adders work in parallel."
  ],
  58: [
    "So tp = tp(16-bit adder) + tp(MUX) instead of tp(32-bit adder). We spend more hardware (3 adders instead of 2) to almost halve the time.",
    "Example: if a 1-bit adder takes 1 ns and the MUX 1 ns, ripple-carry 32 bits = 32 ns, carry-select = 16 + 1 = 17 ns."
  ],
  59: [
    "Apply the same trick inside each 16-bit adder (split into 8-bit halves), then inside those, and so on."
  ],
  60: [
    "Each level halves the adder size and adds one MUX delay, so the delay becomes about log₂N MUX delays: **tp = O(log₂ N)** instead of O(N).",
    "! Ripple-carry: O(N) time. Carry-select applied recursively: O(log N) time, paid for with more hardware."
  ],
  61: [
    "Limits of combinational circuits: they are **one-shot**. Inputs go in, outputs come out, and nothing is remembered. No loops, no counting, no state.",
    "Some tasks (a counter, reading a stream of bits, running a program) need memory, so we need **sequential circuits**."
  ],
  62: [
    "A sequential circuit = combinational logic + **memory**. The memory holds the current **state**; the logic computes outputs and the **next state** from the inputs and current state; the next state is written back into memory.",
    "! Sequential = combinational logic + state (memory) fed back."
  ],
  63: [
    "How to store a bit physically? Voltage (electric charge) leaks away over time, so stored charge must be **refreshed** periodically (this is exactly what DRAM memory does).",
    "The alternative used next: a circuit with feedback that keeps re-driving its own value."
  ],
  64: [
    "**SR latch** (Set-Reset): two NOR gates, each output fed back into the other's input. It stores one bit Q (and its complement Q').",
    "- S = 0, R = 0: hold (keep the stored value, “latch”)",
    "- S = 0, R = 1: **reset**, Q = 0",
    "- S = 1, R = 0: **set**, Q = 1",
    "- S = 1, R = 1: **invalid** (both outputs 0, so Q and Q' are no longer complements)",
    "! SR latch: S sets to 1, R resets to 0, S = R = 1 is forbidden."
  ],
  65: [
    "**D latch**: a single data input D plus an **Enable** E, so the invalid case cannot happen. Built from an SR latch: S = D·E, R = D'·E.",
    "- E = 0: nothing changes (hold)",
    "- E = 1: Q copies D (D = 0 stores 0, D = 1 stores 1)",
    "So while E = 1 the latch is “transparent”."
  ],
  66: [
    "Timing diagram: while E is high, Q follows every change of D (see the short pulses of Q when D wiggles during a high E). While E is low, Q keeps its last value."
  ],
  67: [
    "The problem with transparency: while E is high, changes race through. To keep many parts in step, we want the bit stored **only at the instant E rises** (the edge), not during the whole time it is high.",
    "E is then driven by the **clock**, a square wave that ticks at a fixed rate; each tick the system does one step."
  ],
  68: [
    "**D flip-flop**: stores D at the **rising edge** of the clock (CLK, the small triangle on the symbol) and holds it for the whole cycle. In the timing diagram Q changes only once, at the edge where D happened to be 1.",
    "Several D flip-flops sharing one clock form a **register**.",
    "! Latch = level-triggered (transparent while enabled). Flip-flop = edge-triggered (samples D at the clock edge)."
  ],
  69: [
    "Puzzle: 2 D flip-flops (2 bits) hold COUNT. A +1 block computes COUNT + 1. The first MUX (control INC) chooses COUNT or COUNT + 1; the second MUX (control RST) chooses that or 0. The result goes to D and is stored on the next clock edge. What does it do?"
  ],
  70: [
    "It is a **2-bit counter**: each clock tick, with INC = 1 it counts up (00 → 01 → 10 → 11 → 00), with INC = 0 it holds, and RST = 1 forces it back to 00."
  ],
  71: [
    "Advantages of sequential circuits:",
    "- **internal state**, e.g. a register holding the current count",
    "- **time**: the number of steps is not fixed, so inputs can be of any length",
    "Example: adding numbers of any length with **one** full adder: feed one bit pair per clock tick and keep the carry in a D flip-flop, which feeds it back as the next carry in."
  ],
  72: [
    "Over time: at tick 0 the circuit adds a[0], b[0] with carry 0 and outputs s[0]; the carry is stored; at tick 1 it adds a[1], b[1] with that carry, and so on. One small adder, N clock cycles (the bit-serial adder)."
  ],
  73: [
    "The counter's behaviour as a table: current state → next state.",
    "- inc = 0, rst = 0: stay (00→00, 01→01, …)",
    "- inc = 1, rst = 0: add 1 (00→01, 01→10, 10→11, 11→00, wrapping around)",
    "- rst = 1: always 00"
  ],
  74: [
    "The same behaviour as a **state diagram** (a finite state machine, FSM): circles are states (00, 01, 10, 11), arrows are transitions labelled with the input that causes them. inc = 0 loops back to the same state, inc = 1 moves to the next.",
    "! Sequential circuits are described by state tables or state diagrams (FSMs)."
  ],
  75: [
    "Summary: digital abstraction and noise margins, binary vs hex, combinational circuits (gates, Boolean simplification, adders, MUX), sequential circuits (latches, flip-flops, counter), and one transistor-level example."
  ],
  76: [
    "Next time: more circuits, Boolean logic and logic synthesis, more sequential circuits."
  ],
  77: [
    "Reading: Patterson & Hennessy (PH book), Appendix B (the basics of logic design), plus videos on binary, transistors and gates. Ben Eater's videos build gates from real transistors."
  ],
  78: [
    "More videos: binary addition and overflow, and Ben Eater's SR latch, D latch and D flip-flop videos, which match slides 64–68."
  ],
  79: [
    "End of the deck."
  ]
},


c5: {
  1: [
    "**Lecture 0x05:** how hardware multiplies and divides integers, and how real numbers are stored in the **IEEE 754 floating-point** format.",
    "IEEE 754 encoding (number ↔ hex) appears in almost every past final. Practise it until it is mechanical."
  ],
  2: [
    "Recap of last time: the adder circuit, the multiplexer, sequential circuits (SR latch, D latch, D flip-flop), the bit-serial adder and state diagrams."
  ],
  3: [
    "Plan: one example mixing sequential and combinational logic, then integer multiplication and division, then floating point."
  ],
  4: [
    "Seminar exercise: a signal A sends one bit per clock tick. We want Y = 1 when the last bits seen were **010**. We solve it with a finite state machine (FSM) whose 4 states record how much of the pattern we have matched so far."
  ],
  5: [
    "The states: S1 = nothing matched (“”), S2 = matched “0”, S3 = matched “01”, S4 = matched “010” (pattern found, Y = 1). Now we need the arrows: for each state and each value of A, where do we go?"
  ],
  6: [
    "The transitions (think: what is the longest prefix of 010 that the recent bits end with?):",
    "- S1: A = 0 → S2, A = 1 → S1",
    "- S2 (“0”): A = 0 → S2 (still ends in “0”), A = 1 → S3",
    "- S3 (“01”): A = 0 → S4 (found!), A = 1 → S1 (“011” ends in nothing useful)",
    "- S4 (“010”): A = 0 → S2 (“0100” ends in “0”), A = 1 → S3 (“0101” ends in “01”)"
  ],
  7: [
    "This version is **continuous (overlapping) checking**: after finding 010, the final 0 can start the next match. In `01010` the pattern is detected twice."
  ],
  8: [
    "**Separate (non-overlapping) checking**: the only change is S4 with A = 1 goes back to S1 instead of S3. Bits already used in a match are not reused, so `01010` gives only one detection.",
    "! For sequence detectors, decide whether matches may overlap: it changes the transitions out of the final state."
  ],
  9: [
    "The same idea is what a processor does with machine code: it reads a stream of bits and an FSM decides what they mean. Here, after the pattern 010 (think of it as an opcode prefix), the next 3 bits choose the operation: 000 = register-register addition, 001 = register-constant addition."
  ],
  10: [
    "Decoding the stream starts: the first 3 bits are 010, so we reach S4."
  ],
  11: [
    "The next 3 bits are 000 → register-register addition."
  ],
  12: [
    "For register-register addition the next 2 + 2 bits name the registers: 10 = `ecx`, 11 = `edx`. So the instruction is `ecx = ecx + edx`. Then we go back to S1 for the next instruction."
  ],
  13: [
    "Next instruction: again 010 is found."
  ],
  14: [
    "This time the 3 bits are 001 → register-constant addition."
  ],
  15: [
    "Register 01 = `ebx`, followed by a 16-bit constant 0000100011001011. So `ebx = ebx + constant`.",
    "Careful: the slide writes the constant as 381, but 0000100011001011 in binary is 2048 + 128 + 64 + 8 + 2 + 1 = **2251** (0x08CB). The idea is unchanged."
  ],
  16: [
    "The big picture: the **sequential** part (FSM) walks through the bit stream; the **combinational** part (adders, MUXes) does the actual work; and the encoding of the instructions should be efficient and error-robust (information theory from lecture 0x02).",
    "! A processor = an FSM reading machine code + combinational circuits doing the operations."
  ],
  17: [
    "The new material starts here: multiplication, division, floating point."
  ],
  18: [
    "Multiplying two N-bit numbers a × b: how many bits does the result need?"
  ],
  19: [
    "**2N bits**: the largest product is (2^N − 1)² < 2^(2N). For example 4-bit: 15 × 15 = 225 = `11100001`, 8 bits.",
    "! N-bit × N-bit → 2N-bit product (compare: N-bit + N-bit → N+1 bits)."
  ],
  20: [
    "Binary long multiplication is easy: for each bit of b, the partial product is either a (bit = 1) or 0 (bit = 0), shifted left by the bit's position. Then add the partial products.",
    "Here b = 0101: rows are 1110, 0000, 1110 (shifted 2), 0000 (shifted 3)."
  ],
  21: [
    "Adding them: 1110 + 111000 = 1000110 = 70 = 14 × 5. ✓",
    "    1110 × 0101 = 1110 + 0000 + 111000 + 0000000 = 1000110"
  ],
  22: [
    "This works for unsigned (natural) numbers. What if a and b are signed, in two's complement?"
  ],
  23: [
    "Example a = 1110 = −2 and b = 0101 = 5 in 4-bit two's complement. Step 1: **sign-extend** both to 8 bits (2N): copy the sign bit to the left.",
    "    a = 11111110 (−2),  b = 00000101 (5)"
  ],
  24: [
    "Step 2: multiply as usual (partial products 11111110, 0, 11111110 shifted by 2, …) and add. The true sum is longer than 8 bits."
  ],
  25: [
    "Step 3: keep only the low 8 bits: `11110110` = −10 in two's complement. ✓ (Check: −10 + 256 = 246 = 11110110.)",
    "! Signed multiplication trick: sign-extend both operands to 2N bits, multiply normally, keep the low 2N bits."
  ],
  26: [
    "Now in hardware: multiply two 32-bit numbers with a combinational circuit. How?"
  ],
  27: [
    "Direct translation of long multiplication: for each bit bᵢ a MUX outputs either a shifted left by i, or 0 (bᵢ chooses). 32 partial products are summed by a **chain of 64-bit adders**.",
    "Delay: 32 adders in a row, each itself slow. Can we do better?"
  ],
  28: [
    "Better: add the partial products in a **tree** (pairs, then pairs of pairs, …). Same number of adders, but only log₂32 = 5 adder levels deep instead of 32.",
    "Another option: trade circuit size for time with a sequential circuit."
  ],
  29: [
    "**Sequential multiplier** (shift-and-add): three registers a, b, s and one 64-bit adder. Each clock tick:",
    "- look at the lowest bit of b (`b & 1`); the MUX passes a if it is 1, else 0",
    "- add that to s",
    "- shift a left by 1 and b right by 1",
    "After 32 ticks s = a × b. One adder instead of 32, but 32 clock cycles.",
    "! Combinational multiplier: big and fast. Sequential shift-and-add: small, N cycles."
  ],
  30: [
    "Binary long division, example a = 100111 (39) ÷ b = 11 (3). Same method as decimal long division, but each quotient digit is only 0 or 1: “does b fit, yes or no?”"
  ],
  31: [
    "1 < 11 and 10 < 11: quotient bits 0, 0. Then 100 ≥ 11: quotient bit 1, subtract: 100 − 11 = 1."
  ],
  32: [
    "The quotient so far is 001; the remainder 1 is carried on."
  ],
  33: [
    "Same step shown with the red box over 100, the part we subtracted 11 from."
  ],
  34: [
    "What is left: remainder 1 followed by the not-yet-used bits 111 → 1111."
  ],
  35: [
    "Bring down the next bit: 11 ≥ 11, quotient bit 1, 11 − 11 = 0. Quotient now 0011."
  ],
  36: [
    "Bring down the next bit: 1 < 11, quotient bit 0. Then 11 ≥ 11, quotient bit 1, remainder 0."
  ],
  37: [
    "Result: quotient 001101 = 13, remainder 0. Indeed 39 ÷ 3 = 13. ✓"
  ],
  38: [
    "Signed division:",
    "- the quotient is negative when the signs differ (sign = XOR of the two sign bits)",
    "- always a = s × b + r, with the **remainder taking the sign of a** (the dividend). E.g. −7 ÷ 2 = −3 remainder −1, because −3 × 2 + (−1) = −7. (This is how C and x86 `idiv` behave.)",
    "Division circuits are complex and slow, so compilers avoid division: dividing by 2^k becomes a right shift, dividing by a constant becomes a multiplication by a precomputed “magic” number.",
    "! Remainder has the sign of the dividend; quotient sign = XOR of the signs."
  ],
  39: [
    "Recall **fixed point** (seminar 0x00): 7.5 = 111.1, a fixed number of bits before and after the binary point. Problem: the split is fixed in advance, so you waste bits on huge numbers or lose precision on tiny ones. We want the point to “float”."
  ],
  40: [
    "Requirements: finite bits (it must fit in circuits), but **variable precision** (fine steps near 0, coarse steps for big numbers). Exact rationals (numerator/denominator) are possible in software but slow.",
    "The standard is **IEEE 754** (IEEE = Institute of Electrical and Electronics Engineers). The picture: representable numbers are dense near 0 and get sparser further away."
  ],
  41: [
    "Consequences you can try in Python (which uses 64-bit doubles):",
    "- `0.1 + 0.2 == 0.3` is **False** (0.1, 0.2, 0.3 are not exact in binary), but `0.2 + 0.3 == 0.5` is True",
    "- `math.sqrt(3)*math.sqrt(3) == 3` is False, `math.sqrt(3*3) == 3` is True",
    "- no associativity: `(0.7 + 0.2) + 0.1` = 0.9999999999999999 but `(0.7 + 0.1) + 0.2` = 1.0",
    "In 32-bit float, 16777216.0 + 1 = 16777216.0: 16777216 = 2²⁴ and floats only have 24 bits of precision, so above 2²⁴ the step between neighbours is 2 (next is 16777218). After 167772160 the next float is 167772176 (step 16).",
    "The `float(…)` lines are Python doubles (53-bit precision): exact up to 2⁵³ ≈ 9·10¹⁵, so the 17-digit number 12345678910111213 cannot be stored exactly.",
    "! Never compare floats with ==; use a tolerance. The gap between floats grows with their size."
  ],
  42: [
    "Floating point is scientific notation in base 2. 12345 = 1.2345 × 10⁴; in binary 101010 = 1.01010 × 2⁵.",
    "In binary the first digit of a normalised number is **always 1**, so IEEE 754 does not store it (the “hidden bit”), gaining one bit of precision for free."
  ],
  43: [
    "**IEEE 754 single precision (32 bits):** 1 sign bit s | 8 exponent bits e | 23 fraction (mantissa) bits m.",
    "    x = (-1)^s × 1.m × 2^(e - 127)",
    "The exponent is stored with a **bias** of 127 (stored e = real exponent + 127), so it needs no sign of its own.",
    "Worked example 0.15625 = 1/8 + 1/32 = 0.00101₂ = 1.01₂ × 2⁻³: s = 0, e = −3 + 127 = 124 = 01111100, m = 0100…0. Hex `0x3E200000`.",
    "Changing the fraction to 1000…0 gives 1.5 × 2⁻³ = 0.1875 (`0x3E400000`).",
    "- 1 = `0x3F800000` (e = 127), −1 = `0xBF800000` (only the sign bit changes), 2 = `0x40000000` (e = 128)",
    "- e = 11111111 with fraction 0 is **infinity**: +∞ = `0x7F800000`, −∞ = `0xFF800000` (the slide writes them with the 1. in front, but special values ignore the hidden bit)",
    "! Encode: write as 1.xxx × 2^E, sign bit, e = E + 127 in 8 bits, then the bits after the point padded to 23. Group into hex."
  ],
  44: [
    "More values:",
    "- π ≈ 3.14159265 = 1.1001001000011111101101…₂ × 2¹, so e = 128. With rounding to nearest the stored float is `0x40490FDB` (fraction ending …011; the slide shows the truncated …010).",
    "- **+0** = `0x00000000`, **−0** = `0x80000000`: exponent field 0 is special, the hidden 1 does **not** apply there (that range holds zero and the tiny “denormal” numbers).",
    "- **NaN** (Not a Number, e.g. 0/0 or sqrt(−1)): exponent all 1s and fraction ≠ 0. If the top fraction bit is 0 it is a *signaling* NaN (`0x7F800001`–`0x7FBFFFFF`, and with sign 1 `0xFF800001`–`0xFFBFFFFF`); if it is 1 it is a *quiet* NaN (`0x7FC00000`–`0x7FFFFFFF`, `0xFFC00000`–`0xFFFFFFFF`).",
    "! Exponent 0 → zero/denormals; exponent 255 → ∞ (fraction 0) or NaN (fraction ≠ 0). Useful values: largest float `0x7F7FFFFF` ≈ 3.4·10³⁸, smallest > 1 is `0x3F800001` = 1 + 2⁻²³."
  ],
  45: [
    "Summary: the FSM example, integer multiplication (unsigned, signed, combinational, sequential), integer division, IEEE 754 floating point and its surprises."
  ],
  46: [
    "Next: computer architectures and instruction sets (ISA = Instruction Set Architecture)."
  ],
  47: [
    "Reading: Patterson & Hennessy (PH book) sections 3.3 Multiplication, 3.4 Division, 3.5 Floating Point; Computerphile videos on floating point; Julia Evans' list of floating-point surprises. The h-schmidt.net converter (linked on slides 43–44) lets you click bits and see the value."
  ],
  48: [
    "End of the deck."
  ]
}

});
