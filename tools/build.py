"""Render every PDF page to PNG + thumbnail and write data/slides.js (titles + searchable text)."""
import sys, os, re, json, fitz, urllib.parse

site = sys.argv[1]
only = set(sys.argv[2:])  # optional doc ids: render only these, keep the other entries of data/slides.js
EN = "pdfs/Computer Systems Architecture (CSA) - "
RO = "pdfs-ro/Arhitectura Sistemelor de Calcul (ASC) - "
DOCS = [
    dict(id="c0", pdf=EN + "Lecture 0x00.pdf", kind="lecture", n=0, label="Lecture 0x00", title="Administrative information",
         blurb="Who teaches the course, how the grade is built (60% exam, 40% lab), what the course covers and why architecture still matters.",
         topics=["grading", "course structure", "objectives", "references"]),
    dict(id="c1", pdf=EN + "Lecture 0x01.pdf", kind="lecture", n=1, label="Lecture 0x01", title="Evolution of computers and the binary system",
         blurb="A short history of computing, number bases and conversions, two's complement and the basic logic functions.",
         topics=["history", "number bases", "binary conversion", "two's complement", "overflow", "logic functions"]),
    dict(id="c2", pdf=EN + "Lecture 0x02.pdf", kind="lecture", n=2, label="Lecture 0x02", title="Introduction to information theory",
         blurb="What information is and how to measure it: Shannon entropy, Huffman coding, error detection and correction with parity and Hamming codes.",
         topics=["information", "entropy", "Huffman coding", "Hamming distance", "parity", "error correction"]),
    dict(id="c3", pdf=EN + "Lectures 0x03 and 0x04.pdf", kind="lecture", n=3, label="Lectures 0x03–0x04", title="Digital abstraction, combinational and sequential circuits",
         blurb="From voltages to bits: transistors and gates, Boolean simplification, adders and multiplexers, then latches, flip-flops and state machines.",
         topics=["digital abstraction", "transistors / CMOS", "logic gates", "Boolean algebra", "adders", "MUX / decoder", "latches & flip-flops", "FSM"]),
    dict(id="c5", pdf=EN + "Lecture 0x05.pdf", kind="lecture", n=5, label="Lecture 0x05", title="Multiplication, division and floating point",
         blurb="How hardware multiplies and divides binary integers, and the IEEE 754 floating-point format with its rounding and special values.",
         topics=["binary multiplication", "binary division", "IEEE 754", "float / double", "special values", "FP operations"]),
    dict(id="c6", pdf=EN + "Lecture 0x06.pdf", kind="lecture", n=6, label="Lecture 0x06", title="Modern computer architecture",
         blurb="The von Neumann model and its parts: CPU, memory, buses, I/O, and why moving data matters as much as computing it.",
         topics=["von Neumann", "CPU", "registers", "memory", "buses", "I/O", "interrupts"]),
    dict(id="c7", pdf=EN + "Lecture 0x07.pdf", kind="lecture", n=7, label="Lecture 0x07", title="From source code to execution",
         blurb="Instruction set architectures, how C becomes assembly and machine code, a small software-cracking demo and executing data as code.",
         topics=["ISA", "instruction formats", "compiling", "assembling & linking", "machine code", "software cracking", "shellcode"]),
    dict(id="c8", pdf=EN + "Lecture 0x08.pdf", kind="lecture", n=8, label="Lecture 0x08", title="Pipelining, branch prediction, out-of-order execution",
         blurb="Three tricks that make CPUs fast: overlapping instructions in a pipeline, guessing branches, and reordering independent instructions.",
         topics=["pipelining", "hazards", "stalls & forwarding", "branch prediction", "out-of-order execution"]),
    dict(id="c9", pdf=RO + "Curs 0x09.pdf", kind="lecture", n=9, label="Lecture 0x09", lang="ro", title="Multiprocessor systems and the memory hierarchy",
         blurb="Multi-core and multi-processor systems, the memory hierarchy, and how caches work: hits, misses, mapping and write policies.",
         topics=["multi-core", "memory hierarchy", "locality", "caches", "hit / miss", "cache mapping", "coherence"]),
    dict(id="c10", pdf=RO + "Curs 0x0A.pdf", kind="lecture", n=10, label="Lecture 0x0A", lang="ro", title="Computer performance",
         blurb="GPUs, what performance means and how to measure it: CPU time, CPI, clock rate, Amdahl's law, CISC vs RISC and energy.",
         topics=["GPU", "performance", "CPU time & CPI", "benchmarks", "Amdahl's law", "CISC vs RISC", "power"]),
    dict(id="c11", pdf=RO + "Curs 0x0B.pdf", kind="lecture", n=11, label="Lecture 0x0B", lang="ro", title="Executing binary files",
         blurb="What an executable file contains, the ELF format and its sections, and how the operating system loads and runs it.",
         topics=["executable files", "ELF", "sections & segments", "symbols", "loading", "process memory"]),
    dict(id="c12", pdf=RO + "Curs 0x0C.pdf", kind="lecture", n=12, label="Lecture 0x0C", lang="ro", title="The bootloader",
         blurb="The detailed boot sequence, from BIOS/UEFI to the operating system, and a tiny bootloader written in NASM.",
         topics=["boot sequence", "BIOS / UEFI", "MBR", "real mode", "NASM bootloader"]),

    dict(id="s0", pdf=EN + "Seminar 0x00 - solutions.pdf", kind="seminar", n=0, title="Seminar 0x00: number representation",
         blurb="Base conversions, two's complement arithmetic and logical operations, worked out step by step.", topics=[]),
    dict(id="s1", pdf=EN + "Seminar 0x01 - solutions.pdf", kind="seminar", n=1, title="Seminar 0x01: information and entropy",
         blurb="Measuring information, Shannon entropy, Huffman codes, parity, Hamming and ISBN check digits.", topics=[]),
    dict(id="s2", pdf=EN + "Seminar 0x02 - solutions.pdf", kind="seminar", n=2, title="Seminar 0x02: logic circuits",
         blurb="Truth tables, Boolean simplification, multiplexers, adders and sequential circuits.", topics=[]),
    dict(id="s3", pdf=EN + "Seminar 0x03 - solutions.pdf", kind="seminar", n=3, title="Seminar 0x03: arithmetic and floating point",
         blurb="Binary multiplication and division, IEEE 754 conversions and operations.", topics=[]),
    dict(id="s4", pdf=RO + "Seminar 0x04 - rezolvari.pdf", kind="seminar", n=4, lang="ro", title="Seminar 0x04: x86 code, instruction sets, pipelining",
         blurb="Short questions on 32-bit systems, instruction encoding, assembly vs C, pipeline timing (Romanian).", topics=[]),
    dict(id="s5", pdf=RO + "Seminar 0x05 - rezolvari.pdf", kind="seminar", n=5, lang="ro", title="Seminar 0x05: memory hierarchy and performance",
         blurb="Cache access times, performance averages, Amdahl and Gustafson, with the solutions (Romanian).", topics=[]),

    dict(id="labc", pdf=EN + "Laboratory Introduction to C.pdf", kind="lab", title="Before the labs: introduction to C",
         blurb="The C you need: types, pointers, arrays, functions, compiling with gcc.", topics=[]),
    dict(id="lab0", pdf=EN + "Laboratory Part 0x00.pdf", kind="lab", title="Lab part 0x00: introduction to x86 assembly",
         blurb="Registers, .data declarations, mov and arithmetic, system calls, jumps, loops, arrays and gdb.", topics=[]),
    dict(id="lab1", pdf=EN + "Laboratory Part 0x01.pdf", kind="lab", title="Lab part 0x01: advanced x86 assembly",
         blurb="The stack, procedures and call frames, calling printf and scanf, floating point with the FPU and SSE.", topics=[]),
    dict(id="lab2", pdf=EN + "Laboratory Part 0x02.pdf", kind="lab", title="Lab part 0x02: introduction to RISC-V",
         blurb="RISC-V registers, instructions, memory access, branches and procedures.", topics=[]),
    dict(id="labtest", pdf=EN + "Laboratory Test Model.pdf", kind="lab", title="Lab test model",
         blurb="The official model of the midterm lab test (10% of the grade).", topics=[]),
    dict(id="lp2", pdf=RO + "Probleme Rezolvate Laborator 0x02.pdf", kind="lab", lang="ro", title="Solved problems, lab 0x02",
         blurb="WRITE system calls, little endian, jumps and comparisons (Romanian).", topics=[]),
    dict(id="lp4", pdf=RO + "Probleme Rezolvate Laborator 0x04.pdf", kind="lab", lang="ro", title="Solved problems, lab 0x04",
         blurb="Arrays, addressing modes, gdb questions, maximum and digit sums (Romanian).", topics=[]),
    dict(id="lp7", pdf=RO + "Probleme Rezolvate Laborator 0x07.pdf", kind="lab", lang="ro", title="Solved problems, lab 0x07",
         blurb="Floating point by hand and in assembly with the FPU and SSE (Romanian).", topics=[]),
    dict(id="tut1", pdf=RO + "Tutoriat 1 2024.pdf", kind="lab", lang="ro", title="Tutoring 1: registers and data",
         blurb="Student tutoring notes: compiling, registers, data types, first programs (Romanian).", topics=[]),
    dict(id="tut2", pdf=RO + "Tutoriat 2 2024.pdf", kind="lab", lang="ro", title="Tutoring 2: arithmetic, logic, jumps",
         blurb="Binary add/subtract, logic operations, mul/div and jumps in assembly (Romanian).", topics=[]),
    dict(id="tut3", pdf=RO + "Tutoriat 3 2024.pdf", kind="lab", lang="ro", title="Tutoring 3: loops and arrays",
         blurb="Loops with and without loop, arrays and addressing (Romanian).", topics=[]),
    dict(id="tut4", pdf=RO + "Tutoriat 4 2024.pdf", kind="lab", lang="ro", title="Tutoring 4: RISC-V",
         blurb="RISC-V registers, instructions, data types and addressing (Romanian).", topics=[]),
]

def norm(s):
    return re.sub(r"\s+", " ", s.replace(" ", " ")).strip()

def compact(s):
    """Join runs of letter-spaced characters ('f i n d' -> 'find') so code on slides is searchable."""
    out, run = [], []
    for tok in s.split(" "):
        if len(tok) == 1:
            run.append(tok)
        else:
            if run:
                out.append("".join(run) if len(run) >= 3 else " ".join(run)); run = []
            out.append(tok)
    if run:
        out.append("".join(run) if len(run) >= 3 else " ".join(run))
    return " ".join(out)

def page_title(page, fallback):
    d = page.get_text("dict")
    spans = []
    for b in d.get("blocks", []):
        for l in b.get("lines", []):
            for s in l.get("spans", []):
                t = s["text"].strip()
                if t and not re.fullmatch(r"\d{1,3}", t):
                    spans.append((s["size"], s["bbox"][1], s["bbox"][0], s["text"]))
    if not spans:
        return fallback
    mx = max(s[0] for s in spans)
    big = [s for s in spans if s[0] >= mx * 0.93]
    big.sort(key=lambda s: (round(s[1] / 4), s[2]))
    t = norm(" ".join(s[3] for s in big))
    return t[:90] if 2 <= len(t) else fallback

old = {}
if only:
    with open(os.path.join(site, "data", "slides.js"), encoding="utf-8") as f:
        old = {d["id"]: d for d in json.loads(f.read().split("window.CSA_DOCS = ", 1)[1].rstrip().rstrip(";"))}

total = 0
for doc in DOCS:
    if only and doc["id"] not in only:
        doc.update({k: old[doc["id"]][k] for k in ("ar", "pages", "url")})
        doc["pdf"] = old[doc["id"]]["pdf"]
        total += len(doc["pages"])
        continue
    d = fitz.open(os.path.join(site, doc["pdf"]))
    sd = os.path.join(site, "slides", doc["id"]); td = os.path.join(site, "thumbs", doc["id"])
    os.makedirs(sd, exist_ok=True); os.makedirs(td, exist_ok=True)
    pages = []
    for i, p in enumerate(d, 1):
        w = 1600 if p.rect.width >= p.rect.height else 1400
        z = w / p.rect.width
        p.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False).save(os.path.join(sd, f"{i:03d}.jpg"), jpg_quality=82)
        zt = 360 / p.rect.width
        p.get_pixmap(matrix=fitz.Matrix(zt, zt), alpha=False).save(os.path.join(td, f"{i:03d}.jpg"), jpg_quality=72)
        raw = norm(p.get_text())
        raw = re.sub(r"\s\d{1,3}$", "", raw)  # trailing slide number
        c = compact(raw)
        text = raw if c == raw else raw + " ‖ " + c
        pages.append(dict(t=page_title(p, f"Page {i}"), x=text))
        total += 1
    doc["ar"] = round(d[0].rect.width / d[0].rect.height, 4)
    doc["pages"] = pages
    base = "https://cs.unibuc.ro/~crusu/asc_en/" if doc["pdf"].startswith("pdfs/") else "https://cs.unibuc.ro/~crusu/asc/"
    doc["url"] = base + urllib.parse.quote(os.path.basename(doc["pdf"]))
    doc["pdf"] = os.path.basename(doc["pdf"])
    print(doc["id"], len(pages), "|", " / ".join(pg["t"] for pg in pages[:6]))
os.makedirs(os.path.join(site, "data"), exist_ok=True)
with open(os.path.join(site, "data", "slides.js"), "w") as f:
    f.write("// Generated from the course PDFs: slide titles and searchable text.\nwindow.CSA_DOCS = ")
    json.dump(DOCS, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("pages:", total)
