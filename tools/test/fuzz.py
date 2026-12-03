"""Differential test: random integer x86 sequences run in Unicorn (real CPU semantics) vs assets/x86.js.
Usage: .venv/bin/python tools/test/fuzz.py N > /tmp/cases.json ; node tools/test/fuzzcheck.js /tmp/cases.json
Needs clang (assembles with -target i386-linux-gnu) and `pip install unicorn`."""
import random, subprocess, tempfile, os, struct, sys, json
from unicorn import *
from unicorn.x86_const import *

R32 = ['eax', 'ecx', 'edx', 'ebx', 'esi', 'edi']
R16 = ['ax', 'cx', 'dx', 'bx', 'si', 'di']
R8 = ['al', 'cl', 'dl', 'bl', 'ah', 'ch', 'dh', 'bh']
REGS = {4: R32, 2: R16, 1: R8}
SUF = {4: 'l', 2: 'w', 1: 'b'}
CC = ['e', 'ne', 'g', 'ge', 'l', 'le', 'a', 'ae', 'b', 'be', 's', 'ns', 'o', 'no', 'p', 'np']
rnd = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1)

def val():
    return rnd.choice([0, 1, 2, 0x7f, 0x80, 0xff, 0x7fff, 0x8000, 0xffff, 0x7fffffff, 0x80000000, 0xffffffff, rnd.getrandbits(32), rnd.getrandbits(8), rnd.getrandbits(16)])

def r(sz): return '%' + rnd.choice(REGS[sz])
def imm(sz): return '$' + str(rnd.getrandbits(sz * 8 - 1))

def instr(final=False):
    sz = rnd.choice([4, 4, 4, 2, 1])
    s = SUF[sz]
    k = rnd.choice(['alu', 'alu', 'alu', 'un', 'shift', 'mul', 'div', 'mov', 'set', 'cmov', 'lea', 'misc'] if not final else ['alu', 'alu', 'un', 'shift1'])
    if k == 'alu':
        op = rnd.choice(['add', 'adc', 'sub', 'sbb', 'cmp', 'and', 'or', 'xor', 'test'])
        src = imm(sz) if rnd.random() < .4 else r(sz)
        return f'{op}{s} {src}, {r(sz)}', 'alu' if op not in ('and', 'or', 'xor', 'test') else 'logic'
    if k == 'un':
        op = rnd.choice(['inc', 'dec', 'neg', 'not'])
        return f'{op}{s} {r(sz)}', 'not' if op == 'not' else ('incdec' if op in ('inc', 'dec') else 'alu')
    if k in ('shift', 'shift1'):
        op = rnd.choice(['shl', 'shr', 'sar', 'rol', 'ror', 'rcl', 'rcr'] if k == 'shift' else ['shl', 'shr', 'sar'])
        cnt = '$1' if k == 'shift1' else rnd.choice(['$1', '$' + str(rnd.randint(0, 40)), '%cl'])
        return f'{op}{s} {cnt}, {r(sz)}', 'shift'
    if k == 'mul':
        if sz == 1 or rnd.random() < .5:
            op = rnd.choice(['mul', 'imul'])
            return f'{op}{s} {r(sz)}', 'mul'
        if rnd.random() < .5:
            return f'imul{s} {r(sz)}, {r(sz)}', 'mul'
        return f'imul{s} {imm(sz)}, {r(sz)}, {r(sz)}', 'mul'
    if k == 'div':
        op = rnd.choice(['div', 'idiv'])
        return f'{op}{s} {r(sz)}', 'div'
    if k == 'mov':
        if sz < 4 and rnd.random() < .6:
            op = rnd.choice(['movz', 'movs'])
            dsz = 4 if sz == 2 or rnd.random() < .5 else 2
            return f'{op}{SUF[sz]}{SUF[dsz]} {r(sz)}, {r(dsz)}', 'mov'
        return f'mov{s} {imm(sz) if rnd.random() < .5 else r(sz)}, {r(sz)}', 'mov'
    if k == 'set': return f'set{rnd.choice(CC)} {r(1)}', 'mov'
    if k == 'cmov':
        z = rnd.choice([4, 2]); return f'cmov{rnd.choice(CC)}{SUF[z]} {r(z)}, {r(z)}', 'mov'
    if k == 'lea': return f'leal {rnd.randint(-100, 100)}(%{rnd.choice(R32)},%{rnd.choice(R32)},{rnd.choice([1,2,4,8])}), %{rnd.choice(R32)}', 'mov'
    return rnd.choice([('cltd', 'mov'), ('cwtl', 'mov'), ('cbtw', 'mov'), ('bswapl %' + rnd.choice(R32), 'mov'), (f'xchg{s} {r(sz)}, {r(sz)}', 'mov')])

def assemble(lines):
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, 'a.s'), 'w').write('.text\n' + '\n'.join(lines) + '\n')
        subprocess.run(['clang', '-target', 'i386-linux-gnu', '-c', os.path.join(d, 'a.s'), '-o', os.path.join(d, 'a.o')], check=True)
        b = open(os.path.join(d, 'a.o'), 'rb').read()
    # minimal ELF32 parse: find .text
    shoff, = struct.unpack_from('<I', b, 0x20); shentsize, shnum, shstrndx = struct.unpack_from('<HHH', b, 0x2e)
    secs = [struct.unpack_from('<IIIIIIIIII', b, shoff + i * shentsize) for i in range(shnum)]
    strtab = secs[shstrndx]
    for sname, stype, _, _, off, size, *_ in secs:
        name = b[strtab[4] + sname:].split(b'\0')[0]
        if name == b'.text': return b[off:off + size]

UREG = dict(eax=UC_X86_REG_EAX, ecx=UC_X86_REG_ECX, edx=UC_X86_REG_EDX, ebx=UC_X86_REG_EBX, esi=UC_X86_REG_ESI, edi=UC_X86_REG_EDI)
cases = []
for t in range(int(sys.argv[1])):
    init = {k: val() for k in UREG}
    init['eflags'] = rnd.choice([0x202, 0x203, 0x2c3, 0xa83])
    body = [instr() for _ in range(rnd.randint(1, 6))]
    body.append(instr(final=True))
    lines = [x[0] for x in body]
    code = assemble(lines)
    mu = Uc(UC_ARCH_X86, UC_MODE_32)
    mu.mem_map(0x1000000, 0x10000)
    mu.mem_write(0x1000000, code)
    for k, v in init.items():
        if k == 'eflags': mu.reg_write(UC_X86_REG_EFLAGS, v)
        else: mu.reg_write(UREG[k], v)
    mu.reg_write(UC_X86_REG_ESP, 0x1008000)
    fault = None
    try: mu.emu_start(0x1000000, 0x1000000 + len(code))
    except UcError as e: fault = str(e)
    out = {k: mu.reg_read(v) for k, v in UREG.items()}
    out['eflags'] = mu.reg_read(UC_X86_REG_EFLAGS)
    cases.append(dict(init=init, lines=lines, last=body[-1][1], kinds=[x[1] for x in body], out=out, fault=fault))
json.dump(cases, sys.stdout)
