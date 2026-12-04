/* A small RISC-V simulator for the CSA lab (Laboratory part 0x02): RV32I + M + the common C instructions,
   with the memory layout, start values and ecall numbers of Ripes (ripes.me), the simulator the lab uses.
   Unlike the x86 one this is byte-level: the assembler really encodes every instruction, and the CPU fetches and
   decodes the words from memory (so jumping into .data runs whatever the bytes there mean).
   Works in the browser (window.RV) and in node (require). */
(function (root) {
'use strict';

/* ---------- layout (Ripes defaults) ---------- */
const TEXT = 0x00000000, DATA = 0x10000000, SP0 = 0x7ffffff0, GP0 = 0x10000000;
const RET_MAGIC = 0xfffffff0;   // procedure tests: ra points here, reaching it means "returned to the caller"
const PAGE = 4096;

const ABI = ['zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7',
  's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6'];
const REGNUM = { fp: 8 };
ABI.forEach((n, i) => { REGNUM[n] = i; REGNUM['x' + i] = i; });

class AsmError extends Error { constructor(msg, line) { super(msg); this.line = line; } }
class Fault extends Error { constructor(signal, msg) { super(msg); this.signal = signal; } }

const hex = v => '0x' + (v >>> 0).toString(16);
const sx = (v, bits) => (v << (32 - bits)) >> (32 - bits);

/* ---------- instruction tables ---------- */
const R = { add: [0, 0], sub: [0, 0x20], sll: [1, 0], slt: [2, 0], sltu: [3, 0], xor: [4, 0], srl: [5, 0], sra: [5, 0x20], or: [6, 0], and: [7, 0],
  mul: [0, 1], mulh: [1, 1], mulhsu: [2, 1], mulhu: [3, 1], div: [4, 1], divu: [5, 1], rem: [6, 1], remu: [7, 1] };
const IALU = { addi: 0, slti: 2, sltiu: 3, xori: 4, ori: 6, andi: 7 };
const SHI = { slli: [1, 0], srli: [5, 0], srai: [5, 0x20] };
const LOAD = { lb: 0, lh: 1, lw: 2, lbu: 4, lhu: 5 };
const STORE = { sb: 0, sh: 1, sw: 2 };
const BR = { beq: 0, bne: 1, blt: 4, bge: 5, bltu: 6, bgeu: 7 };
const FMT = {}; // mnemonic -> format letter, for the encoder view
Object.keys(R).forEach(k => { FMT[k] = 'R'; });
Object.keys(IALU).concat(Object.keys(SHI), Object.keys(LOAD), ['jalr', 'ecall', 'ebreak']).forEach(k => { FMT[k] = 'I'; });
Object.keys(STORE).forEach(k => { FMT[k] = 'S'; });
Object.keys(BR).forEach(k => { FMT[k] = 'B'; });
FMT.lui = FMT.auipc = 'U'; FMT.jal = 'J';

const encR = (f7, rs2, rs1, f3, rd, op) => ((f7 << 25) | (rs2 << 20) | (rs1 << 15) | (f3 << 12) | (rd << 7) | op) >>> 0;
const encI = (imm, rs1, f3, rd, op) => (((imm & 0xfff) << 20) | (rs1 << 15) | (f3 << 12) | (rd << 7) | op) >>> 0;
const encS = (imm, rs2, rs1, f3, op) => ((((imm >> 5) & 0x7f) << 25) | (rs2 << 20) | (rs1 << 15) | (f3 << 12) | ((imm & 0x1f) << 7) | op) >>> 0;
const encB = (imm, rs2, rs1, f3, op) => ((((imm >> 12) & 1) << 31) | (((imm >> 5) & 0x3f) << 25) | (rs2 << 20) | (rs1 << 15) | (f3 << 12) | (((imm >> 1) & 0xf) << 8) | (((imm >> 11) & 1) << 7) | op) >>> 0;
const encU = (imm, rd, op) => (((imm & 0xfffff) << 12) | (rd << 7) | op) >>> 0;
const encJ = (imm, rd, op) => ((((imm >> 20) & 1) << 31) | (((imm >> 1) & 0x3ff) << 21) | (((imm >> 11) & 1) << 20) | (((imm >> 12) & 0xff) << 12) | (rd << 7) | op) >>> 0;

/* ---------- decoding (used by the CPU and for disassembly) ---------- */
function decode32(w) {
  const op = w & 0x7f, rd = (w >>> 7) & 31, f3 = (w >>> 12) & 7, rs1 = (w >>> 15) & 31, rs2 = (w >>> 20) & 31, f7 = w >>> 25;
  const iI = (w | 0) >> 20;
  const iS = (((w | 0) >> 25) << 5) | ((w >>> 7) & 31);
  const iB = (((w | 0) >> 31) << 12) | (((w >>> 7) & 1) << 11) | (((w >>> 25) & 0x3f) << 5) | (((w >>> 8) & 0xf) << 1);
  const iJ = (((w | 0) >> 31) << 20) | (((w >>> 12) & 0xff) << 12) | (((w >>> 20) & 1) << 11) | (((w >>> 21) & 0x3ff) << 1);
  const find = (tab, f) => Object.keys(tab).find(k => f(tab[k]));
  let n;
  switch (op) {
    case 0x33: n = find(R, ([a, b]) => a === f3 && b === f7); return n ? { op: n, rd, rs1, rs2 } : null;
    case 0x13:
      if (f3 === 1 || f3 === 5) { n = find(SHI, ([a, b]) => a === f3 && b === f7); return n ? { op: n, rd, rs1, imm: rs2 } : null; }
      n = find(IALU, a => a === f3); return n ? { op: n, rd, rs1, imm: iI } : null;
    case 0x03: n = find(LOAD, a => a === f3); return n ? { op: n, rd, rs1, imm: iI } : null;
    case 0x23: n = find(STORE, a => a === f3); return n ? { op: n, rs1, rs2, imm: iS } : null;
    case 0x63: n = find(BR, a => a === f3); return n ? { op: n, rs1, rs2, imm: iB } : null;
    case 0x6f: return { op: 'jal', rd, imm: iJ };
    case 0x67: return f3 === 0 ? { op: 'jalr', rd, rs1, imm: iI } : null;
    case 0x37: return { op: 'lui', rd, imm: w >>> 12 };
    case 0x17: return { op: 'auipc', rd, imm: w >>> 12 };
    case 0x73: return w === 0x73 ? { op: 'ecall' } : w === 0x100073 ? { op: 'ebreak' } : null;
    case 0x0f: return { op: 'fence' };
  }
  return null;
}

// Compressed (16-bit) instructions: returns the equivalent base instruction plus its compressed name.
function decode16(h) {
  const q = h & 3, f3 = (h >>> 13) & 7, b = (hi, lo) => (h >>> lo) & ((1 << (hi - lo + 1)) - 1);
  const rdp = b(4, 2) + 8, rs1p = b(9, 7) + 8, rd = b(11, 7), rs2 = b(6, 2);
  const imm6 = sx((b(12, 12) << 5) | b(6, 2), 6);
  if (h === 0) return null;
  if (q === 0) {
    if (f3 === 0) { const u = (b(12, 11) << 4) | (b(10, 7) << 6) | (b(6, 6) << 2) | (b(5, 5) << 3); return u ? { op: 'addi', rd: rdp, rs1: 2, imm: u, c: 'c.addi4spn' } : null; }
    const u = (b(12, 10) << 3) | (b(6, 6) << 2) | (b(5, 5) << 6);
    if (f3 === 2) return { op: 'lw', rd: rdp, rs1: rs1p, imm: u, c: 'c.lw' };
    if (f3 === 6) return { op: 'sw', rs2: rdp, rs1: rs1p, imm: u, c: 'c.sw' };
    return null;
  }
  if (q === 1) {
    const jimm = () => sx((b(12, 12) << 11) | (b(11, 11) << 4) | (b(10, 9) << 8) | (b(8, 8) << 10) | (b(7, 7) << 6) | (b(6, 6) << 7) | (b(5, 3) << 1) | (b(2, 2) << 5), 12);
    switch (f3) {
      case 0: return rd === 0 ? { op: 'addi', rd: 0, rs1: 0, imm: 0, c: 'c.nop' } : { op: 'addi', rd, rs1: rd, imm: imm6, c: 'c.addi' };
      case 1: return { op: 'jal', rd: 1, imm: jimm(), c: 'c.jal' };
      case 2: return { op: 'addi', rd, rs1: 0, imm: imm6, c: 'c.li' };
      case 3:
        if (rd === 2) { const v = sx((b(12, 12) << 9) | (b(6, 6) << 4) | (b(5, 5) << 6) | (b(4, 3) << 7) | (b(2, 2) << 5), 10); return v ? { op: 'addi', rd: 2, rs1: 2, imm: v, c: 'c.addi16sp' } : null; }
        return imm6 && rd ? { op: 'lui', rd, imm: imm6 & 0xfffff, c: 'c.lui' } : null;
      case 4: {
        const k = b(11, 10);
        if (k === 0) return b(12, 12) ? null : { op: 'srli', rd: rs1p, rs1: rs1p, imm: b(6, 2), c: 'c.srli' };
        if (k === 1) return b(12, 12) ? null : { op: 'srai', rd: rs1p, rs1: rs1p, imm: b(6, 2), c: 'c.srai' };
        if (k === 2) return { op: 'andi', rd: rs1p, rs1: rs1p, imm: imm6, c: 'c.andi' };
        if (b(12, 12) === 0) { const o = ['sub', 'xor', 'or', 'and'][b(6, 5)]; return { op: o, rd: rs1p, rs1: rs1p, rs2: rdp, c: 'c.' + o }; }
        if (b(6, 2) === 0x1d) return { op: 'xori', rd: rs1p, rs1: rs1p, imm: -1, c: 'c.not' };
        return null;
      }
      case 5: return { op: 'jal', rd: 0, imm: jimm(), c: 'c.j' };
      case 6: case 7: {
        const v = sx((b(12, 12) << 8) | (b(11, 10) << 3) | (b(6, 5) << 6) | (b(4, 3) << 1) | (b(2, 2) << 5), 9);
        return { op: f3 === 6 ? 'beq' : 'bne', rs1: rs1p, rs2: 0, imm: v, c: f3 === 6 ? 'c.beqz' : 'c.bnez' };
      }
    }
  }
  if (q === 2) {
    if (f3 === 0) return b(12, 12) ? null : { op: 'slli', rd, rs1: rd, imm: b(6, 2), c: 'c.slli' };
    if (f3 === 2) return rd ? { op: 'lw', rd, rs1: 2, imm: (b(12, 12) << 5) | (b(6, 4) << 2) | (b(3, 2) << 6), c: 'c.lwsp' } : null;
    if (f3 === 6) return { op: 'sw', rs2, rs1: 2, imm: (b(12, 9) << 2) | (b(8, 7) << 6), c: 'c.swsp' };
    if (f3 === 4) {
      if (b(12, 12) === 0) return rs2 === 0 ? (rd ? { op: 'jalr', rd: 0, rs1: rd, imm: 0, c: 'c.jr' } : null) : { op: 'add', rd, rs1: 0, rs2, c: 'c.mv' };
      if (rd === 0 && rs2 === 0) return { op: 'ebreak', c: 'c.ebreak' };
      return rs2 === 0 ? { op: 'jalr', rd: 1, rs1: rd, imm: 0, c: 'c.jalr' } : { op: 'add', rd, rs1: rd, rs2, c: 'c.add' };
    }
  }
  return null;
}

// Disassemble a decoded instruction (ABI register names). pc turns branch/jump offsets into target addresses.
function disasm(d, pc) {
  if (!d) return '(not an instruction)';
  const r = i => ABI[i];
  const tgt = pc === undefined ? '' : ` <${hex(pc + d.imm)}>`;
  if (d.c) {
    switch (d.c) {
      case 'c.nop': case 'c.ebreak': return d.c;
      case 'c.addi': case 'c.li': case 'c.andi': return `${d.c} ${r(d.rd)}, ${d.imm}`;
      case 'c.slli': case 'c.srli': case 'c.srai': return `${d.c} ${r(d.rd)}, ${d.imm}`;
      case 'c.lui': return `${d.c} ${r(d.rd)}, ${hex(d.imm)}`;
      case 'c.addi16sp': return `${d.c} sp, ${d.imm}`;
      case 'c.addi4spn': return `${d.c} ${r(d.rd)}, sp, ${d.imm}`;
      case 'c.lw': case 'c.lwsp': return `${d.c} ${r(d.rd)}, ${d.imm}(${r(d.rs1)})`;
      case 'c.sw': case 'c.swsp': return `${d.c} ${r(d.rs2)}, ${d.imm}(${r(d.rs1)})`;
      case 'c.j': case 'c.jal': return `${d.c} ${d.imm}${tgt}`;
      case 'c.beqz': case 'c.bnez': return `${d.c} ${r(d.rs1)}, ${d.imm}${tgt}`;
      case 'c.jr': case 'c.jalr': return `${d.c} ${r(d.rs1)}`;
      case 'c.mv': return `${d.c} ${r(d.rd)}, ${r(d.rs2)}`;
      case 'c.not': return `${d.c} ${r(d.rd)}`;
      default: return `${d.c} ${r(d.rd)}, ${r(d.rs2)}`;
    }
  }
  const o = d.op;
  if (R[o]) return `${o} ${r(d.rd)}, ${r(d.rs1)}, ${r(d.rs2)}`;
  if (o in IALU || SHI[o]) return `${o} ${r(d.rd)}, ${r(d.rs1)}, ${d.imm}`;
  if (o in LOAD) return `${o} ${r(d.rd)}, ${d.imm}(${r(d.rs1)})`;
  if (o in STORE) return `${o} ${r(d.rs2)}, ${d.imm}(${r(d.rs1)})`;
  if (o in BR) return `${o} ${r(d.rs1)}, ${r(d.rs2)}, ${d.imm}${tgt}`;
  if (o === 'jal') return `jal ${r(d.rd)}, ${d.imm}${tgt}`;
  if (o === 'jalr') return `jalr ${r(d.rd)}, ${d.imm}(${r(d.rs1)})`;
  if (o === 'lui' || o === 'auipc') return `${o} ${r(d.rd)}, ${hex(d.imm)}`;
  return o;
}

/* ---------- lexing ---------- */
// Strip # and // comments outside strings and character literals.
function stripComments(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"') { q = c; continue; }
    if (c === "'") { const m = /^'(\\.|[^\\])'/.exec(line.slice(i)); if (m) { i += m[0].length - 1; continue; } }
    if (c === '#' || (c === '/' && line[i + 1] === '/')) return line.slice(0, i);
  }
  return line;
}

function splitArgs(str) {
  const out = []; let cur = '', depth = 0, q = null;
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (q) { cur += c; if (c === '\\') { cur += str[++i] || ''; } else if (c === q) q = null; continue; }
    if (c === '"') { q = c; cur += c; continue; }
    if (c === "'") { const m = /^'(\\.|[^\\])'/.exec(str.slice(i)); if (m) { cur += m[0]; i += m[0].length - 1; continue; } }
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim() || out.length) out.push(cur.trim());
  return out;
}

const ESC = { n: 10, t: 9, r: 13, '0': 0, '\\': 92, '"': 34, "'": 39, a: 7, b: 8, f: 12, v: 11 };
function parseString(lit, line) {
  const m = /^"((?:\\.|[^"\\])*)"$/.exec(lit.trim());
  if (!m) throw new AsmError('expected a string in double quotes', line);
  const bytes = [], s = m[1];
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '\\') { bytes.push(s.charCodeAt(i) & 0xff); continue; }
    const c = s[++i];
    if (c === 'x') { const h = /^[0-9a-fA-F]{1,2}/.exec(s.slice(i + 1)); bytes.push(parseInt(h[0], 16)); i += h[0].length; }
    else if (/[0-7]/.test(c)) { const o = /^[0-7]{1,3}/.exec(s.slice(i)); bytes.push(parseInt(o[0], 8) & 0xff); i += o[0].length - 1; }
    else bytes.push(ESC[c] !== undefined ? ESC[c] : c.charCodeAt(0));
  }
  return bytes;
}

// Expressions: numbers (dec, 0x, 0b, 'c'), symbols, + - * / % << >> & | ^ ~, parentheses,
// and the relocation functions %hi %lo %pcrel_hi %pcrel_lo. ctx = { sym(name), pc, pcrelLo(label) }.
function evalExpr(str, ctx, line) {
  const toks = [], re = /\s*(0x[0-9a-fA-F]+|0b[01]+|\d+|'(?:\\.|[^\\])'|%[a-z_]+|[A-Za-z_.$][\w.$]*|<<|>>|[-+*/%&|^~()])/y;
  let m, pos = 0;
  const s = str.trim();
  while (pos < s.length) {
    re.lastIndex = pos; m = re.exec(s);
    if (!m) throw new AsmError(`cannot read "${s.slice(pos).trim()}"`, line);
    toks.push(m[1]); pos = re.lastIndex;
    while (pos < s.length && s[pos] === ' ') pos++;
  }
  let i = 0;
  const peek = () => toks[i], next = () => toks[i++];
  function primary() {
    const t = next();
    if (t === undefined) throw new AsmError(`incomplete expression "${s}"`, line);
    if (t === '(') { const v = binary(0); if (next() !== ')') throw new AsmError('missing )', line); return v; }
    if (t === '-') return -primary();
    if (t === '+') return primary();
    if (t === '~') return ~primary();
    if (t[0] === '%') {
      if (next() !== '(') throw new AsmError(`${t} needs parentheses: ${t}(symbol)`, line);
      if (t === '%pcrel_lo') { const name = next(); if (next() !== ')') throw new AsmError('missing )', line); return ctx.pcrelLo(name); }
      const v = binary(0);
      if (next() !== ')') throw new AsmError('missing )', line);
      if (t === '%hi') return ((v + 0x800) >>> 12) & 0xfffff;
      if (t === '%lo') return sx(v & 0xfff, 12);
      if (t === '%pcrel_hi') return (((v - ctx.pc) + 0x800) >>> 12) & 0xfffff;
      throw new AsmError(`unknown relocation ${t}`, line);
    }
    if (/^0x/.test(t)) return parseInt(t, 16);
    if (/^0b/.test(t)) return parseInt(t.slice(2), 2);
    if (/^\d/.test(t)) return parseInt(t, 10);
    if (t[0] === "'") { const c = t.slice(1, -1); return c[0] === '\\' ? (ESC[c[1]] !== undefined ? ESC[c[1]] : c.charCodeAt(1)) : c.charCodeAt(0); }
    if (REGNUM[t] !== undefined && !ctx.regOk) throw new AsmError(`a register (${t}) cannot be used as a number here`, line);
    return ctx.sym(t);
  }
  const PREC = { '|': 1, '^': 2, '&': 3, '<<': 4, '>>': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
  function binary(min) {
    let a = primary();
    while (PREC[peek()] && PREC[peek()] > min) {
      const op = next(), b = binary(PREC[op]);
      a = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? Math.imul(a, b) : op === '/' ? Math.trunc(a / b) : op === '%' ? a % b
        : op === '<<' ? a << b : op === '>>' ? a >> b : op === '&' ? a & b : op === '|' ? a | b : a ^ b;
    }
    return a;
  }
  const v = binary(0);
  if (i < toks.length) throw new AsmError(`unexpected "${toks[i]}" in "${s}"`, line);
  return v;
}

/* ---------- assembler ---------- */
const DATA_DIR = { '.byte': 1, '.half': 2, '.short': 2, '.hword': 2, '.2byte': 2, '.word': 4, '.long': 4, '.int': 4, '.4byte': 4, '.dword': 8, '.quad': 8, '.8byte': 8 };
const PSEUDO1 = new Set(['nop', 'mv', 'not', 'neg', 'seqz', 'snez', 'sltz', 'sgtz', 'beqz', 'bnez', 'blez', 'bgez', 'bltz', 'bgtz', 'bgt', 'ble', 'bgtu', 'bleu', 'j', 'jr', 'ret']);
const C_OPS = new Set(['c.addi', 'c.addisp', 'c.addi16sp', 'c.addi4spn', 'c.add', 'c.mv', 'c.li', 'c.lui', 'c.lw', 'c.sw', 'c.lwsp', 'c.swsp', 'c.j', 'c.jal', 'c.jr', 'c.jalr', 'c.beqz', 'c.bnez',
  'c.slli', 'c.srli', 'c.srai', 'c.andi', 'c.sub', 'c.xor', 'c.or', 'c.and', 'c.not', 'c.nop', 'c.ebreak']);
const ALL_OPS = new Set(Object.keys(FMT).concat([...PSEUDO1], [...C_OPS], ['li', 'la', 'call', 'tail', 'fence', 'jal', 'jalr']));

function regOf(t, line) {
  const k = String(t).trim().toLowerCase();
  if (REGNUM[k] === undefined) throw new AsmError(`"${t}" is not a register (x0–x31 or zero, ra, sp, gp, tp, t0–t6, s0–s11, a0–a7, fp)`, line);
  return REGNUM[k];
}
// "imm(reg)" -> { off: "imm", reg }
function memOp(t, line) {
  const m = /^(.*)\(\s*([a-z0-9]+)\s*\)$/i.exec(t.trim());
  if (!m || REGNUM[m[2].toLowerCase()] === undefined) return null;
  return { off: m[1].trim() || '0', reg: regOf(m[2], line) };
}

// Expand a source instruction into base / compressed instructions: [{ op, args, size }].
function expand(op, a, line, known) {
  const need = (n, form) => { if (a.length !== n) throw new AsmError(`${op} takes ${n} operand${n === 1 ? '' : 's'}: ${op} ${form}`, line); };
  switch (op) {
    case 'nop': need(0, ''); return [{ op: 'addi', args: ['zero', 'zero', '0'] }];
    case 'mv': need(2, 'rd, rs'); return [{ op: 'addi', args: [a[0], a[1], '0'] }];
    case 'not': need(2, 'rd, rs'); return [{ op: 'xori', args: [a[0], a[1], '-1'] }];
    case 'neg': need(2, 'rd, rs'); return [{ op: 'sub', args: [a[0], 'zero', a[1]] }];
    case 'seqz': need(2, 'rd, rs'); return [{ op: 'sltiu', args: [a[0], a[1], '1'] }];
    case 'snez': need(2, 'rd, rs'); return [{ op: 'sltu', args: [a[0], 'zero', a[1]] }];
    case 'sltz': need(2, 'rd, rs'); return [{ op: 'slt', args: [a[0], a[1], 'zero'] }];
    case 'sgtz': need(2, 'rd, rs'); return [{ op: 'slt', args: [a[0], 'zero', a[1]] }];
    case 'beqz': need(2, 'rs, label'); return [{ op: 'beq', args: [a[0], 'zero', a[1]] }];
    case 'bnez': need(2, 'rs, label'); return [{ op: 'bne', args: [a[0], 'zero', a[1]] }];
    case 'blez': need(2, 'rs, label'); return [{ op: 'bge', args: ['zero', a[0], a[1]] }];
    case 'bgez': need(2, 'rs, label'); return [{ op: 'bge', args: [a[0], 'zero', a[1]] }];
    case 'bltz': need(2, 'rs, label'); return [{ op: 'blt', args: [a[0], 'zero', a[1]] }];
    case 'bgtz': need(2, 'rs, label'); return [{ op: 'blt', args: ['zero', a[0], a[1]] }];
    case 'bgt': need(3, 'rs1, rs2, label'); return [{ op: 'blt', args: [a[1], a[0], a[2]] }];
    case 'ble': need(3, 'rs1, rs2, label'); return [{ op: 'bge', args: [a[1], a[0], a[2]] }];
    case 'bgtu': need(3, 'rs1, rs2, label'); return [{ op: 'bltu', args: [a[1], a[0], a[2]] }];
    case 'bleu': need(3, 'rs1, rs2, label'); return [{ op: 'bgeu', args: [a[1], a[0], a[2]] }];
    case 'j': need(1, 'label'); return [{ op: 'jal', args: ['zero', a[0]] }];
    case 'jr': need(1, 'rs'); return [{ op: 'jalr', args: ['zero', a[0], '0'] }];
    case 'ret': need(0, ''); return [{ op: 'jalr', args: ['zero', 'ra', '0'] }];
    case 'jal': if (a.length === 1) return [{ op: 'jal', args: ['ra', a[0]] }]; need(2, 'rd, label'); return [{ op: 'jal', args: a }];
    case 'jalr': {
      if (a.length === 1) { const m = memOp(a[0], line); return [{ op: 'jalr', args: m ? ['ra', 'x' + m.reg, m.off] : ['ra', a[0], '0'] }]; }
      if (a.length === 2) { const m = memOp(a[1], line); return [{ op: 'jalr', args: m ? [a[0], 'x' + m.reg, m.off] : [a[0], a[1], '0'] }]; }
      need(3, 'rd, rs1, imm'); return [{ op: 'jalr', args: a }];
    }
    case 'li': {
      need(2, 'rd, imm');
      const v = known(a[1]);
      if (v !== null && v >= -2048 && v <= 2047) return [{ op: 'addi', args: [a[0], 'zero', a[1]] }];
      return [{ op: 'lui', args: [a[0], `%hi(${a[1]})`] }, { op: 'addi', args: [a[0], a[0], `%lo(${a[1]})`] }];
    }
    case 'la': need(2, 'rd, label');
      return [{ op: 'auipc', args: [a[0], `%pcrel_hi(${a[1]})`], hiOf: a[1] }, { op: 'addi', args: [a[0], a[0], `%pcrel_lo(.)`] }];
    case 'call': need(1, 'label');
      return [{ op: 'auipc', args: ['ra', `%pcrel_hi(${a[0]})`], hiOf: a[0] }, { op: 'jalr', args: ['ra', 'ra', `%pcrel_lo(.)`] }];
    case 'tail': need(1, 'label');
      return [{ op: 'auipc', args: ['t1', `%pcrel_hi(${a[0]})`], hiOf: a[0] }, { op: 'jalr', args: ['zero', 't1', `%pcrel_lo(.)`] }];
  }
  if (op in LOAD && a.length === 2 && !memOp(a[1], line)) // lw rd, symbol
    return [{ op: 'auipc', args: [a[0], `%pcrel_hi(${a[1]})`], hiOf: a[1] }, { op, args: [a[0], `%pcrel_lo(.)(${a[0]})`] }];
  if (op in STORE && a.length === 3) // sw rs, symbol, rt
    return [{ op: 'auipc', args: [a[2], `%pcrel_hi(${a[1]})`], hiOf: a[1] }, { op, args: [a[0], `%pcrel_lo(.)(${a[2]})`] }];
  if (op === 'fence') return [{ op: 'fence', args: [] }];
  return [{ op, args: a }];
}

// Encode one base / compressed instruction. ctx gives symbols and the pc.
function encode(op, a, ctx, line) {
  const E = s => evalExpr(s, ctx, line);
  const reg = t => regOf(t, line);
  const need = (n, form) => { if (a.length !== n) throw new AsmError(`${op} takes ${n} operands: ${op} ${form}`, line); };
  const range = (v, lo, hi, what) => { if (v < lo || v > hi) throw new AsmError(`${what} ${v} is out of range (${lo} … ${hi})`, line); return v; };
  const target = t => { // label -> offset from pc; a plain number is already an offset
    const v = E(t);
    return /^[-+]?\s*(0x[0-9a-f]+|0b[01]+|\d+)$/i.test(t.trim()) ? v : v - ctx.pc;
  };
  const mem = t => { const m = memOp(t, line); if (!m) throw new AsmError(`expected offset(register), e.g. 4(sp), got "${t}"`, line); return m; };
  if (R[op]) { need(3, 'rd, rs1, rs2'); const [f3, f7] = R[op]; return { word: encR(f7, reg(a[2]), reg(a[1]), f3, reg(a[0]), 0x33), size: 4 }; }
  if (op in IALU) { need(3, 'rd, rs1, imm'); return { word: encI(range(E(a[2]), -2048, 2047, 'immediate'), reg(a[1]), IALU[op], reg(a[0]), 0x13), size: 4 }; }
  if (SHI[op]) { need(3, 'rd, rs1, shamt'); const [f3, f7] = SHI[op]; return { word: encR(f7, range(E(a[2]), 0, 31, 'shift amount'), reg(a[1]), f3, reg(a[0]), 0x13), size: 4 }; }
  if (op in LOAD) { need(2, 'rd, offset(rs1)'); const m = mem(a[1]); return { word: encI(range(E(m.off), -2048, 2047, 'offset'), m.reg, LOAD[op], reg(a[0]), 0x03), size: 4 }; }
  if (op in STORE) { need(2, 'rs2, offset(rs1)'); const m = mem(a[1]); return { word: encS(range(E(m.off), -2048, 2047, 'offset'), reg(a[0]), m.reg, STORE[op], 0x23), size: 4 }; }
  if (op in BR) {
    need(3, 'rs1, rs2, label'); const off = target(a[2]);
    if (off & 1) throw new AsmError('branch offset must be even', line);
    return { word: encB(range(off, -4096, 4094, 'branch offset'), reg(a[1]), reg(a[0]), BR[op], 0x63), size: 4 };
  }
  switch (op) {
    case 'jal': { need(2, 'rd, label'); const off = target(a[1]); if (off & 1) throw new AsmError('jump offset must be even', line); return { word: encJ(range(off, -1048576, 1048574, 'jump offset'), reg(a[0]), 0x6f), size: 4 }; }
    case 'jalr': need(3, 'rd, rs1, imm'); return { word: encI(range(E(a[2]), -2048, 2047, 'offset'), reg(a[1]), 0, reg(a[0]), 0x67), size: 4 };
    case 'lui': case 'auipc': { need(2, 'rd, imm'); const v = E(a[1]); range(v, -524288, 1048575, 'upper immediate'); return { word: encU(v, reg(a[0]), op === 'lui' ? 0x37 : 0x17), size: 4 }; }
    case 'ecall': need(0, ''); return { word: 0x73, size: 4 };
    case 'ebreak': need(0, ''); return { word: 0x100073, size: 4 };
    case 'fence': return { word: 0x0ff0000f, size: 4 };
  }
  // compressed
  const creg = t => { const r = reg(t); if (r < 8 || r > 15) throw new AsmError(`${op} can only use s0, s1, a0–a5 (x8–x15) here, not ${t}`, line); return r - 8; };
  const h = v => ({ word: v & 0xffff, size: 2 });
  const bits = (v, hi, lo) => (v >> lo) & ((1 << (hi - lo + 1)) - 1);
  const nz = (v, what) => { if (!v) throw new AsmError(`${op}: ${what} cannot be 0`, line); return v; };
  const mult = (v, k, what) => { if (v % k) throw new AsmError(`${op}: ${what} must be a multiple of ${k}`, line); return v; };
  switch (op) {
    case 'c.nop': need(0, ''); return h(0x0001);
    case 'c.ebreak': need(0, ''); return h(0x9002);
    case 'c.addi': { need(2, 'rd, imm'); const r = nz(reg(a[0]), 'rd'), v = range(E(a[1]), -32, 31, 'immediate'); return h((0 << 13) | (bits(v, 5, 5) << 12) | (r << 7) | (bits(v, 4, 0) << 2) | 1); }
    case 'c.li': { need(2, 'rd, imm'); const r = nz(reg(a[0]), 'rd'), v = range(E(a[1]), -32, 31, 'immediate'); return h((2 << 13) | (bits(v, 5, 5) << 12) | (r << 7) | (bits(v, 4, 0) << 2) | 1); }
    case 'c.lui': {
      need(2, 'rd, imm'); const r = reg(a[0]); if (r === 0 || r === 2) throw new AsmError('c.lui cannot use zero or sp', line);
      let v = E(a[1]); if (v >= 0xfffe0 && v <= 0xfffff) v -= 0x100000; nz(range(v, -32, 31, 'immediate'), 'the immediate');
      return h((3 << 13) | (bits(v, 5, 5) << 12) | (r << 7) | (bits(v, 4, 0) << 2) | 1);
    }
    case 'c.addisp': case 'c.addi16sp': {
      const v = mult(range(E(a[a.length - 1]), -512, 496, 'immediate'), 16, 'the immediate'); nz(v, 'the immediate');
      return h((3 << 13) | (bits(v, 9, 9) << 12) | (2 << 7) | (bits(v, 4, 4) << 6) | (bits(v, 6, 6) << 5) | (bits(v, 8, 7) << 3) | (bits(v, 5, 5) << 2) | 1);
    }
    case 'c.addi4spn': {
      need(3, 'rd\', sp, imm'); if (reg(a[1]) !== 2) throw new AsmError('c.addi4spn adds to sp', line);
      const r = creg(a[0]), v = nz(mult(range(E(a[2]), 4, 1020, 'immediate'), 4, 'the immediate'), 'the immediate');
      return h((bits(v, 5, 4) << 11) | (bits(v, 9, 6) << 7) | (bits(v, 2, 2) << 6) | (bits(v, 3, 3) << 5) | (r << 2));
    }
    case 'c.lw': case 'c.sw': {
      need(2, op === 'c.lw' ? 'rd\', offset(rs1\')' : 'rs2\', offset(rs1\')'); const m = mem(a[1]);
      const r = creg(a[0]), b = creg(ABI[m.reg]), v = mult(range(E(m.off), 0, 124, 'offset'), 4, 'the offset');
      return h(((op === 'c.lw' ? 2 : 6) << 13) | (bits(v, 5, 3) << 10) | (b << 7) | (bits(v, 2, 2) << 6) | (bits(v, 6, 6) << 5) | (r << 2));
    }
    case 'c.lwsp': {
      need(2, 'rd, offset(sp)'); const m = mem(a[1]); if (m.reg !== 2) throw new AsmError('c.lwsp loads from sp', line);
      const r = nz(reg(a[0]), 'rd'), v = mult(range(E(m.off), 0, 252, 'offset'), 4, 'the offset');
      return h((2 << 13) | (bits(v, 5, 5) << 12) | (r << 7) | (bits(v, 4, 2) << 4) | (bits(v, 7, 6) << 2) | 2);
    }
    case 'c.swsp': {
      need(2, 'rs2, offset(sp)'); const m = mem(a[1]); if (m.reg !== 2) throw new AsmError('c.swsp stores relative to sp', line);
      const r = reg(a[0]), v = mult(range(E(m.off), 0, 252, 'offset'), 4, 'the offset');
      return h((6 << 13) | (bits(v, 5, 2) << 9) | (bits(v, 7, 6) << 7) | (r << 2) | 2);
    }
    case 'c.j': case 'c.jal': {
      need(1, 'label'); const v = range(target(a[0]), -2048, 2046, 'jump offset');
      return h(((op === 'c.j' ? 5 : 1) << 13) | (bits(v, 11, 11) << 12) | (bits(v, 4, 4) << 11) | (bits(v, 9, 8) << 9) | (bits(v, 10, 10) << 8) | (bits(v, 6, 6) << 7) | (bits(v, 7, 7) << 6) | (bits(v, 3, 1) << 3) | (bits(v, 5, 5) << 2) | 1);
    }
    case 'c.beqz': case 'c.bnez': {
      need(2, 'rs1\', label'); const r = creg(a[0]), v = range(target(a[1]), -256, 254, 'branch offset');
      return h(((op === 'c.beqz' ? 6 : 7) << 13) | (bits(v, 8, 8) << 12) | (bits(v, 4, 3) << 10) | (r << 7) | (bits(v, 7, 6) << 5) | (bits(v, 2, 1) << 3) | (bits(v, 5, 5) << 2) | 1);
    }
    case 'c.jr': case 'c.jalr': { need(1, 'rs1'); const r = nz(reg(a[0]), 'rs1'); return h((4 << 13) | ((op === 'c.jalr' ? 1 : 0) << 12) | (r << 7) | 2); }
    case 'c.mv': { need(2, 'rd, rs2'); const r = nz(reg(a[0]), 'rd'), s = nz(reg(a[1]), 'rs2'); return h((4 << 13) | (r << 7) | (s << 2) | 2); }
    case 'c.add': { need(2, 'rd, rs2'); const r = nz(reg(a[0]), 'rd'), s = nz(reg(a[1]), 'rs2'); return h((4 << 13) | (1 << 12) | (r << 7) | (s << 2) | 2); }
    case 'c.slli': { need(2, 'rd, shamt'); const r = nz(reg(a[0]), 'rd'), v = nz(range(E(a[1]), 1, 31, 'shift amount'), 'shift'); return h((r << 7) | (v << 2) | 2); }
    case 'c.srli': case 'c.srai': { need(2, 'rd\', shamt'); const r = creg(a[0]), v = range(E(a[1]), 1, 31, 'shift amount'); return h((4 << 13) | ((op === 'c.srai' ? 1 : 0) << 10) | (r << 7) | (v << 2) | 1); }
    case 'c.andi': { need(2, 'rd\', imm'); const r = creg(a[0]), v = range(E(a[1]), -32, 31, 'immediate'); return h((4 << 13) | (bits(v, 5, 5) << 12) | (2 << 10) | (r << 7) | (bits(v, 4, 0) << 2) | 1); }
    case 'c.sub': case 'c.xor': case 'c.or': case 'c.and': {
      need(2, 'rd\', rs2\''); const r = creg(a[0]), s = creg(a[1]);
      return h((4 << 13) | (3 << 10) | (r << 7) | (['c.sub', 'c.xor', 'c.or', 'c.and'].indexOf(op) << 5) | (s << 2) | 1);
    }
    case 'c.not': { if (a.length === 2 && reg(a[0]) !== reg(a[1])) throw new AsmError('c.not works in place: c.not rd (rd = ~rd)', line); const r = creg(a[0]); return h((0x27 << 10) | (r << 7) | (0x1d << 2) | 1); }
  }
  throw new AsmError(`unknown instruction "${op}"`, line);
}

function assemble(source, opts = {}) {
  const vars = opts.vars || {};
  const errors = [], warnings = [];
  const lines = String(source).replace(/\r/g, '').split('\n');
  const symbols = new Map(), equs = new Map();
  // pass 1: parse lines into items with sizes; labels get section + offset
  const items = [];
  const size = { text: 0, data: 0, bss: 0 };
  let sec = 'text', pendingLabels = [];
  const knownValue = t => { try { return evalExpr(t, { sym: n => { if (equs.has(n)) return equs.get(n); throw 0; } }, 0); } catch (e) { return null; } };
  lines.forEach((raw, idx) => {
    const line = idx + 1;
    try {
      let s = stripComments(raw).trim();
      let m;
      while ((m = /^([A-Za-z_.$][\w.$]*|\d+)\s*:\s*/.exec(s))) {
        const name = m[1];
        if (symbols.has(name)) throw new AsmError(`the label ${name} is defined twice`, line);
        const sy = { section: sec, offset: size[sec], line };
        symbols.set(name, sy); pendingLabels.push(name);
        s = s.slice(m[0].length);
      }
      if (!s) return;
      const sp = /^(\S+)\s*(.*)$/.exec(s), word = sp[1].toLowerCase(), rest = sp[2];
      if (word[0] === '.' && !C_OPS.has(word)) {
        const args = splitArgs(rest);
        const labelled = pendingLabels.find(n => vars[n] !== undefined);
        switch (word) {
          case '.text': sec = 'text'; pendingLabels = []; return;
          case '.data': case '.rodata': case '.sdata': sec = 'data'; pendingLabels = []; return;
          case '.bss': case '.sbss': sec = 'bss'; pendingLabels = []; return;
          case '.section': sec = /bss/.test(rest) ? 'bss' : /data/.test(rest) ? 'data' : 'text'; pendingLabels = []; return;
          case '.globl': case '.global': case '.local': case '.type': case '.size': case '.file': case '.option': case '.attribute': case '.p2align_dummy': return;
          case '.equ': case '.set': {
            if (args.length !== 2) throw new AsmError(`${word} name, value`, line);
            const v = knownValue(args[1]); if (v === null) throw new AsmError(`${word} needs a constant value`, line);
            equs.set(args[0], v); return;
          }
          case '.align': case '.p2align': case '.balign': {
            const n = knownValue(args[0] || '2'), al = word === '.balign' ? n : 1 << n;
            const pad = (al - (size[sec] % al)) % al;
            if (pad) { items.push({ kind: 'fill', sec, offset: size[sec], size: pad, line }); size[sec] += pad; }
            pendingLabels.forEach(n => { symbols.get(n).offset = size[sec]; });
            return;
          }
          case '.space': case '.zero': case '.skip': {
            const n = knownValue(args[0]); if (n === null || n < 0) throw new AsmError(`${word} needs a byte count`, line);
            let bytes = null;
            if (labelled) { const vals = [].concat(vars[labelled]); bytes = []; vals.forEach(v => { for (let k = 0; k < 4; k++) bytes.push((v >>> (8 * k)) & 0xff); }); }
            const len = bytes ? Math.max(n, bytes.length) : n;
            items.push({ kind: 'bytes', sec, offset: size[sec], size: len, bytes: bytes || [], line });
            pendingLabels.forEach(nm => Object.assign(symbols.get(nm), { type: '.space', size: len }));
            size[sec] += len; pendingLabels = []; return;
          }
          case '.ascii': case '.asciz': case '.string': {
            const z = word !== '.ascii';
            let bytes = [];
            if (labelled && typeof vars[labelled] === 'string') bytes = Array.from(vars[labelled]).map(c => c.charCodeAt(0) & 0xff).concat(z ? [0] : []);
            else args.forEach(x => { bytes = bytes.concat(parseString(x, line), z ? [0] : []); });
            if (sec === 'bss') throw new AsmError('strings belong in .data, not .bss', line);
            items.push({ kind: 'bytes', sec, offset: size[sec], size: bytes.length, bytes, line });
            pendingLabels.forEach(nm => Object.assign(symbols.get(nm), { type: word, size: bytes.length }));
            size[sec] += bytes.length; pendingLabels = []; return;
          }
        }
        if (DATA_DIR[word]) {
          const w = DATA_DIR[word];
          const vals = labelled ? [].concat(vars[labelled]).map(String) : args;
          if (!vals.length) throw new AsmError(`${word} needs at least one value`, line);
          items.push({ kind: 'data', sec, offset: size[sec], size: w * vals.length, w, vals, line });
          pendingLabels.forEach(nm => Object.assign(symbols.get(nm), { type: word, count: vals.length, size: w * vals.length }));
          size[sec] += w * vals.length; pendingLabels = []; return;
        }
        throw new AsmError(`unknown directive ${word}`, line);
      }
      // instruction
      if (sec !== 'text') throw new AsmError(`instruction "${word}" outside .text (add .text before the code)`, line);
      if (!ALL_OPS.has(word) && !(word in LOAD) && !(word in STORE)) {
        const near = { mov: 'mv (or li for a number)', movl: 'mv / li / lw', push: 'addi sp, sp, -4 then sw', pop: 'lw then addi sp, sp, 4', cmp: 'a branch like blt/beq that compares directly', jmp: 'j', b: 'j', ld: 'lw (this is RV32)', sd: 'sw (this is RV32)', jle: 'ble', jge: 'bge', int: 'ecall' }[word];
        throw new AsmError(`unknown instruction "${word}"${near ? ` — RISC-V uses ${near}` : ''}`, line);
      }
      const args = splitArgs(rest);
      const parts = expand(word, args, line, knownValue);
      parts.forEach((p, k) => {
        const sz = C_OPS.has(p.op) ? 2 : 4;
        if (p.op === 'auipc' && !p.hiOf) { const h = /%pcrel_hi\((.+)\)/.exec(p.args[1] || ''); if (h) p.hiOf = h[1]; }
        items.push({ kind: 'ins', sec: 'text', offset: size.text, size: sz, op: p.op, args: p.args, hiOf: p.hiOf, line, src: s, part: k, parts: parts.length });
        size.text += sz;
      });
      pendingLabels = [];
    } catch (e) {
      if (e instanceof AsmError) errors.push({ line: e.line || line, msg: e.message }); else throw e;
    }
  });
  // section bases: .text at 0, .data at 0x10000000, .bss right after .data (word aligned)
  const base = { text: TEXT, data: DATA, bss: (DATA + size.data + 3) & ~3 };
  symbols.forEach(sy => { sy.value = (base[sy.section] + sy.offset) >>> 0; });
  const sym = n => {
    if (equs.has(n)) return equs.get(n);
    const sy = symbols.get(n);
    if (!sy) throw new AsmError(`unknown label "${n}"`, 0);
    return sy.value;
  };
  // pass 2: encode
  const mem = new Map(); // address -> byte
  const put = (addr, v, n) => { for (let k = 0; k < n; k++) mem.set((addr + k) >>> 0, (v / 2 ** (8 * k)) & 0xff); };
  const instrs = [], byAddr = new Map();
  const pcrelAt = new Map(); // address of an auipc with %pcrel_hi -> target symbol value
  items.forEach(it => { if (it.kind === 'ins' && it.hiOf) { try { pcrelAt.set(base.text + it.offset, evalExpr(it.hiOf, { sym }, it.line)); } catch (e) { /* reported below */ } } });
  items.forEach((it, idx) => {
    const addr = (base[it.sec] + it.offset) >>> 0;
    try {
      if (it.kind === 'fill') return;
      if (it.kind === 'bytes') { it.bytes.forEach((b, k) => mem.set(addr + k, b)); return; }
      if (it.kind === 'data') {
        it.vals.forEach((v, k) => {
          const x = evalExpr(v, { sym }, it.line);
          if (it.w < 8) { const lim = 2 ** (8 * it.w); if (x >= lim || x < -lim / 2) warnings.push({ line: it.line, msg: `${v} does not fit in ${it.w} byte${it.w > 1 ? 's' : ''}; it is cut` }); }
          if (it.w === 8) { put(addr + 8 * k, x >>> 0, 4); put(addr + 8 * k + 4, x < 0 ? 0xffffffff : Math.floor(x / 2 ** 32), 4); }
          else put(addr + it.w * k, ((x % 2 ** (8 * it.w)) + 2 ** (8 * it.w)) % 2 ** (8 * it.w), it.w);
        });
        return;
      }
      const ctx = {
        sym: n => { if (n === '.') return addr; return sym(n); },
        pc: addr,
        pcrelLo: name => {
          // %pcrel_lo(label): label marks the auipc; "." = the auipc just before this instruction (pseudo expansions)
          const at = name === '.' ? (base.text + items[idx - 1].offset) : sym(name);
          if (!pcrelAt.has(at)) throw new AsmError(`%pcrel_lo(${name}) must name the label of an auipc that uses %pcrel_hi`, it.line);
          return sx((pcrelAt.get(at) - at) & 0xfff, 12);
        }
      };
      const enc = encode(it.op, it.args, ctx, it.line);
      put(addr, enc.word, enc.size);
      const d = enc.size === 2 ? decode16(enc.word) : decode32(enc.word);
      const ins = { addr, size: enc.size, word: enc.word, line: it.line, src: it.src, op: it.op, text: disasm(d), d, part: it.part, parts: it.parts, idx: instrs.length };
      instrs.push(ins); byAddr.set(addr, ins);
    } catch (e) {
      if (e instanceof AsmError) errors.push({ line: e.line || it.line, msg: e.message }); else throw e;
    }
  });
  // labels that point at instructions get the instruction index (for breakpoints / "at" checks)
  symbols.forEach(sy => { if (sy.section === 'text' && byAddr.has(sy.value)) sy.instr = byAddr.get(sy.value).idx; });
  const textEnd = (base.text + size.text) >>> 0;
  if (!errors.length && symbols.has('main') && symbols.get('main').value !== TEXT && instrs.length)
    warnings.push({ line: symbols.get('main').line, msg: 'Ripes starts running at the first instruction of .text, not at main: put main first.' });
  const seen = new Set();
  const errs = errors.filter(e => { const k = e.line + e.msg; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.line - b.line);
  return { ok: !errs.length, errors: errs, warnings, symbols, equs, instrs, byAddr, mem, base, size, textEnd, entry: TEXT, lines };
}

/* ---------- the machine ---------- */
class Machine {
  constructor(prog, opts = {}) {
    this.p = prog; this.opts = opts;
    this.maxSteps = opts.maxSteps || 2000000;
    this.reset();
  }
  reset() {
    this.regs = new Uint32Array(32);
    this.regs[2] = SP0; this.regs[3] = GP0;
    this.pc = this.p.entry;
    this.pages = new Map();
    this.p.mem.forEach((b, a) => this.wb(a, b));
    this.out = ''; this.stdin = (this.opts.stdin || '').replace(/\r/g, '');
    this.status = 'ready'; this.exitCode = null; this.fault = null; this.steps = 0; this.notes = [];
    this.memChanged = []; this.lastPc = null;
  }
  page(a, make) { const k = Math.floor(a / PAGE); let pg = this.pages.get(k); if (!pg && make) { pg = new Uint8Array(PAGE); this.pages.set(k, pg); } return pg; }
  rb(a) { a >>>= 0; const pg = this.page(a, false); return pg ? pg[a % PAGE] : 0; }
  wb(a, v) { a >>>= 0; this.page(a, true)[a % PAGE] = v & 0xff; }
  read(a, n) { let v = 0; for (let k = n - 1; k >= 0; k--) v = v * 256 + this.rb(a + k); return v >>> 0; }
  write(a, n, v) { for (let k = 0; k < n; k++) this.wb(a + k, (v >>> (8 * k)) & 0xff); this.memChanged.push([a >>> 0, n]); }
  readBytes(a, n) { const out = []; for (let k = 0; k < n; k++) out.push(this.rb(a + k)); return out; }
  cstr(a) { let s = ''; for (let k = 0; k < 100000; k++) { const b = this.rb(a + k); if (!b) break; s += String.fromCharCode(b); } return s; }
  reg(name) { const i = typeof name === 'number' ? name : REGNUM[String(name).toLowerCase()]; return this.regs[i]; }
  setReg(i, v) { if (i) this.regs[i] = v >>> 0; }
  current() { return this.p.byAddr.get(this.pc) || null; }
  symbolize(a) {
    let best = null;
    this.p.symbols.forEach((sy, n) => { if (sy.value <= a && (!best || sy.value > best[1])) best = [n, sy.value]; });
    return best ? (best[1] === a ? best[0] : `${best[0]}+${a - best[1]}`) : '';
  }
  fetch() {
    const lo = this.read(this.pc, 2);
    if ((lo & 3) !== 3) return { d: decode16(lo), size: 2, word: lo };
    const w = this.read(this.pc, 4);
    return { d: decode32(w), size: 4, word: w };
  }
  step() {
    if (this.status === 'exited' || this.status === 'fault') return false;
    this.status = 'running'; this.memChanged = [];
    if (this.pc === RET_MAGIC) { this.status = 'returned'; return false; }
    if (this.pc === this.p.textEnd && !this.p.byAddr.has(this.pc)) { // Ripes: running past the last instruction ends the program
      this.status = 'exited'; this.exitCode = 0; this.notes.push('the program ran past its last instruction (Ripes stops there; on Linux this would crash, so end with exit)');
      return false;
    }
    if (++this.steps > this.maxSteps) return this.trap('LIMIT', `more than ${this.maxSteps} instructions: probably an endless loop`);
    if (this.pc & 1) return this.trap('SIGBUS', `pc ${hex(this.pc)} is not aligned`);
    const f = this.fetch();
    if (!f.d) return this.trap('SIGILL', `illegal instruction ${f.size === 2 ? '0x' + f.word.toString(16).padStart(4, '0') : hex(f.word)} at ${hex(this.pc)}${this.pc >= DATA ? ' (in the data area)' : ''}`);
    this.lastPc = this.pc;
    try { this.exec(f.d, f.size); }
    catch (e) { if (e instanceof Fault) return this.trap(e.signal, e.message); throw e; }
    return this.status === 'running';
  }
  trap(signal, msg) {
    const ins = this.p.byAddr.get(this.pc);
    this.status = 'fault'; this.fault = { signal, msg, line: ins ? ins.line : 0, pc: this.pc };
    return false;
  }
  checkAddr(a, n, write) {
    a >>>= 0;
    if (a < 0x1000 && write) throw new Fault('SIGSEGV', `write to address ${hex(a)} (null pointer? the .text area starts at 0)`);
    if (a + n > 0x100000000) throw new Fault('SIGSEGV', `address ${hex(a)} is outside memory`);
  }
  exec(d, size) {
    const x = this.regs, rs1 = x[d.rs1 || 0], rs2 = x[d.rs2 || 0], s1 = rs1 | 0, s2 = rs2 | 0;
    let next = (this.pc + size) >>> 0;
    const o = d.op;
    switch (o) {
      case 'add': this.setReg(d.rd, s1 + s2); break;
      case 'sub': this.setReg(d.rd, s1 - s2); break;
      case 'sll': this.setReg(d.rd, rs1 << (rs2 & 31)); break;
      case 'slt': this.setReg(d.rd, s1 < s2 ? 1 : 0); break;
      case 'sltu': this.setReg(d.rd, rs1 < rs2 ? 1 : 0); break;
      case 'xor': this.setReg(d.rd, rs1 ^ rs2); break;
      case 'srl': this.setReg(d.rd, rs1 >>> (rs2 & 31)); break;
      case 'sra': this.setReg(d.rd, s1 >> (rs2 & 31)); break;
      case 'or': this.setReg(d.rd, rs1 | rs2); break;
      case 'and': this.setReg(d.rd, rs1 & rs2); break;
      case 'mul': this.setReg(d.rd, Math.imul(s1, s2)); break;
      case 'mulh': this.setReg(d.rd, Number((BigInt(s1) * BigInt(s2)) >> 32n) | 0); break;
      case 'mulhsu': this.setReg(d.rd, Number((BigInt(s1) * BigInt(rs2)) >> 32n) | 0); break;
      case 'mulhu': this.setReg(d.rd, Number((BigInt(rs1) * BigInt(rs2)) >> 32n)); break;
      case 'div': this.setReg(d.rd, s2 === 0 ? -1 : (s1 === -2147483648 && s2 === -1) ? s1 : Math.trunc(s1 / s2)); break;
      case 'divu': this.setReg(d.rd, rs2 === 0 ? 0xffffffff : Math.floor(rs1 / rs2)); break;
      case 'rem': this.setReg(d.rd, s2 === 0 ? s1 : (s1 === -2147483648 && s2 === -1) ? 0 : s1 % s2); break;
      case 'remu': this.setReg(d.rd, rs2 === 0 ? rs1 : rs1 % rs2); break;
      case 'addi': this.setReg(d.rd, s1 + d.imm); break;
      case 'slti': this.setReg(d.rd, s1 < d.imm ? 1 : 0); break;
      case 'sltiu': this.setReg(d.rd, rs1 < (d.imm >>> 0) ? 1 : 0); break;
      case 'xori': this.setReg(d.rd, rs1 ^ d.imm); break;
      case 'ori': this.setReg(d.rd, rs1 | d.imm); break;
      case 'andi': this.setReg(d.rd, rs1 & d.imm); break;
      case 'slli': this.setReg(d.rd, rs1 << d.imm); break;
      case 'srli': this.setReg(d.rd, rs1 >>> d.imm); break;
      case 'srai': this.setReg(d.rd, s1 >> d.imm); break;
      case 'lb': case 'lh': case 'lw': case 'lbu': case 'lhu': {
        const a = (s1 + d.imm) >>> 0, n = o === 'lw' ? 4 : o[1] === 'h' ? 2 : 1;
        this.checkAddr(a, n, false);
        let v = this.read(a, n);
        if (o === 'lb') v = sx(v, 8); else if (o === 'lh') v = sx(v, 16);
        this.setReg(d.rd, v); break;
      }
      case 'sb': case 'sh': case 'sw': {
        const a = (s1 + d.imm) >>> 0, n = o === 'sw' ? 4 : o === 'sh' ? 2 : 1;
        this.checkAddr(a, n, true);
        this.write(a, n, rs2); break;
      }
      case 'beq': if (rs1 === rs2) next = (this.pc + d.imm) >>> 0; break;
      case 'bne': if (rs1 !== rs2) next = (this.pc + d.imm) >>> 0; break;
      case 'blt': if (s1 < s2) next = (this.pc + d.imm) >>> 0; break;
      case 'bge': if (s1 >= s2) next = (this.pc + d.imm) >>> 0; break;
      case 'bltu': if (rs1 < rs2) next = (this.pc + d.imm) >>> 0; break;
      case 'bgeu': if (rs1 >= rs2) next = (this.pc + d.imm) >>> 0; break;
      case 'jal': this.setReg(d.rd, next); next = (this.pc + d.imm) >>> 0; break;
      case 'jalr': { const t = ((s1 + d.imm) & ~1) >>> 0; this.setReg(d.rd, next); next = t; break; }
      case 'lui': this.setReg(d.rd, d.imm << 12); break;
      case 'auipc': this.setReg(d.rd, this.pc + (d.imm << 12)); break;
      case 'fence': break;
      case 'ebreak': this.pc = next; this.status = 'paused'; return;
      case 'ecall': this.pc = next; this.ecall(); return;
      default: throw new Fault('SIGILL', `${o} is not supported`);
    }
    this.pc = next;
  }
  ecall() {
    const x = this.regs, n = x[17], a0 = x[10];
    switch (n) {
      case 1: this.out += String(a0 | 0); break;                                  // PrintInt
      case 4: this.out += this.cstr(a0); break;                                   // PrintString
      case 11: this.out += String.fromCharCode(a0 & 0xff); break;                // PrintChar
      case 34: this.out += '0x' + a0.toString(16).padStart(8, '0'); break;       // PrintIntHex
      case 35: this.out += '0b' + a0.toString(2).padStart(32, '0'); break;       // PrintIntBinary
      case 36: this.out += String(a0 >>> 0); break;                               // PrintIntUnsigned
      case 5: { // ReadInt (RARS numbering; handy for exercises)
        const m = /^\s*([-+]?\d+)/.exec(this.stdin);
        if (!m) { this.setReg(10, 0); this.stdin = ''; this.notes.push('read int: no number left in the input'); break; }
        this.setReg(10, parseInt(m[1], 10)); this.stdin = this.stdin.slice(m[0].length); break;
      }
      case 12: { const c = this.stdin[0]; this.stdin = this.stdin.slice(1); this.setReg(10, c === undefined ? 0xffffffff : c.charCodeAt(0)); break; } // ReadChar
      case 63: { // read(fd, buf, len)
        const len = Math.min(x[12], this.stdin.length);
        for (let k = 0; k < len; k++) this.write(x[11] + k, 1, this.stdin.charCodeAt(k));
        this.stdin = this.stdin.slice(len); this.setReg(10, len); break;
      }
      case 64: { // write(fd, buf, len)
        const bytes = this.readBytes(x[11], x[12]);
        this.out += bytes.map(b => String.fromCharCode(b)).join(''); this.setReg(10, x[12]); break;
      }
      case 10: this.status = 'exited'; this.exitCode = 0; break;                  // Exit
      case 93: case 17: this.status = 'exited'; this.exitCode = a0 & 0xff; break; // Exit with the code in a0
      default: throw new Fault('SIGSYS', `unknown system call number ${n | 0} in a7 (Ripes: 1 print int, 4 print string, 11 print char, 34 hex, 36 unsigned, 10 / 93 exit)`);
    }
  }
  // run until a breakpoint address (not counting the one we start on), exit, fault, or return to the test harness
  run(bps = new Set()) {
    let first = true;
    for (;;) {
      if (!first && bps.has(this.pc)) { this.status = 'paused'; return 'break'; }
      first = false;
      if (!this.step()) {
        if (this.status === 'paused') return 'break';
        return this.status === 'exited' ? 'exit' : this.status === 'returned' ? 'return' : 'fault';
      }
    }
  }
}

// Call a procedure the way a test does: arguments in a0..a7, ra = a magic address, s-registers filled with
// marker values so we can check they are preserved. args may be numbers or "&label" (address of a variable).
function callProc(prog, name, args = [], opts = {}) {
  const sy = prog.symbols.get(name);
  if (!sy || sy.section !== 'text') return { ok: false, msg: `there is no procedure called ${name}` };
  const m = new Machine(prog, { stdin: opts.stdin || '', maxSteps: opts.maxSteps || 2000000 });
  const val = a => typeof a === 'string' && a[0] === '&' ? prog.symbols.get(a.slice(1)).value : a >>> 0;
  args.forEach((a, k) => { m.regs[10 + k] = val(a); });
  const saved = [8, 9, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
  saved.forEach((r, k) => { m.regs[r] = (0x5a5a0000 + k * 0x111) >>> 0; });
  m.regs[1] = RET_MAGIC; m.pc = sy.value;
  const before = Array.from(m.regs);
  const r = m.run(new Set());
  const bad = r !== 'return' ? [] : saved.filter(i => m.regs[i] !== before[i]).map(i => ABI[i]).concat(m.regs[2] !== before[2] ? ['sp'] : []);
  return { m, result: r, notPreserved: bad };
}

/* ---------- checking a solution against one test (used by the page and tools/rv-check.js) ---------- */
const ELEM = { '.byte': 1, '.half': 2, '.short': 2, '.hword': 2, '.2byte': 2, '.word': 4, '.long': 4, '.int': 4, '.4byte': 4 };
function runTest(code, t, at) {
  const p = assemble(code, { vars: t.vars || {} });
  if (!p.ok) return { ok: false, msg: `does not assemble: line ${p.errors[0].line}: ${p.errors[0].msg}` };
  const e = t.expect || {}, fails = [];
  const regFails = (m, regs) => Object.entries(regs || {}).forEach(([reg, want]) => {
    const got = m.reg(reg);
    if ((got >>> 0) !== (want >>> 0)) fails.push(`${reg} is ${got | 0}${(got >>> 0) > 9 ? ` (${hex(got)})` : ''}, expected ${want | 0}${(want >>> 0) > 9 ? ` (${hex(want)})` : ''}`);
  });
  let m;
  if (t.call) {
    const c = callProc(p, t.call, t.args || [], { stdin: t.stdin || '' });
    if (!c.m) return { ok: false, msg: c.msg };
    m = c.m;
    if (c.result === 'fault') return { ok: false, msg: `${m.fault.signal === 'LIMIT' ? 'stopped' : m.fault.signal}: ${m.fault.msg}${m.fault.line ? ` (line ${m.fault.line})` : ''}` };
    if (c.result !== 'return') return { ok: false, msg: `${t.call} did not return to its caller (it must end with ret / jr ra${c.result === 'exit' ? '; it exited the program instead' : ''})` };
    regFails(m, e.regs);
    if (t.preserved !== false && c.notPreserved.length) fails.push(`${c.notPreserved.join(', ')} not restored (callee-saved: save them on the stack and restore before ret)`);
  } else {
    m = new Machine(p, { stdin: t.stdin || '', maxSteps: 3000000 });
    if (at && e.regs) {
      const sy = p.symbols.get(at);
      if (!sy || sy.section !== 'text') return { ok: false, msg: `the label ${at} must exist (the result is checked there)` };
      const r = m.pc === sy.value ? 'break' : m.run(new Set([sy.value]));
      if (r !== 'break') return { ok: false, msg: r === 'fault' ? `${m.fault.signal}: ${m.fault.msg}` : `the program ended without reaching ${at}` };
      regFails(m, e.regs);
    }
    if (m.status !== 'exited' && m.status !== 'fault') m.run(new Set());
    if (m.status === 'fault') return { ok: false, msg: `${m.fault.signal === 'LIMIT' ? 'stopped' : m.fault.signal}: ${m.fault.msg}${m.fault.line ? ` (line ${m.fault.line})` : ''}` };
    if (!at) regFails(m, e.regs);
    if (e.exit !== undefined && m.exitCode !== (e.exit & 255)) fails.push(`exit code ${m.exitCode}, expected ${e.exit}`);
  }
  if (e.mem) Object.entries(e.mem).forEach(([label, want]) => {
    const sy = p.symbols.get(label);
    if (!sy || sy.section === 'text') { fails.push(`no variable called ${label}`); return; }
    if (typeof want === 'string') {
      const got = m.readBytes(sy.value, want.length).map(b => String.fromCharCode(b)).join('');
      if (got !== want) fails.push(`${label} holds "${got.replace(/\n/g, '\\n')}", expected "${want.replace(/\n/g, '\\n')}"`);
      return;
    }
    const w = ELEM[sy.type] || 4, arr = [].concat(want);
    const got = arr.map((_, k) => m.read(sy.value + k * w, w));
    const norm = v => w === 4 ? v >>> 0 : (v & (w === 2 ? 0xffff : 0xff));
    if (arr.some((v, k) => norm(v) !== got[k])) fails.push(`${label} = ${got.map(v => sx(v, 8 * w)).join(', ')}, expected ${arr.join(', ')}`);
  });
  if (e.stdout !== undefined) {
    const clean = s => s.split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
    if (clean(m.out) !== clean(e.stdout)) fails.push(`printed ${JSON.stringify(m.out || '')}, expected ${JSON.stringify(e.stdout)}`);
  }
  return { ok: !fails.length, msg: fails.join('; ') };
}

const api = { assemble, runTest, Machine, callProc, decode32, decode16, disasm, encode, evalExpr, ABI, REGNUM, FMT, layout: { TEXT, DATA, SP0, GP0, RET_MAGIC }, AsmError, hex };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.RV = api;
})(typeof window !== 'undefined' ? window : globalThis);
