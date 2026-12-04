/* Assembly lab: simulator playground, lessons, exercises that check themselves, lab tests and tracing drills. */
(() => {
'use strict';

const X = window.X86, GDB = window.GDB;
const LESSONS = window.ASM_LESSONS || [];
const EXS = window.ASM_EX || [];
const TESTS = window.ASM_TESTS || [];

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const app = $('#app');
const store = {
  get(k, d) { try { const v = localStorage.getItem('csa.asm.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('csa.asm.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  del(k) { try { localStorage.removeItem('csa.asm.' + k); } catch (e) { /* private mode */ } }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const emph = (s, b, i) => s.replace(/\*\*([^*]+)\*\*/g, b).replace(/\*([^*\s][^*]*)\*/g, i);
const inline = s => String(s).split('`').map((part, i) => i % 2 ? `<code>${esc(part)}</code>` : emph(esc(part), '<strong>$1</strong>', '<em>$1</em>')).join('');
const lines = v => Array.isArray(v) ? v : v ? String(v).split('\n') : [];
const hex = v => '0x' + (v >>> 0).toString(16);
const hex8 = v => '0x' + (v >>> 0).toString(16).padStart(8, '0');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];

// Rich text: "- " bullet, 4 spaces = code, "! " remember box, "## " heading, else paragraph. Code blocks with main: get a Run button.
function rich(src, { runnable = true } = {}) {
  let html = '', list = false, pre = null;
  const flush = () => {
    if (list) { html += '</ul>'; list = false; }
    if (pre) {
      const code = pre.join('\n');
      const run = runnable && /(^|\n)\s*main\s*:/.test(code);
      html += `<div class="code-block"><pre>${highlight(code)}</pre>${run ? `<button class="btn ghost small run-snippet" type="button" data-code="${esc(code)}">Run in the simulator</button>` : ''}</div>`;
      pre = null;
    }
  };
  lines(src).forEach(l => {
    if (l.startsWith('    ') || l.startsWith('\t')) { if (list) { html += '</ul>'; list = false; } (pre || (pre = [])).push(l.replace(/^( {4}|\t)/, '')); return; }
    if (pre && l.trim() === '') { pre.push(''); return; }
    if (l.startsWith('- ')) { if (pre) flush(); if (!list) { html += '<ul>'; list = true; } html += `<li>${inline(l.slice(2))}</li>`; return; }
    flush();
    if (l.startsWith('## ')) html += `<h3 class="rich-h">${inline(l.slice(3))}</h3>`;
    else if (l.startsWith('! ')) html += `<p class="keep"><b>Remember</b>${inline(l.slice(2))}</p>`;
    else if (l.trim()) html += `<p>${inline(l)}</p>`;
  });
  if (pre) { while (pre.length && pre[pre.length - 1] === '') pre.pop(); }
  flush();
  return html;
}

/* ---------- syntax highlighting (AT&T) ---------- */
function highlight(code) {
  return code.split('\n').map(line => {
    let out = '', rest = line;
    const cm = /(#|\/\/|;).*$/.exec(rest.replace(/"(?:\\.|[^"\\])*"/g, m => ' '.repeat(m.length)));
    let comment = '';
    if (cm) { comment = rest.slice(cm.index); rest = rest.slice(0, cm.index); }
    const tok = /("(?:\\.|[^"\\])*")|('(?:\\.|[^\\])'?)|(%[a-z0-9()]+)|(\$[-+]?[\w.']+)|(^\s*[A-Za-z_.$][\w.$]*:)|(\.[a-z_]+)|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|(^\s*[a-z]+\b|(?<=:\s*)[a-z]+\b)/g;
    let last = 0, m;
    while ((m = tok.exec(rest))) {
      out += esc(rest.slice(last, m.index));
      const cls = m[1] || m[2] ? 'h-str' : m[3] ? 'h-reg' : m[4] ? 'h-imm' : m[5] ? 'h-lab' : m[6] ? 'h-dir' : m[7] ? 'h-num' : 'h-op';
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    out += esc(rest.slice(last));
    if (comment) out += `<span class="h-com">${esc(comment)}</span>`;
    return out;
  }).join('\n');
}

/* ---------- the simulator widget ---------- */
const DEFAULT_CODE = `.data
    x: .long 7
    y: .long 5
    msg: .asciz "x * y = %d\\n"
.text
.global main
main:
    movl x, %eax
    mull y              # edx:eax = eax * y
    pushl %eax
    pushl $msg
    call printf         # printf(msg, eax)
    addl $8, %esp

et_exit:
    movl $1, %eax       # exit(0)
    xorl %ebx, %ebx
    int $0x80
`;

function Sim(root, opts = {}) {
  const key = opts.key ? 'code.' + opts.key : null;
  let code = (key && store.get(key, null)) || opts.code || DEFAULT_CODE;
  root.innerHTML = `
  <div class="sim">
    <div class="sim-left">
      <div class="sim-bar">
        <button class="btn small" data-act="run" type="button" title="Run from the start (gdb: run)">▶ Run</button>
        <button class="btn ghost small" data-act="si" type="button" title="Execute one instruction (gdb: stepi). Starts the program if needed.">Step</button>
        <button class="btn ghost small" data-act="ni" type="button" title="Step, but run a whole call at once (gdb: nexti)">Step over</button>
        <button class="btn ghost small" data-act="c" type="button" title="Run to the next breakpoint (gdb: continue)">Continue</button>
        <button class="btn ghost small" data-act="reset" type="button" title="Stop and go back to editing">Stop</button>
        <span class="sim-status" aria-live="polite"></span>
      </div>
      <div class="editor" spellcheck="false">
        <div class="gutter" aria-hidden="true"></div>
        <div class="ed-main">
          <div class="cur-line" hidden></div>
          <pre class="ed-hl" aria-hidden="true"></pre>
          <textarea class="ed-ta" wrap="off" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Assembly code"></textarea>
        </div>
      </div>
      <p class="ed-hint">Click a line number to set a breakpoint. Tab indents. Ctrl+Enter runs, F10 steps.</p>
      <div class="ed-errors" hidden></div>
      ${opts.extra || ''}
    </div>
    <div class="sim-right">
      <section class="panel"><h4>Registers <button class="linkish fmt" type="button">signed</button></h4><div class="regs"></div><div class="flags"></div></section>
      <section class="panel"><h4>Stack <small>top = %esp</small></h4><div class="stack"></div></section>
      <section class="panel mem-panel"><h4>Memory <small>.data / .bss</small></h4><div class="mem"></div></section>
      <section class="panel fpu-panel" hidden><h4>FPU / SSE</h4><div class="fpu"></div></section>
      <section class="panel io"><h4>Output</h4><pre class="out"></pre>
        <label class="stdin-l">Input (keyboard, for scanf / read)<textarea class="stdin" rows="2" spellcheck="false"></textarea></label></section>
      <section class="panel con"><h4>gdb console <small>help for commands</small></h4><div class="con-log" role="log"></div>
        <form class="con-form"><span>(gdb)</span><input class="con-in" autocomplete="off" spellcheck="false" aria-label="gdb command"></form></section>
    </div>
  </div>`;

  const ta = $('.ed-ta', root), hl = $('.ed-hl', root), gut = $('.gutter', root), cur = $('.cur-line', root);
  const status = $('.sim-status', root), errBox = $('.ed-errors', root), log = $('.con-log', root), conIn = $('.con-in', root);
  const stdinEl = $('.stdin', root);
  stdinEl.value = opts.stdin || store.get('stdin.' + (opts.key || 'play'), '');
  let prog = null, gdb = null, bpLines = new Set(), errLines = new Map(), dirty = true, signed = store.get('signed', true);
  let prevRegs = null, history = [], hpos = 0;
  const LH = 20;

  ta.value = code;
  const paint = () => {
    hl.innerHTML = highlight(ta.value) + '\n';
    const n = ta.value.split('\n').length;
    let g = '';
    for (let i = 1; i <= n; i++) g += `<button type="button" class="ln${bpLines.has(i) ? ' bp' : ''}${errLines.has(i) ? ' err' : ''}" data-line="${i}" tabindex="-1" ${errLines.has(i) ? `title="${esc(errLines.get(i))}"` : ''}>${i}</button>`;
    gut.innerHTML = g;
    syncScroll();
  };
  const syncScroll = () => { hl.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`; gut.scrollTop = ta.scrollTop; placeCur(); };
  let curLine = 0, curKind = '';
  const placeCur = () => {
    if (!curLine) { cur.hidden = true; return; }
    cur.hidden = false; cur.className = 'cur-line ' + curKind;
    cur.style.top = (8 + (curLine - 1) * LH - ta.scrollTop) + 'px';
  };
  const scrollToLine = l => { const y = (l - 1) * LH; if (y < ta.scrollTop || y > ta.scrollTop + ta.clientHeight - LH * 2) ta.scrollTop = Math.max(0, y - ta.clientHeight / 3); };

  ta.addEventListener('scroll', syncScroll);
  ta.addEventListener('input', () => {
    dirty = true; code = ta.value; if (key) store.set(key, code);
    if (gdb && gdb.m) { gdb = null; curLine = 0; status.textContent = 'Edited: press Run to start again.'; }
    paint();
  });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '    '); }
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); act('run'); }
    else if (e.key === 'Enter') { // keep indentation
      const before = ta.value.slice(0, ta.selectionStart), ind = /(^|\n)([ \t]*)[^\n]*$/.exec(before)[2];
      if (ind) { e.preventDefault(); document.execCommand('insertText', false, '\n' + ind); }
    }
  });
  root.addEventListener('keydown', e => { if (e.key === 'F10') { e.preventDefault(); act('si'); } });
  gut.addEventListener('click', e => {
    const b = e.target.closest('.ln'); if (!b) return;
    const l = +b.dataset.line;
    if (bpLines.has(l)) bpLines.delete(l); else bpLines.add(l);
    if (gdb) syncBps();
    paint();
  });

  function assemble() {
    const p = X.assemble(ta.value, { vars: opts.vars });
    errLines = new Map(p.errors.map(e => [e.line, e.msg]));
    if (!p.ok) {
      errBox.hidden = false;
      errBox.innerHTML = `<b>${p.errors.length} error${p.errors.length > 1 ? 's' : ''}</b>` + p.errors.map(e => `<button type="button" class="err-row" data-line="${e.line}"><span>line ${e.line}</span>${esc(e.msg)}</button>`).join('');
      paint();
      return null;
    }
    errBox.hidden = !p.warnings.length;
    errBox.innerHTML = p.warnings.map(w => `<button type="button" class="err-row warn" data-line="${w.line}"><span>line ${w.line}</span>${esc(w.msg)}</button>`).join('');
    paint();
    return p;
  }
  errBox.addEventListener('click', e => {
    const b = e.target.closest('.err-row'); if (!b) return;
    const l = +b.dataset.line, at = ta.value.split('\n').slice(0, l - 1).join('\n').length + (l > 1 ? 1 : 0);
    ta.focus(); ta.setSelectionRange(at, at); scrollToLine(l);
  });

  function syncBps() {
    gdb.bps = [];
    [...bpLines].sort((a, b) => a - b).forEach(l => {
      const k = prog.instrs.findIndex(i => i.line >= l);
      if (k >= 0) gdb.bps.push({ n: gdb.nextBp++, ip: k, enabled: true, hits: 0, what: 'line ' + l });
    });
  }

  function ensure() {
    if (gdb && !dirty) return true;
    prog = assemble();
    if (!prog) { status.textContent = 'Fix the errors first.'; return false; }
    gdb = new GDB.Gdb(prog, { stdin: stdinEl.value.replace(/\\n/g, '\n') });
    syncBps();
    dirty = false;
    return true;
  }

  function print(out, cmd) {
    if (cmd) out = [{ t: 'cmd', s: '(gdb) ' + cmd }].concat(out);
    out.forEach(o => { const d = document.createElement('div'); d.className = 'c-' + o.t; d.textContent = o.s; log.append(d); });
    while (log.childNodes.length > 400) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  function cmd(line, echo = true) {
    if (!ensure()) return;
    const c = line.trim().split(/\s+/)[0];
    if (/^(b|br|break|tbreak)$/.test(c)) { // keep gutter dots in step with console breakpoints
      const out = gdb.exec(line);
      const bp = gdb.bps[gdb.bps.length - 1];
      if (out[0] && out[0].t !== 'err' && bp) bpLines.add(prog.instrs[bp.ip].line);
      print(out, echo ? line : null); paint(); return;
    }
    if (/^(d|delete)$/.test(c)) { const out = gdb.exec(line); bpLines = new Set(gdb.bps.map(b => prog.instrs[b.ip].line)); print(out, echo ? line : null); paint(); return; }
    if (/^(r|run|start)$/.test(c)) { prevRegs = null; stdinFresh(); }
    if (/^(si|stepi|ni|nexti|s|n|step|next|c|cont|continue)$/.test(c) && !gdb.running) {
      // like pressing Step on a fresh program: start and stop at the first instruction
      gdb.start(); stdinFresh(); prevRegs = null;
      if (/^(c|cont|continue)$/.test(c)) { print(gdb.cont(true), echo ? 'run' : null); draw(); return; }
      print([{ t: 'info', s: 'Starting program (stopped before the first instruction of main).' }].concat(gdb.stopText('step')), echo ? 'starti' : null);
      draw(); return;
    }
    if (gdb.m) prevRegs = Array.from(gdb.m.regs);
    print(gdb.exec(line), echo ? line : null);
    draw();
  }
  const stdinFresh = () => { const v = stdinEl.value.replace(/\\n/g, '\n'); gdb.opts.stdin = v; if (gdb.m) gdb.m.stdin = v; };
  stdinEl.addEventListener('change', () => { store.set('stdin.' + (opts.key || 'play'), stdinEl.value); if (gdb) dirty = true; });

  function act(a) {
    if (a === 'reset') { gdb = null; dirty = true; curLine = 0; placeCur(); status.textContent = ''; draw(); return; }
    if (a === 'run') {
      if (!ensure()) return;
      log.innerHTML = '';
      cmd('run');
      return;
    }
    cmd(a === 'si' ? 'stepi' : a === 'ni' ? 'nexti' : 'continue');
  }
  $$('.sim-bar [data-act]', root).forEach(b => b.addEventListener('click', () => act(b.dataset.act)));

  $('.con-form', root).addEventListener('submit', e => {
    e.preventDefault();
    const v = conIn.value; conIn.value = '';
    const line = v.trim() || history[history.length - 1] || '';   // Enter repeats the last command, as in gdb
    if (!line) return;
    if (v.trim()) { history.push(line); }
    hpos = history.length;
    if (/^(h|help)$/.test(line)) { print(new GDB.Gdb(X.assemble('.text\nmain: ret')).exec('help'), line); return; }
    cmd(line);
  });
  conIn.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { if (hpos > 0) conIn.value = history[--hpos]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { if (hpos < history.length) conIn.value = history[++hpos] || ''; e.preventDefault(); }
  });
  $('.fmt', root).addEventListener('click', () => { signed = !signed; store.set('signed', signed); draw(); });

  function draw() {
    const m = gdb && gdb.m;
    $('.fmt', root).textContent = signed ? 'signed' : 'unsigned';
    // registers
    const regs = $('.regs', root);
    if (!m) {
      regs.innerHTML = '<p class="muted">Press Run or Step to start the program.</p>';
      $('.flags', root).innerHTML = ''; $('.stack', root).innerHTML = ''; $('.mem', root).innerHTML = ''; $('.out', root).textContent = '';
      $('.fpu-panel', root).hidden = true;
      return;
    }
    const subs = i => i < 4 ? `${'acdb'[i]}x ${hex(m.regs[i] & 0xffff)} · ${'acdb'[i]}h ${hex((m.regs[i] >>> 8) & 0xff)} · ${'acdb'[i]}l ${hex(m.regs[i] & 0xff)}` : `${X.R32[i].slice(1)} ${hex(m.regs[i] & 0xffff)}`;
    regs.innerHTML = X.R32.map((n, i) => {
      const v = m.regs[i], ch = prevRegs && prevRegs[i] !== v;
      return `<div class="reg${ch ? ' ch' : ''}" title="${esc(subs(i))}"><b>%${n}</b><code>${hex8(v)}</code><span>${signed ? v | 0 : v >>> 0}</span></div>`;
    }).join('') + `<div class="reg"><b>%eip</b><code>${hex8(m.eip)}</code><span>${esc(m.symbolize(m.eip) || '')}</span></div>`;
    const f = m.flags;
    $('.flags', root).innerHTML = [['CF', 'carry: unsigned overflow / borrow'], ['ZF', 'zero: result was 0'], ['SF', 'sign: result is negative (top bit 1)'], ['OF', 'overflow: signed result did not fit'], ['PF', 'parity: low byte has an even number of 1s'], ['DF', 'direction (string instructions)']]
      .map(([k, t]) => `<span class="flag${f[k] ? ' on' : ''}" title="${t}">${k} ${f[k]}</span>`).join('');
    // stack
    const esp = m.regs[4], ebp = m.regs[5], rows = [];
    for (let k = 0; k < 10; k++) {
      const a = (esp + 4 * k) >>> 0;
      if (a >= X.layout.STACK_TOP) break;
      let v; try { v = m.read(a, 4); } catch (e) { break; }
      const tag = [a === esp ? '← esp' : '', a === ebp ? '← ebp' : '', v === X.layout.LIBC_RET ? 'ret → libc' : m.p.byAddr.includes(v) ? 'ret → ' + m.symbolize(v) : ''].filter(Boolean).join(' ');
      rows.push(`<div class="srow${a === esp ? ' top' : ''}"><code>${hex(a)}</code><code>${hex8(v)}</code><span>${v | 0}</span><em>${esc(tag)}</em></div>`);
    }
    $('.stack', root).innerHTML = rows.join('');
    // memory: every data label
    const changed = new Set(); (m.memChanged || []).forEach(([a, n]) => { for (let k = 0; k < n; k++) changed.add(a + k); });
    const syms = [...m.p.symbols].filter(([, s]) => s.section !== 'text' && s.value !== null).sort((a, b) => a[1].value - b[1].value);
    $('.mem', root).innerHTML = syms.length ? syms.map(([name, sy], i) => {
      const next = syms[i + 1] ? syms[i + 1][1].value : sy.value + (sy.size || (sy.count && sy.type ? sy.count * (({ '.byte': 1, '.word': 2, '.short': 2, '.long': 4, '.int': 4, '.quad': 8, '.float': 4, '.single': 4, '.double': 8 })[sy.type] || 1) : 4));
      const len = Math.max(0, Math.min(next - sy.value, 64));
      let val, hot = false;
      for (let a = sy.value; a < sy.value + Math.max(len, 1); a++) if (changed.has(a)) hot = true;
      try {
        const t = sy.type || '';
        const w = { '.byte': 1, '.word': 2, '.short': 2, '.long': 4, '.int': 4 }[t];
        if (w) { const n = Math.max(1, Math.min(Math.floor(len / w), 16)), vs = []; for (let k = 0; k < n; k++) { const v = m.read(sy.value + k * w, w); vs.push(signed ? (w === 4 ? v | 0 : w === 2 ? (v << 16) >> 16 : (v << 24) >> 24) : v); } val = vs.join(', ') + (len / w > 16 ? ' …' : ''); }
        else if (t === '.float' || t === '.single') val = String(+m.readF32(sy.value).toPrecision(7));
        else if (t === '.double') val = String(m.readF64(sy.value));
        else if (t === '.ascii' || t === '.asciz' || t === '.string') { const bytes = m.readBytes(sy.value, len); val = '"' + bytes.map(b => b === 10 ? '\\n' : b === 0 ? '\\0' : b === 9 ? '\\t' : b >= 32 && b < 127 ? String.fromCharCode(b) : '\\x' + b.toString(16)).join('') + '"'; }
        else { const bytes = m.readBytes(sy.value, Math.min(len || 4, 16)); val = bytes.map(b => b.toString(16).padStart(2, '0')).join(' ') + (len > 16 ? ' …' : ''); }
      } catch (e) { val = '?'; }
      return `<div class="mrow${hot ? ' ch' : ''}"><b>${esc(name)}</b><code>${hex(sy.value)}</code><span>${esc(val)}</span></div>`;
    }).join('') : '<p class="muted">No variables.</p>';
    // fpu / sse, only when the program uses them
    const usesF = m.p.instrs.some(i => i.fpu), usesS = m.p.instrs.some(i => i.sse);
    $('.fpu-panel', root).hidden = !(usesF || usesS);
    if (usesF || usesS) {
      let h = '';
      if (usesF) for (let k = 0; k < 8; k++) { const used = m.fpu.used[(m.fpu.top + k) & 7]; if (used || k < 2) h += `<div class="reg"><b>st(${k})</b><span>${used ? +m.fst(k).toPrecision(10) : 'empty'}</span></div>`; }
      if (usesS) for (let k = 0; k < 8; k++) { const dv = m.xmm[k]; const fv = dv.getFloat32(0, true), dvv = dv.getFloat64(0, true); if (dv.getUint32(0, true) || dv.getUint32(4, true) || k < 2) h += `<div class="reg"><b>%xmm${k}</b><span>float ${+fv.toPrecision(7)} · double ${+dvv.toPrecision(12)}</span></div>`; }
      $('.fpu', root).innerHTML = h;
    }
    // output
    const out = $('.out', root);
    out.textContent = m.out + (m.stdoutBuf ? m.stdoutBuf : '');
    if (m.stdoutBuf && m.status !== 'exited') out.insertAdjacentHTML('beforeend', '<span class="buf" title="printf output waiting in the buffer: it appears at a newline or fflush"> ⟵ still in the printf buffer</span>');
    // status + current line
    const ins = m.current();
    if (m.status === 'exited') { status.textContent = `Exited with code ${m.exitCode}`; status.className = 'sim-status ok'; curLine = 0; }
    else if (m.status === 'fault') { status.textContent = `${m.fault.signal === 'LIMIT' ? 'Stopped' : m.fault.signal}: ${m.fault.msg}`; status.className = 'sim-status bad'; curLine = m.fault.line || 0; curKind = 'bad'; }
    else { status.textContent = ins ? `Paused before line ${ins.line}` : ''; status.className = 'sim-status'; curLine = ins ? ins.line : 0; curKind = ''; }
    placeCur();
    if (curLine) scrollToLine(curLine);
  }

  paint(); draw();
  print([{ t: 'info', s: 'Type gdb commands here (b main, run, stepi, i r, x/4dw &v …) or use the buttons above.' }]);
  if (opts.autorun) act('run');

  return {
    get code() { return ta.value; },
    set code(v) { ta.value = v; dirty = true; code = v; if (key) store.set(key, v); gdb = null; curLine = 0; paint(); draw(); },
    get stdin() { return stdinEl.value; },
    run: () => act('run'),
    exec: c => cmd(c),
    focus: () => ta.focus()
  };
}

/* ---------- checking code against tests ---------- */
const ELEM = { '.byte': 1, '.word': 2, '.short': 2, '.hword': 2, '.long': 4, '.int': 4, '.quad': 8 };
function runTest(code, t, at) {
  const p = X.assemble(code, { vars: t.vars || {} });
  if (!p.ok) return { ok: false, msg: `does not assemble: line ${p.errors[0].line}: ${p.errors[0].msg}` };
  const m = new X.Machine(p, { stdin: t.stdin || '', maxSteps: 3000000 });
  const e = t.expect || {}, fails = [];
  if (at && e.regs) {
    const sy = p.symbols.get(at);
    if (!sy || sy.instr === undefined) return { ok: false, msg: `the label ${at} must exist (the result is checked there)` };
    const r = m.ip === sy.instr ? 'break' : m.run(new Set([sy.instr]));
    if (r !== 'break') return { ok: false, msg: r === 'fault' ? `${m.fault.signal}: ${m.fault.msg}` : `the program ended without reaching ${at}` };
    Object.entries(e.regs).forEach(([reg, want]) => { const got = m.reg(reg); if ((got >>> 0) !== (want >>> 0)) fails.push(`%${reg} is ${got | 0} (${hex(got)}), expected ${want | 0}${(want >>> 0) > 9 ? ` (${hex(want)})` : ''}`); });
  }
  if (m.status !== 'exited' && m.status !== 'fault') m.run(new Set());
  if (m.status === 'fault') return { ok: false, msg: `${m.fault.signal === 'LIMIT' ? 'stopped' : m.fault.signal}: ${m.fault.msg}${m.fault.line ? ` (line ${m.fault.line})` : ''}` };
  if (!at && e.regs) Object.entries(e.regs).forEach(([reg, want]) => { const got = m.reg(reg); if ((got >>> 0) !== (want >>> 0)) fails.push(`%${reg} is ${got | 0}, expected ${want | 0}`); });
  if (e.mem) Object.entries(e.mem).forEach(([label, want]) => {
    const sy = p.symbols.get(label);
    if (!sy || sy.value === null) { fails.push(`no variable called ${label}`); return; }
    if (typeof want === 'string') {
      const got = m.readBytes(sy.value, want.length).map(b => String.fromCharCode(b)).join('');
      if (got !== want) fails.push(`${label} holds "${got.replace(/\n/g, '\\n')}", expected "${want.replace(/\n/g, '\\n')}"`);
      return;
    }
    const w = ELEM[sy.type] || 4, arr = [].concat(want);
    const got = arr.map((_, k) => m.read(sy.value + k * w, w));
    const norm = v => w === 4 ? v >>> 0 : (v & (w === 2 ? 0xffff : 0xff));
    if (arr.some((v, k) => norm(v) !== got[k])) {
      const sg = v => w === 4 ? v | 0 : w === 2 ? (v << 16) >> 16 : (v << 24) >> 24;
      fails.push(`${label} = ${got.map(sg).join(', ')}, expected ${arr.join(', ')}`);
    }
  });
  if (e.stdout !== undefined) {
    const clean = s => s.split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
    if (clean(m.out) !== clean(e.stdout)) fails.push(`printed ${JSON.stringify(m.out || '')}${m.notes.length ? ' (' + m.notes[0] + ')' : ''}, expected ${JSON.stringify(e.stdout)}`);
  }
  if (e.exit !== undefined && m.exitCode !== (e.exit & 255)) fails.push(`exit code ${m.exitCode}, expected ${e.exit}`);
  return { ok: !fails.length, msg: fails.join('; ') };
}

function testsHtml(results, tests) {
  return `<div class="tests">${results.map((r, k) => `<div class="t-row ${r.ok ? 'ok' : 'bad'}"><b>${r.ok ? '✓' : '✗'}</b><span>${esc(tests[k].name || 'test ' + (k + 1))}${tests[k].vars ? ` <code>${esc(Object.entries(tests[k].vars).map(([a, b]) => `${a} = ${[].concat(b).join(', ')}`).join('; '))}</code>` : ''}${tests[k].stdin ? ` <code>input: ${esc(JSON.stringify(tests[k].stdin))}</code>` : ''}</span>${r.ok ? '' : `<em>${esc(r.msg)}</em>`}</div>`).join('')}</div>`;
}

/* ---------- router ---------- */
let simCleanup = null;
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (simCleanup) { simCleanup(); simCleanup = null; }
  window.scrollTo(0, 0);
  switch (parts[0]) {
    case 'play': return play();
    case 'lesson': return lesson(parts[1]);
    case 'ex': return exercise(parts[1]);
    case 'test': return labTest(parts[1]);
    case 'drill': return drill();
    default: return hub();
  }
}
// Embedded (colocviu.html): only the widgets and helpers are used, the page has its own router.
const EMBED = !!window.LAB_EMBED;
if (!EMBED) window.addEventListener('hashchange', route);
if (!EMBED) document.addEventListener('click', e => {
  const b = e.target.closest('.run-snippet');
  if (!b) return;
  store.set('code.play', b.dataset.code);
  location.hash = '#/play';
});

/* ---------- hub ---------- */
const TOPICS = { data: 'Data and memory', arithmetic: 'Arithmetic', muldiv: 'Multiply and divide', logic: 'Logic and shifts', jumps: 'Comparisons and jumps', loops: 'Loops', arrays: 'Arrays', strings: 'Strings', syscalls: 'System calls', stack: 'The stack', procedures: 'Procedures', printf: 'printf and scanf', float: 'Floating point' };
function hub() {
  const done = store.get('done', {}), read = store.get('read', {}), best = store.get('testBest', {}), drills = store.get('drillStats', { ok: 0, n: 0 });
  const byTopic = {};
  EXS.forEach(e => { (byTopic[e.topic] || (byTopic[e.topic] = [])).push(e); });
  const exDone = EXS.filter(e => done[e.id]).length;
  app.innerHTML = `
  <section class="page">
    <header class="page-head">
      <h1>Assembly lab</h1>
      <p>x86 assembly, AT&amp;T syntax, 32-bit: what the lab and the lab tests use. Everything runs in this page: a simulator with registers, flags, the stack, memory and a gdb console, so you can practise on a phone too. On the real lab machine you build with <code>gcc -m32 prog.s -o prog</code> and debug with <code>gdb ./prog</code>.</p>
    </header>
    <div class="duo">
      <a class="feature" href="#/play"><h3>Simulator</h3><p>Write any program and step through it one instruction at a time. The gdb console understands <code>b</code>, <code>run</code>, <code>stepi</code>, <code>i r</code>, <code>x/4dw &amp;v</code> and the rest of what the test asks.</p><span>Open the simulator →</span></a>
      <a class="feature" href="#/drill"><h3>Tracing drills</h3><p>Endless short programs: work out a register's value at the end, the way lab-test questions ask, then see the trace instruction by instruction.</p><span>${drills.n ? `${drills.ok} / ${drills.n} right so far · ` : ''}Start →</span></a>
    </div>

    <h2 class="sec">Lessons <small>${LESSONS.filter(l => read[l.id]).length} / ${LESSONS.length} read</small></h2>
    <ol class="lessons">${LESSONS.map((l, i) => `<li><a href="#/lesson/${l.id}" class="${read[l.id] ? 'done' : ''}"><span class="lec-n">${String(i + 1).padStart(2, '0')}</span><span><b>${esc(l.title)}</b><small>${esc(l.blurb || '')}</small></span>${read[l.id] ? '<i>✓</i>' : ''}</a></li>`).join('')}</ol>

    <h2 class="sec">Lab tests <small>timed papers, checked automatically</small></h2>
    ${[['Practice tests', t => t.kind !== 'past'], ['Past lab tests, translated', t => t.kind === 'past' && !/^quiz/.test(t.id)], ['Short quizzes from past years (Google Forms)', t => /^quiz/.test(t.id)]].map(([h, f]) => TESTS.filter(f).length ? `<h3 class="topic">${h}</h3><div class="tlist">${TESTS.filter(f).map(t => `<a class="trow" href="#/test/${t.id}"><span class="tkind ${t.kind}">${t.kind === 'past' ? 'past' : 'practice'}</span><span><b>${esc(t.title)}</b><small>${t.questions.length} questions · ${t.total} points${t.minutes ? ` · ${t.minutes} min` : ''}</small></span>${best[t.id] != null ? `<em>best ${best[t.id]}%</em>` : '<em class="none">not taken</em>'}</a>`).join('')}</div>` : '').join('') || '<p class="muted">No lab tests yet.</p>'}

    <h2 class="sec">Exercises <small>${exDone} / ${EXS.length} solved</small></h2>
    ${Object.keys(TOPICS).filter(t => byTopic[t]).concat(Object.keys(byTopic).filter(t => !TOPICS[t])).map(t => `
      <h3 class="topic">${esc(TOPICS[t] || t)}</h3>
      <div class="exlist">${byTopic[t].map(e => `<a class="exrow${done[e.id] ? ' done' : ''}" href="#/ex/${e.id}"><span class="lvl l${e.level}" title="difficulty ${e.level} of 3">${'●'.repeat(e.level)}${'○'.repeat(3 - e.level)}</span><b>${esc(e.title)}</b>${done[e.id] ? '<i>✓</i>' : ''}</a>`).join('')}</div>`).join('')}
    <p class="muted foot">Your code and progress stay in this browser. The progress file on the Flashcards page carries them to another device.</p>
  </section>`;
}

/* ---------- playground ---------- */
function play() {
  app.innerHTML = `<section class="page wide"><header class="page-head row"><div><a class="back" href="#/">← Assembly lab</a><h1>Simulator</h1></div>
    <div class="examples"><select id="exPick" aria-label="Load an example"><option value="">Load an example…</option>${EXAMPLES.map((e, i) => `<option value="${i}">${esc(e.title)}</option>`).join('')}</select></div></header><div id="sim"></div></section>`;
  const sim = Sim($('#sim'), { key: 'play' });
  $('#exPick').onchange = e => { const ex = EXAMPLES[+e.target.value]; if (ex) { sim.code = ex.code; e.target.value = ''; } };
}

const EXAMPLES = [
  { title: 'Hello, world (write system call)', code: `.data\n    msg: .ascii "Hello, world!\\n"\n.text\n.global main\nmain:\n    movl $4, %eax        # write(\n    movl $1, %ebx        #   1 = stdout,\n    movl $msg, %ecx      #   address of the text,\n    movl $14, %edx       #   number of bytes)\n    int $0x80\n\n    movl $1, %eax        # exit(0)\n    xorl %ebx, %ebx\n    int $0x80\n` },
  { title: 'Sum of an array with loop', code: `.data\n    n: .long 5\n    v: .long 3, 8, -2, 10, 1\n    sum: .long 0\n.text\n.global main\nmain:\n    movl n, %ecx\n    lea v, %edi\n    xorl %eax, %eax\nadd_loop:\n    addl -4(%edi, %ecx, 4), %eax   # v[ecx-1]\n    loop add_loop\n    movl %eax, sum\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n` },
  { title: 'Little endian: reading parts of a long', code: `.data\n    x: .long 0x11223344\n.text\n.global main\nmain:\n    movl $0, %eax\n    movb x, %al          # lowest address = least significant byte: 0x44\n    movb x+3, %ah        # 0x11\n    movw x+1, %bx        # bytes 0x33, 0x22 -> 0x2233\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n` },
  { title: 'mul and div (edx:eax)', code: `.data\n    a: .long 100000\n    b: .long 70000\n.text\n.global main\nmain:\n    movl a, %eax\n    mull b               # edx:eax = 7 000 000 000 (does not fit in 32 bits)\n    movl $1000, %ebx\n    divl %ebx            # eax = quotient, edx = remainder\n    xorl %edx, %edx      # always clear edx before dividing a 32-bit number\n    movl $7, %ecx\n    divl %ecx\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n` },
  { title: 'Procedure with a stack frame', code: `.data\n    fmt: .asciz "max(%d, %d) = %d\\n"\n.text\n# int max(int a, int b)\nmax:\n    pushl %ebp\n    movl %esp, %ebp\n    movl 8(%ebp), %eax   # a\n    cmpl 12(%ebp), %eax  # compare with b\n    jge max_done\n    movl 12(%ebp), %eax\nmax_done:\n    popl %ebp\n    ret\n\n.global main\nmain:\n    pushl $42            # arguments go right to left\n    pushl $17\n    call max\n    addl $8, %esp        # the caller removes the arguments\n\n    pushl %eax\n    pushl $42\n    pushl $17\n    pushl $fmt\n    call printf\n    addl $16, %esp\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n` },
  { title: 'scanf and printf', code: `.data\n    n: .space 4\n    rd: .asciz "%d"\n    wr: .asciz "%d squared is %d\\n"\n.text\n.global main\nmain:\n    pushl $n             # scanf("%d", &n)\n    pushl $rd\n    call scanf\n    addl $8, %esp\n\n    movl n, %eax\n    imull %eax, %eax\n    pushl %eax\n    pushl n\n    pushl $wr\n    call printf\n    addl $12, %esp\n\n    pushl $0             # fflush(NULL) before exiting with int $0x80\n    call fflush\n    addl $4, %esp\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n` },
  { title: 'Floating point with the FPU and SSE', code: `.data\n    r: .float 2.5\n    pi: .float 3.14159\n    area: .float 0\n    fmt: .asciz "area = %f\\n"\n    tmp: .double 0\n.text\n.global main\nmain:\n    flds r               # st(0) = r\n    fmuls r              # st(0) = r * r\n    fmuls pi             # st(0) = pi * r * r\n    fstps area           # store as float and pop\n\n    movss area, %xmm0    # the same value through SSE\n    cvtss2sd %xmm0, %xmm0\n    movsd %xmm0, tmp     # printf wants a double (8 bytes)\n    pushl tmp+4\n    pushl tmp\n    pushl $fmt\n    call printf\n    addl $12, %esp\n    movl $0, %eax\n    ret\n` }
];

/* ---------- lessons ---------- */
function lesson(id) {
  const i = LESSONS.findIndex(l => l.id === id), l = LESSONS[i];
  if (!l) return hub();
  const read = store.get('read', {}); read[l.id] = 1; store.set('read', read);
  const prev = LESSONS[i - 1], next = LESSONS[i + 1];
  const [rd, rp] = (l.ref || '').split(/\s+/);
  app.innerHTML = `<section class="page narrow lesson">
    <a class="back" href="#/">← Assembly lab</a>
    <header class="page-head"><p class="eyebrow">Lesson ${i + 1} of ${LESSONS.length}</p><h1>${esc(l.title)}</h1>${l.blurb ? `<p>${inline(l.blurb)}</p>` : ''}</header>
    <div class="rich">${rich(l.body)}</div>
    ${rd ? `<p class="muted ref">In the lab handout: <a href="index.html#/doc/${rd}/${rp || 1}">${rd === 'lab1' ? 'Lab part 0x01' : rd === 'lab0' ? 'Lab part 0x00' : rd}, page ${rp || 1}</a></p>` : ''}
    ${EXS.some(e => e.lesson === l.id) ? `<h2 class="sec">Practise this</h2><div class="exlist">${EXS.filter(e => e.lesson === l.id).map(e => `<a class="exrow" href="#/ex/${e.id}"><span class="lvl">${'●'.repeat(e.level)}${'○'.repeat(3 - e.level)}</span><b>${esc(e.title)}</b></a>`).join('')}</div>` : ''}
    <nav class="pager">${prev ? `<a class="btn ghost" href="#/lesson/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#/lesson/${next.id}">${esc(next.title)} →</a>` : ''}</nav>
  </section>`;
}

/* ---------- exercises ---------- */
function exercise(id) {
  const i = EXS.findIndex(e => e.id === id), ex = EXS[i];
  if (!ex) return hub();
  const done = store.get('done', {});
  app.innerHTML = `<section class="page wide">
    <a class="back" href="#/">← Assembly lab</a>
    <header class="page-head"><p class="eyebrow">${esc(TOPICS[ex.topic] || ex.topic)} · difficulty ${ex.level} of 3${done[ex.id] ? ' · <b class="good">solved</b>' : ''}</p><h1>${esc(ex.title)}</h1></header>
    <div class="ex-task rich">${rich(ex.task, { runnable: false })}${ex.at ? `<p class="muted">The result is checked when the program reaches the label <code>${esc(ex.at)}</code>, so keep that label.</p>` : ''}</div>
    <div id="sim"></div>
    <div class="ex-actions">
      <button class="btn" id="check" type="button">Check my solution · ${ex.tests.length} tests</button>
      ${ex.hint ? '<button class="btn ghost" id="hint" type="button">Hint</button>' : ''}
      <button class="btn ghost" id="sol" type="button">Show a solution</button>
      <button class="btn ghost" id="restart" type="button">Start over</button>
      <span class="spacer"></span>
      ${EXS[i - 1] ? `<a class="btn ghost" href="#/ex/${EXS[i - 1].id}">←</a>` : ''}${EXS[i + 1] ? `<a class="btn ghost" href="#/ex/${EXS[i + 1].id}">Next →</a>` : ''}
    </div>
    <div id="result"></div>
  </section>`;
  const sim = Sim($('#sim'), { key: 'ex.' + ex.id, code: ex.starter, stdin: (ex.tests[0] && ex.tests[0].stdin) || '' });
  $('#check').onclick = () => {
    const results = ex.tests.map(t => runTest(sim.code, t, ex.at));
    const ok = results.every(r => r.ok);
    if (ok) { const d = store.get('done', {}); d[ex.id] = 1; store.set('done', d); }
    $('#result').innerHTML = `<div class="callout ${ok ? 'good' : 'bad'}"><div><strong>${ok ? 'All tests pass.' : `${results.filter(r => r.ok).length} of ${results.length} tests pass.`}</strong> ${ok ? 'Well done.' : 'Each test runs your program with different data in .data (or different input).'}</div>${ok && EXS[i + 1] ? `<a class="btn" href="#/ex/${EXS[i + 1].id}">Next exercise →</a>` : ''}</div>${testsHtml(results, ex.tests)}`;
  };
  if (ex.hint) $('#hint').onclick = () => { $('#result').innerHTML = `<div class="callout"><div><strong>Hint.</strong> ${inline(ex.hint)}</div></div>`; };
  $('#sol').onclick = () => {
    $('#result').innerHTML = `<h2 class="sec">A solution</h2><div class="code-block"><pre>${highlight(ex.solution)}</pre><button class="btn ghost small" id="loadSol" type="button">Load it into the editor</button></div>`;
    $('#loadSol').onclick = () => { if (confirm('Replace your code with the solution?')) sim.code = ex.solution; };
  };
  $('#restart').onclick = () => { if (confirm('Throw away your code and start from the given program?')) sim.code = ex.starter; };
}

/* ---------- lab tests ---------- */
function parseNum(s) {
  const t = String(s).trim().toLowerCase().replace(/[\s_]/g, '');
  if (!t) return null;
  let m;
  if ((m = /^(-)?0x([0-9a-f]+)$/.exec(t)) || (m = /^(-)?([0-9a-f]+)h$/.exec(t))) return (m[1] ? -1 : 1) * parseInt(m[2], 16);
  if ((m = /^(-)?0b([01]+)$/.exec(t)) || (m = /^(-)?([01]+)b$/.exec(t))) return (m[1] ? -1 : 1) * parseInt(m[2], 2);
  if (/^-?\d+$/.test(t)) return parseInt(t, 10);
  if (/^-?[0-9a-f]+$/.test(t)) return parseInt(t, 16);
  return null;
}
function sameValue(input, answer) {
  const a = parseNum(input), b = parseNum(answer);
  if (a !== null && b !== null) return (a >>> 0) === (b >>> 0) || a === b;
  const n = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/^"|"$/g, '');
  return n(input) === n(answer);
}

function labTest(id) {
  const t = TESTS.find(x => x.id === id);
  if (!t) return hub();
  const saved = store.get('test.' + t.id, { a: {}, started: null });
  app.innerHTML = `<section class="page wide test">
    <a class="back" href="#/">← Assembly lab</a>
    <header class="page-head row"><div><p class="eyebrow">${t.kind === 'past' ? 'Past lab test, translated' : 'Practice lab test'}</p><h1>${esc(t.title)}</h1>
      <p>${t.questions.length} questions · ${t.total} points${t.minutes ? ` · ${t.minutes} minutes` : ''}. Answers in any base are fine (<code>0x1a</code>, <code>26</code>) unless a question says otherwise. Code questions are run against tests.</p></div>
      <div class="timer" id="timer"></div></header>
    ${t.intro ? `<div class="rich">${rich(t.intro, { runnable: false })}</div>` : ''}
    <ol class="qs">${t.questions.map((q, k) => `<li class="tq" data-k="${k}"><div class="tq-h"><b>Exercise ${esc(q.id)}</b><span>${q.points} p</span></div><div class="rich">${rich(q.q, { runnable: false })}</div>
      ${q.code ? `<div class="code-block"><pre>${highlight(q.code)}</pre></div>` : ''}${q.gdb ? `<p class="gdbcmds">In gdb: <code>${esc(q.gdb)}</code></p>` : ''}
      <div class="tq-a"></div><div class="tq-r"></div></li>`).join('')}</ol>
    <div class="ex-actions"><button class="btn big" id="finish" type="button">Finish and check</button><button class="btn ghost" id="clear" type="button">Clear my answers</button></div>
    <div id="score"></div>
  </section>`;
  const sims = {};
  const save = () => store.set('test.' + t.id, saved);
  if (!saved.started) { saved.started = Date.now(); save(); }
  t.questions.forEach((q, k) => {
    const box = $(`.tq[data-k="${k}"] .tq-a`), a = saved.a[q.id];
    if (q.type === 'mc') box.innerHTML = `<div class="opts">${q.options.map((o, j) => `<label class="opt"><input type="radio" name="q${k}" value="${j}"${a === j ? ' checked' : ''}> <span>${inline(o)}</span></label>`).join('')}</div>`;
    else if (q.type === 'value') box.innerHTML = `<div class="fields">${q.fields.map((f, j) => `<label class="field"><span>${inline(f.label)}</span><input data-j="${j}" value="${esc((a || [])[j] || '')}" autocomplete="off" spellcheck="false"></label>`).join('')}</div>`;
    else if (q.type === 'text') box.innerHTML = `<textarea class="tans" rows="4" placeholder="Your answer">${esc(a || '')}</textarea>`;
    else if (q.type === 'code') { box.innerHTML = '<div class="tsim"></div>'; sims[k] = Sim($('.tsim', box), { key: 'test.' + t.id + '.' + q.id, code: q.starter || '.data\n.text\n.global main\nmain:\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n', stdin: (q.tests && q.tests[0] && q.tests[0].stdin) || '' }); }
    box.addEventListener('input', e => {
      if (q.type === 'mc') saved.a[q.id] = +e.target.value;
      else if (q.type === 'value') { const arr = saved.a[q.id] || []; arr[+e.target.dataset.j] = e.target.value; saved.a[q.id] = arr; }
      else if (q.type === 'text') saved.a[q.id] = e.target.value;
      save();
    });
  });
  const timer = $('#timer');
  const tick = () => {
    if (!t.minutes || !document.body.contains(timer)) return;
    const left = t.minutes * 60 - Math.floor((Date.now() - saved.started) / 1000);
    timer.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : 'time is up';
    timer.classList.toggle('late', left <= 0);
  };
  tick(); const iv = setInterval(tick, 1000);
  simCleanup = () => clearInterval(iv);
  $('#clear').onclick = () => { if (confirm('Clear all your answers and restart the timer?')) { store.del('test.' + t.id); t.questions.forEach(q => store.del('code.test.' + t.id + '.' + q.id)); labTest(id); } };
  $('#finish').onclick = () => {
    let got = 0, self = 0;
    t.questions.forEach((q, k) => {
      const r = $(`.tq[data-k="${k}"] .tq-r`), a = saved.a[q.id];
      let pts = 0, html = '';
      if (q.type === 'mc') {
        pts = a === q.answer ? q.points : 0;
        html = `<p class="${pts ? 'good' : 'bad'}">${pts ? 'Correct.' : `Correct answer: ${inline(q.options[q.answer])}`}</p>`;
      } else if (q.type === 'value') {
        const each = q.points / q.fields.length;
        html = '<div class="fres">' + q.fields.map((f, j) => {
          const ok = sameValue((a || [])[j] || '', f.answer);
          if (ok) pts += each;
          return `<span class="${ok ? 'good' : 'bad'}">${inline(f.label)}: ${ok ? '✓' : `✗ answer <code>${esc(f.answer)}</code>`}</span>`;
        }).join('') + '</div>';
      } else if (q.type === 'code') {
        const res = (q.tests || []).map(tt => runTest(sims[k].code, tt, q.at));
        const okN = res.filter(x => x.ok).length;
        pts = res.length ? q.points * okN / res.length : 0;
        html = testsHtml(res, q.tests) + `<details><summary>A solution</summary><div class="code-block"><pre>${highlight(q.solution || '')}</pre></div></details>`;
      } else {
        html = `<div class="model"><b>Model answer</b><div class="rich">${rich(q.answer, { runnable: false })}</div><p class="muted">Grade yourself: <select data-self="${k}"><option value="0">0</option><option value="0.5">half</option><option value="1">full</option></select> of ${q.points} p</p></div>`;
        self += 0;
      }
      if (q.explain) html += `<details${pts < q.points ? ' open' : ''}><summary>Explanation</summary><div class="rich">${rich(q.explain)}</div></details>`;
      r.innerHTML = html;
      r.dataset.pts = pts;
      got += pts;
    });
    const show = () => {
      let total = got;
      $$('[data-self]').forEach(s => { const q = t.questions[+s.dataset.self]; total += q.points * +s.value; });
      const p = Math.round(total / t.total * 100);
      const best = store.get('testBest', {}); if (best[t.id] == null || p > best[t.id]) { best[t.id] = p; store.set('testBest', best); }
      $('#score').innerHTML = `<div class="callout ${p >= 50 ? 'good' : 'bad'}"><div><strong>${Math.round(total * 100) / 100} of ${t.total} points (${p}%).</strong> Text answers count with the grade you give yourself.</div><a class="btn ghost" href="#/">Back to the lab</a></div>`;
    };
    $$('[data-self]').forEach(s => s.addEventListener('change', show));
    show();
    $('#score').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
}

/* ---------- tracing drills (generated) ---------- */
const DRILLS = [
  () => { // sub-registers
    const a = rnd(0, 0xffffffff) >>> 0, b = rnd(0, 255), c = rnd(0, 0xffff);
    const r = pick([['al', 'ah'], ['bl', 'bh'], ['cl', 'ch']]);
    const big = { al: 'eax', ah: 'eax', bl: 'ebx', bh: 'ebx', cl: 'ecx', ch: 'ecx' }[r[0]], w = big.slice(1);
    return { topic: 'Registers and sub-registers', reg: big, base: 'hex', body: `    movl $${hex(a)}, %${big}\n    movb $${b}, %${pick(r)}\n    movw $${hex(c)}, %${pick([w, w])}\n    movb $${hex(rnd(0, 255))}, %${pick(r)}` };
  },
  () => { // signed arithmetic
    const a = rnd(-50, 120), b = rnd(-90, 90);
    return { topic: 'add, sub, neg, inc', reg: 'eax', base: 'dec', body: `    movl $${a}, %eax\n    movl $${b}, %ebx\n    subl %ebx, %eax\n    ${pick(['negl %eax', 'incl %eax', 'addl %eax, %eax', 'decl %eax'])}\n    addl $${rnd(1, 30)}, %eax` };
  },
  () => { // mul / div
    const a = rnd(2, 70000), b = rnd(2, 90000), d = rnd(3, 999);
    return { topic: 'mul and div', reg: pick(['eax', 'edx']), base: 'dec', body: `    movl $${a}, %eax\n    movl $${b}, %ebx\n    mull %ebx\n    movl $${d}, %ecx\n    divl %ecx` };
  },
  () => { // logic and shifts
    const a = rnd(0, 0xffff), b = rnd(0, 0xff), s = rnd(1, 6);
    return { topic: 'Logic and shifts', reg: 'eax', base: 'hex', body: `    movl $${hex(a)}, %eax\n    ${pick(['andl', 'orl', 'xorl'])} $${hex(b)}, %eax\n    ${pick(['shll', 'shrl', 'sarl'])} $${s}, %eax\n    ${pick(['notl %eax', 'orl $1, %eax', 'xorl $0xff, %eax'])}` };
  },
  () => { // signed vs unsigned jumps
    const a = rnd(-20, 20), b = rnd(-20, 20), j = pick(['jg', 'jl', 'ja', 'jb', 'jge', 'jbe']);
    return { topic: 'Signed and unsigned jumps', reg: 'ecx', base: 'dec', body: `    movl $${a}, %eax\n    movl $${b}, %ebx\n    movl $1, %ecx\n    cmpl %ebx, %eax\n    ${j} et_yes\n    movl $2, %ecx\n    jmp et_exit\net_yes:\n    movl $3, %ecx` };
  },
  () => { // loop
    const n = rnd(2, 9), k = rnd(1, 5);
    return { topic: 'Loops with loop / ecx', reg: pick(['eax', 'ebx']), base: 'dec', body: `    movl $${n}, %ecx\n    xorl %eax, %eax\n    movl $${k}, %ebx\net_loop:\n    addl %ecx, %eax\n    ${pick(['incl %ebx', 'addl $2, %ebx', 'shll $1, %ebx'])}\n    loop et_loop` };
  },
  () => { // little endian
    const x = rnd(0, 0xffffffff) >>> 0, off = rnd(0, 2), src = pick(['b', 'w']);
    return { topic: 'Little endian', reg: 'eax', base: 'hex', data: `    x: .long ${hex(x)}`, body: `    movl $0, %eax\n    mov${src} x+${off}, %${src === 'b' ? 'al' : 'ax'}` };
  },
  () => { // arrays with .word / .long
    const vals = Array.from({ length: 6 }, () => rnd(1, 300)), type = pick(['.long', '.word']), i = rnd(0, 4);
    return { topic: 'Arrays and addressing', reg: 'edx', base: 'dec', data: `    v: ${type} ${vals.join(', ')}`, body: `    lea v, %edi\n    movl $${i}, %ecx\n    movl $0, %edx\n    mov${type === '.long' ? 'l' : 'w'} (%edi, %ecx, ${type === '.long' ? 4 : 2}), %${type === '.long' ? 'edx' : 'dx'}\n    ${pick(['addl $1, %edx', 'shll $1, %edx', 'nop'])}` };
  },
  () => { // stack
    const a = rnd(1, 40), b = rnd(1, 40), c = rnd(1, 40);
    return { topic: 'push and pop', reg: pick(['eax', 'ebx']), base: 'dec', body: `    pushl $${a}\n    pushl $${b}\n    pushl $${c}\n    popl %eax\n    popl %ebx\n    addl (%esp), %ebx\n    popl %ecx` };
  }
];

function drill() {
  const stats = store.get('drillStats', { ok: 0, n: 0 });
  let cur = null;
  app.innerHTML = `<section class="page narrow"><a class="back" href="#/">← Assembly lab</a>
    <header class="page-head"><h1>Tracing drills</h1><p>Work out the value on paper first, the way the lab test asks. Hexadecimal answers start with <code>0x</code>; decimal answers may be negative.</p><p class="muted" id="dstats"></p></header>
    <div id="drill"></div></section>`;
  const showStats = () => { $('#dstats').textContent = stats.n ? `${stats.ok} of ${stats.n} right` : ''; };
  const next = () => {
    const d = pick(DRILLS)();
    const code = `.data\n${d.data || ''}\n.text\n.global main\nmain:\n${d.body}\net_exit:\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n`.replace(/\n\n\.text/, '\n.text');
    const p = X.assemble(code);
    if (!p.ok) return next();
    const m = new X.Machine(p); const trace = [];
    const stop = p.symbols.get('et_exit').instr;
    while (m.ip !== stop) {
      const ins = m.current(); if (!ins) break;
      const before = Array.from(m.regs);
      if (!m.step()) break;
      trace.push({ ins, ch: X.R32.map((r, i) => before[i] !== m.regs[i] ? `%${r} = ${hex(m.regs[i])} (${m.regs[i] | 0})` : null).filter(Boolean).filter(s => !s.startsWith('%esp')).concat(m.regs[4] !== before[4] ? [`%esp ${m.regs[4] < before[4] ? '−' : '+'}= ${Math.abs(m.regs[4] - before[4])}`] : []) });
    }
    if (m.status === 'fault') return next();
    const v = m.reg(d.reg);
    cur = { d, code, answer: d.base === 'hex' ? hex(v) : String(v | 0), trace, flags: m.flagNames().filter(f => f !== 'IF') };
    $('#drill').innerHTML = `<div class="drill"><p class="eyebrow">${esc(d.topic)}</p>
      <div class="code-block"><pre>${highlight(code)}</pre></div>
      <form id="dform" class="dform"><label><span>Value of <code>%${d.reg}</code> at <code>et_exit</code> (${d.base === 'hex' ? 'in hex' : 'in decimal'})</span><input id="dans" autocomplete="off" spellcheck="false" autofocus></label><button class="btn" type="submit">Check</button><button class="btn ghost" type="button" id="dskip">Skip</button></form>
      <div id="dres"></div></div>`;
    $('#dans').focus();
    $('#dform').onsubmit = e => {
      e.preventDefault();
      if ($('#dres').dataset.done) { next(); return; }
      const ok = sameValue($('#dans').value, cur.answer) && (d.base !== 'dec' || parseNum($('#dans').value) === (v | 0) || parseNum($('#dans').value) === (v >>> 0));
      stats.n++; if (ok) stats.ok++; store.set('drillStats', stats); showStats();
      $('#dres').dataset.done = 1;
      $('#dres').innerHTML = `<div class="callout ${ok ? 'good' : 'bad'}"><div><strong>${ok ? 'Right.' : 'Not quite.'}</strong> %${d.reg} = <code>${esc(cur.answer)}</code>${d.base === 'hex' ? ` (${v | 0})` : ` (${hex(v)})`}. Flags at the end: ${cur.flags.join(' ') || 'none set'}.</div><button class="btn" type="button" id="dnext">Next drill →</button></div>
        <h3 class="topic">Trace</h3><div class="trace">${cur.trace.map(s => `<div><code>${esc(s.ins.text)}</code><span>${esc(s.ch.join(', ') || '(no register change)')}</span></div>`).join('')}</div>
        <button class="btn ghost small" id="dopen" type="button">Open in the simulator</button>`;
      $('#dnext').onclick = next; $('#dnext').focus();
      $('#dopen').onclick = () => { store.set('code.play', cur.code); location.hash = '#/play'; };
    };
    $('#dskip').onclick = next;
  };
  showStats(); next();
}

/* ---------- chrome ---------- */
if (!EMBED) $('#theme').addEventListener('click', () => {
  const r = document.documentElement;
  const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('csa.theme', JSON.stringify(r.dataset.theme)); } catch (e) { /* private mode */ }
});

window.ASM = { runTest, sameValue, Sim, rich, highlight, inline, esc, testsHtml };
if (!EMBED) route();
})();
