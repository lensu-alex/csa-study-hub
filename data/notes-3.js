// Plain-language explanations shown next to each slide: lectures 0x06, 0x07, 0x08 (slides in Romanian).
// One entry per slide number. Each entry is a list of strings:
//   "text"        a paragraph            "- text"   a bullet
//   "    text"    a line of code         "! text"   a "remember this" box
// Inside text, `backticks` mark code and **stars** mark bold.
window.CSA_NOTES = Object.assign(window.CSA_NOTES || {}, {

c6: {
  1: [
    "**Arhitectura calculatoarelor moderne** = modern computer architecture. Lecture 0x06: how a real computer is put together (CPU, memory, storage, bus) and what happens when you press the power button."
  ],
  2: [
    "**Data trecută** = last time: sequential logic, binary integer multiplication and division, floating-point representation and floating-point operations."
  ],
  3: [
    "**Cuprins** = contents: the basic architecture of computers, and some details about each hardware component."
  ],
  4: [
    "**Structura cursului** = course structure, \"where are we\". We are leaving digital circuits and logic behind and moving to *computer architectures*, *instruction sets* (seturi de instrucțiuni), assembly, compilers and pipelining."
  ],
  5: [
    "The layers of abstraction, top to bottom: **problem → algorithm → program → OS/VM (operating system / virtual machine) → ISA (Instruction Set Architecture) → microarchitecture → logic → circuits → electrons/physics**.",
    "The highlighted box is where this part of the course lives: the ISA (what instructions the CPU offers to software) and the microarchitecture (how the chip actually implements them).",
    "! The ISA is the contract between software and hardware. x86 is an ISA; an Intel Core i7 and an AMD Ryzen are two different microarchitectures for it."
  ],
  6: [
    "**Operații de bază** = basic operations of a computer: what happens at power-on (pornirea sistemului).",
    "- Power reaches the components, the CPU starts and runs the **BIOS** (Basic Input Output System).",
    "- The BIOS tests the hardware (RAM, I/O, disk). This check is called POST (Power-On Self-Test).",
    "- The BIOS is stored in **ROM** (Read Only Memory) on the motherboard, a non-volatile memory, and copied to RAM to run.",
    "- It keeps the time using the **CMOS Real-Time Clock** (a small battery-powered clock chip). You reach its setup screen with F2 (or Del) at boot.",
    "- Then the BIOS runs the **boot code**, which looks for the operating system (on disk, CD or USB stick) and loads it into RAM.",
    "! Boot order: power → CPU → BIOS (from ROM) → hardware test → boot code → OS loaded into RAM → OS takes control."
  ],
  7: [
    "Two setup screens: the old blue/grey **BIOS** menus and the graphical **UEFI** (Unified Extensible Firmware Interface) screen. UEFI is the modern replacement for BIOS: mouse support, large disks (GPT partitions), secure boot. Both do the same job: set up the hardware and start the OS."
  ],
  8: [
    "More on the BIOS chip:",
    "- Stored in ROM, sometimes in **PROM** (Programmable ROM, written once), **EPROM** (Erasable PROM, erased with UV light through the little window you see on the chip) or **EEPROM** (Electrically Erasable PROM, rewritten electrically).",
    "- Writing a ROM is called \"burning\" or \"flashing\" it. Updating your BIOS = flashing.",
    "- It is **firmware**: software stored permanently inside hardware.",
    "- A ROM is in fact a **combinational circuit**: N address bits go in, b data bits come out. A 2^N × b ROM is just a truth table with 2^N rows of b bits each.",
    "! ROM = combinational circuit (address in → content out, no state). Example: a 2^10 × 8 ROM has 10 address lines and 8 data lines, 1024 bytes."
  ],
  9: [
    "**Mai multe sisteme de operare** = several operating systems on the same computer. The screenshot is **GRUB** (GRand Unified Bootloader), the boot menu on Linux machines that lets you choose Ubuntu, a recovery mode, a memory test or Windows."
  ],
  10: [
    "**OS-ul preia controlul** = the OS takes over from the BIOS. From then on only the OS touches peripherals directly, through **drivers** (code that knows how to talk to one device).",
    "- **Virtualizare** (hardware virtualization): a **hypervisor** runs several OSs at once. *Type 1* (native, bare metal) runs directly on hardware (e.g. VMware ESXi, Xen); *Type 2* (hosted) runs as a program inside a normal OS (e.g. VirtualBox).",
    "- **Emulare** = emulation: software imitates a different CPU/hardware (slower, e.g. QEMU running ARM code on x86).",
    "- **Containere** (Docker): share the host's kernel, only isolate processes and files. Much lighter than a virtual machine.",
    "! Past exam: \"the technology that lets you run virtual machines is …\" → virtualization (a hypervisor)."
  ],
  11: [
    "Adds: the OS gives each running process an **abstract view of memory** (virtual memory: each process thinks it owns the whole address space).",
    "Once the OS is running, the boot sequence is over and the computer enters its normal processing cycle (fetch, decode, execute, again and again)."
  ],
  12: [
    "**Arhitectura de bază** = basic architecture. A computer must be able to:",
    "- **compute** (să calculeze): execute instructions;",
    "- **communicate** (să comunice): move bits between electronic components;",
    "- **store** (să stocheze): keep the data the instructions use, and the instructions themselves."
  ],
  13: [
    "The basic block diagram. Translations: **Unitatea de Control** = control unit (CU), **Unitatea Aritmetică/Logică** = arithmetic logic unit (ALU, Romanian UAL), **Regiștri** = registers, **Memoria Principală** = main memory (RAM), **Memoria de Stocare** = storage (disk), **Periferice Intrare/Ieșire** = input/output peripherals.",
    "Everything talks over a shared **BUS** (a set of wires carrying addresses, data and control signals)."
  ],
  14: [
    "Adds **DMA** (Direct Memory Access): a device (e.g. the disk) copies data straight into RAM without the CPU moving every byte. The CPU only starts the transfer and is told (by an interrupt) when it is done."
  ],
  15: [
    "Adds **controllers**: each peripheral and each memory has a small chip that translates bus commands into what the device understands (memory controller, disk controller, USB controller…)."
  ],
  16: [
    "A classic PC motherboard layout. The **northbridge** (memory controller hub) connects the CPU to fast things: RAM and the graphics card. The **southbridge** (I/O controller hub) handles slower things: PCI slots, SATA/IDE disks, USB, Ethernet, audio, the CMOS memory. The **Flash ROM** holding the BIOS hangs off the LPC (Low Pin Count) bus.",
    "Modern CPUs have absorbed the northbridge (the memory controller is now on the CPU chip)."
  ],
  17: [
    "**Tipul arhitecturii** = architecture type.",
    "- **Harvard**: separate memories (and buses) for code (memorie cod) and data (memorie date). The CPU can fetch an instruction and read data at the same time.",
    "- **von Neumann**: one memory holds both code and data (memorie cod/date), one bus. Simpler, but instruction fetch and data access compete for the bus (the \"von Neumann bottleneck\").",
    "Red note: recent computers are starting to not be von Neumann. In practice CPUs use separate L1 caches for instructions and data (Harvard-like inside) but one shared RAM (von Neumann outside).",
    "! Harvard = code and data in separate memories; von Neumann = one memory for both (stored-program computer)."
  ],
  18: [
    "**Unitatea Centrală de Procesare** = Central Processing Unit (CPU), the \"brain\" (creierul) that executes instructions. It has 5 main components; the first is the **clock** (ceasul).",
    "The clock is a circuit that produces a regular square wave; every sequential part (registers, flip-flops) updates on its ticks. Its frequency is measured in MHz or GHz.",
    "Example: 3 GHz = 3·10^9 ticks per second, so one cycle lasts 1/(3·10^9) s ≈ 0.33 ns. Higher is better *in general*, but not the only thing that matters (see CPI later)."
  ],
  19: [
    "Component 2: **registers** (regiștri), the CPU's own tiny, very fast \"memory\". On 32-bit x86: `%eax`, `%ebx`, `%ecx`, `%edx`, `%esi`, `%edi`, `%esp`, `%ebp`, plus `%eip` (instruction pointer) and `EFLAGS`."
  ],
  20: [
    "Component 3: the **ALU** (UAL, \"operations\"): integer arithmetic, logic operations (AND, OR, XOR, NOT, shifts), floating-point arithmetic, and special operations (sqrt, exp, trigonometric functions).",
    "Red question: after any operation we know \"for free\" whether the result was zero. Is that useful? Yes: the ALU sets the **zero flag** (ZF) in EFLAGS, and conditional jumps use it.",
    "    subl $1, %ecx      # sets ZF when %ecx becomes 0",
    "    jnz loop           # jump back while not zero, no separate compare needed"
  ],
  21: [
    "Component 4: the **BUS**. The CPU needs bit strings from main memory or storage, needs to write results back, and coordinates the peripherals: all of it travels over the bus."
  ],
  22: [
    "Component 5: the **control unit** (UC, \"the instructions\"). It repeats three steps:",
    "- **fetch**: read the next instruction from memory, at the address held in the **Instruction Pointer** (IP; `%eip` on x86);",
    "- **decode**: the *instruction decoder* circuit looks at the bits to understand what to do;",
    "- **execute**: do it. This may change IP (a jump) or send something over the bus to memory. Then compute the next IP.",
    "! Fetch → decode → execute, then update IP. This loop is the whole life of a CPU."
  ],
  23: [
    "A worked example with a made-up 8-bit instruction format:",
    "- **fetch**: IP = 10011 (address). After reading, IP moves to the next instruction.",
    "- **decode**: bits `11000110` are split as opcode = `110`, operand1 = `00`, operand2 = `110`. Opcode 110 means \"add the immediate value A to register R\"; R = 00 is EAX by convention; A = 110₂ = 6.",
    "- **execute**: send EAX ← EAX + 6 to the ALU, write the result back into EAX.",
    "In real x86 AT&T syntax this is:",
    "    addl $6, %eax"
  ],
  24: [
    "Same idea with two registers: bits `1110011` decode as opcode = `111` (\"add register A to register R\"), R = `00` = EAX, A = `11` = EDX. Execute: EAX ← EAX + EDX.",
    "    addl %edx, %eax    # AT&T: source first, destination last",
    "Notice the opcode decides how the remaining bits are read: here the second operand is a register number, on the previous slide it was a constant."
  ],
  25: [
    "The control unit's steps, split into the classic **5 pipeline stages**:",
    "- **IF** (Instruction Fetch): read the instruction from memory;",
    "- **ID** (Instruction Decode): decode it (and read the registers);",
    "- **EX** (Execute): the actual computation in the ALU;",
    "- **MEM** (Memory Access): any load/store to memory;",
    "- **WB** (Write Back): write the result back (into a register).",
    "The diagram shows instructions overlapping: while instruction 1 is in EX, instruction 2 is in ID, instruction 3 in IF. That is **pipelining**, the subject of lecture 0x08. **Interrupts** (handled by an interrupt handler) can break this flow.",
    "! IF, ID, EX, MEM, WB: memorize the five stage names and their order."
  ],
  26: [
    "Summary of the 5 CPU components: **clock**, **registers** (memory), **ALU** (operations), **bus**, **control unit** (instructions)."
  ],
  27: [
    "**Memoria principală** = main memory: holds code and data, and is **volatile** (loses its content without power).",
    "- **SRAM** (Static RAM): built from flip-flops (about 6 transistors per bit). Fast, expensive. CPU registers and caches are this kind.",
    "- **DRAM** (Dynamic RAM): each bit is one transistor + one capacitor. Capacitors leak charge, so DRAM must be **refreshed** every few tens of milliseconds.",
    "Red questions: why is DRAM cheaper? Fewer components per bit, so more bits per chip area. Disadvantages? Slower, needs refresh, reads are destructive and must be rewritten.",
    "! SRAM = flip-flops, fast, expensive, no refresh (caches). DRAM = transistor + capacitor, dense, cheap, needs refresh (main RAM)."
  ],
  28: [
    "**DDR RAM** = Double Data Rate RAM (DDR4, DDR5, DDR6): transfers data on **both** the rising and the falling edge of the clock, so twice per cycle (see the picture: SDRAM one blue block per cycle, DDR SDRAM two red blocks).",
    "Performance depends on: capacity (capacitate), whether it has **ECC** (Error-Correcting Code, built-in error correction, think Hamming codes), access time (how long from the read command until the data is ready, plus the refresh time) and power consumption.",
    "Example: DDR4 with a 1333 MHz clock does 2666 million transfers/s, which is why it is sold as \"DDR4-2666\"."
  ],
  29: [
    "**Ce avem azi?** = what do we have today? A chart of transfer rate per pin (Mb/s, log scale) by year: DDR2→DDR5, low-power LPDDR, and graphics GDDR (fastest). The rate roughly doubles every few years."
  ],
  30: [
    "**Ce ne interesează la memorie?** = what do we care about in memory? A laptop spec table: capacity 32 GB, type DDR4, 4 slots (2 used), frequency 2666 MHz, maximum supported 128 GB. These are the numbers you read when buying RAM."
  ],
  31: [
    "**Memoria de stocare** = storage: holds code and data and is **non-volatile** (keeps it without power).",
    "- **SSD** (Solid State Disk): flash memory, fast, (still) more expensive per GB, and writing is much slower than reading.",
    "- **HDD** (Hard Disk Drive): mechanical, spinning platters and a moving read/write head, so slow random access and fragile (the picture shows the SSD tolerates much stronger shocks)."
  ],
  32: [
    "The **bus** connects CPU and memory. Its properties: **bandwidth** (capacitate: how many bits per transfer, e.g. 64 bits wide) and **speed** (MHz). Bandwidth per second = width × transfers per second.",
    "Example: a 64-bit (8-byte) bus at 2666 MT/s moves 8 × 2666·10^6 ≈ 21.3 GB/s."
  ],
  33: [
    "The full basic diagram again. Red note: such a system can only execute **machine code for a single stream** (one instruction stream at a time). Running several streams in parallel needs more cores or the tricks of later lectures (pipelining, out-of-order execution)."
  ],
  34: [
    "**Ce am făcut astăzi** = what we did today: the basic architecture of computers, and the Instruction Set Architecture (ISA)."
  ],
  35: [
    "**Data viitoare** = next time: more on basic architecture, and from source code to machine code (lecture 0x07)."
  ],
  36: [
    "**Lectură suplimentară** = further reading: Patterson & Hennessy (\"PH book\") sections 2.5 and 4.1–4.4, Ben Eater's videos on a 7-segment decoder and on replacing combinational logic with an EEPROM (the \"ROM is a truth table\" idea from slide 8), and the Crash Course Computer Science episodes on the ALU, registers/RAM, the CPU and instructions."
  ],
  37: [
    "Empty closing slide."
  ]
},

c7: {
  1: [
    "**De la cod sursă la execuție** = from source code to execution. Lecture 0x07: what the ISA contains, how C or assembly becomes machine code, how to inspect a binary, and why the OS stops data from being run as code."
  ],
  2: [
    "**Data trecută** = last time: the basic architecture of computers. One conclusion: **communication** between components is as important as the processing itself."
  ],
  3: [
    "**Cuprins** = contents: short review of the basic architecture, the ISA (Instruction Set Architecture), from source code to machine code, software cracking (modifying a binary), and executing data (executarea datelor)."
  ],
  4: [
    "Review of the basic diagram from lecture 0x06: CPU (control unit, ALU, registers), main memory, storage, input and output peripherals, all joined by the bus."
  ],
  5: [
    "Red note: communication with peripherals usually goes through **buffers in memory** (buffer-e). The device writes into a RAM area (often with DMA) and the CPU reads it from there, rather than talking to the device byte by byte."
  ],
  6: [
    "Red note: such a system can **only execute machine code**. Everything you write (C, assembly, Python) must end up as machine code to run."
  ],
  7: [
    "**Cod mașină** = machine code: binary instructions executed directly by the CPU. The CPU can only run machine code (CM); anything else is translated into it.",
    "Machine code comes from source code. Source code is generic; machine code is specific to the assembler, the CPU and the OS.",
    "The diagram: each source file goes through the **assembler** (or compiler) into an **object file** (.o, machine code that is not yet runnable); the **linker** joins all object files with the **program library** (e.g. the C standard library) into one **executable file**."
  ],
  8: [
    "Your first lab program, built without the C library:",
    "    as --32 program_exit.asm -o program_exit.o     # assemble: text -> object file (32-bit)",
    "    ld -m elf_i386 program_exit.o -o program_exit  # link into a 32-bit ELF executable",
    "    ./program_exit                                 # run it",
    "`ld` is the linker. Without libc, the program starts at the label `_start` and must end itself with the `exit` system call (`int $0x80` with `%eax = 1`)."
  ],
  9: [
    "For lab programs that call `scanf`/`printf`, link with `gcc` instead of `ld`:",
    "    as --32 matrix.asm -o matrix.o",
    "    gcc -m32 matrix.o -o matrix",
    "    ./matrix",
    "`gcc` calls `ld` for you and adds the C library and its start-up code, which then calls your `main`.",
    "! `ld` alone: entry point `_start`, no libc. `gcc -m32`: entry point `main`, libc linked in, so `printf`/`scanf` work."
  ],
  10: [
    "**În general** = in general (not just for assembly): **source code → (compile) → assembly → (assemble) → object file → (link, with libraries) → binary (executable) file → (load) → process** running in memory.",
    "! Compile, assemble, link, load: four steps, in this order. The loader is part of the OS."
  ],
  11: [
    "One C file at three stages:",
    "- `main.c`: prints \"hello\" and returns 42.",
    "- `gcc -S main.c` gives the assembly `main.s` (here 64-bit). Note `printf(\"hello\\n\")` became `call puts@PLT` (the compiler simplified it), and `return 42` became `movl $42, %eax` (the return value travels in `%eax`). Lines starting with `.cfi` are debug/unwinding info, ignore them.",
    "- `gcc -o main main.c` gives the binary. Its `hexdump` starts with `457f 464c`: hexdump shows 2-byte words in little-endian order, so the bytes are `7f 45 4c 46` = `\\x7f E L F`, the ELF magic number.",
    "! Every Linux executable starts with the 4 bytes 7f 45 4c 46 (\"\\x7fELF\")."
  ],
  12: [
    "`objdump -d main` disassembles the binary: address, the raw machine-code bytes, and the assembly they mean. For example:",
    "    114d:  55               push %rbp",
    "    115d:  b8 2a 00 00 00   mov  $0x2a,%eax     # 0x2a = 42",
    "    1163:  c3               retq"
  ],
  13: [
    "Look at `b8 2a 00 00 00`: opcode `b8` (\"move a 32-bit constant into %eax\") followed by 42 written as `2a 00 00 00`, least significant byte first. That is **little-endian** order, which x86 uses.",
    "- **Big-endian**: 0x0A0B0C0D is stored as 0A 0B 0C 0D (most significant byte at the lowest address).",
    "- **Little-endian**: stored as 0D 0C 0B 0A (least significant byte first).",
    "Red note: instructions do not all have the same length: `55` is 1 byte, `b8 2a 00 00 00` is 5, the `lea` is 7. x86 is a variable-length (CISC) ISA; RISC ISAs like RISC-V or ARM use fixed 4-byte instructions.",
    "! x86 is little-endian. To store 0x12345678 at address a: a: 78, a+1: 56, a+2: 34, a+3: 12."
  ],
  14: [
    "**Arhitectura setului de instrucțiuni** = Instruction Set Architecture (ISA): the syntax and meaning of the assembly language, i.e. everything a programmer can see: **registers** (regiștri), **instructions** (instrucțiuni), **data types** (tipuri de date) and **memory addressing modes** (metode de adresare a memoriei)."
  ],
  15: [
    "Registers of 32-bit x86. The general-purpose ones: `%eax` (accumulator), `%ebx` (base), `%ecx` (counter), `%edx` (data), `%esi` (source index), `%edi` (destination index), `%esp` (stack pointer), `%ebp` (base pointer).",
    "- The low 16 bits of `%eax` are `%ax`, which splits into `%ah` (high byte) and `%al` (low byte); same for b, c, d.",
    "- **FLAGS**: status bits set by operations (zero, carry, sign, overflow).",
    "- **IP** (Instruction Pointer, `%eip`): address of the next instruction to execute.",
    "- **ESP** (Stack Pointer): address of the top of the stack.",
    "- **XMM** (for SSE) / **YMM** (for AVX): wide registers for vector operations (several numbers at once).",
    "Sizes: 4 bits = nibble, 8 = byte, 16 = word, 32 = dword (double word), 64 = qword (quad word).",
    "! Example: if `%eax = 0x12345678` then `%ax = 0x5678`, `%ah = 0x56`, `%al = 0x78`."
  ],
  16: [
    "Same slide with the reference: the full list of registers and instructions is in the *Intel 64 and IA-32 Architectures Software Developer Manuals*."
  ],
  17: [
    "**Regiștrii sunt grupați și indexați** = registers are grouped and indexed in a **register file**: a small memory addressed by register number.",
    "- **read register 1 / 2**: the numbers (indexes) of the two registers to read;",
    "- **read data 1 / 2**: the values that come out;",
    "- **write register**: the number of the register to write;",
    "- **write data**: the value to write.",
    "Two read ports and one write port, because a typical instruction like `add %ebx, %eax` reads two registers and writes one."
  ],
  18: [
    "Inside the read side: each read port is a **multiplexer** (Mux) whose select input is the register number. It picks one of registers 0…n−1 and sends it to *read data*. Pure combinational logic from lectures 0x03–0x04."
  ],
  19: [
    "Inside the write side: an **n-to-2^n decoder** turns the register number into one active line; it is ANDed with the **Write** signal, so only that one register's clock/enable (C) input fires and it loads the **register data** (D)."
  ],
  20: [
    "**Instrucțiuni**: the format is `<opcode> <operand list>`. In AT&T syntax, `add op1, op2` means **op2 ← op2 + op1** (destination last).",
    "Categories:",
    "- **data transfer**: `mov`, `cmov` (conditional move), `movq`, `movs`, `movz` (move with sign/zero extension), `push`, `pop`;",
    "- **arithmetic and logic**: `add`, `sub`, `mul`, `imul`, `div`, `idiv`, `sal`, `sar`, `shl`, `shr`, `and`, `or`, `not`, `xor`, `test`, `cmp`;",
    "- **program control**: `call`, `ret`, `j*` (all jumps: `jmp`, `je`, `jne`, `jl`, …).",
    "    movl $5, %eax     # eax = 5",
    "    subl $2, %eax     # eax = eax - 2 = 3",
    "! AT&T: source first, destination last. `subl %ebx, %eax` computes eax = eax − ebx."
  ],
  21: [
    "**Tipuri de date** = data types. The table maps C types to Intel names, the GAS (GNU assembler) instruction suffix, and the size on x86-64:",
    "- `char` byte `b` 1; `short` word `w` 2; `int`/`unsigned` double word `l` 4;",
    "- `long`, `unsigned long`, `char *` quad word `q` 8; `float` `s` 4; `double` `d` 8; `long double` `t` 16.",
    "Red note: small variations depending on platform (Windows vs Linux etc.). In the lab you compile with `gcc -m32`, where `long` and pointers are **4 bytes** (suffix `l`), not 8.",
    "! The suffix gives the operand size: `movb` 1 byte, `movw` 2, `movl` 4, `movq` 8."
  ],
  22: [
    "**Metode de adresare** = addressing modes (examples use 64-bit registers; in the lab use the `%e..` versions):",
    "- immediate: `mov $172, %edi` (the constant 172);",
    "- register: `mov %ecx, %edi`;",
    "- direct memory: `mov 0x172, %edi` (the value *at address* 0x172; no `$`!);",
    "- register indirect: `mov (%eax), %edi` (value at the address in %eax);",
    "- indirect with displacement: `mov 172(%eax), %edi` (address = %eax + 172);",
    "- IP-relative: `mov 172(%rip), %rdi` (64-bit only, used for global variables);",
    "- general form: `mov 172(%edi, %edx, 8), %eax` → address = **Base + Index·Scale + Displacement** = %edi + %edx·8 + 172. Scale is 1, 2, 4 or 8.",
    "Example: with `%edi = 1000`, `%edx = 3`: address = 1000 + 24 + 172 = 1196.",
    "! `$` means a constant. `mov $5, %eax` puts 5 in eax; `mov 5, %eax` reads memory at address 5."
  ],
  23: [
    "Common instructions you will meet: `mov`, `push`, `call`, `cmp`, `add`, `pop`, `lea`, `test`, `je`, `xor`, `jmp`, `jne`, `ret`, `inc`/`sub`.",
    "- `lea` (load effective address) computes an address without reading memory: `leal 4(%eax,%ebx,2), %ecx` → ecx = eax + 2·ebx + 4.",
    "- `test a, b` does a AND b and only sets flags; `cmp a, b` does b − a and only sets flags.",
    "- `xorl %eax, %eax` is the usual way to set eax to 0."
  ],
  24: [
    "**Excepție de la regulă** = exception to the rule: **bytecode** (interpreted code). The instructions are run by an **interpreter** (a program) which then drives the CPU.",
    "- Java: `.java` → `javac` → bytecode `.class` → run by the JVM (Java Virtual Machine) on Windows, Linux or Mac.",
    "- C#: CIL (Common Intermediate Language) → CLR (Common Language Runtime, .NET).",
    "- Python: `.py` → bytecode `.pyc` → Python virtual machine. JavaScript: `.js` → V8 or SpiderMonkey.",
    "The same bytecode runs on any machine that has the interpreter."
  ],
  25: [
    "Adds: all this is **slow** because there is one more processing step. **JIT compilation** (Just-In-Time) helps: the interpreter compiles frequently-run bytecode into real machine code while the program runs (Java's HotSpot, JavaScript's V8)."
  ],
  26: [
    "**Un exemplu** = an example: a small C program that checks a licence key given on the command line, using `if (argc == 2)` and `strcmp`, and prints one of several messages.",
    "The point of the example: whatever you write in C ends up as machine code that anyone holding the binary can read."
  ],
  27: [
    "The same program seen in `gdb` (`disassemble main`, here in Intel syntax: destination first, no `%`). The blue notes match assembly to C:",
    "- \"checks whether something equals 2\": a `cmp` with 2 followed by a conditional jump is the `if (argc == 2)`;",
    "- \"call to strcmp, then jne\": the second `if`;",
    "- \"another call to puts, do we have this in the code?\": no, the source uses `printf`; the compiler replaced `printf` of a constant string ending in `\\n` with the cheaper `puts`.",
    "! A C `if` compiles to a compare/test that sets the flags, followed by a conditional jump that skips the \"then\" block."
  ],
  28: [
    "The disassembly with arrows to the C lines each part came from: each `if` became a `cmp`/`test` plus a conditional jump, and each `printf` became a `lea` (load the string's address) plus a `call`."
  ],
  29: [
    "**Informațiile executabilului** = tools for inspecting an executable:",
    "- `file`: what kind of file it is (e.g. ELF 64-bit executable);",
    "- `hexdump -C`: raw bytes in hex plus their ASCII text;",
    "- `hexeditor`: view and edit the bytes;",
    "- `strings`: print every readable text string in the file (constant strings in a program are stored as plain text);",
    "- `objdump -x`: headers and sections; `objdump -d`: disassembly;",
    "- advanced binary analysis: **radare2** (r2) and **Ghidra** (a free reverse-engineering tool that can even reconstruct C-like code)."
  ],
  30: [
    "`objdump -d` of the same program, AT&T syntax, with the machine-code bytes next to each instruction. Note that a conditional jump is just a short opcode byte followed by a relative offset, like any other instruction."
  ],
  31: [
    "The binary opened in a hex editor. The lesson: a program on disk is just bytes. Each instruction's encoding (opcode) is listed in the Intel manuals, so the bytes in the file map one-to-one to the instructions `objdump` showed.",
    "The slide's question (which opcode a different jump would have) is answered by looking up the instruction in the Intel manual; this is the idea behind \"software cracking\": changing a program's behaviour by editing its machine code."
  ],
  32: [
    "Adds: other things in the file can be edited too, such as the stored text strings, since they sit in the binary as plain bytes."
  ],
  33: [
    "**Ce am făcut?** = what did we do? We **permanently modified the binary file**. How can you tell whether a file was modified? Compare its **hash** (checksum) with the official one: download pages (here Kali Linux) publish a **SHA-256** sum next to each file. Any changed byte gives a completely different hash. Code signing works on the same idea.",
    "! Integrity check: compute `sha256sum file` and compare with the published value."
  ],
  34: [
    "**Execuția datelor** = executing data. A simple C program (`shellcode.c`) that uses the `execve` system call to replace itself with another program (`/bin/ls -l`) and prints an error if that fails."
  ],
  35: [
    "**Același program în Assembly** = the same idea written in 32-bit assembly and its `objdump`. It makes a system call through `int $0x80` with the call number in `%eax`, then exits (`movl $1, %eax`, `int $0x80`).",
    "The machine-code bytes of these instructions can be copied out as a short string of bytes: that string is called **shellcode**."
  ],
  36: [
    "**Un program echivalent** = an equivalent program: the machine-code bytes are stored in a C string (data), then the program casts the string's address to a function pointer and calls it, so the CPU jumps into the data and runs it as instructions.",
    "Red question: what happens here? The CPU cannot tell code from data: bytes are instructions if `%eip` points at them (von Neumann: one memory for both)."
  ],
  37: [
    "Red note: such programs **no longer run on modern OSs** because **DEP** (Data Execution Prevention) is on: memory pages holding data are marked non-executable (the **NX** bit, \"no execute\"), so jumping into them crashes the program instead of running the bytes.",
    "! DEP/NX: a page can be writable or executable, normally not both. It blocks running injected data as code."
  ],
  38: [
    "**Ce am făcut astăzi** = what we did today: the ISA, from source code to machine code, and a simple example of modifying a binary and of executing data as code."
  ],
  39: [
    "**Data viitoare** = next time: concepts that bring more performance: pipelining, branch prediction, out-of-order execution, multiprocessor systems, computer performance."
  ],
  40: [
    "**Lectură suplimentară** = further reading: Patterson & Hennessy 1.3 (Below Your Program), 1.4 (Under the Covers), 2.15 (Compiling C and Interpreting Java)."
  ],
  41: [
    "Empty closing slide."
  ]
},

c8: {
  1: [
    "Lecture 0x08: **pipelining, branch prediction, out-of-order execution**: three tricks that make a CPU run more instructions per second without raising the clock frequency."
  ],
  2: [
    "**Data trecută** = last time: the ISA, from source code to machine code (remember the lecture 0x00 demo running Doom in the browser), and a simple example of modifying a binary and executing data.",
    "If you like security (binary exploitation): learn C and assembly well (the stack, procedure calls), take the Operating Systems course (year II, semester I), read J. Erickson, *Hacking: The Art of Exploitation*, and practise on legal exercises such as Protostar and **CTF** (Capture The Flag) competitions."
  ],
  3: [
    "**Cuprins** = contents: three mechanisms for faster execution:",
    "- **pipelining** (conductă de date, \"data pipe\");",
    "- **branch prediction** (predicția salturilor);",
    "- **out-of-order execution** (execuția în ordine arbitrară)."
  ],
  4: [
    "The CPU executes each instruction in steps: **IF** (Instruction Fetch), **ID** (Instruction Decode, which may include COA = Calculate Operand Address, FO/FOs = Fetch Operand(s)), **EX** (Execution), **MEM** (Memory Access), **WB** (Write Back).",
    "The diagram shows the *non-pipelined* way: instruction 2 starts only after instruction 1 finishes all 5 stages. With 5 stages of 1 cycle each, n instructions take **5n cycles**.",
    "! The 5 classic stages: IF, ID, EX, MEM, WB."
  ],
  5: [
    "**Pipelining** is a kind of **ILP** (Instruction Level Parallelism): parallelism *inside one instruction stream*, different from task/process-level parallelism (threads and processes).",
    "Idea: an **assembly line** (o linie de asamblare). Each stage is a separate piece of hardware, so while instruction 1 is in EX, instruction 2 can be in ID and instruction 3 in IF. In the red box (one clock cycle) all 5 stages are busy with 5 different instructions: **maximum efficiency** (eficiență maximă).",
    "Worked example, k = 5 stages, n instructions, no hazards:",
    "- without pipelining: 5n cycles. For n = 5: 25 cycles.",
    "- with pipelining: the first instruction needs k = 5 cycles, then one finishes every cycle: **k + n − 1** cycles. For n = 5: 5 + 4 = 9 cycles. For n = 100: 104 cycles instead of 500.",
    "! Pipeline time = k + (n − 1) cycles. Speed-up = k·n / (k + n − 1) → approaches k (here 5) for large n. Each instruction still takes 5 cycles (latency); what improves is throughput (1 instruction per cycle, CPI → 1)."
  ],
  6: [
    "The picture looks good, but we cannot always do it. **Pipeline stalls** (întârzieri) are delays caused by **hazards**:",
    "- **structural hazards**: a hardware unit is already in use, two instructions want the same unit in the same cycle;",
    "- **data hazards**: the data is not ready yet, an instruction depends on the result of a previous one;",
    "- **control hazards**: we do not know the next instruction, because of a jump whose outcome is not known yet.",
    "! Three hazard types: structural (resource), data (dependence), control (branches)."
  ],
  7: [
    "**Structural hazards**: two instructions try to use the same unit. Example: with a single memory, an IF (reading an instruction) and a MEM (reading data) in the same cycle collide; that is one reason CPUs have separate instruction and data caches (Harvard-style).",
    "Red note: a **superscalar** CPU duplicates hardware, so it can push 2 (or more) instructions through each stage per cycle and finish more than one instruction per cycle. In the picture 10 instructions go through in pairs: 5 + (5 − 1) = 9 cycles instead of 5 + 9 = 14."
  ],
  8: [
    "**Data hazards**: an instruction depends on an earlier one. Three kinds (AT&T syntax: destination is the last operand):",
    "- **RAW** (Read After Write), *true dependence*: `add %ebx, %eax` writes %eax, then `sub %eax, %ecx` reads %eax. The second must wait for the real value.",
    "- **WAR** (Write After Read), *anti-dependence*: `add %ebx, %eax` reads %ebx, then `sub %ecx, %ebx` writes %ebx. The write must not happen before the read.",
    "- **WAW** (Write After Write), *output dependence*: `mov $0x10, %eax` then `mov $0x01, %eax`. The writes must land in order, so %eax ends as 1.",
    "Recipe: look at which register the first instruction *writes* and the second *reads* (RAW); the first *reads* and the second *writes* (WAR); both *write* (WAW).",
    "! Past exams: `R2 ← R4 + R7; R2 ← R1 + R3` → WAW. `%ebx ← %ecx·%eax; %eax ← %eax − %edx` → WAR (on %eax). `add x5,x1,x2; sub x6,x5,x3` → RAW (on x5). Only RAW is a real dependence; WAR and WAW are just name clashes, removable by renaming."
  ],
  9: [
    "The RAW case in the pipeline. `add %ebx, %eax` computes the new %eax in EX (cycle 3) but writes it to the register file only in WB (cycle 5). `sub %eax, %ecx` wants %eax when it reads registers in ID (cycle 3), too early, so it **stalls** in ID (the repeated ID boxes) until the value is written.",
    "Worked count (5 stages, register file written in the first half of a cycle and read in the second half, as in Patterson & Hennessy): I1 = IF1 ID2 EX3 MEM4 WB5; I2 = IF2, ID waits, ID5, EX6, MEM7, WB8. **2 stall cycles**, 8 cycles for 2 instructions instead of 6. (If the register file cannot write and read in the same cycle, it is 3 stalls.)",
    "Solution: **bypassing** (also called **forwarding**): send the ALU output straight from the end of I1's EX into I2's EX in the next cycle, without waiting for WB. Then I2 = IF2 ID3 EX4 MEM5 WB6: **0 stalls**.",
    "! With forwarding, ALU → ALU dependences cost nothing. A load followed by a use (`movl (%esi), %eax` then `addl %eax, %ebx`) still costs 1 stall: the data only exists after MEM."
  ],
  10: [
    "Extra complication: different instructions need a different number of CPU cycles (table):",
    "- integer/bit operations (`add`, `sub`, `and`, `or`, `xor`, `sar`, `sal`, `lea`): 1;",
    "- integer multiplication `mul`, `imul`: 3; integer division `div`, `idiv`: depends (20–80);",
    "- floating-point add `addss`, `addsd`: 3; FP multiply `mulss`, `mulsd`: 5; FP divide `divss`, `divsd`: 20–80; fused multiply-add `vfmadd…`: 5.",
    "(`ss` = scalar single precision, `sd` = scalar double precision.)",
    "Red question: what do we do then? A long `idiv` blocks everything behind it if we insist on strict order, which motivates the next slides.",
    "Example: `imull %ebx, %eax` then `addl %eax, %ecx`: the add needs the product, which is ready only 3 cycles later, so even with forwarding it waits 2 extra cycles."
  ],
  11: [
    "Same table. Red note: we have **special registers** for these operations (next slide)."
  ],
  12: [
    "For \"hard\" instructions there are special registers, the `%xmm` registers (`xmm8`–`xmm15` exist only in 64-bit mode). They are 128 bits wide and are used by **SSE** (Streaming SIMD Extensions; SIMD = Single Instruction, Multiple Data).",
    "- Originally: 4 multiplications of 32-bit floats at once. Since SSE2: 2 × 64-bit floats, 2 × 64-bit integers, 4 × 32-bit, 8 × 16-bit or 16 × 8-bit numbers.",
    "Example: adding two 4-component vectors (x, y, z, w) takes 4 additions normally, but only one `addps`:",
    "    movaps v1, %xmm0       # xmm0 = v1.w | v1.z | v1.y | v1.x",
    "    movaps v2, %xmm1       # xmm1 = v2.w | v2.z | v2.y | v2.x",
    "    addps  %xmm1, %xmm0    # 4 float additions in one instruction",
    "(`aps` = aligned packed single: 4 floats packed in one register.)"
  ],
  13: [
    "**Redenumirea regiștrilor** = **register renaming**. Code that uses only R1:",
    "    R1 = data[1024]",
    "    R1 = R1 + 2",
    "    data[1032] = R1",
    "    R1 = data[2048]",
    "    R1 = R1 + 4",
    "    data[2056] = R1",
    "What do you notice? The last three lines do not use any *value* from the first three, they only reuse the *name* R1. That creates false WAR and WAW hazards (line 4 writes R1 that line 3 reads; lines 1 and 4 both write R1), so the two halves must run one after the other."
  ],
  14: [
    "Equivalent code, better for pipelining: use **R2** in the second half. Now the two groups of 3 instructions share no register and can run **in parallel**.",
    "Modern CPUs do this automatically in hardware: they have many more physical registers than the ISA names (`%eax`…) and map each new write to a fresh physical register.",
    "! Renaming removes WAR and WAW hazards. It cannot remove RAW (a true dependence on a value)."
  ],
  15: [
    "What happens in modern processors? They read **a few hundred instructions** ahead and build, in hardware, a **data-flow graph**: which instruction needs which result.",
    "Example: `quad(a, b, c)` computes the two roots of a quadratic, r = (−b ± sqrt(b² − 4ac)) / 2a, in 11 steps (t1 … t9, r1, r2). The graph's nodes are the operations and its arrows are the RAW dependences.",
    "Red question: how do we execute this graph efficiently?"
  ],
  16: [
    "Answer: **out-of-order execution**: run every operation as soon as its inputs are ready, not in program order. Grouping by level of the graph:",
    "    1: t1 = a*c;  t3 = b*b;  t6 = -b;  t9 = 2*a",
    "    2: t2 = 4*t1",
    "    3: t4 = t3 - t2",
    "    4: t5 = sqrt(t4)",
    "    5: t7 = t6 - t5;  t8 = t6 + t5",
    "    6: r1 = t7/t9;  r2 = t8/t9",
    "**6 steps instead of 11** (if there are enough ALUs). The longest chain t1→t2→t4→t5→t7→r1 (the *critical path*) sets the minimum.",
    "Past-exam pattern: I1 R1 ← mem (done at cycle 5), I2 R2 ← mem (cycle 2), I3 R3 ← mem (cycle 3), I4 R2 ← R2 + R3, I5 R1 ← R1 + R2 + R3. Out of order: I4 needs I2 and I3, so it runs at **cycle 4**; I5 needs I1 (5) and I4 (4), so **cycle 6**.",
    "! Out-of-order: an instruction runs at (latest finish time of the instructions it depends on) + 1."
  ],
  17: [
    "**Branch prediction**: consider this 64-bit assembly. What does it do?",
    "    f2:   pushq %rbx",
    "          xorl  %ebx, %ebx        # i = 0",
    "    .L3:  movl  %ebx, %edi        # argument = i",
    "          addl  $1, %ebx          # i++",
    "          call  callfunc",
    "          cmpl  $10, %ebx",
    "          jne   .L3               # loop while i != 10",
    "          popq  %rbx",
    "          ret"
  ],
  18: [
    "It is a **for loop**: `for (i = 0; i < 10; i++) callfunc(i);` (`%rbx` is saved with push/pop because the function must preserve it). Where is the problem for pipelining?"
  ],
  19: [
    "The `jne`: its outcome is known only after `cmpl` has gone through EX, but by then the pipeline must already have fetched the next instruction. There are two candidates: `popq %rbx` (fall through, loop done) or `movl %ebx, %edi` (jump back to `.L3`). This is a **control hazard**.",
    "Waiting costs a few empty cycles at every branch, and roughly 1 instruction in 5 to 7 is a branch."
  ],
  20: [
    "A potential solution: **branch prediction** (predicția saltului). The prediction is binary: jump or not (then or else). Guess, keep fetching along the guess, and if the guess was wrong throw away (*flush*) the wrongly fetched instructions. What would you propose?"
  ],
  21: [
    "Proposals:",
    "- **fixed prediction** (predicție fixă): always jump / never jump. Always-jump suits loops: the `jne` above is taken 9 times out of 10, so 90% correct.",
    "- **last outcome** (1-bit): predict what this branch did last time. On a loop run repeatedly it misses twice per run: at the exit, and again at the first iteration of the next run.",
    "- **with history** (cu istoric): predict what the branch *usually* does (next slides).",
    "- **speculative / eager execution**: compute both paths and keep the right one (costs double hardware).",
    "! Misprediction penalty = the cycles of wrongly fetched work that must be flushed."
  ],
  22: [
    "\"Prediction with history\": the diagram is a state machine with 4 states: **strongly not taken**, **weakly not taken**, **weakly taken**, **strongly taken**. Each actual *taken* moves one step right, each *not taken* one step left. Red question: what is this?"
  ],
  23: [
    "Answer: a **2-bit saturating counter** (counter 2 biți): values 0–3, +1 when taken, −1 when not taken, stuck at 0 and 3. Predict *taken* in states 2 and 3, *not taken* in 0 and 1.",
    "Why it beats 1-bit: one surprise moves it only from *strongly* to *weakly*, so the prediction does not flip. For the 10-iteration loop, after warm-up it misses only once per run (the exit).",
    "Worked trace, start at strongly taken (3), outcomes T T N T: predict T (ok, stays 3), T (ok, 3), T (wrong, → 2), T (ok, → 3). 1 miss. A 1-bit predictor would miss twice (the N, then the T after it).",
    "! 2-bit counter: two wrong guesses in a row are needed to change the prediction."
  ],
  24: [
    "When we make hardware and software more complex, problems appear, especially **security** problems: **Meltdown** and **Spectre** (2018). Both abuse **speculative execution** plus the **cache**: instructions that run speculatively and are later thrown away still leave data in the cache, and the program can notice that by measuring how fast memory accesses are.",
    "The fix: replace the hardware, or make the OS work around the problem, so **everything gets slower**.",
    "! Spectre/Meltdown = speculative execution + cache timing side channel."
  ],
  25: [
    "**Ce am făcut astăzi** = what we did today: pipelining, branch prediction, out-of-order execution."
  ],
  26: [
    "**Data viitoare** = next time: multiprocessor systems, the memory hierarchy and caching, computer performance."
  ],
  27: [
    "**Lectură suplimentară** = further reading: Patterson & Hennessy 4.5–4.10 (pipelining overview, pipelined datapath, data hazards: forwarding vs stalling, control hazards, exceptions, instruction-level parallelism), and Crash Course Computer Science, *Advanced CPU Designs*."
  ],
  28: [
    "Empty closing slide."
  ]
},

});
