/* A gdb-like command line over the X86 simulator: the commands the lab and the lab test use
   (break, run, continue, stepi, nexti, info registers, print, x, display, delete, info breakpoints),
   printed the way gdb prints them for a program without debug information. */
(function (root) {
'use strict';
const X = root.X86 || (typeof require !== 'undefined' ? require('./x86.js') : null);
const hex = v => '0x' + (v >>> 0).toString(16);
const pad = (s, n) => s + ' '.repeat(Math.max(1, n - s.length));

class Gdb {
  constructor(prog, opts = {}) {
    this.p = prog;
    this.opts = opts;
    this.m = null;                // the running machine (null = not started)
    this.bps = [];                // { n, ip, where, enabled, hits }
    this.nextBp = 1;
    this.hist = [];               // value history for $1, $2 ...
    this.displays = [];
    this.pid = 4000 + Math.floor(Math.random() * 5000);
  }

  get running() { return this.m && (this.m.status === 'stopped' || this.m.status === 'ready'); }

  // Resolve a location: label, *0xaddr, line number, label+off
  location(arg) {
    const t = arg.trim();
    let m;
    if ((m = /^\*?(0x[0-9a-f]+)$/i.exec(t))) {
      const k = this.p.byAddr.indexOf(parseInt(m[1], 16));
      if (k < 0) throw new Error(`Cannot access memory at address ${m[1]} (not the start of an instruction)`);
      return k;
    }
    if ((m = /^\*?([A-Za-z_.$][\w.$]*)(?:\+(\d+))?$/.exec(t))) {
      const sy = this.p.symbols.get(m[1]);
      if (!sy) throw new Error(`Function "${m[1]}" not defined.`);
      if (sy.section !== 'text') throw new Error(`"${m[1]}" is a variable in .${sy.section}, not code. Break on a label in .text.`);
      const addr = sy.value + (m[2] ? +m[2] : 0), k = this.p.byAddr.indexOf(addr);
      if (k < 0 && sy.instr < this.p.instrs.length && !m[2]) return sy.instr;
      if (k < 0) throw new Error(`${t} is not the start of an instruction`);
      return k;
    }
    if ((m = /^(?:\S+:)?(\d+)$/.exec(t))) {
      const line = +m[1], k = this.p.instrs.findIndex(i => i.line >= line);
      if (k < 0) throw new Error(`No code at or after line ${line}.`);
      return k;
    }
    throw new Error(`Cannot understand location "${t}"`);
  }

  where(ip) {
    const m = this.m, ins = this.p.instrs[ip];
    if (!ins) return '';
    const sym = m ? m.symbolize(ins.addr) : '';
    return `0x${ins.addr.toString(16).padStart(8, '0')} in ${sym ? sym.replace(/\+\d+$/, '') : '??'} ()`;
  }

  stopText(why, bp) {
    const m = this.m, ins = m.current(), out = [];
    if (why === 'exit') {
      if (m.notes.length) m.notes.forEach(n => out.push({ t: 'note', s: n }));
      out.push({ t: 'info', s: m.exitCode ? `[Inferior 1 (process ${this.pid}) exited with code ${m.exitCode.toString(8).padStart(2, '0')}]` : `[Inferior 1 (process ${this.pid}) exited normally]` });
      return out;
    }
    if (why === 'fault') {
      const f = m.fault;
      if (f.signal === 'LIMIT') { out.push({ t: 'err', s: f.msg }); return out; }
      const names = { SIGSEGV: 'Segmentation fault', SIGFPE: 'Arithmetic exception', SIGILL: 'Illegal instruction' };
      out.push({ t: 'err', s: `\nProgram received signal ${f.signal}, ${names[f.signal] || f.signal}.` });
      out.push({ t: 'out', s: this.where(m.ip) });
      out.push({ t: 'note', s: f.msg + (f.line ? ` (line ${f.line})` : '') });
      return out;
    }
    if (bp) out.push({ t: 'info', s: `\nBreakpoint ${bp.n}, ${this.where(m.ip)}` });
    else out.push({ t: 'out', s: this.where(m.ip) });
    if (ins) out.push({ t: 'src', s: `=> line ${ins.line}:  ${ins.text}` });
    this.displays.forEach(d => { try { out.push({ t: 'out', s: `${d.n}: ${d.expr} = ${this.printValue(d.expr, d.fmt).s}` }); } catch (e) { /* not available now */ } });
    return out;
  }

  // gdb output text written by the program since the last command
  drain() {
    if (!this.m) return [];
    const s = this.m.out.slice(this.outPos || 0); this.outPos = this.m.out.length;
    return s ? [{ t: 'prog', s }] : [];
  }

  start() {
    this.m = new X.Machine(this.p, this.opts);
    this.outPos = 0;
    this.bps.forEach(b => { b.hits = 0; });
  }

  bpSet() { return new Set(this.bps.filter(b => b.enabled).map(b => b.ip)); }

  cont(fromStart) {
    const m = this.m, set = this.bpSet();
    // a breakpoint at the very first instruction stops before it runs
    if (fromStart && set.has(m.ip)) { const bp = this.bps.find(b => b.ip === m.ip && b.enabled); bp.hits++; return this.drain().concat(this.stopText('break', bp)); }
    const r = m.run(set);
    const bp = r === 'break' ? this.bps.find(b => b.ip === m.ip && b.enabled) : null;
    if (bp) bp.hits++;
    return this.drain().concat(this.stopText(r, bp));
  }

  stepi(n, over) {
    const m = this.m;
    for (let k = 0; k < n; k++) {
      const ins = m.current();
      if (over && ins && ins.op === 'call' && ins.ops[0].k !== 'libc') {
        // nexti: run the whole procedure
        const depth = m.callDepth, set = this.bpSet();
        if (!m.step()) break;
        const r = m.run(set, { until: mm => mm.callDepth <= depth });
        if (r !== 'break' || m.callDepth > depth) { const bp = this.bps.find(b => b.ip === m.ip && b.enabled); if (bp) bp.hits++; return this.drain().concat(this.stopText(r, bp)); }
        continue;
      }
      if (!m.step()) return this.drain().concat(this.stopText(m.status === 'exited' ? 'exit' : 'fault'));
    }
    return this.drain().concat(this.stopText('step'));
  }

  regLine(name) {
    const m = this.m;
    if (name === 'eip') { const a = m.eip, sym = m.symbolize(a); return `${pad('eip', 15)}${pad(hex(a), 19)}${hex(a)}${sym ? ` <${sym}>` : ''}`; }
    if (name === 'eflags') return `${pad('eflags', 15)}${pad(hex(m.eflags()), 19)}[ ${m.flagNames().join(' ')} ]`;
    if (['cs', 'ss', 'ds', 'es', 'fs', 'gs'].includes(name)) { const v = { cs: 0x23, ss: 0x2b, ds: 0x2b, es: 0x2b, fs: 0, gs: 0x63 }[name]; return `${pad(name, 15)}${pad(hex(v), 19)}${v}`; }
    if (X.REG[name]) {
      const v = m.getReg(X.REG[name]), r = X.REG[name];
      const nat = (name === 'esp' || name === 'ebp') ? hex(v) : String(r.size === 4 ? v | 0 : v);
      return `${pad(name, 15)}${pad(hex(v), 19)}${nat}`;
    }
    const st = /^st([0-7])$/.exec(name);
    if (st) return `${pad(name, 15)}${m.fst(+st[1])}${m.fpu.used[(m.fpu.top + +st[1]) & 7] ? '' : ' (empty)'}`;
    const xm = /^xmm([0-7])$/.exec(name);
    if (xm) { const dv = m.xmm[+xm[1]]; return `${pad(name, 15)}{v4_float = {${[0, 4, 8, 12].map(o => +dv.getFloat32(o, true).toPrecision(7)).join(', ')}}, v2_double = {${[0, 8].map(o => dv.getFloat64(o, true)).join(', ')}}}`; }
    throw new Error(`Invalid register \`${name}'`);
  }

  // evaluate a gdb expression: $reg, numbers, &label, label (unknown type), (int)label, *(int*)addr, + - * /
  evalExpr(expr) {
    const m = this.m, p = this.p;
    let e = expr.trim();
    const cast = /^\(\s*(int|unsigned( int)?|long|short|char|unsigned char|unsigned short|float|double)\s*\)\s*(.+)$/.exec(e);
    if (cast) {
      const ty = cast[1], inner = cast[3].trim();
      const sym = p.symbols.get(inner);
      if (sym && sym.section !== 'text') return this.readTyped(sym.value, ty);
      const v = this.evalExpr(inner);
      return { v: v.v, ty };
    }
    const deref = /^\*\s*\(\s*(int|unsigned|long|short|char|float|double)\s*\*\s*\)\s*(.+)$/.exec(e);
    if (deref) return this.readTyped(this.evalExpr(deref[2]).v >>> 0, deref[1]);
    if (/^\$\d+$/.test(e)) { const k = +e.slice(1) - 1; if (!this.hist[k]) throw new Error(`History has not yet reached ${e}.`); return this.hist[k]; }
    if (/^&[A-Za-z_.$][\w.$]*$/.test(e)) {
      const sy = p.symbols.get(e.slice(1));
      if (!sy) throw new Error(`No symbol "${e.slice(1)}" in current context.`);
      return { v: sy.value, ty: 'ptr', name: e.slice(1) };
    }
    if (/^[A-Za-z_.][\w.$]*$/.test(e)) {
      const sy = p.symbols.get(e);
      if (!sy) throw new Error(`No symbol "${e}" in current context.`);
      if (sy.section === 'text') return { v: sy.value, ty: 'func', name: e };
      throw new Error(`'${e}' has unknown type; cast it to its declared type\n(the program has no debug info: write p (int)${e}, p/x (int)${e}, or x/dw &${e})`);
    }
    // arithmetic with registers and numbers
    const toks = e.replace(/\$([a-z]\w*)/g, (_, r) => {
      if (r === 'pc' || r === 'eip') return String(m.eip);
      if (r === 'sp') return String(m.regs[4]);
      if (r === 'fp') return String(m.regs[5]);
      if (r === 'eflags') return String(m.eflags());
      if (!X.REG[r]) throw new Error(`Invalid register $${r}`);
      const reg = X.REG[r], v = m.getReg(reg);
      return '(' + String(reg.size === 4 ? v | 0 : v) + ')';
    });
    if (!/^[\s\d()+\-*/%x a-fA-F]*$/.test(toks)) throw new Error(`A syntax error in expression, near \`${e}'.`);
    // eslint-disable-next-line no-new-func
    const v = Function(`"use strict"; return (${toks.replace(/\b0x[0-9a-f]+\b/gi, h => String(parseInt(h, 16)))});`)();
    return { v: Math.trunc(v), ty: /\$(esp|ebp|sp|fp|eip|pc)\b/.test(e) ? 'ptr' : 'int' };
  }

  readTyped(addr, ty) {
    const m = this.m;
    switch (ty) {
      case 'char': return { v: m.read(addr, 1) << 24 >> 24, ty: 'char' };
      case 'unsigned char': return { v: m.read(addr, 1), ty: 'char' };
      case 'short': return { v: m.read(addr, 2) << 16 >> 16, ty: 'int' };
      case 'unsigned short': return { v: m.read(addr, 2), ty: 'int' };
      case 'float': return { v: m.readF32(addr), ty: 'float' };
      case 'double': return { v: m.readF64(addr), ty: 'float' };
      case 'unsigned': case 'unsigned int': return { v: m.read(addr, 4), ty: 'uint' };
      default: return { v: m.read(addr, 4) | 0, ty: 'int' };
    }
  }

  fmtValue(val, fmt) {
    const v = val.v;
    if (val.ty === 'float' && !fmt) return String(+v.toPrecision(val.ty === 'float' ? 9 : 17));
    if (val.ty === 'func') return `{<text variable, no debug info>} ${hex(v)} <${val.name}>`;
    if (val.ty === 'ptr' && !fmt) return val.name ? `(<data variable, no debug info> *) ${hex(v)} <${val.name}>` : `(void *) ${hex(v)}`;
    switch (fmt) {
      case 'x': return hex(v);
      case 'o': return '0' + (v >>> 0).toString(8);
      case 't': return (v >>> 0).toString(2);
      case 'd': return String(v | 0);
      case 'u': return String(v >>> 0);
      case 'c': { const c = v & 255; return `${c << 24 >> 24} '${c >= 32 && c < 127 ? String.fromCharCode(c) : '\\' + c.toString(8).padStart(3, '0')}'`; }
    }
    if (val.ty === 'char') { const c = v & 255; return `${v} '${c >= 32 && c < 127 ? String.fromCharCode(c) : '\\' + c.toString(8).padStart(3, '0')}'`; }
    if (val.ty === 'uint') return String(v >>> 0);
    return String(v | 0);
  }

  printValue(expr, fmt) {
    const val = this.evalExpr(expr);
    return { val, s: this.fmtValue(val, fmt) };
  }

  examine(fmtStr, expr) {
    const m = this.m;
    const mm = /^(\d*)([xduotacfsibhwg]*)$/.exec(fmtStr || '');
    if (!mm) throw new Error(`Invalid number "${fmtStr}".`);
    let count = mm[1] ? +mm[1] : 1, letters = mm[2] || '';
    let f = (letters.match(/[xduotacfsi]/) || [this.lastXf || 'x'])[0];
    let u = (letters.match(/[bhwg]/) || [null])[0];
    if (f === 'c' && !u) u = 'b';
    if (f === 'a') u = 'w';
    if (!u) u = this.lastXu || 'w';
    this.lastXf = f; this.lastXu = u;
    let addr;
    const sym = this.p.symbols.get(expr.trim());
    if (sym && sym.section !== 'text') addr = sym.value; // gdb would complain about the type; be forgiving
    else addr = this.evalExpr(expr).v >>> 0;
    const out = [];
    const label = a => { const d = m.dataSymbol(a) || m.symbolize(a); return `${hex(a)}${d ? ` <${d}>` : ''}:`; };
    if (f === 's') {
      for (let k = 0; k < count; k++) {
        let s = '', a = addr;
        for (let j = 0; j < 200; j++) { const b = m.read(a + j, 1); if (!b) break; s += b === 10 ? '\\n' : b === 9 ? '\\t' : b === 34 ? '\\"' : b >= 32 && b < 127 ? String.fromCharCode(b) : '\\' + b.toString(8).padStart(3, '0'); addr = a + j + 1; }
        out.push(`${label(a)}\t"${s}"`); addr++;
      }
      return out;
    }
    if (f === 'i') {
      let k = this.p.byAddr.indexOf(addr);
      if (k < 0) throw new Error(`${hex(addr)} is not the start of an instruction`);
      for (let j = 0; j < count && this.p.instrs[k + j]; j++) { const ins = this.p.instrs[k + j]; out.push(`${k + j === m.ip ? '=> ' : '   '}${hex(ins.addr)} <${m.symbolize(ins.addr)}>:\t${ins.text}`); }
      return out;
    }
    const size = { b: 1, h: 2, w: 4, g: 8 }[u];
    const per = { b: 8, h: 8, w: 4, g: 2 }[u] / (f === 'c' ? 1 : 1);
    let line = [];
    for (let k = 0; k < count; k++) {
      const a = addr + k * size;
      if (k % per === 0) { if (line.length) out.push(line.join('\t')); line = [label(a)]; }
      let v;
      if (size === 8) { const lo = m.read(a, 4), hi = m.read(a + 4, 4); v = (BigInt(hi) << 32n) | BigInt(lo); }
      else v = m.read(a, size);
      line.push(this.xfmt(v, size, f));
    }
    if (line.length) out.push(line.join('\t'));
    return out;
  }

  xfmt(v, size, f) {
    const bits = size * 8;
    if (typeof v === 'bigint') {
      switch (f) { case 'x': return '0x' + v.toString(16).padStart(16, '0'); case 'd': return BigInt.asIntN(64, v).toString(); default: return v.toString(); }
    }
    const sv = bits === 32 ? v | 0 : bits === 16 ? (v << 16) >> 16 : (v << 24) >> 24;
    switch (f) {
      case 'x': return '0x' + v.toString(16).padStart(size * 2, '0');
      case 'd': return String(sv);
      case 'u': return String(v);
      case 'o': return '0' + v.toString(8);
      case 't': return v.toString(2).padStart(bits, '0');
      case 'c': return `${sv} '${v >= 32 && v < 127 ? String.fromCharCode(v) : '\\' + v.toString(8).padStart(3, '0')}'`;
      case 'a': return hex(v);
      case 'f': { const dv = new DataView(new ArrayBuffer(4)); dv.setUint32(0, v, true); return String(size === 4 ? +dv.getFloat32(0, true).toPrecision(9) : sv); }
    }
    return String(v);
  }

  /* one command line -> list of { t: 'out'|'info'|'err'|'note'|'src'|'prog', s } */
  exec(line) {
    const raw = line.trim();
    if (!raw) return [];
    const [cmd0, ...rest] = raw.split(/\s+/);
    let cmd = cmd0, arg = rest.join(' ');
    let fmt = null;
    const sl = /^(\w+)\/(\S+)$/.exec(cmd0);
    if (sl) { cmd = sl[1]; fmt = sl[2]; }
    const need = () => { if (!this.running) throw new Error('The program is not being run.'); };
    try {
      switch (cmd) {
        case 'b': case 'br': case 'break': case 'tbreak': {
          if (!arg) throw new Error('Give a location: b main, b et_exit, b 12 (line), b *0x8049000');
          const ip = this.location(arg), ins = this.p.instrs[ip];
          const bp = { n: this.nextBp++, ip, enabled: true, hits: 0, what: arg };
          this.bps.push(bp);
          return [{ t: 'info', s: `Breakpoint ${bp.n} at ${hex(ins.addr)}` }];
        }
        case 'd': case 'delete': {
          if (!arg) { this.bps = []; return [{ t: 'info', s: 'Deleted all breakpoints.' }]; }
          arg.split(/\s+/).forEach(n => { this.bps = this.bps.filter(b => b.n !== +n); });
          return [];
        }
        case 'disable': case 'enable': this.bps.forEach(b => { if (!arg || arg.split(/\s+/).includes(String(b.n))) b.enabled = cmd === 'enable'; }); return [];
        case 'r': case 'run': case 'start': {
          this.start();
          const out = [{ t: 'info', s: `Starting program: /home/student/a.out` }];
          if (cmd === 'start') { const ip = this.location('main'); const set = new Set([ip]); const r = ip === this.m.ip ? 'break' : this.m.run(set); return out.concat([{ t: 'info', s: 'Temporary breakpoint at main' }], this.drain(), this.stopText(r)); }
          return out.concat(this.cont(true));
        }
        case 'c': case 'cont': case 'continue': need(); return [{ t: 'info', s: 'Continuing.' }].concat(this.cont(false));
        case 'si': case 'stepi': case 's': case 'step': need(); return this.stepi(arg ? +arg : 1, false);
        case 'ni': case 'nexti': case 'n': case 'next': need(); return this.stepi(arg ? +arg : 1, true);
        case 'finish': {
          need();
          const depth = this.m.callDepth;
          if (depth <= 0) throw new Error('"finish" not meaningful in the outermost frame.');
          const r = this.m.run(this.bpSet(), { until: mm => mm.callDepth < depth });
          return [{ t: 'info', s: 'Run till exit' }].concat(this.drain(), this.stopText(r === 'break' ? 'step' : r));
        }
        case 'k': case 'kill': this.m = null; return [{ t: 'info', s: `[Inferior 1 (process ${this.pid}) killed]` }];
        case 'i': case 'info': {
          const [what, ...regs] = arg.split(/\s+/);
          if (/^(r|reg|registers|all-registers)$/.test(what)) {
            need();
            const names = regs.length ? regs.map(r => r.replace(/^\$/, '')) : ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi', 'eip', 'eflags', 'cs', 'ss', 'ds', 'es', 'fs', 'gs'];
            return names.map(n => ({ t: 'out', s: this.regLine(n) }));
          }
          if (/^(b|br|break|breakpoints)$/.test(what)) {
            if (!this.bps.length) return [{ t: 'out', s: 'No breakpoints or watchpoints.' }];
            return [{ t: 'out', s: 'Num     Type           Disp Enb Address    What' }].concat(this.bps.map(b => ({ t: 'out', s: `${pad(String(b.n), 8)}breakpoint     keep ${b.enabled ? 'y' : 'n'}   ${hex(this.p.instrs[b.ip].addr)} <${b.what}>${b.hits ? `\n\tbreakpoint already hit ${b.hits} time${b.hits > 1 ? 's' : ''}` : ''}` })));
          }
          if (/^(float|fl)$/.test(what)) { need(); const m = this.m; const out = []; for (let k = 0; k < 8; k++) out.push({ t: 'out', s: `${k === 0 ? '=>' : '  '}R${(m.fpu.top + k) & 7}: ${m.fpu.used[(m.fpu.top + k) & 7] ? 'Valid   ' + m.fst(k) : 'Empty'}` }); return out; }
          if (/^(line|frame|f)$/.test(what)) { need(); return [{ t: 'out', s: this.where(this.m.ip) }]; }
          throw new Error(`Undefined info command: "${arg}". Try "info registers" or "info breakpoints".`);
        }
        case 'p': case 'print': case 'output': case 'inspect': {
          need();
          if (!arg) throw new Error('Give an expression: p $eax, p/x $eax, p (int)x, p &x');
          const f = fmt ? fmt.replace(/\d/g, '') : null;
          const { val, s } = this.printValue(arg, f);
          this.hist.push(val);
          return [{ t: 'out', s: `$${this.hist.length} = ${s}` }];
        }
        case 'x': need(); if (!arg) throw new Error('Argument required (starting display address).'); return this.examine(fmt, arg).map(s => ({ t: 'out', s }));
        case 'display': {
          need();
          const d = { n: this.displays.length + 1, expr: arg, fmt: fmt ? fmt.replace(/\d/g, '') : null };
          this.displays.push(d);
          return [{ t: 'out', s: `${d.n}: ${arg} = ${this.printValue(arg, d.fmt).s}` }];
        }
        case 'undisplay': this.displays = []; return [];
        case 'set': {
          need();
          const mm = /^(?:var\s+)?\$(\w+)\s*=\s*(.+)$/.exec(arg);
          if (!mm || !X.REG[mm[1]]) throw new Error('Only "set $reg = value" is supported here.');
          this.m.setReg(X.REG[mm[1]], this.evalExpr(mm[2]).v);
          return [];
        }
        case 'disas': case 'disassemble': {
          need();
          const ip = this.m.ip, sym = this.m.symbolize(this.m.eip).replace(/\+\d+$/, '');
          const start = this.p.symbols.get(sym) ? this.p.symbols.get(sym).instr : 0;
          const out = [{ t: 'out', s: `Dump of assembler code for function ${sym}:` }];
          for (let k = start; k < this.p.instrs.length; k++) {
            const ins = this.p.instrs[k];
            if (k > start && this.p.globals && [...this.p.symbols].some(([n, s]) => s.instr === k && s.section === 'text' && n !== sym && this.p.globals.has(n))) break;
            out.push({ t: k === ip ? 'src' : 'out', s: `${k === ip ? '=> ' : '   '}${hex(ins.addr)} <+${ins.addr - this.p.instrs[start].addr}>:\t${ins.text}` });
          }
          out.push({ t: 'out', s: 'End of assembler dump.' });
          return out;
        }
        case 'bt': case 'backtrace': case 'where': {
          need();
          return [{ t: 'out', s: `#0  ${this.where(this.m.ip)}` }, { t: 'note', s: 'No debug info: the simulator only shows the current frame.' }];
        }
        case 'q': case 'quit': this.m = null; return [{ t: 'info', s: 'Bye. (Run to start again.)' }];
        case 'h': case 'help': return [{ t: 'out', s: HELP }];
        default: throw new Error(`Undefined command: "${cmd0}".  Try "help".`);
      }
    } catch (e) {
      return [{ t: 'err', s: e.message }];
    }
  }
}

const HELP = `Commands (as in the lab):
  b main | b et_exit | b 12        set a breakpoint (label or source line)
  run (r)                          start the program from the beginning
  c                                continue to the next breakpoint
  stepi (si) [n]                   execute one (or n) instructions
  nexti (ni) [n]                   like stepi, but runs a whole call
  i r | i r eax ebx                show registers
  p $eax | p/x $eax | p/t $al      print a value (also p (int)x, p &x)
  x/4dw &v | x/s &str | x/8xb &v   examine memory (count, format d x u t c s, unit b h w g)
  display/x $eax                   print after every step
  info breakpoints | delete [n]    list or remove breakpoints
  info float                       the FPU stack`;

const api = { Gdb };
root.GDB = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
