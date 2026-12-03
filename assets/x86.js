/* A small x86 (IA-32) simulator for the CSA lab: GNU as AT&T syntax, 32-bit, as compiled with `gcc -m32`.
   Covers what the lab uses: integer instructions and flags, the stack and procedures, int $0x80 system calls,
   printf/scanf and a few other libc calls, the x87 FPU and scalar SSE. Works in the browser (window.X86) and in node.
   Not a byte-level CPU: instructions are not encoded, each one just gets a plausible address. */
(function (root) {
'use strict';

/* ---------- layout (close to what gcc -m32 -no-pie + Linux give, so gdb-style output looks familiar) ---------- */
const TEXT = 0x08049000, RODATA = 0x0804a000, DATA = 0x0804c000, HEAP = 0x0804e000;
const STACK_TOP = 0xffffd000, STACK_LOW = 0xff000000, LIBC_RET = 0xf7c21519;
const PAGE = 4096;

const R32 = ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi'];
const R16 = ['ax', 'cx', 'dx', 'bx', 'sp', 'bp', 'si', 'di'];
const R8 = ['al', 'cl', 'dl', 'bl', 'ah', 'ch', 'dh', 'bh'];
const REG = {};
R32.forEach((r, i) => { REG[r] = { i, size: 4 }; });
R16.forEach((r, i) => { REG[r] = { i, size: 2 }; });
R8.forEach((r, i) => { REG[r] = { i: i & 3, size: 1, high: i >= 4 }; });
const SEG = { cs: 0x23, ss: 0x2b, ds: 0x2b, es: 0x2b, fs: 0, gs: 0x63 };

class AsmError extends Error { constructor(msg, line) { super(msg); this.line = line; } }
class Fault extends Error { constructor(signal, msg) { super(msg); this.signal = signal; } }

const MASK = { 1: 0xff, 2: 0xffff, 4: 0xffffffff };
const SIGN = { 1: 0x80, 2: 0x8000, 4: 0x80000000 };
const u = (v, size) => size === 4 ? v >>> 0 : (v & MASK[size]) >>> 0;
const s = (v, size) => size === 4 ? v | 0 : size === 2 ? (v << 16) >> 16 : (v << 24) >> 24;
const hex = v => '0x' + (v >>> 0).toString(16);

/* ---------- lexing helpers ---------- */
// Strip comments (# and // to end of line, /* */ blocks, and ; which students often use as a comment) outside strings.
function stripComments(src) {
  let out = '', i = 0, q = null;
  while (i < src.length) {
    const c = src[i];
    if (q) {
      out += c;
      if (c === '\\' && i + 1 < src.length) { out += src[i + 1]; i += 2; continue; }
      if (c === q || c === '\n') q = null;
      i++; continue;
    }
    if (c === '"') { q = c; out += c; i++; continue; }
    if (c === "'") { // character literal 'a or 'a'
      const m = /^'(\\.|[^\\\n])'?/.exec(src.slice(i));
      if (m) { out += m[0]; i += m[0].length; continue; }
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2), block = src.slice(i, end < 0 ? src.length : end + 2);
      out += block.replace(/[^\n]/g, ' '); i += block.length; continue;
    }
    if (c === '#' || c === ';' || (c === '/' && src[i + 1] === '/')) {
      while (i < src.length && src[i] !== '\n') { out += ' '; i++; }
      continue;
    }
    out += c; i++;
  }
  return out;
}

// Split on commas that are not inside parentheses or quotes.
function splitArgs(str) {
  const out = []; let depth = 0, cur = '', q = null;
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (q) { cur += c; if (c === '\\') { cur += str[++i] || ''; continue; } if (c === q) q = null; continue; }
    if (c === '"') { q = c; cur += c; continue; }
    if (c === "'") { const m = /^'(\\.|[^\\])'?/.exec(str.slice(i)); if (m) { cur += m[0]; i += m[0].length - 1; continue; } }
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim() !== '' || out.length) out.push(cur.trim());
  return out;
}

const ESC = { n: 10, t: 9, r: 13, 0: 0, '\\': 92, '"': 34, "'": 39, a: 7, b: 8, f: 12, v: 11, e: 27 };
function parseString(lit, line) {
  if (!/^".*"$/.test(lit)) throw new AsmError(`expected a string in double quotes, got ${lit}`, line);
  const body = lit.slice(1, -1), bytes = [];
  for (let i = 0; i < body.length; i++) {
    let c = body[i];
    if (c === '\\') {
      c = body[++i];
      if (/[0-7]/.test(c)) { let o = c; while (o.length < 3 && /[0-7]/.test(body[i + 1])) o += body[++i]; bytes.push(parseInt(o, 8) & 255); continue; }
      if (c === 'x') { let h = ''; while (/[0-9a-fA-F]/.test(body[i + 1] || '')) h += body[++i]; bytes.push(parseInt(h || '0', 16) & 255); continue; }
      bytes.push(c in ESC ? ESC[c] : c.charCodeAt(0));
      continue;
    }
    const code = c.codePointAt(0);
    if (code < 128) bytes.push(code);
    else { const enc = unescape(encodeURIComponent(String.fromCodePoint(code))); for (const ch of enc) bytes.push(ch.charCodeAt(0)); if (code > 0xffff) i++; }
  }
  return bytes;
}

/* ---------- constant expressions: numbers, chars, symbols, + - * / % << >> & | ^ ~ ( ) ---------- */
function tokenizeExpr(str, line) {
  const toks = []; let i = 0;
  while (i < str.length) {
    const c = str[i];
    if (/\s/.test(c)) { i++; continue; }
    let m;
    if ((m = /^0[xX][0-9a-fA-F]+|^0[bB][01]+|^[0-9]+[fb]?(?![0-9A-Za-z_])/.exec(str.slice(i)))) {
      const t = m[0];
      let v;
      if (/^0[xX]/.test(t)) v = parseInt(t.slice(2), 16);
      else if (/^0[bB]/.test(t)) v = parseInt(t.slice(2), 2);
      else if (/^0[0-7]+$/.test(t)) v = parseInt(t, 8);
      else if (/[fb]$/.test(t)) throw new AsmError(`local labels like ${t} are not supported, give the label a name`, line);
      else v = parseInt(t, 10);
      toks.push({ t: 'num', v }); i += t.length; continue;
    }
    if (/^[0-9]/.test(str.slice(i))) throw new AsmError(`bad number "${str.slice(i).split(/[^0-9A-Za-z_]/)[0]}"`, line);
    if ((m = /^'(\\.|[^\\])'?/.exec(str.slice(i)))) {
      const ch = m[1]; toks.push({ t: 'num', v: ch[0] === '\\' ? (ch[1] in ESC ? ESC[ch[1]] : ch.charCodeAt(1)) : ch.charCodeAt(0) }); i += m[0].length; continue;
    }
    if ((m = /^[A-Za-z_.$][A-Za-z0-9_.$]*/.exec(str.slice(i)))) { toks.push({ t: 'sym', v: m[0] }); i += m[0].length; continue; }
    if ((m = /^(<<|>>|[-+*/%&|^~()])/.exec(str.slice(i)))) { toks.push({ t: 'op', v: m[0] }); i += m[0].length; continue; }
    throw new AsmError(`unexpected character "${c}" in "${str}"`, line);
  }
  return toks;
}

// Evaluates to a number. lookup(sym) returns a number or undefined (undefined symbol).
function evalExpr(str, lookup, line) {
  const toks = tokenizeExpr(str, line); let p = 0;
  const peek = () => toks[p], next = () => toks[p++];
  const PREC = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  function bin(level) {
    if (level === PREC.length) return unary();
    let a = bin(level + 1);
    while (peek() && peek().t === 'op' && PREC[level].includes(peek().v)) {
      const op = next().v, b = bin(level + 1);
      switch (op) {
        case '|': a = a | b; break; case '^': a = a ^ b; break; case '&': a = a & b; break;
        case '<<': a = a << b; break; case '>>': a = a >> b; break;
        case '+': a = a + b; break; case '-': a = a - b; break; case '*': a = Math.imul(a, b); break;
        case '/': if (!b) throw new AsmError('division by zero in expression', line); a = Math.trunc(a / b); break;
        case '%': if (!b) throw new AsmError('division by zero in expression', line); a = a % b; break;
      }
    }
    return a;
  }
  function unary() {
    const t = next();
    if (!t) throw new AsmError(`incomplete expression "${str}"`, line);
    if (t.t === 'op' && t.v === '-') return -unary();
    if (t.t === 'op' && t.v === '+') return unary();
    if (t.t === 'op' && t.v === '~') return ~unary();
    if (t.t === 'op' && t.v === '(') { const v = bin(0); const c = next(); if (!c || c.v !== ')') throw new AsmError(`missing ")" in "${str}"`, line); return v; }
    if (t.t === 'num') return t.v;
    if (t.t === 'sym') { const v = lookup(t.v); if (v === undefined) throw new AsmError(`undefined symbol "${t.v}"`, line); return v; }
    throw new AsmError(`unexpected "${t.v}" in "${str}"`, line);
  }
  const v = bin(0);
  if (p < toks.length) throw new AsmError(`junk "${toks.slice(p).map(t => t.v).join('')}" in expression "${str}"`, line);
  return v;
}

/* ---------- instruction table ---------- */
const CC = ['o', 'no', 'b', 'c', 'nae', 'ae', 'nb', 'nc', 'e', 'z', 'ne', 'nz', 'be', 'na', 'a', 'nbe', 's', 'ns', 'p', 'pe', 'np', 'po', 'l', 'nge', 'ge', 'nl', 'le', 'ng', 'g', 'nle'];
const BASE = new Set(('mov movzx movsx movz movs lea xchg push pop pusha popa pushf popf add adc sub sbb cmp inc dec neg not and or xor test ' +
  'mul imul div idiv shl sal shr sar rol ror rcl rcr cltd cdq cwtl cwde cbtw cbw cwtd cwd cltq ' +
  'jmp call ret leave enter loop loope loopz loopne loopnz jecxz jcxz int nop hlt clc stc cmc cld std ' +
  'movsb movsw movsl movsd_str stosb stosw stosl lodsb lodsw lodsl scasb scasw scasl cmpsb cmpsw cmpsl rep repe repz repne repnz bswap bsf bsr bt').split(' '));
CC.forEach(c => { BASE.add('j' + c); BASE.add('set' + c); BASE.add('cmov' + c); });
const FPU = new Set(('fld flds fldl fldt fild filds fildl fildll fildq fst fsts fstl fstp fstps fstpl fstpt fist fists fistl fistp fistps fistpl fistpll fistpq fisttp fisttpl ' +
  'fadd fadds faddl faddp fiadd fiaddl fsub fsubs fsubl fsubp fsubr fsubrs fsubrl fsubrp fisub fisubl fmul fmuls fmull fmulp fimul fimull fdiv fdivs fdivl fdivp fdivr fdivrs fdivrl fdivrp fidiv fidivl ' +
  'fchs fabs fsqrt fxch fld1 fldz fldpi fldl2e fldln2 fcom fcoms fcoml fcomp fcomps fcompl fcompp fucom fucomp fucompp fcomi fcomip fucomi fucomip ftst fstsw fnstsw sahf finit fninit frndint fincstp fdecstp ffree fwait wait').split(' '));
const SSE = new Set(('movss movsd addss addsd subss subsd mulss mulsd divss divsd sqrtss sqrtsd minss minsd maxss maxsd cvtsi2ss cvtsi2sd cvtsi2ssl cvtsi2sdl cvttss2si cvttsd2si cvtss2si cvtsd2si cvtss2sd cvtsd2ss ' +
  'ucomiss ucomisd comiss comisd movd movaps movups movapd xorps xorpd pxor andps andpd').split(' '));
const LIBC = new Set(['printf', 'scanf', 'puts', 'putchar', 'getchar', 'exit', 'fflush', 'strlen', 'malloc', 'calloc', 'free', 'atoi', 'abs', 'rand', 'srand', 'time']);
const NO_SUFFIX = new Set(['movsd', 'movss', 'cmpsd']);

// "movl" -> { op: 'mov', size: 4 }. Returns null if unknown.
function splitMnemonic(m) {
  if (SSE.has(m)) return { op: m, size: 0, sse: true };
  if (FPU.has(m)) return { op: m, size: 0, fpu: true };
  if (m === 'movsd') return { op: 'movsd', size: 0, sse: true };
  if (BASE.has(m)) return { op: m, size: 0 };
  // movzbl / movsbw / movzwl ...
  let mm = /^mov([sz])([bw])([wl])$/.exec(m);
  if (mm) return { op: 'mov' + mm[1] + 'x', size: { w: 2, l: 4 }[mm[3]], srcSize: { b: 1, w: 2 }[mm[2]] };
  if (/^mov[sz]x[bwl]$/.test(m)) return { op: m.slice(0, 5), size: { b: 1, w: 2, l: 4 }[m[5]] };
  const sz = { b: 1, w: 2, l: 4 }[m.slice(-1)];
  if (sz && BASE.has(m.slice(0, -1)) && !NO_SUFFIX.has(m)) return { op: m.slice(0, -1), size: sz };
  return null;
}

/* ---------- operand parsing ---------- */
function parseOperand(text, line) {
  let t = text.trim();
  if (!t) throw new AsmError('empty operand', line);
  let indirect = false;
  if (t[0] === '*') { indirect = true; t = t.slice(1).trim(); }
  if (t[0] === '%') {
    const name = t.slice(1).toLowerCase().replace(/\s+/g, '');
    let m;
    if (REG[name]) return { k: 'reg', name, ...REG[name], indirect };
    if ((m = /^st(?:\((\d)\))?$/.exec(name))) return { k: 'st', i: m[1] ? +m[1] : 0 };
    if ((m = /^xmm([0-7])$/.exec(name))) return { k: 'xmm', i: +m[1] };
    if (name in SEG) return { k: 'seg', name };
    throw new AsmError(`bad register name "%${name}"`, line);
  }
  if (t[0] === '$') return { k: 'imm', expr: t.slice(1).trim() };
  // memory: disp(base, index, scale) with every part optional
  const m = /^(.*?)\(\s*(%\w+)?\s*(?:,\s*(%\w+)\s*(?:,\s*(\w+)\s*)?)?\)$/.exec(t);
  if (m && (m[2] || m[3])) {
    const reg = r => { if (!r) return null; const n = r.slice(1).toLowerCase(); if (!REG[n] || REG[n].size !== 4) throw new AsmError(`"${r}" cannot be used in an address, use a 32-bit register`, line); return REG[n].i; };
    const scale = m[4] ? +m[4] : 1;
    if (![1, 2, 4, 8].includes(scale)) throw new AsmError(`scale factor must be 1, 2, 4 or 8, not ${m[4]}`, line);
    if (m[2] && /^%(st|xmm)/i.test(m[2])) throw new AsmError(`"${m[2]}" cannot be used in an address`, line);
    if (m[3] && /^%esp$/i.test(m[3])) throw new AsmError('%esp cannot be used as an index register', line);
    return { k: 'mem', disp: m[1].trim(), base: reg(m[2]), index: reg(m[3]), scale, indirect };
  }
  if (/^\(.*\)$/.test(t) && !/^\(\s*%/.test(t)) return { k: 'mem', disp: t, base: null, index: null, scale: 1, indirect };
  return { k: 'mem', disp: t, base: null, index: null, scale: 1, indirect, bare: true };
}

/* ---------- assembler ---------- */
// Data directives and their element sizes.
const DATA_DIR = { '.byte': 1, '.word': 2, '.short': 2, '.hword': 2, '.long': 4, '.int': 4, '.quad': 8, '.float': 4, '.single': 4, '.double': 8 };

function assemble(source, opts = {}) {
  const src = String(source).replace(/\r\n?/g, '\n');
  const lines = stripComments(src).split('\n');
  const overrides = opts.vars || {};
  const sections = { text: { base: TEXT, at: TEXT }, rodata: { base: RODATA, at: RODATA }, data: { base: DATA, at: DATA }, bss: { base: 0, at: 0 } };
  const symbols = new Map();   // name -> { value, section, line, type? }
  const equ = new Map();
  const instrs = [], dataItems = [], errors = [], globals = new Set();
  let sec = 'text';

  // One statement list: [{ line, labels:[], stmt }]
  const stmts = [];
  lines.forEach((raw, idx) => {
    const line = idx + 1;
    let rest = raw.trim();
    const labels = [];
    let m;
    while ((m = /^([A-Za-z_.$][A-Za-z0-9_.$]*)\s*:(?!:)/.exec(rest))) { labels.push(m[1]); rest = rest.slice(m[0].length).trim(); }
    if ((m = /^[0-9]+\s*:/.exec(rest))) { errors.push(new AsmError('numeric local labels (1:, 2:) are not supported here, use a named label', line)); return; }
    stmts.push({ line, labels, text: rest, raw });
  });

  // Pass 1: section sizes, label addresses, instruction list.
  const sizeOfData = (dir, args, line) => {
    if (dir in DATA_DIR) return DATA_DIR[dir] * splitArgs(args).filter(a => a !== '').length;
    if (dir === '.ascii') return splitArgs(args).reduce((n, a) => n + parseString(a, line).length, 0);
    if (dir === '.asciz' || dir === '.string') return splitArgs(args).reduce((n, a) => n + parseString(a, line).length + 1, 0);
    return 0;
  };
  const lookup1 = (name, here) => {
    if (name === '.') return here;
    if (equ.has(name)) return equ.get(name);
    const sy = symbols.get(name); return sy ? sy.value : undefined;
  };

  for (const st of stmts) {
    try {
      const S = sections[sec];
      st.labels.forEach(l => {
        if (symbols.has(l)) throw new AsmError(`symbol "${l}" is already defined (line ${symbols.get(l).line})`, st.line);
        symbols.set(l, { value: sec === 'bss' ? null : S.at, section: sec, line: st.line, instr: sec === 'text' ? instrs.length : undefined, bssOff: sec === 'bss' ? S.at : undefined });
      });
      if (!st.text) continue;
      const m = /^(\S+)\s*(.*)$/.exec(st.text);
      let word = m[1].toLowerCase(), args = m[2].trim();
      if (word.startsWith('.')) {
        st.dir = word; st.args = args; st.sec = sec;
        let mm;
        switch (word) {
          case '.text': sec = 'text'; break;
          case '.data': sec = 'data'; break;
          case '.bss': sec = 'bss'; break;
          case '.section': {
            const name = splitArgs(args)[0] || '';
            sec = /^\.?text/.test(name) ? 'text' : /^\.?bss/.test(name) ? 'bss' : /^\.?rodata/.test(name) ? 'rodata' : 'data';
            break;
          }
          case '.global': case '.globl': args.split(',').forEach(a => globals.add(a.trim())); break;
          case '.type': case '.size': case '.file': case '.ident': case '.intel_syntax': case '.att_syntax': case '.code32': case '.p2align': case '.balign': case '.extern': case '.end': case '.cfi_startproc': case '.cfi_endproc': case '.loc': case '.local': break;
          case '.align': {
            const a = evalExpr(splitArgs(args)[0] || '4', n => lookup1(n, S.at), st.line);
            if (sec !== 'text') { const pad = (a - (S.at % a)) % a; st.pad = pad; S.at += pad; }
            break;
          }
          case '.equ': case '.set': {
            const [name, ex] = splitArgs(args);
            if (!name || ex === undefined) throw new AsmError(`${word} needs a name and a value: ${word} name, value`, st.line);
            equ.set(name, evalExpr(ex, n => lookup1(n, S.at), st.line));
            break;
          }
          case '.space': case '.skip': case '.zero': {
            const [n, fill] = splitArgs(args);
            const size = evalExpr(n, x => lookup1(x, S.at), st.line);
            if (size < 0) throw new AsmError('.space size must be positive', st.line);
            st.size = size; st.fill = fill ? evalExpr(fill, x => lookup1(x, S.at), st.line) & 255 : 0;
            if (sec === 'text') throw new AsmError(`${word} in .text: put data in the .data section`, st.line);
            st.at = S.at; S.at += size;
            break;
          }
          case '.fill': {
            const [rep, sz, val] = splitArgs(args);
            const r = evalExpr(rep, x => lookup1(x, S.at), st.line), z = sz ? evalExpr(sz, x => lookup1(x, S.at), st.line) : 1;
            st.size = r * z; st.fillRep = r; st.fillSize = Math.min(z, 4); st.fillVal = val || '0';
            st.at = S.at; S.at += st.size;
            break;
          }
          case '.lcomm': case '.comm': {
            const [name, n] = splitArgs(args);
            const size = evalExpr(n, x => lookup1(x, S.at), st.line);
            const B = sections.bss;
            symbols.set(name, { value: null, section: 'bss', line: st.line, bssOff: B.at, size });
            B.at += size;
            break;
          }
          default:
            if (word in DATA_DIR || ['.ascii', '.asciz', '.string'].includes(word)) {
              if (sec === 'text') throw new AsmError(`data directive ${word} in .text: put variables in the .data section`, st.line);
              // vars override: swap the values of a labelled declaration (used by exercise tests)
              const lab = st.labels.find(l => l in overrides);
              if (lab) {
                const v = overrides[lab];
                st.args = typeof v === 'string' ? (word === '.ascii' || word === '.asciz' || word === '.string' ? JSON.stringify(v) : v) : [].concat(v).join(', ');
              }
              st.size = sizeOfData(word, st.args, st.line);
              st.at = S.at; S.at += st.size;
              st.labels.forEach(l => { const sy = symbols.get(l); sy.type = word; sy.count = word in DATA_DIR ? st.size / DATA_DIR[word] : st.size; });
            } else throw new AsmError(`unknown directive "${word}"`, st.line);
        }
        continue;
      }
      // instruction (with optional prefix)
      let prefix = null;
      if (/^(rep|repe|repz|repne|repnz|lock)$/.test(word)) {
        prefix = word; const mm = /^(\S+)\s*(.*)$/.exec(args);
        if (!mm) throw new AsmError(`${word} needs an instruction after it`, st.line);
        word = mm[1].toLowerCase(); args = mm[2].trim();
      }
      if (sec !== 'text') throw new AsmError(`instruction "${word}" outside .text: write .text before the code`, st.line);
      const mn = splitMnemonic(word);
      if (!mn) throw new AsmError(`unknown instruction "${word}"`, st.line);
      const ops = args ? splitArgs(args).map(a => parseOperand(a, st.line)) : [];
      const ins = { line: st.line, word, prefix, op: mn.op, size: mn.size, srcSize: mn.srcSize, fpu: mn.fpu, sse: mn.sse, ops, addr: S.at, text: st.text };
      ins.len = estimateLength(ins);
      S.at += ins.len;
      instrs.push(ins);
      st.ins = ins;
    } catch (e) {
      if (e instanceof AsmError) { if (!e.line) e.line = st.line; errors.push(e); } else throw e;
    }
  }

  // Place .bss after .data, aligned, and resolve bss symbols.
  sections.bss.base = Math.ceil(Math.max(sections.data.at, DATA + 16) / 32) * 32;
  symbols.forEach(sy => { if (sy.section === 'bss') sy.value = sections.bss.base + sy.bssOff; });
  sections.bss.end = sections.bss.base + sections.bss.at;
  const lookup = name => {
    if (equ.has(name)) return equ.get(name);
    const sy = symbols.get(name); return sy ? sy.value : undefined;
  };

  // Pass 2: data bytes, operand checks, jump targets.
  const bytes = [];  // [addr, byteArray]
  for (const st of stmts) {
    try {
      if (st.dir && st.size !== undefined && st.at !== undefined) {
        const at = st.sec === 'bss' ? null : st.at;
        if (at === null) continue;
        const out = [];
        if (st.dir === '.space' || st.dir === '.skip' || st.dir === '.zero') { for (let k = 0; k < st.size; k++) out.push(st.fill); }
        else if (st.dir === '.fill') { const v = evalExpr(st.fillVal, n => n === '.' ? st.at : lookup(n), st.line); for (let k = 0; k < st.fillRep; k++) { for (let b = 0; b < st.fillSize; b++) out.push((v >>> (8 * b)) & 255); for (let b = st.fillSize; b < st.size / st.fillRep; b++) out.push(0); } }
        else if (st.dir === '.ascii') splitArgs(st.args).forEach(a => out.push(...parseString(a, st.line)));
        else if (st.dir === '.asciz' || st.dir === '.string') splitArgs(st.args).forEach(a => out.push(...parseString(a, st.line), 0));
        else {
          const w = DATA_DIR[st.dir];
          splitArgs(st.args).filter(a => a !== '').forEach((a, k) => {
            const here = st.at + k * w;
            if (st.dir === '.float' || st.dir === '.single' || st.dir === '.double') {
              const v = parseFloatLiteral(a, st.line), dv = new DataView(new ArrayBuffer(8));
              if (w === 4) dv.setFloat32(0, v, true); else dv.setFloat64(0, v, true);
              for (let b = 0; b < w; b++) out.push(dv.getUint8(b));
            } else if (w === 8) {
              let v = BigInt.asUintN(64, BigInt(evalBig(a, n => n === '.' ? here : lookup(n), st.line)));
              for (let b = 0; b < 8; b++) { out.push(Number(v & 255n)); v >>= 8n; }
            } else {
              const v = evalExpr(a, n => n === '.' ? here : lookup(n), st.line);
              const lim = w === 1 ? 256 : 65536;
              if (w < 4 && (v >= lim || v < -lim / 2)) st.warn = `value ${a} does not fit in ${w === 1 ? 'a byte' : 'a word'}, it is truncated`;
              for (let b = 0; b < w; b++) out.push((v >>> (8 * b)) & 255);
            }
          });
        }
        bytes.push([st.at, out]);
      }
      if (st.ins) checkInstr(st.ins, lookup, symbols);
    } catch (e) {
      if (e instanceof AsmError) { if (!e.line) e.line = st.line; errors.push(e); } else throw e;
    }
  }

  const entry = symbols.has('main') ? 'main' : symbols.has('_start') ? '_start' : null;
  if (!errors.length && !entry) errors.push(new AsmError('no main: label (the program starts at main, or _start)', 1));
  const warnings = stmts.filter(st => st.warn || (st.ins && st.ins.warn)).map(st => ({ line: st.line, msg: st.warn || st.ins.warn }));
  const byAddr = instrs.map(i => i.addr);
  errors.sort((a, b) => a.line - b.line);
  return {
    ok: !errors.length, errors: errors.map(e => ({ line: e.line, msg: e.message })), warnings,
    instrs, symbols, equ, bytes, sections, entry, globals, lines: src.split('\n'),
    lookup, textEnd: sections.text.at, byAddr
  };
}

function evalBig(a, lookup, line) {
  const t = a.trim();
  if (/^-?(0x[0-9a-f]+|\d+)$/i.test(t)) return BigInt(t.startsWith('-') ? '-' + t.slice(1) : t);
  return BigInt(evalExpr(t, lookup, line));
}

function parseFloatLiteral(a, line) {
  const t = a.trim().replace(/^0[fFdDeE]/, '');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t) && !/^[-+]?(inf|nan)$/i.test(t)) throw new AsmError(`bad floating-point number "${a}"`, line);
  return parseFloat(t.replace(/^([-+]?)inf$/i, '$1Infinity'));
}

// Rough IA-32 encoding lengths, only so that addresses step like real code would.
function estimateLength(ins) {
  const o = ins.ops, has = k => o.some(x => x.k === k), mem = o.find(x => x.k === 'mem');
  const memLen = mem ? (mem.base === null && mem.index === null ? 5 : mem.index !== null ? 3 + (mem.disp ? 4 : 0) : mem.disp ? (mem.base === 4 ? 6 : 5) : 2) : 0;
  if (ins.fpu) return mem ? 1 + memLen : 2;
  if (ins.sse) return 3 + (mem ? memLen : 1);
  switch (ins.op) {
    case 'ret': case 'leave': case 'nop': case 'hlt': case 'cltd': case 'cdq': case 'cwtl': case 'cwde': case 'pusha': case 'popa': case 'pushf': case 'popf': case 'clc': case 'stc': case 'cmc': case 'cld': case 'std': return 1;
    case 'push': case 'pop': case 'inc': case 'dec': if (o[0] && o[0].k === 'reg' && o[0].size === 4) return 1; break;
    case 'call': case 'jmp': return o[0] && o[0].indirect ? 2 + memLen : 5;
    case 'int': return 2;
    case 'loop': case 'loope': case 'loopz': case 'loopne': case 'loopnz': case 'jecxz': case 'jcxz': return 2;
  }
  if (/^j/.test(ins.op)) return 6;
  if (ins.op === 'mov' && o[0] && o[0].k === 'imm' && o[1] && o[1].k === 'reg') return 1 + (o[1].size || 4);
  return 2 + memLen + (has('imm') ? (ins.size === 1 ? 1 : 4) : 0);
}

const JUMPS = new Set(['jmp', 'call', 'loop', 'loope', 'loopz', 'loopne', 'loopnz', 'jecxz', 'jcxz', ...CC.map(c => 'j' + c)]);
const NOOPS = { ret: [0, 1], leave: [0, 0], nop: [0, 0], hlt: [0, 0], cltd: [0, 0], cdq: [0, 0], cwtl: [0, 0], cwde: [0, 0], cbtw: [0, 0], cbw: [0, 0], cwtd: [0, 0], cwd: [0, 0], pusha: [0, 0], popa: [0, 0], pushf: [0, 0], popf: [0, 0], clc: [0, 0], stc: [0, 0], cmc: [0, 0], cld: [0, 0], std: [0, 0] };

function checkInstr(ins, lookup, symbols) {
  const o = ins.ops, op = ins.op, n = o.length, L = ins.line;
  const need = (a, b = a) => { if (n < a || n > b) throw new AsmError(`${ins.word} takes ${a === b ? a : a + ' or ' + b} operand${b === 1 ? '' : 's'}, not ${n}`, L); };
  // resolve memory displacements and immediates now, so errors show up before running
  o.forEach(x => {
    if (x.k === 'imm') { x.value = evalExpr(x.expr, lookup, L) >>> 0; }
    if (x.k === 'mem') {
      if (JUMPS.has(op) && !x.indirect && x.bare) {
        const sy = symbols.get(x.disp);
        if (sy && sy.section === 'text') { x.k = 'label'; x.target = sy.instr; x.name = x.disp; return; }
        if (op === 'call' && LIBC.has(x.disp)) { x.k = 'libc'; x.name = x.disp; return; }
        if (!sy) {
          if (op === 'call') throw new AsmError(`call to undefined function "${x.disp}" (supported C functions: ${[...LIBC].join(', ')})`, L);
          throw new AsmError(`jump to undefined label "${x.disp}"`, L);
        }
        throw new AsmError(`"${x.disp}" is a variable in .${sy.section}, not a label in .text`, L);
      }
      x.dispValue = x.disp ? evalExpr(x.disp, lookup, L) >>> 0 : 0;
    }
  });
  if (JUMPS.has(op)) {
    need(1);
    if (o[0].k === 'imm') throw new AsmError(`${ins.word} $... is not valid: jump to a label (no $)`, L);
    if ((o[0].k === 'reg' || o[0].k === 'mem') && !o[0].indirect && !(op === 'jmp' || op === 'call')) throw new AsmError(`${ins.word} needs a label`, L);
    if ((o[0].k === 'reg' || o[0].k === 'mem') && !o[0].indirect) throw new AsmError(`indirect ${ins.word} needs a *, e.g. ${ins.word} *%eax`, L);
    return;
  }
  if (op in NOOPS) { if (op === 'ret') need(0, 1); else need(0); return; }
  if (ins.fpu || ins.sse) return;
  const regs = o.filter(x => x.k === 'reg');
  // operand size: suffix, else registers (must agree)
  let size = ins.size;
  const rs = [...new Set(regs.map(r => r.size))];
  if (['movzx', 'movsx', 'movz', 'movs'].includes(op)) {
    need(2);
    if (o[1].k !== 'reg') throw new AsmError(`${ins.word}: the destination must be a register`, L);
    if (op === 'movz' || op === 'movs') ins.op = op + 'x';
    ins.size = size || o[1].size;
    if (!ins.srcSize) ins.srcSize = o[0].k === 'reg' ? o[0].size : null;
    if (!ins.srcSize) throw new AsmError(`${ins.word}: say the source size, e.g. movzbl (byte to long) or movzwl (word to long)`, L);
    if (ins.srcSize >= ins.size) throw new AsmError(`${ins.word}: the source must be smaller than the destination`, L);
    return;
  }
  if (['shl', 'sal', 'shr', 'sar', 'rol', 'ror', 'rcl', 'rcr'].includes(op)) {
    need(1, 2);
    if (n === 2 && o[0].k === 'reg' && o[0].name !== 'cl') throw new AsmError(`${ins.word}: the shift count must be an immediate ($n) or %cl`, L);
    const dst = o[n - 1];
    if (dst.k === 'imm') throw new AsmError(`${ins.word}: cannot shift an immediate`, L);
    if (dst.k === 'reg') { if (size && size !== dst.size) throw new AsmError(`${ins.word}: suffix does not match %${dst.name}`, L); size = dst.size; }
    if (!size) throw new AsmError(`${ins.word}: say the operand size with a suffix (${op}b, ${op}w or ${op}l)`, L);
    ins.size = size; return;
  }
  if (op === 'int') { need(1); if (o[0].k !== 'imm') throw new AsmError('int needs an immediate: int $0x80', L); return; }
  if (op === 'enter') { need(2); return; }
  if (op === 'bswap') { need(1); if (o[0].k !== 'reg' || o[0].size !== 4) throw new AsmError('bswap needs a 32-bit register', L); ins.size = 4; return; }
  if (['movsb', 'movsw', 'movsl', 'stosb', 'stosw', 'stosl', 'lodsb', 'lodsw', 'lodsl', 'scasb', 'scasw', 'scasl', 'cmpsb', 'cmpsw', 'cmpsl'].includes(op)) { ins.size = { b: 1, w: 2, l: 4 }[op.slice(-1)]; return; }
  if (op === 'imul' && n === 3) {
    if (o[0].k !== 'imm' || o[2].k !== 'reg') throw new AsmError('imul with 3 operands: imul $imm, source, %register', L);
  }
  if (rs.length > 1 && !['movzx', 'movsx'].includes(op) && !(op === 'imul' && n === 3)) throw new AsmError(`${ins.word}: registers of different sizes (${regs.map(r => '%' + r.name).join(', ')})`, L);
  if (rs.length === 1) {
    if (size && size !== rs[0]) throw new AsmError(`${ins.word}: the suffix "${ins.word.slice(-1)}" does not match the register size (%${regs[0].name})`, L);
    size = rs[0];
  }
  const counts = {
    mov: [2], lea: [2], xchg: [2], push: [1], pop: [1], add: [2], adc: [2], sub: [2], sbb: [2], cmp: [2], and: [2], or: [2], xor: [2], test: [2],
    inc: [1], dec: [1], neg: [1], not: [1], mul: [1], div: [1], idiv: [1], imul: [1, 3], bsf: [2], bsr: [2], bt: [2]
  };
  if (/^set/.test(op)) { need(1); if (o[0].k === 'reg' && o[0].size !== 1) throw new AsmError(`${ins.word} needs a byte register like %al`, L); ins.size = 1; return; }
  if (/^cmov/.test(op)) { need(2); if (o[1].k !== 'reg') throw new AsmError(`${ins.word}: destination must be a register`, L); ins.size = o[1].size; return; }
  const c = counts[op];
  if (c) need(c[0], c[c.length - 1]);
  if (op === 'push' || op === 'pop') {
    if (o[0].k === 'imm' && op === 'pop') throw new AsmError('pop needs a register or memory destination', L);
    if (size === 1) throw new AsmError(`${ins.word}: you cannot push or pop a single byte, only words or longs`, L);
    ins.size = size || 4; return;
  }
  if (op === 'lea') {
    if (o[0].k !== 'mem') throw new AsmError('lea needs a memory operand as source (lea v, %edi or lea 4(%ebx), %eax)', L);
    if (o[1].k !== 'reg') throw new AsmError('lea: the destination must be a register', L);
    ins.size = o[1].size; return;
  }
  const memOps = o.filter(x => x.k === 'mem').length;
  if (memOps > 1) throw new AsmError(`${ins.word}: at most one operand can be in memory (too many memory references)`, L);
  if (n === 1 && o[0].k === 'imm' && ['mul', 'div', 'idiv', 'imul', 'inc', 'dec', 'neg', 'not'].includes(op)) throw new AsmError(`operand type mismatch for \`${op}': ${ins.word} cannot take an immediate ($...), put the value in a register or in memory`, L);
  if (n >= 1 && o[n - 1].k === 'imm' && !['push', 'int', 'test'].includes(op) && !(op === 'imul' && n === 1)) throw new AsmError(`${ins.word}: the destination (last operand) cannot be an immediate`, L);
  if (!size && o.every(x => x.k !== 'reg')) {
    // GNU as only warns here and assumes a long (l) in 32-bit code
    ins.warn = `no size suffix and no register: as assumes ${op}l (4 bytes). Write ${op}b, ${op}w or ${op}l to be explicit`;
  }
  ins.size = size || 4;
  o.forEach(x => { if (x.k === 'seg') throw new AsmError('segment registers are not supported here', L); });
}

/* ---------- the machine ---------- */
class Machine {
  constructor(prog, opts = {}) {
    this.p = prog;
    this.stdin = String(opts.stdin || '');
    this.stdinPos = 0;
    this.maxSteps = opts.maxSteps || 2000000;
    this.reset();
  }

  reset() {
    const p = this.p;
    this.pages = new Map();
    this.regs = new Uint32Array(8);
    this.flags = { CF: 0, PF: 0, AF: 0, ZF: 0, SF: 0, OF: 0, DF: 0 };
    this.fpu = { st: new Float64Array(8), top: 0, used: new Uint8Array(8), C0: 0, C1: 0, C2: 0, C3: 0 };
    this.xmm = Array.from({ length: 8 }, () => new DataView(new ArrayBuffer(16)));
    this.out = '';        // what the terminal shows (in order)
    this.stdoutBuf = '';  // printf output not flushed yet
    this.stdinPos = 0;
    this.steps = 0;
    this.status = 'ready';   // ready | running | stopped | exited | fault
    this.exitCode = null;
    this.fault = null;
    this.notes = [];
    this.heapTop = HEAP;
    this.changed = new Set();
    this.memChanged = [];
    this.callDepth = 0;
    p.bytes.forEach(([addr, arr]) => arr.forEach((b, k) => this.poke(addr + k, b)));
    // map bss and a little more so out-of-bounds by a few bytes behaves like real memory
    for (let a = p.sections.bss.base; a < p.sections.bss.end + 64; a += 1) this.ensure(a);
    for (let a = DATA; a < Math.max(p.sections.data.at, DATA) + 256; a += PAGE) this.ensure(a);
    // stack: like Linux, main(argc, argv) called from libc
    const esp0 = STACK_TOP - 0x40;
    this.regs[4] = esp0;
    this.write(esp0 + 8, 4, esp0 + 0x20);   // argv
    this.write(esp0 + 4, 4, 1);             // argc
    this.write(esp0, 4, LIBC_RET);           // return address into __libc_start_call_main
    this.write(esp0 + 0x20, 4, esp0 + 0x30); // argv[0]
    [...'./a.out'].forEach((c, k) => this.poke(esp0 + 0x30 + k, c.charCodeAt(0)));
    if (p.entry === '_start') this.regs[4] = esp0 + 4;
    this.regs[0] = 0; this.regs[1] = 0xffffd0e0 >>> 0; this.regs[2] = 0xffffd100 >>> 0; this.regs[3] = 0xf7e2a000 >>> 0;
    this.regs[5] = 0; this.regs[6] = 0xffffd194 >>> 0; this.regs[7] = 0xf7ffcb80 >>> 0;
    if (p.entry === 'main') { this.regs[0] = 1; this.regs[1] = 0x70b8b2e0 >>> 0; this.regs[2] = 0xffffd0d0 >>> 0; }
    this.ip = p.entry ? p.symbols.get(p.entry).instr : 0;
  }

  /* memory */
  ensure(addr) {
    const k = Math.floor(addr / PAGE);
    let pg = this.pages.get(k);
    if (!pg) { pg = new Uint8Array(PAGE); this.pages.set(k, pg); }
    return pg;
  }
  valid(addr) {
    addr >>>= 0;
    const p = this.p;
    if (addr >= STACK_LOW && addr < STACK_TOP) return true;
    if (addr >= RODATA && addr < RODATA + PAGE * 2) return true;
    if (addr >= DATA && addr < Math.max(p.sections.bss.end, p.sections.data.at) + PAGE - ((Math.max(p.sections.bss.end, p.sections.data.at)) % PAGE)) return true;
    if (addr >= HEAP && addr < this.heapTop) return true;
    if (addr >= TEXT && addr < p.textEnd) return 'text';
    return false;
  }
  peek(addr) { addr >>>= 0; const pg = this.pages.get(Math.floor(addr / PAGE)); return pg ? pg[addr % PAGE] : 0; }
  poke(addr, b) { addr >>>= 0; this.ensure(addr)[addr % PAGE] = b & 255; }
  read(addr, size) {
    addr >>>= 0;
    for (let k = 0; k < size; k += Math.max(1, size - 1)) if (!this.valid(addr + k)) throw new Fault('SIGSEGV', `reading ${size} bytes at ${hex(addr)}, which is not memory this program owns`);
    let v = 0;
    for (let k = size - 1; k >= 0; k--) v = (v * 256 + this.peek(addr + k));
    return v >>> 0;
  }
  write(addr, size, v) {
    addr >>>= 0;
    for (let k = 0; k < size; k += Math.max(1, size - 1)) { const ok = this.valid(addr + k); if (!ok || ok === 'text') throw new Fault('SIGSEGV', `writing ${size} bytes at ${hex(addr)}, which is not writable memory`); }
    for (let k = 0; k < size; k++) { this.poke(addr + k, v & 255); v = Math.floor(v / 256); }
    if (this.track) this.memChanged.push([addr, size]);
  }
  readBytes(addr, n) { const out = []; for (let k = 0; k < n; k++) out.push(this.read(addr + k, 1)); return out; }
  readCString(addr, max = 4096) { let s = '', k = 0; for (; k < max; k++) { const b = this.read(addr + k, 1); if (!b) break; s += String.fromCharCode(b); } return decodeLatin(s); }
  readF32(addr) { const dv = new DataView(new ArrayBuffer(4)); dv.setUint32(0, this.read(addr, 4), true); return dv.getFloat32(0, true); }
  readF64(addr) { const dv = new DataView(new ArrayBuffer(8)); dv.setUint32(0, this.read(addr, 4), true); dv.setUint32(4, this.read(addr + 4, 4), true); return dv.getFloat64(0, true); }
  writeF32(addr, v) { const dv = new DataView(new ArrayBuffer(4)); dv.setFloat32(0, v, true); this.write(addr, 4, dv.getUint32(0, true)); }
  writeF64(addr, v) { const dv = new DataView(new ArrayBuffer(8)); dv.setFloat64(0, v, true); this.write(addr, 4, dv.getUint32(0, true)); this.write(addr + 4, 4, dv.getUint32(4, true)); }

  /* registers */
  getReg(r) {
    const v = this.regs[r.i];
    if (r.size === 4) return v;
    if (r.size === 2) return v & 0xffff;
    return r.high ? (v >>> 8) & 0xff : v & 0xff;
  }
  setReg(r, v) {
    const old = this.regs[r.i];
    if (r.size === 4) this.regs[r.i] = v >>> 0;
    else if (r.size === 2) this.regs[r.i] = ((old & 0xffff0000) | (v & 0xffff)) >>> 0;
    else if (r.high) this.regs[r.i] = ((old & 0xffff00ff) | ((v & 0xff) << 8)) >>> 0;
    else this.regs[r.i] = ((old & 0xffffff00) | (v & 0xff)) >>> 0;
    this.changed.add(R32[r.i]);
  }
  reg(name) { return this.getReg(REG[name]); }

  addrOf(o) {
    let a = o.dispValue || 0;
    if (o.base !== null) a += this.regs[o.base];
    if (o.index !== null) a += this.regs[o.index] * o.scale;
    return a >>> 0;
  }
  get(o, size) {
    switch (o.k) {
      case 'reg': return this.getReg(o);
      case 'imm': return u(o.value, size);
      case 'mem': return this.read(this.addrOf(o), size);
    }
    throw new Fault('SIGILL', 'bad operand');
  }
  set(o, size, v) {
    if (o.k === 'reg') return this.setReg(o, v);
    if (o.k === 'mem') return this.write(this.addrOf(o), size, u(v, size));
    throw new Fault('SIGILL', 'cannot write to this operand');
  }
  push(v, size = 4) { this.regs[4] = (this.regs[4] - size) >>> 0; this.changed.add('esp'); this.write(this.regs[4], size, v); }
  pop(size = 4) { const v = this.read(this.regs[4], size); this.regs[4] = (this.regs[4] + size) >>> 0; this.changed.add('esp'); return v; }

  /* flags */
  setSZP(r, size) {
    const f = this.flags; r = u(r, size);
    f.ZF = r === 0 ? 1 : 0; f.SF = r & SIGN[size] ? 1 : 0;
    let b = r & 0xff; b ^= b >> 4; b ^= b >> 2; b ^= b >> 1; f.PF = (~b) & 1;
  }
  addFlags(a, b, c, size) {
    const r = a + b + c, f = this.flags, max = MASK[size];
    f.CF = r > max ? 1 : 0;
    const res = u(r, size), sa = a & SIGN[size], sb = b & SIGN[size], sr = res & SIGN[size];
    f.OF = sa === sb && sr !== sa ? 1 : 0;
    f.AF = ((a ^ b ^ res) & 0x10) ? 1 : 0;
    this.setSZP(res, size);
    return res;
  }
  subFlags(a, b, c, size) {
    const f = this.flags, res = u(a - b - c, size);
    f.CF = a < b + c ? 1 : 0;
    const sa = a & SIGN[size], sb = b & SIGN[size], sr = res & SIGN[size];
    f.OF = sa !== sb && sr !== sa ? 1 : 0;
    f.AF = ((a ^ b ^ res) & 0x10) ? 1 : 0;
    this.setSZP(res, size);
    return res;
  }
  logicFlags(r, size) { this.flags.CF = 0; this.flags.OF = 0; this.flags.AF = 0; this.setSZP(r, size); return u(r, size); }
  cond(cc) {
    const f = this.flags;
    switch (cc) {
      case 'o': return f.OF; case 'no': return !f.OF;
      case 'b': case 'c': case 'nae': return f.CF; case 'ae': case 'nb': case 'nc': return !f.CF;
      case 'e': case 'z': return f.ZF; case 'ne': case 'nz': return !f.ZF;
      case 'be': case 'na': return f.CF || f.ZF; case 'a': case 'nbe': return !f.CF && !f.ZF;
      case 's': return f.SF; case 'ns': return !f.SF;
      case 'p': case 'pe': return f.PF; case 'np': case 'po': return !f.PF;
      case 'l': case 'nge': return f.SF !== f.OF; case 'ge': case 'nl': return f.SF === f.OF;
      case 'le': case 'ng': return f.ZF || f.SF !== f.OF; case 'g': case 'nle': return !f.ZF && f.SF === f.OF;
    }
    return false;
  }
  eflags() {
    const f = this.flags;
    return (f.CF | 2 | (f.PF << 2) | (f.AF << 4) | (f.ZF << 6) | (f.SF << 7) | (1 << 9) | (f.DF << 10) | (f.OF << 11)) >>> 0;
  }
  setEflags(v) { const f = this.flags; f.CF = v & 1; f.PF = (v >> 2) & 1; f.AF = (v >> 4) & 1; f.ZF = (v >> 6) & 1; f.SF = (v >> 7) & 1; f.DF = (v >> 10) & 1; f.OF = (v >> 11) & 1; }
  flagNames() { const f = this.flags, out = []; if (f.CF) out.push('CF'); if (f.PF) out.push('PF'); if (f.AF) out.push('AF'); if (f.ZF) out.push('ZF'); if (f.SF) out.push('SF'); out.push('IF'); if (f.DF) out.push('DF'); if (f.OF) out.push('OF'); return out; }

  /* where we are */
  get eip() { const i = this.p.instrs[this.ip]; return i ? i.addr : (this.ip >= this.p.instrs.length ? this.p.textEnd : LIBC_RET); }
  current() { return this.p.instrs[this.ip] || null; }
  symbolize(addr) {
    // nearest text label at or before addr: "main+6"
    let best = null;
    this.p.symbols.forEach((sy, name) => {
      if (sy.section !== 'text') return;
      if (sy.value <= addr && (!best || sy.value > best.v || (sy.value === best.v && this.p.globals.has(name)))) best = { name, v: sy.value };
    });
    if (!best) return '';
    return best.v === addr ? best.name : `${best.name}+${addr - best.v}`;
  }
  dataSymbol(addr) {
    let best = null;
    this.p.symbols.forEach((sy, name) => {
      if (sy.section === 'text' || sy.value === null) return;
      if (sy.value <= addr && (!best || sy.value > best.v)) best = { name, v: sy.value };
    });
    if (!best || addr - best.v > 4096) return '';
    return best.v === addr ? best.name : `${best.name}+${addr - best.v}`;
  }

  /* output */
  emit(str, buffered) {
    if (!buffered) { this.out += str; return; }
    this.stdoutBuf += str;
    const nl = this.stdoutBuf.lastIndexOf('\n');
    if (nl >= 0) { this.out += this.stdoutBuf.slice(0, nl + 1); this.stdoutBuf = this.stdoutBuf.slice(nl + 1); }
  }
  flush() { this.out += this.stdoutBuf; this.stdoutBuf = ''; }
  exit(code, viaLibc) {
    if (viaLibc) this.flush();
    else if (this.stdoutBuf) { this.notes.push(`printf output "${this.stdoutBuf.replace(/\n/g, '\\n')}" was still in the buffer and is lost: the program ended with the exit system call without a newline or fflush. Call fflush(NULL) (push $0; call fflush; popl %eax) before exiting.`); this.stdoutBuf = ''; }
    this.status = 'exited'; this.exitCode = code & 0xff;
  }

  /* run one instruction; returns false when the program is no longer running */
  step() {
    if (this.status === 'exited' || this.status === 'fault') return false;
    this.changed = new Set(); this.memChanged = []; this.track = true;
    const ins = this.current();
    try {
      if (!ins) {
        if (this.ip === -1) { this.exit(this.regs[0], true); return false; }
        throw new Fault('SIGSEGV', this.ip >= this.p.instrs.length ? 'the program ran past its last instruction: end it with the exit system call (movl $1, %eax; xorl %ebx, %ebx; int $0x80)' : 'jumped to an address that is not code');
      }
      this.steps++;
      if (this.steps > this.maxSteps) { this.status = 'stopped'; throw new Fault('LIMIT', `stopped after ${this.maxSteps.toLocaleString('en')} instructions: probably an infinite loop`); }
      const next = this.ip + 1;
      this.ip = next;
      this.exec(ins);
      this.status = this.status === 'exited' ? 'exited' : 'stopped';
    } catch (e) {
      if (e instanceof Fault) {
        if (e.signal === 'LIMIT') { this.fault = { signal: e.signal, msg: e.message, line: ins && ins.line }; this.status = 'fault'; return false; }
        this.ip = ins ? this.p.instrs.indexOf(ins) : this.ip;
        this.fault = { signal: e.signal, msg: e.message, line: ins && ins.line };
        this.status = 'fault';
        this.flush();
        return false;
      }
      throw e;
    } finally { this.track = false; }
    return this.status !== 'exited';
  }

  jumpTo(o) {
    if (o.k === 'label') { this.ip = o.target; return; }
    const addr = o.k === 'reg' ? this.getReg(o) : this.read(this.addrOf(o), 4);
    this.jumpAddr(addr);
  }
  jumpAddr(addr) {
    addr >>>= 0;
    if (addr === LIBC_RET) { this.ip = -1; return; }
    const k = this.p.byAddr.indexOf(addr);
    if (k < 0) {
      if (addr === this.p.textEnd) { this.ip = this.p.instrs.length; return; }
      throw new Fault('SIGSEGV', `jump to ${hex(addr)}, which is not the start of an instruction (corrupted return address on the stack?)`);
    }
    this.ip = k;
  }

  exec(ins) {
    const o = ins.ops, op = ins.op, size = ins.size;
    if (ins.fpu) return this.execFpu(ins);
    if (ins.sse) return this.execSse(ins);
    if (op[0] === 'j' && op !== 'jmp' && op !== 'jecxz' && op !== 'jcxz') { if (this.cond(op.slice(1))) this.jumpTo(o[0]); return; }
    if (op.startsWith('set') && op !== 'set') { this.set(o[0], 1, this.cond(op.slice(3)) ? 1 : 0); return; }
    if (op.startsWith('cmov')) { const v = this.get(o[0], size); if (this.cond(op.slice(4))) this.set(o[1], size, v); return; }
    const f = this.flags;
    switch (op) {
      case 'mov': this.set(o[1], size, this.get(o[0], size)); return;
      case 'movzx': this.set(o[1], size, this.get(o[0], ins.srcSize)); return;
      case 'movsx': this.set(o[1], size, s(this.get(o[0], ins.srcSize), ins.srcSize)); return;
      case 'lea': this.set(o[1], size, this.addrOf(o[0])); return;
      case 'xchg': { const a = this.get(o[0], size), b = this.get(o[1], size); this.set(o[0], size, b); this.set(o[1], size, a); return; }
      case 'push': this.push(this.get(o[0], size), size); return;
      case 'pop': { const v = this.pop(size); this.set(o[0], size, v); return; }
      case 'pusha': { const sp = this.regs[4]; [0, 1, 2, 3].forEach(i => this.push(this.regs[i])); this.push(sp); [5, 6, 7].forEach(i => this.push(this.regs[i])); return; }
      case 'popa': { [7, 6, 5].forEach(i => { this.regs[i] = this.pop(); }); this.pop(); [3, 2, 1, 0].forEach(i => { this.regs[i] = this.pop(); }); R32.forEach(r => this.changed.add(r)); return; }
      case 'pushf': this.push(this.eflags()); return;
      case 'popf': this.setEflags(this.pop()); return;
      case 'add': this.set(o[1], size, this.addFlags(this.get(o[1], size), this.get(o[0], size), 0, size)); return;
      case 'adc': this.set(o[1], size, this.addFlags(this.get(o[1], size), this.get(o[0], size), f.CF, size)); return;
      case 'sub': this.set(o[1], size, this.subFlags(this.get(o[1], size), this.get(o[0], size), 0, size)); return;
      case 'sbb': this.set(o[1], size, this.subFlags(this.get(o[1], size), this.get(o[0], size), f.CF, size)); return;
      case 'cmp': this.subFlags(this.get(o[1], size), this.get(o[0], size), 0, size); return;
      case 'inc': { const cf = f.CF; this.set(o[0], size, this.addFlags(this.get(o[0], size), 1, 0, size)); f.CF = cf; return; }
      case 'dec': { const cf = f.CF; this.set(o[0], size, this.subFlags(this.get(o[0], size), 1, 0, size)); f.CF = cf; return; }
      case 'neg': { const v = this.get(o[0], size); this.set(o[0], size, this.subFlags(0, v, 0, size)); f.CF = v ? 1 : 0; return; }
      case 'not': this.set(o[0], size, ~this.get(o[0], size)); return;
      case 'and': this.set(o[1], size, this.logicFlags(this.get(o[1], size) & this.get(o[0], size), size)); return;
      case 'or': this.set(o[1], size, this.logicFlags(this.get(o[1], size) | this.get(o[0], size), size)); return;
      case 'xor': this.set(o[1], size, this.logicFlags(this.get(o[1], size) ^ this.get(o[0], size), size)); return;
      case 'test': this.logicFlags(this.get(o[1], size) & this.get(o[0], size), size); return;
      case 'mul': return this.mul(o[0], size, false);
      case 'imul':
        if (o.length === 1) return this.mul(o[0], size, true);
        {
          const src = o.length === 3 ? o[1] : o[0], dst = o[o.length - 1];
          const a = BigInt(s(this.get(src, size), size)), b = BigInt(o.length === 3 ? s(u(o[0].value, size), size) : s(this.get(dst, size), size));
          const full = a * b, trunc = BigInt.asIntN(size * 8, full);
          this.set(dst, size, Number(BigInt.asUintN(size * 8, full)));
          f.CF = f.OF = full !== trunc ? 1 : 0; this.setSZP(Number(BigInt.asUintN(size * 8, full)), size);
          return;
        }
      case 'div': return this.div(o[0], size, false);
      case 'idiv': return this.div(o[0], size, true);
      case 'shl': case 'sal': case 'shr': case 'sar': case 'rol': case 'ror': case 'rcl': case 'rcr': return this.shift(ins);
      case 'cltd': case 'cdq': this.regs[2] = this.regs[0] & 0x80000000 ? 0xffffffff : 0; this.changed.add('edx'); return;
      case 'cwtl': case 'cwde': this.regs[0] = s(this.regs[0] & 0xffff, 2) >>> 0; this.changed.add('eax'); return;
      case 'cbtw': case 'cbw': this.setReg(REG.ax, s(this.regs[0] & 0xff, 1)); return;
      case 'cwtd': case 'cwd': this.setReg(REG.dx, this.regs[0] & 0x8000 ? 0xffff : 0); return;
      case 'bswap': { const v = this.getReg(o[0]); this.setReg(o[0], ((v & 0xff) << 24) | ((v & 0xff00) << 8) | ((v >>> 8) & 0xff00) | (v >>> 24)); return; }
      case 'bsf': case 'bsr': { const v = this.get(o[0], size); if (!v) { f.ZF = 1; return; } f.ZF = 0; let k; if (op === 'bsf') { k = 0; while (!((v >>> k) & 1)) k++; } else { k = size * 8 - 1; while (!((v >>> k) & 1)) k--; } this.set(o[1], size, k); return; }
      case 'bt': { const v = this.get(o[1], size), k = this.get(o[0], size) % (size * 8); f.CF = (v >>> k) & 1; return; }
      case 'jmp': this.jumpTo(o[0]); return;
      case 'jecxz': if (this.regs[1] === 0) this.jumpTo(o[0]); return;
      case 'jcxz': if ((this.regs[1] & 0xffff) === 0) this.jumpTo(o[0]); return;
      case 'loop': case 'loope': case 'loopz': case 'loopne': case 'loopnz': {
        this.regs[1] = (this.regs[1] - 1) >>> 0; this.changed.add('ecx');
        const go = this.regs[1] !== 0 && (op === 'loop' || ((op === 'loope' || op === 'loopz') ? f.ZF : !f.ZF));
        if (go) this.jumpTo(o[0]);
        return;
      }
      case 'call': {
        if (o[0].k === 'libc') return this.libc(o[0].name);
        const ret = this.p.instrs[this.ip] ? this.p.instrs[this.ip].addr : this.p.textEnd;
        this.push(ret); this.callDepth++;
        this.jumpTo(o[0]);
        return;
      }
      case 'ret': {
        const addr = this.pop();
        if (o[0]) { this.regs[4] = (this.regs[4] + this.get(o[0], 4)) >>> 0; }
        this.callDepth--;
        this.jumpAddr(addr);
        if (this.ip === -1) { this.exit(this.regs[0], true); }
        return;
      }
      case 'leave': this.regs[4] = this.regs[5]; this.regs[5] = this.pop(); this.changed.add('ebp'); return;
      case 'enter': { const n = this.get(o[0], 4); this.push(this.regs[5]); this.regs[5] = this.regs[4]; this.regs[4] = (this.regs[4] - n) >>> 0; this.changed.add('ebp'); return; }
      case 'int': return this.syscall(o[0].value);
      case 'nop': return;
      case 'hlt': throw new Fault('SIGSEGV', 'hlt is a privileged instruction: a user program cannot run it');
      case 'clc': f.CF = 0; return; case 'stc': f.CF = 1; return; case 'cmc': f.CF ^= 1; return;
      case 'cld': f.DF = 0; return; case 'std': f.DF = 1; return;
    }
    if (/^(movs|stos|lods|scas|cmps)[bwl]$/.test(op)) return this.strop(ins);
    throw new Fault('SIGILL', `the simulator does not support "${ins.word}" yet`);
  }

  mul(src, size, signed) {
    const f = this.flags, v = this.get(src, size);
    if (size === 1) {
      const a = this.regs[0] & 0xff;
      const r = signed ? s(a, 1) * s(v, 1) : a * v;
      this.setReg(REG.ax, r);
      f.CF = f.OF = signed ? (r !== s(r & 0xff, 1) ? 1 : 0) : (r > 0xff ? 1 : 0);
      this.setSZP(r & 0xff, 1); // SF/ZF/PF are undefined on real CPUs; this mirrors common behaviour
      return;
    }
    const a = size === 2 ? this.regs[0] & 0xffff : this.regs[0];
    const full = signed ? BigInt(s(a, size)) * BigInt(s(v, size)) : BigInt(a) * BigInt(v);
    const bits = BigInt(size * 8), lo = Number(BigInt.asUintN(size * 8, full)), hi = Number(BigInt.asUintN(size * 8, full >> bits));
    if (size === 2) { this.setReg(REG.ax, lo); this.setReg(REG.dx, hi); } else { this.regs[0] = lo; this.regs[2] = hi; this.changed.add('eax'); this.changed.add('edx'); }
    f.CF = f.OF = signed ? (full !== BigInt.asIntN(size * 8, full) ? 1 : 0) : (hi !== 0 ? 1 : 0);
    this.setSZP(lo, size);
  }

  div(src, size, signed) {
    const v = this.get(src, size);
    if (v === 0) throw new Fault('SIGFPE', `division by zero (${signed ? 'idiv' : 'div'} with a divisor of 0)`);
    let dividend, hiName = size === 1 ? 'ah' : size === 2 ? 'dx' : 'edx';
    if (size === 1) dividend = BigInt(signed ? s(this.regs[0] & 0xffff, 2) : this.regs[0] & 0xffff);
    else if (size === 2) { const d = ((this.regs[2] & 0xffff) << 16 | (this.regs[0] & 0xffff)) >>> 0; dividend = BigInt(signed ? d | 0 : d); }
    else { const d = (BigInt(this.regs[2]) << 32n) | BigInt(this.regs[0]); dividend = signed ? BigInt.asIntN(64, d) : d; }
    const dv = BigInt(signed ? s(v, size) : v);
    const q = dividend / dv, r = dividend % dv;  // BigInt division truncates toward zero, like idiv
    const bits = size * 8;
    const fits = signed ? q === BigInt.asIntN(bits, q) : q < (1n << BigInt(bits));
    if (!fits) throw new Fault('SIGFPE', `the quotient ${q} does not fit in ${bits} bits (${hiName} was not 0 before div, or the result is too big). Clear ${hiName} before dividing.`);
    const Q = Number(BigInt.asUintN(bits, q)), Rr = Number(BigInt.asUintN(bits, r));
    if (size === 1) this.setReg(REG.ax, (Rr << 8) | Q);
    else if (size === 2) { this.setReg(REG.ax, Q); this.setReg(REG.dx, Rr); }
    else { this.regs[0] = Q; this.regs[2] = Rr; this.changed.add('eax'); this.changed.add('edx'); }
  }

  shift(ins) {
    const o = ins.ops, size = ins.size, bits = size * 8, f = this.flags, op = ins.op;
    const dst = o[o.length - 1];
    let n = o.length === 2 ? this.get(o[0], 1) : 1;
    n &= 31;
    if (!n) return;
    let v = this.get(dst, size), r;
    switch (op) {
      case 'shl': case 'sal':
        r = n >= 32 ? 0 : u(v << n, size);
        f.CF = n <= bits ? (v >>> (bits - n)) & 1 : 0;
        f.OF = ((r & SIGN[size]) ? 1 : 0) ^ f.CF;
        this.setSZP(r, size); break;
      case 'shr':
        r = n >= 32 ? 0 : v >>> n;
        f.CF = (v >>> (n - 1)) & 1; f.OF = v & SIGN[size] ? 1 : 0;
        this.setSZP(r, size); break;
      case 'sar': {
        const sv = s(v, size);
        r = u(sv >> Math.min(n, 31), size);
        f.CF = (sv >> Math.min(n - 1, 31)) & 1; f.OF = 0;
        this.setSZP(r, size); break;
      }
      case 'rol': { const k = n % bits; r = k ? u((v << k) | (v >>> (bits - k)), size) : v; f.CF = r & 1; f.OF = ((r & SIGN[size]) ? 1 : 0) ^ f.CF; break; }
      case 'ror': { const k = n % bits; r = k ? u((v >>> k) | (v << (bits - k)), size) : v; f.CF = r & SIGN[size] ? 1 : 0; f.OF = ((r >>> (bits - 1)) ^ (r >>> (bits - 2))) & 1; break; }
      case 'rcl': case 'rcr': {
        let val = BigInt(v), c = BigInt(f.CF); const B = BigInt(bits), M = (1n << B) - 1n;
        for (let k = 0; k < n % (bits + 1); k++) {
          if (op === 'rcl') { const out = (val >> (B - 1n)) & 1n; val = ((val << 1n) | c) & M; c = out; }
          else { const out = val & 1n; val = (val >> 1n) | (c << (B - 1n)); c = out; }
        }
        r = Number(val); f.CF = Number(c);
        f.OF = op === 'rcl' ? ((r & SIGN[size]) ? 1 : 0) ^ f.CF : ((r >>> (bits - 1)) ^ (r >>> (bits - 2))) & 1;
        break;
      }
    }
    this.set(dst, size, r);
  }

  strop(ins) {
    const op = ins.op.slice(0, 4), size = ins.size, d = this.flags.DF ? -size : size;
    const rep = ins.prefix;
    const once = () => {
      switch (op) {
        case 'movs': this.write(this.regs[7], size, this.read(this.regs[6], size)); this.regs[6] = (this.regs[6] + d) >>> 0; this.regs[7] = (this.regs[7] + d) >>> 0; break;
        case 'stos': this.write(this.regs[7], size, u(this.regs[0], size)); this.regs[7] = (this.regs[7] + d) >>> 0; break;
        case 'lods': this.setReg({ i: 0, size }, this.read(this.regs[6], size)); this.regs[6] = (this.regs[6] + d) >>> 0; break;
        case 'scas': this.subFlags(u(this.regs[0], size), this.read(this.regs[7], size), 0, size); this.regs[7] = (this.regs[7] + d) >>> 0; break;
        case 'cmps': this.subFlags(this.read(this.regs[6], size), this.read(this.regs[7], size), 0, size); this.regs[6] = (this.regs[6] + d) >>> 0; this.regs[7] = (this.regs[7] + d) >>> 0; break;
      }
      this.changed.add('esi'); this.changed.add('edi');
    };
    if (!rep) return once();
    while (this.regs[1] !== 0) {
      once(); this.regs[1] = (this.regs[1] - 1) >>> 0; this.changed.add('ecx');
      if ((op === 'scas' || op === 'cmps') && ((rep === 'repe' || rep === 'repz') ? !this.flags.ZF : (rep === 'repne' || rep === 'repnz') ? this.flags.ZF : false)) break;
      if (++this.steps > this.maxSteps) throw new Fault('LIMIT', 'rep instruction did not finish');
    }
  }

  /* int $0x80: eax = number, ebx, ecx, edx = arguments */
  syscall(n) {
    if (n !== 0x80) throw new Fault('SIGSEGV', `int $${hex(n)}: only int $0x80 (Linux system calls) is available`);
    const nr = this.regs[0], a = this.regs[3], b = this.regs[1], c = this.regs[2];
    switch (nr) {
      case 1: this.exit(a, false); return;
      case 3: { // read(fd, buf, count)
        if (a !== 0) { this.regs[0] = (-9) >>> 0; return; }
        let k = 0;
        // a terminal read returns at most one line
        while (k < c && this.stdinPos < this.stdin.length) { const ch = this.stdin.charCodeAt(this.stdinPos++); this.write(b + k, 1, ch); k++; if (ch === 10) break; }
        this.regs[0] = k; this.changed.add('eax'); return;
      }
      case 4: { // write(fd, buf, count)
        if (a !== 1 && a !== 2) { this.regs[0] = (-9) >>> 0; this.changed.add('eax'); return; }
        let str = '';
        for (let k = 0; k < c; k++) str += String.fromCharCode(this.read(b + k, 1));
        this.emit(decodeLatin(str), false);
        this.regs[0] = c; this.changed.add('eax'); return;
      }
      case 20: this.regs[0] = 4242; this.changed.add('eax'); return; // getpid
      default: this.regs[0] = (-38) >>> 0; this.changed.add('eax'); this.notes.push(`system call ${nr} is not simulated (only exit=1, read=3, write=4)`);
    }
  }

  /* C library functions, cdecl: arguments at 0(%esp), 4(%esp), ... at the call; result in %eax */
  arg(k) { return this.read(this.regs[4] + 4 * k, 4); }
  libc(name) {
    const R = v => { this.regs[0] = v >>> 0; this.changed.add('eax'); };
    // printf and friends really do change %ecx and %edx (caller-saved); show that, it is a classic bug source
    const clobber = () => { this.regs[1] = 0; this.regs[2] = 0; this.changed.add('ecx'); this.changed.add('edx'); };
    switch (name) {
      case 'printf': { const s = this.format(this.arg(0), 1); this.emit(s, true); R(utf8len(s)); clobber(); return; }
      case 'puts': { const s = this.readCString(this.arg(0)) + '\n'; this.emit(s, true); R(1); clobber(); return; }
      case 'putchar': { const c = this.arg(0) & 255; this.emit(String.fromCharCode(c), true); R(c); clobber(); return; }
      case 'scanf': R(this.scanf()); clobber(); return;
      case 'getchar': this.flush(); R(this.stdinPos < this.stdin.length ? this.stdin.charCodeAt(this.stdinPos++) : -1); clobber(); return;
      case 'fflush': this.flush(); R(0); clobber(); return;
      case 'exit': this.exit(this.arg(0), true); return;
      case 'strlen': { let k = 0; while (this.read(this.arg(0) + k, 1)) k++; R(k); clobber(); return; }
      case 'malloc': case 'calloc': {
        const n = name === 'malloc' ? this.arg(0) : this.arg(0) * this.arg(1);
        const at = this.heapTop + 8; this.heapTop = Math.ceil((at + n) / 16) * 16;
        for (let a = at; a < at + n; a++) this.poke(a, 0);
        R(at); clobber(); return;
      }
      case 'free': clobber(); return;
      case 'atoi': R(parseInt(this.readCString(this.arg(0)), 10) | 0); clobber(); return;
      case 'abs': R(Math.abs(this.arg(0) | 0)); clobber(); return;
      case 'rand': this.seed = (Math.imul(this.seed || 1, 1103515245) + 12345) >>> 0; R((this.seed >>> 16) & 0x7fff); clobber(); return;
      case 'srand': this.seed = this.arg(0); clobber(); return;
      case 'time': R(1767225600); clobber(); return;
    }
  }

  format(fmtAddr, firstArg) {
    const fmt = this.readCString(fmtAddr);
    let k = firstArg, out = '';
    const next32 = () => this.arg(k++);
    for (let i = 0; i < fmt.length; i++) {
      if (fmt[i] !== '%') { out += fmt[i]; continue; }
      const m = /^%([-+ 0#]*)(\*|\d+)?(?:\.(\*|\d+))?(hh|h|ll|l|L|q|j|z|t)?([diouxXcsfFeEgGp%n])/.exec(fmt.slice(i));
      if (!m) { out += '%'; continue; }
      i += m[0].length - 1;
      let [, flags, width, prec, len, conv] = m;
      if (width === '*') width = String(next32() | 0);
      if (prec === '*') prec = String(next32() | 0);
      width = width ? +width : 0; prec = prec === undefined ? null : +prec;
      let body, neg = false;
      switch (conv) {
        case '%': out += '%'; continue;
        case 'n': next32(); continue;
        case 'c': body = String.fromCharCode(next32() & 255); break;
        case 's': { const a = next32(); body = a === 0 ? '(null)' : this.readCString(a); if (prec !== null) body = body.slice(0, prec); break; }
        case 'd': case 'i': case 'u': case 'o': case 'x': case 'X': {
          let v;
          if (len === 'll' || len === 'q' || len === 'j') { const lo = next32(), hi = next32(); v = (BigInt(hi) << 32n) | BigInt(lo); if (conv === 'd' || conv === 'i') v = BigInt.asIntN(64, v); }
          else { v = BigInt(next32()); if (len === 'h') v = v & 0xffffn; if (len === 'hh') v = v & 0xffn; if (conv === 'd' || conv === 'i') v = BigInt.asIntN(len === 'h' ? 16 : len === 'hh' ? 8 : 32, v); }
          if (v < 0n) { neg = true; v = -v; }
          body = v.toString(conv === 'o' ? 8 : conv === 'x' || conv === 'X' ? 16 : 10);
          if (conv === 'X') body = body.toUpperCase();
          if (prec !== null) body = body.padStart(prec, '0');
          if (flags.includes('#') && v !== 0n) body = (conv === 'o' ? '0' : conv === 'x' ? '0x' : conv === 'X' ? '0X' : '') + body;
          break;
        }
        case 'p': body = '0x' + next32().toString(16); break;
        default: { // floating point: always a double on the stack (float arguments are promoted)
          const lo = next32(), hi = next32(), dv = new DataView(new ArrayBuffer(8));
          dv.setUint32(0, lo, true); dv.setUint32(4, hi, true);
          let v = dv.getFloat64(0, true);
          if (v < 0 || Object.is(v, -0)) { neg = true; v = -v; }
          const p = prec === null ? 6 : prec;
          if (!isFinite(v)) body = isNaN(v) ? 'nan' : 'inf';
          else if (conv === 'f' || conv === 'F') body = v.toFixed(Math.min(p, 100));
          else if (conv === 'e' || conv === 'E') body = cExp(v, p);
          else body = cG(v, p === 0 ? 1 : p, flags.includes('#'));
          if (conv === 'E' || conv === 'G' || conv === 'F') body = body.toUpperCase();
        }
      }
      const sign = neg ? '-' : flags.includes('+') && 'dieEfFgG'.includes(conv) ? '+' : flags.includes(' ') && 'dieEfFgG'.includes(conv) ? ' ' : '';
      let s = sign + body;
      if (s.length < width) {
        if (flags.includes('-')) s = s.padEnd(width);
        else if (flags.includes('0') && conv !== 's' && conv !== 'c' && !(prec !== null && 'diouxX'.includes(conv))) s = sign + body.padStart(width - sign.length, '0');
        else s = s.padStart(width);
      }
      out += s;
    }
    return out;
  }

  scanf() {
    this.flush(); // a terminal shows the prompt before waiting
    const fmt = this.readCString(this.arg(0));
    let k = 1, n = 0;
    const inp = this.stdin;
    const skipWs = () => { while (this.stdinPos < inp.length && /\s/.test(inp[this.stdinPos])) this.stdinPos++; };
    for (let i = 0; i < fmt.length; i++) {
      const c = fmt[i];
      if (/\s/.test(c)) { skipWs(); continue; }
      if (c !== '%') { if (inp[this.stdinPos] === c) { this.stdinPos++; continue; } return n; }
      const m = /^%(\*)?(\d+)?(hh|h|ll|l|L)?([diouxXcsfeEgG%])/.exec(fmt.slice(i));
      if (!m) return n;
      i += m[0].length - 1;
      const [, skip, width, len, conv] = m;
      if (conv === '%') { skipWs(); if (inp[this.stdinPos] === '%') { this.stdinPos++; continue; } return n; }
      if (conv !== 'c') skipWs();
      if (this.stdinPos >= inp.length) return n === 0 ? -1 : n;
      const rest = inp.slice(this.stdinPos);
      let tok;
      if (conv === 'c') tok = rest.slice(0, width ? +width : 1);
      else if (conv === 's') tok = /^\S+/.exec(rest)[0];
      else if ('diu'.includes(conv)) tok = (/^[-+]?\d+/.exec(rest) || [null])[0];
      else if ('xX'.includes(conv)) tok = (/^[-+]?(0[xX])?[0-9a-fA-F]+/.exec(rest) || [null])[0];
      else if (conv === 'o') tok = (/^[-+]?[0-7]+/.exec(rest) || [null])[0];
      else tok = (/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(rest) || [null])[0];
      if (tok === null) return n;
      if (width && conv !== 'c') tok = tok.slice(0, +width);
      this.stdinPos += tok.length;
      if (skip) continue;
      const dst = this.arg(k++);
      if (conv === 'c') tok.split('').forEach((ch, j) => this.write(dst + j, 1, ch.charCodeAt(0)));
      else if (conv === 's') { tok.split('').forEach((ch, j) => this.write(dst + j, 1, ch.charCodeAt(0))); this.write(dst + tok.length, 1, 0); }
      else if ('diuoxX'.includes(conv)) {
        const v = conv === 'x' || conv === 'X' ? parseInt(tok, 16) : conv === 'o' ? parseInt(tok, 8) : parseInt(tok, 10);
        if (len === 'll') { const b = BigInt.asUintN(64, BigInt(v)); this.write(dst, 4, Number(b & 0xffffffffn)); this.write(dst + 4, 4, Number(b >> 32n)); }
        else this.write(dst, len === 'h' ? 2 : len === 'hh' ? 1 : 4, v >>> 0);
      } else if (len === 'l' || len === 'L') this.writeF64(dst, parseFloat(tok));
      else this.writeF32(dst, parseFloat(tok));
      n++;
    }
    return n;
  }

  /* x87 FPU: a stack of 8 registers, st(0) on top */
  fst(i) { return this.fpu.st[(this.fpu.top + i) & 7]; }
  fset(i, v) { this.fpu.st[(this.fpu.top + i) & 7] = v; }
  fpush(v) { const f = this.fpu; f.top = (f.top - 1) & 7; if (f.used[f.top]) { f.C1 = 1; this.notes.push('FPU stack overflow: more than 8 values were loaded (missing fstp/fp pops?)'); v = NaN; } f.used[f.top] = 1; f.st[f.top] = v; }
  fpop() { const f = this.fpu, v = f.st[f.top]; if (!f.used[f.top]) this.notes.push('FPU stack underflow: popped an empty register'); f.used[f.top] = 0; f.top = (f.top + 1) & 7; return v; }
  fcompare(a, b, toEflags) {
    const f = this.flags, x = this.fpu;
    let zf, pf, cf;
    if (isNaN(a) || isNaN(b)) { zf = pf = cf = 1; } else if (a > b) { zf = pf = cf = 0; } else if (a < b) { zf = pf = 0; cf = 1; } else { zf = 1; pf = cf = 0; }
    if (toEflags) { f.ZF = zf; f.PF = pf; f.CF = cf; f.OF = f.SF = f.AF = 0; } else { x.C3 = zf; x.C2 = pf; x.C0 = cf; }
  }
  memFloat(o, kind) {
    const a = this.addrOf(o);
    switch (kind) {
      case 's': return this.readF32(a); case 'l': return this.readF64(a);
      case 'i16': return s(this.read(a, 2), 2); case 'i32': return this.read(a, 4) | 0;
      case 'i64': return Number(BigInt.asIntN(64, (BigInt(this.read(a + 4, 4)) << 32n) | BigInt(this.read(a, 4))));
    }
  }
  execFpu(ins) {
    const o = ins.ops, w = ins.word, x = this.fpu;
    const memKind = () => {
      if (/^fi/.test(w)) return /ll$|q$/.test(w) ? 'i64' : /s$/.test(w) && !/^fist?p?s$/.test('x') ? (w.endsWith('s') ? 'i16' : 'i32') : 'i32';
      return /l$/.test(w) ? 'l' : /t$/.test(w) ? 'l' : 's';
    };
    const kindOf = () => {
      if (/^fi/.test(w)) { if (/(ll|q)$/.test(w)) return 'i64'; if (/s$/.test(w)) return 'i16'; return 'i32'; }
      if (/l$/.test(w) && !/^f(ld|st)?l?$/.test('')) return 'l';
      return 's';
    };
    void memKind;
    const base = w.replace(/^(f(?:ld|st|stp|add|sub|subr|mul|div|divr|com|comp))[sl]$/, '$1').replace(/^(fi(?:ld|st|stp|add|sub|mul|div))[slq]?l?$/, '$1');
    const round = v => { const r = Math.round(v); return Math.abs(v % 1) === 0.5 ? 2 * Math.round(v / 2) : r; };
    const storeInt = (a, kind, v) => {
      if (!isFinite(v)) v = kind === 'i16' ? -32768 : kind === 'i32' ? -2147483648 : -9223372036854775808;
      if (kind === 'i16') this.write(a, 2, v & 0xffff);
      else if (kind === 'i32') this.write(a, 4, v >>> 0);
      else { const b = BigInt.asUintN(64, BigInt(Math.trunc(v))); this.write(a, 4, Number(b & 0xffffffffn)); this.write(a + 4, 4, Number(b >> 32n)); }
    };
    const ar = (name, a, b) => name === 'add' ? a + b : name === 'sub' ? a - b : name === 'subr' ? b - a : name === 'mul' ? a * b : name === 'div' ? a / b : b / a;
    const f32 = v => Math.fround(v);
    let m;
    switch (true) {
      case /^f(n)?init$/.test(w): x.top = 0; x.used.fill(0); x.st.fill(0); return;
      case w === 'fwait' || w === 'wait': return;
      case /^fld[slt]?$/.test(w): if (o[0].k === 'st') { this.fpush(this.fst(o[0].i)); return; } this.fpush(this.memFloat(o[0], w === 'fldl' ? 'l' : w === 'fldt' ? 'l' : 's')); return;
      case /^fild(s|l|ll|q)?$/.test(w): this.fpush(this.memFloat(o[0], /ll|q/.test(w) ? 'i64' : w === 'filds' ? 'i16' : 'i32')); return;
      case w === 'fld1': this.fpush(1); return; case w === 'fldz': this.fpush(0); return; case w === 'fldpi': this.fpush(Math.PI); return;
      case w === 'fldl2e': this.fpush(Math.LOG2E); return; case w === 'fldln2': this.fpush(Math.LN2); return;
      case /^fstp?[slt]?$/.test(w): {
        const pop = w.startsWith('fstp'), v = this.fst(0);
        if (o[0].k === 'st') this.fset(o[0].i, v);
        else if (/l$|t$/.test(w)) this.writeF64(this.addrOf(o[0]), v);
        else this.writeF32(this.addrOf(o[0]), v);
        if (pop) this.fpop();
        return;
      }
      case /^fisttp/.test(w): storeInt(this.addrOf(o[0]), /ll|q/.test(w) ? 'i64' : w === 'fisttps' ? 'i16' : 'i32', Math.trunc(this.fst(0))); this.fpop(); return;
      case /^fistp?(s|l|ll|q)?$/.test(w): {
        const pop = w.startsWith('fistp'), kind = /ll|q/.test(w) ? 'i64' : /s$/.test(w) ? 'i16' : 'i32';
        storeInt(this.addrOf(o[0]), kind, round(this.fst(0)));
        if (pop) this.fpop();
        return;
      }
      case !!(m = /^f(add|sub|subr|mul|div|divr)(p)?$/.exec(w)): {
        const name = m[1], pop = !!m[2];
        if (!o.length) { const v = ar(name, this.fst(1), this.fst(0)); this.fset(1, v); this.fpop(); return; }
        if (o.length === 1 && o[0].k === 'mem') { this.fset(0, ar(name, this.fst(0), this.memFloat(o[0], 's'))); return; }
        // two st operands: op %st(i), %st -> st0 = st0 op sti ; op %st, %st(i) -> sti = sti op st0
        const src = o[0], dst = o[1] || { k: 'st', i: 0 };
        if (dst.i === 0) this.fset(0, ar(name, this.fst(0), this.fst(src.i)));
        else this.fset(dst.i, ar(name, this.fst(dst.i), this.fst(0)));
        if (pop) this.fpop();
        return;
      }
      case !!(m = /^f(add|sub|subr|mul|div|divr)([sl])$/.exec(w)): this.fset(0, ar(m[1], this.fst(0), this.memFloat(o[0], m[2]))); return;
      case !!(m = /^fi(add|sub|subr|mul|div|divr)([sl])?$/.exec(w)): this.fset(0, ar(m[1], this.fst(0), this.memFloat(o[0], m[2] === 's' ? 'i16' : 'i32'))); return;
      case w === 'fchs': this.fset(0, -this.fst(0)); return;
      case w === 'fabs': this.fset(0, Math.abs(this.fst(0))); return;
      case w === 'fsqrt': this.fset(0, Math.sqrt(this.fst(0))); return;
      case w === 'frndint': this.fset(0, round(this.fst(0))); return;
      case w === 'fxch': { const i = o[0] ? o[0].i : 1, a = this.fst(0); this.fset(0, this.fst(i)); this.fset(i, a); return; }
      case w === 'fincstp': x.top = (x.top + 1) & 7; return;
      case w === 'fdecstp': x.top = (x.top - 1) & 7; return;
      case w === 'ffree': x.used[(x.top + (o[0] ? o[0].i : 0)) & 7] = 0; return;
      case w === 'ftst': this.fcompare(this.fst(0), 0, false); return;
      case !!(m = /^f(u)?com(i)?(p)?(p)?([sl])?$/.exec(w)): {
        const toE = !!m[2];
        let other;
        if (o.length && o[0].k === 'mem') other = this.memFloat(o[0], m[5] === 'l' ? 'l' : 's');
        else other = this.fst(o.length ? o[0].i : 1);
        this.fcompare(this.fst(0), other, toE);
        if (m[3]) this.fpop();
        if (m[4]) this.fpop();
        return;
      }
      case w === 'fstsw' || w === 'fnstsw': {
        const sw = (x.C0 << 8) | (x.C1 << 9) | (x.C2 << 10) | (x.top << 11) | (x.C3 << 14);
        if (o[0].k === 'reg') this.setReg(o[0], sw); else this.write(this.addrOf(o[0]), 2, sw);
        return;
      }
      case w === 'sahf': { const ah = (this.regs[0] >>> 8) & 0xff, f = this.flags; f.CF = ah & 1; f.PF = (ah >> 2) & 1; f.AF = (ah >> 4) & 1; f.ZF = (ah >> 6) & 1; f.SF = (ah >> 7) & 1; return; }
    }
    void f32; void kindOf; void base;
    throw new Fault('SIGILL', `the simulator does not support "${w}" yet`);
  }

  /* SSE scalar: xmm registers as 16 bytes, low 4 (ss) or 8 (sd) used */
  xget(o, dbl) {
    if (o.k === 'xmm') return dbl ? this.xmm[o.i].getFloat64(0, true) : this.xmm[o.i].getFloat32(0, true);
    if (o.k === 'mem') return dbl ? this.readF64(this.addrOf(o)) : this.readF32(this.addrOf(o));
    throw new Fault('SIGILL', 'expected an xmm register or memory');
  }
  xset(o, dbl, v) {
    if (o.k === 'xmm') { if (dbl) this.xmm[o.i].setFloat64(0, v, true); else this.xmm[o.i].setFloat32(0, v, true); this.changed.add('xmm' + o.i); return; }
    if (o.k === 'mem') { if (dbl) this.writeF64(this.addrOf(o), v); else this.writeF32(this.addrOf(o), v); return; }
    throw new Fault('SIGILL', 'expected an xmm register or memory');
  }
  execSse(ins) {
    const o = ins.ops, w = ins.word;
    let m;
    const cvtRound = v => { const r = Math.round(v); return Math.abs(v % 1) === 0.5 ? 2 * Math.round(v / 2) : r; };
    const toInt = v => (!isFinite(v) || v >= 2147483648 || v < -2147483648) ? 0x80000000 : v >>> 0;
    switch (true) {
      case w === 'movss' || w === 'movsd': {
        const dbl = w === 'movsd';
        if (o[0].k === 'xmm' && o[1].k === 'xmm') { this.xset(o[1], dbl, this.xget(o[0], dbl)); return; }
        if (o[0].k === 'mem') { const dv = this.xmm[o[1].i]; for (let k = 0; k < 16; k++) dv.setUint8(k, 0); this.xset(o[1], dbl, this.xget(o[0], dbl)); return; }
        this.xset(o[1], dbl, this.xget(o[0], dbl)); return;
      }
      case !!(m = /^(add|sub|mul|div|min|max|sqrt)s([sd])$/.exec(w)): {
        const dbl = m[2] === 'd', a = this.xget(o[1], dbl), b = this.xget(o[0], dbl);
        const r = { add: a + b, sub: a - b, mul: a * b, div: a / b, min: Math.min(a, b), max: Math.max(a, b), sqrt: Math.sqrt(b) }[m[1]];
        this.xset(o[1], dbl, r); return;
      }
      case !!(m = /^cvtsi2s([sd])l?$/.exec(w)): { const v = o[0].k === 'reg' ? this.getReg(o[0]) | 0 : this.read(this.addrOf(o[0]), 4) | 0; this.xset(o[1], m[1] === 'd', v); return; }
      case !!(m = /^cvt(t)?s([sd])2si$/.exec(w)): { const v = this.xget(o[0], m[2] === 'd'); this.setReg(o[1], toInt(m[1] ? Math.trunc(v) : cvtRound(v))); return; }
      case w === 'cvtss2sd': this.xset(o[1], true, this.xget(o[0], false)); return;
      case w === 'cvtsd2ss': this.xset(o[1], false, this.xget(o[0], true)); return;
      case !!(m = /^u?comis([sd])$/.exec(w)): this.fcompare(this.xget(o[1], m[1] === 'd'), this.xget(o[0], m[1] === 'd'), true); return;
      case w === 'movd': {
        if (o[1].k === 'xmm') { const v = o[0].k === 'reg' ? this.getReg(o[0]) : this.read(this.addrOf(o[0]), 4); const dv = this.xmm[o[1].i]; for (let k = 0; k < 16; k++) dv.setUint8(k, 0); dv.setUint32(0, v, true); this.changed.add('xmm' + o[1].i); return; }
        const v = this.xmm[o[0].i].getUint32(0, true); if (o[1].k === 'reg') this.setReg(o[1], v); else this.write(this.addrOf(o[1]), 4, v); return;
      }
      case /^(movaps|movups|movapd)$/.test(w): {
        if (o[0].k === 'xmm' && o[1].k === 'xmm') { for (let k = 0; k < 16; k++) this.xmm[o[1].i].setUint8(k, this.xmm[o[0].i].getUint8(k)); this.changed.add('xmm' + o[1].i); return; }
        if (o[0].k === 'mem') { const a = this.addrOf(o[0]); for (let k = 0; k < 16; k++) this.xmm[o[1].i].setUint8(k, this.read(a + k, 1)); this.changed.add('xmm' + o[1].i); return; }
        const a = this.addrOf(o[1]); for (let k = 0; k < 16; k++) this.write(a + k, 1, this.xmm[o[0].i].getUint8(k)); return;
      }
      case /^(xorps|xorpd|pxor|andps|andpd)$/.test(w): {
        const and = w.startsWith('and'), src = o[0], dst = this.xmm[o[1].i];
        for (let k = 0; k < 16; k++) { const b = src.k === 'xmm' ? this.xmm[src.i].getUint8(k) : this.read(this.addrOf(src) + k, 1); dst.setUint8(k, and ? dst.getUint8(k) & b : dst.getUint8(k) ^ b); }
        this.changed.add('xmm' + o[1].i); return;
      }
    }
    throw new Fault('SIGILL', `the simulator does not support "${w}" yet`);
  }

  /* run until a breakpoint (instruction indices), exit or fault. Returns 'break' | 'exit' | 'fault'. */
  run(breakpoints, opts = {}) {
    let first = true;
    for (;;) {
      if (!first && breakpoints && breakpoints.has(this.ip)) return 'break';
      first = false;
      if (!this.step()) return this.status === 'exited' ? 'exit' : 'fault';
      if (opts.until && opts.until(this)) return 'break';
    }
  }
}

function utf8len(s) { return s.length; }
function decodeLatin(s) { try { return decodeURIComponent(escape(s)); } catch (e) { return s; } }
function cExp(v, p) {
  if (v === 0) return (0).toFixed(p) + 'e+00';
  let e = v.toExponential(p); const [mant, ex] = e.split('e'); const n = +ex;
  return mant + 'e' + (n < 0 ? '-' : '+') + String(Math.abs(n)).padStart(2, '0');
}
function cG(v, p, keep) {
  if (v === 0) return '0';
  const ex = Math.floor(Math.log10(Math.abs(v)));
  let e = +Number(v).toExponential(p - 1).split('e')[1];
  if (isNaN(e)) e = ex;
  let s = e < -4 || e >= p ? cExp(v, p - 1) : v.toFixed(Math.max(0, p - 1 - e));
  if (!keep) { if (s.includes('e')) s = s.replace(/\.?0+e/, 'e'); else if (s.includes('.')) s = s.replace(/\.?0+$/, ''); }
  return s;
}

const api = { assemble, Machine, AsmError, Fault, REG, R32, LIBC, hex, layout: { TEXT, DATA, RODATA, HEAP, STACK_TOP, LIBC_RET } };
root.X86 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
