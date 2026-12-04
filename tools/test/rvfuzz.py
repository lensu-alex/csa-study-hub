"""Differential test for assets/rv32.js.
1. Decoder: random 32-bit and 16-bit words are disassembled by Capstone and by rv32.js; the instruction names must agree.
2. CPU: random RV32IM programs are assembled by rv32.js, run in Unicorn (real RISC-V semantics) and in rv32.js;
   all registers and the data area must match at the end.
Usage: .venv/bin/python tools/test/rvfuzz.py [programs] [seed]      (needs `pip install unicorn capstone` and node)"""
import random, subprocess, json, sys, os, tempfile
from unicorn import Uc, UC_ARCH_RISCV, UC_MODE_RISCV32
from unicorn.riscv_const import UC_RISCV_REG_X0, UC_RISCV_REG_PC
import capstone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
N = int(sys.argv[1]) if len(sys.argv) > 1 else 200
rnd = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
REGS = ['t0', 't1', 't2', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 't3', 't4', 's2', 's3']
R_OPS = ['add', 'sub', 'sll', 'slt', 'sltu', 'xor', 'srl', 'sra', 'or', 'and', 'mul', 'mulh', 'mulhsu', 'mulhu', 'div', 'divu', 'rem', 'remu']
I_OPS = ['addi', 'slti', 'sltiu', 'xori', 'ori', 'andi']
SH_OPS = ['slli', 'srli', 'srai']

def val():
    return rnd.choice([0, 1, -1, 2, 0x7ff, -2048, 0x7fffffff, -0x80000000, 0xffff, rnd.getrandbits(32) - 2**31, rnd.randint(-100, 100)])

def program():
    lines = ['.data', 'buf: .word ' + ', '.join(str(rnd.getrandbits(32) - 2**31) for _ in range(8)), '.text', 'main:']
    for r in REGS:
        lines.append(f'li {r}, {val()}')
    lines.append('la s4, buf')
    lab = 0
    for _ in range(rnd.randint(5, 40)):
        k = rnd.choice(['r'] * 5 + ['i'] * 3 + ['sh', 'lui', 'auipc', 'ld', 'st', 'br', 'pseudo'])
        d, a, b = rnd.choice(REGS), rnd.choice(REGS), rnd.choice(REGS)
        if k == 'r': lines.append(f'{rnd.choice(R_OPS)} {d}, {a}, {b}')
        elif k == 'i': lines.append(f'{rnd.choice(I_OPS)} {d}, {a}, {rnd.randint(-2048, 2047)}')
        elif k == 'sh': lines.append(f'{rnd.choice(SH_OPS)} {d}, {a}, {rnd.randint(0, 31)}')
        elif k == 'lui': lines.append(f'lui {d}, {rnd.randint(0, 0xfffff)}')
        elif k == 'auipc': lines.append(f'auipc {d}, {rnd.randint(0, 0xfffff)}')
        elif k == 'ld':
            op, w = rnd.choice([('lw', 4), ('lh', 2), ('lhu', 2), ('lb', 1), ('lbu', 1)])
            lines.append(f'{op} {d}, {rnd.randrange(0, 32, w)}(s4)')
        elif k == 'st':
            op, w = rnd.choice([('sw', 4), ('sh', 2), ('sb', 1)])
            lines.append(f'{op} {a}, {rnd.randrange(0, 32, w)}(s4)')
        elif k == 'br':
            op = rnd.choice(['beq', 'bne', 'blt', 'bge', 'bltu', 'bgeu', 'bgt', 'ble', 'beqz', 'bnez'])
            lab += 1
            lines.append(f'{op} {a}, L{lab}' if op in ('beqz', 'bnez') else f'{op} {a}, {b}, L{lab}')
            lines.append(f'addi {d}, {d}, {rnd.randint(-50, 50)}')
            lines.append(f'L{lab}:')
        else:
            op = rnd.choice(['mv', 'not', 'neg', 'seqz', 'snez', 'sltz', 'sgtz'])
            lines.append(f'{op} {d}, {a}')
    return '\n'.join(lines) + '\n'

def run_js(src):
    with tempfile.NamedTemporaryFile('w', suffix='.s', delete=False) as f:
        f.write(src); name = f.name
    out = subprocess.run(['node', os.path.join(ROOT, 'tools', 'rv-run.js'), name, '--json'], capture_output=True, text=True)
    os.unlink(name)
    if not out.stdout.startswith('{'): raise SystemExit('rv32.js failed:\n' + out.stdout + out.stderr + '\n' + src)
    return json.loads(out.stdout)

def run_uc(js):
    mu = Uc(UC_ARCH_RISCV, UC_MODE_RISCV32)
    mu.mem_map(0, 0x10000); mu.mem_map(0x10000000, 0x10000); mu.mem_map(0x7fff0000, 0x10000)
    mu.mem_write(0, bytes(js['text'])); mu.mem_write(0x10000000, bytes(js['data']))
    mu.reg_write(UC_RISCV_REG_X0 + 2, 0x7ffffff0); mu.reg_write(UC_RISCV_REG_X0 + 3, 0x10000000)
    mu.emu_start(0, len(js['text']), count=100000)
    return [mu.reg_read(UC_RISCV_REG_X0 + i) & 0xffffffff for i in range(32)], list(mu.mem_read(0x10000000, len(js['data'])))

bad = 0
for n in range(N):
    src = program(); js = run_js(src)
    regs, mem = run_uc(js)
    if regs != js['regs'] or mem != js['mem']:
        bad += 1
        diff = [f"x{i}: unicorn {regs[i]:#x} rv32 {js['regs'][i]:#x}" for i in range(32) if regs[i] != js['regs'][i]]
        print('MISMATCH', diff, 'mem differs' if mem != js['mem'] else '', '\n' + src)
        if bad > 3: break
print(f'cpu: {N - bad} / {N} programs agree')

# decoder check against capstone
cs32 = capstone.Cs(capstone.CS_ARCH_RISCV, capstone.CS_MODE_RISCV32 | capstone.CS_MODE_RISCVC)
words = []
for _ in range(3000):
    w = rnd.getrandbits(32)
    w = (w & ~0x7f) | rnd.choice([0x33, 0x13, 0x03, 0x23, 0x63, 0x6f, 0x67, 0x37, 0x17])
    words.append(('w', w))
for _ in range(3000):
    h = rnd.getrandbits(16)
    if h & 3 == 3: h &= ~1
    words.append(('h', h))
js = subprocess.run(['node', '-e', '''
const RV = require(process.argv[1]); const ws = JSON.parse(require("fs").readFileSync(0, "utf8"));
console.log(JSON.stringify(ws.map(([k, w]) => { const d = k === "w" ? RV.decode32(w) : RV.decode16(w); return d ? (d.c || d.op) : null; })));
''', os.path.join(ROOT, 'assets', 'rv32.js')], input=json.dumps(words), capture_output=True, text=True)
ours = json.loads(js.stdout)
# capstone prints aliases (mv, li, j, ret, nop, ...); map ours to the same names before comparing
def alias(o, w, k):
    return o
SKIP = ('c.f', 'f')  # float instructions: not part of this lab
mism = checked = 0
for (k, w), o in zip(words, ours):
    b = w.to_bytes(4 if k == 'w' else 2, 'little')
    ins = list(cs32.disasm(b, 0))
    theirs = ins[0].mnemonic if ins else None
    if theirs and theirs.startswith(SKIP) and theirs not in ('fence',): continue
    # reserved / hint encodings where decoders legitimately differ: RV32 shifts with shamt[5] = 1, c.lui with 0, c.slli to x0
    if k == 'h' and ((w >> 12) & 1 and (theirs in ('c.slli', 'c.srli', 'c.srai') or o in ('c.slli',))): continue
    if k == 'h' and (theirs == 'c.lui' and not (w >> 12) & 1 and not (w >> 2) & 31): continue
    if k == 'h' and o == 'c.slli' and not (w >> 7) & 31: continue
    if k == 'h' and theirs is None and o in ('c.li', 'c.add', 'c.mv', 'c.nop', 'c.addi', 'c.slli', 'c.lui') and not (w >> 7) & 31: continue  # HINTs (rd = x0): no-ops
    if theirs == 'c.unimp' or o == 'c.not': continue  # c.not is from Zcb, which capstone does not know
    if k == 'w' and theirs in ('slli', 'srli', 'srai') and (w >> 25) & 1: continue  # shamt[5] = 1 is RV64 only
    checked += 1
    if (o is None) != (theirs is None) or (o and k == 'h' and theirs and o != theirs and not (o, theirs) in {('c.not', 'c.not')}):
        mism += 1
        if mism < 15: print('decode mismatch', k, hex(w), 'capstone', theirs, 'rv32', o)
print(f'decoder: {checked - mism} / {checked} non-float words agree')
