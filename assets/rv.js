/* RISC-V lab: simulator playground, lessons, exercises that check themselves, lab tests, encoder, pipeline tool and drills.
   Same layout as the x86 lab (asm.js); the simulator is assets/rv32.js. */
(() => {
'use strict';

const RV = window.RV;
const LESSONS = window.RV_LESSONS || [];
const EXS = window.RV_EX || [];
const TESTS = window.RV_TESTS || [];

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const app = $('#app');
const store = {
  get(k, d) { try { const v = localStorage.getItem('csa.rv.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('csa.rv.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  del(k) { try { localStorage.removeItem('csa.rv.' + k); } catch (e) { /* private mode */ } }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const emph = (s, b, i) => s.replace(/\*\*([^*]+)\*\*/g, b).replace(/\*([^*\s][^*]*)\*/g, i);
const inline = s => String(s).split('`').map((part, i) => i % 2 ? `<code>${esc(part)}</code>` : emph(esc(part), '<strong>$1</strong>', '<em>$1</em>')).join('');
const lines = v => Array.isArray(v) ? v : v ? String(v).split('\n') : [];
const hex = v => '0x' + (v >>> 0).toString(16);
const hex8 = v => '0x' + (v >>> 0).toString(16).padStart(8, '0');
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const ABI = RV.ABI;

// Rich text: "- " bullet, 4 spaces = code, "! " remember box, "## " heading, else paragraph. Code blocks with main: get a Run button.
function rich(src, { runnable = true } = {}) {
  let html = '', list = false, pre = null;
  const flush = () => {
    if (list) { html += '</ul>'; list = false; }
    if (pre) {
      while (pre.length && pre[pre.length - 1] === '') pre.pop();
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
  flush();
  return html;
}

/* ---------- syntax highlighting (RISC-V) ---------- */
const REG_RE = '(?:zero|ra|sp|gp|tp|fp|t[0-6]|s1[01]|s[0-9]|a[0-7]|x(?:3[01]|[12]?[0-9]))';
function highlight(code) {
  return code.split('\n').map(line => {
    let out = '', rest = line;
    const cm = /(#|\/\/).*$/.exec(rest.replace(/"(?:\\.|[^"\\])*"/g, m => ' '.repeat(m.length)));
    let comment = '';
    if (cm) { comment = rest.slice(cm.index); rest = rest.slice(0, cm.index); }
    const tok = new RegExp(`("(?:\\\\.|[^"\\\\])*")|('(?:\\\\.|[^\\\\])')|(%[a-z_]+)|(\\b${REG_RE}\\b)|(^\\s*[A-Za-z_.$][\\w.$]*:)|(^\\s*\\.[a-z_0-9]+|(?<=:\\s*)\\.[a-z_0-9]+)|(-?\\b0x[0-9a-fA-F]+\\b|-?\\b\\d+\\b)|(^\\s*[a-z][a-z.]*\\b|(?<=:\\s*)[a-z][a-z.]*\\b)`, 'g');
    let last = 0, m;
    while ((m = tok.exec(rest))) {
      out += esc(rest.slice(last, m.index));
      const cls = m[1] || m[2] ? 'h-str' : m[3] ? 'h-dir' : m[4] ? 'h-reg' : m[5] ? 'h-lab' : m[6] ? 'h-dir' : m[7] ? 'h-num' : 'h-op';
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
    n: .word 5
    v: .word 3, 8, -2, 10, 1
    msg: .asciz "sum = "
.text
.global main
main:                       # Ripes starts at the first instruction: keep main first
    la a1, v                # a1 = address of v
    lw a2, n                # a2 = n
    li a0, 0                # a0 = sum
loop:
    beqz a2, done
    lw t0, 0(a1)            # t0 = *a1
    add a0, a0, t0
    addi a1, a1, 4          # next element (4 bytes)
    addi a2, a2, -1
    j loop
done:
    mv s1, a0
    li a7, 4                # print string
    la a0, msg
    ecall
    li a7, 1                # print int
    mv a0, s1
    ecall
    li a7, 10               # exit
    ecall
`;

function Sim(root, opts = {}) {
  const key = opts.key ? 'code.' + opts.key : null;
  let code = (key && store.get(key, null)) || opts.code || DEFAULT_CODE;
  root.innerHTML = `
  <div class="sim">
    <div class="sim-left">
      <div class="sim-bar">
        <button class="btn small" data-act="run" type="button" title="Run from the start to the end or the next breakpoint (Ctrl+Enter)">▶ Run</button>
        <button class="btn ghost small" data-act="step" type="button" title="Execute one instruction (F10). Starts the program if needed.">Step</button>
        <button class="btn ghost small" data-act="back" type="button" title="Undo the last step">Step back</button>
        <button class="btn ghost small" data-act="cont" type="button" title="Run to the next breakpoint">Continue</button>
        <button class="btn ghost small" data-act="reset" type="button" title="Stop and go back to editing">Stop</button>
        <span class="sim-status" aria-live="polite"></span>
      </div>
      <div class="editor" spellcheck="false">
        <div class="gutter" aria-hidden="true"></div>
        <div class="ed-main">
          <div class="cur-line" hidden></div>
          <pre class="ed-hl" aria-hidden="true"></pre>
          <textarea class="ed-ta" wrap="off" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="RISC-V assembly code"></textarea>
        </div>
      </div>
      <p class="ed-hint">Click a line number to set a breakpoint. Tab indents. Ctrl+Enter runs, F10 steps. Like Ripes: .text at 0x0, .data at 0x10000000 (= gp), sp = 0x7ffffff0.</p>
      <div class="ed-errors" hidden></div>
      <section class="panel mc-panel"><h4>Machine code <small>what the assembler made of each line</small></h4><div class="mc"></div></section>
    </div>
    <div class="sim-right">
      <section class="panel"><h4>Registers <button class="linkish fmt" type="button">signed</button></h4><div class="regs rv-regs"></div></section>
      <section class="panel"><h4>Stack <small>top = sp</small></h4><div class="stack"></div></section>
      <section class="panel mem-panel"><h4>Memory <small>.data from gp = 0x10000000</small></h4><div class="mem"></div></section>
      <section class="panel io"><h4>Console <small>ecall output</small></h4><pre class="out"></pre>
        <label class="stdin-l">Input (for ecall 5 read int / 12 read char)<textarea class="stdin" rows="2" spellcheck="false"></textarea></label></section>
    </div>
  </div>`;

  const ta = $('.ed-ta', root), hl = $('.ed-hl', root), gut = $('.gutter', root), cur = $('.cur-line', root);
  const status = $('.sim-status', root), errBox = $('.ed-errors', root), stdinEl = $('.stdin', root);
  stdinEl.value = opts.stdin || store.get('stdin.' + (opts.key || 'play'), '');
  let prog = null, m = null, bpLines = new Set(), errLines = new Map(), dirty = true, signed = store.get('signed', true);
  let prevRegs = null, history = [];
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
    if (m) { m = null; curLine = 0; status.textContent = 'Edited: press Run or Step to start again.'; status.className = 'sim-status'; }
    paint(); draw();
  });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '    '); }
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); act('run'); }
    else if (e.key === 'Enter') {
      const before = ta.value.slice(0, ta.selectionStart), ind = /(^|\n)([ \t]*)[^\n]*$/.exec(before)[2];
      if (ind) { e.preventDefault(); document.execCommand('insertText', false, '\n' + ind); }
    }
  });
  root.addEventListener('keydown', e => { if (e.key === 'F10') { e.preventDefault(); act('step'); } });
  gut.addEventListener('click', e => {
    const b = e.target.closest('.ln'); if (!b) return;
    const l = +b.dataset.line;
    if (bpLines.has(l)) bpLines.delete(l); else bpLines.add(l);
    paint(); drawMc();
  });

  function assemble() {
    const p = RV.assemble(ta.value, { vars: opts.vars });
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

  // breakpoints: the first instruction generated by each marked line (or the next line with code)
  const bpAddrs = () => new Set([...bpLines].map(l => { const ins = prog.instrs.find(i => i.line >= l); return ins ? ins.addr : null; }).filter(a => a !== null));

  function start() {
    prog = assemble();
    if (!prog) { status.textContent = 'Fix the errors first.'; status.className = 'sim-status bad'; m = null; draw(); return false; }
    m = new RV.Machine(prog, { stdin: stdinEl.value.replace(/\\n/g, '\n') });
    dirty = false; prevRegs = null; history = [];
    return true;
  }
  const snapshot = () => ({ regs: Array.from(m.regs), pc: m.pc, out: m.out, stdin: m.stdin, status: m.status, steps: m.steps, pages: new Map([...m.pages].map(([k, v]) => [k, v.slice()])) });
  function act(a) {
    if (a === 'reset') { m = null; dirty = true; curLine = 0; placeCur(); status.textContent = ''; draw(); return; }
    if (a === 'back') {
      if (!m || !history.length) return;
      const s = history.pop();
      Object.assign(m, { pc: s.pc, out: s.out, stdin: s.stdin, status: s.status, steps: s.steps, pages: s.pages, fault: null, exitCode: null, memChanged: [] });
      m.regs.set(s.regs); prevRegs = history.length ? history[history.length - 1].regs : null;
      draw(); return;
    }
    if (a === 'run') { if (!start()) return; }
    else if (!m || dirty || m.status === 'exited' || m.status === 'fault' || m.status === 'returned') {
      if (!start()) return;
      if (a === 'step') { draw(); status.textContent = 'Started: paused before the first instruction. Step again to run it.'; return; }
    }
    prevRegs = Array.from(m.regs);
    if (a === 'step') {
      history.push(snapshot()); if (history.length > 500) history.shift();
      m.step(); if (m.status === 'running') m.status = 'paused';
    } else {
      history = [];
      m.run(bpAddrs());
    }
    draw();
  }
  $$('.sim-bar [data-act]', root).forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
  stdinEl.addEventListener('change', () => { store.set('stdin.' + (opts.key || 'play'), stdinEl.value); dirty = true; });
  $('.fmt', root).addEventListener('click', () => { signed = !signed; store.set('signed', signed); draw(); });

  function drawMc() {
    const p = m ? m.p : (() => { const q = RV.assemble(ta.value, { vars: opts.vars }); return q.ok ? q : null; })();
    const box = $('.mc', root);
    if (!p) { box.innerHTML = '<p class="muted">Fix the errors to see the machine code.</p>'; return; }
    if (!p.instrs.length) { box.innerHTML = '<p class="muted">No instructions yet.</p>'; return; }
    const labels = new Map(); p.symbols.forEach((sy, n) => { if (sy.section === 'text') labels.set(sy.value, (labels.get(sy.value) || []).concat(n)); });
    const bps = prog && m ? bpAddrs() : new Set();
    box.innerHTML = `<div class="mc-rows">${p.instrs.map(i => {
      const lab = labels.get(i.addr);
      return `${lab ? `<div class="mc-lab">${esc(lab.join(', '))}:</div>` : ''}<div class="mc-row${m && m.pc === i.addr && m.status !== 'exited' ? ' cur' : ''}${bps.has(i.addr) ? ' bp' : ''}" data-line="${i.line}"><code>${hex8(i.addr)}</code><code class="mc-w">${i.size === 2 ? '0x' + i.word.toString(16).padStart(4, '0') + '    ' : hex8(i.word)}</code><span>${esc(i.text)}</span><em>${i.part === 0 ? esc(i.src.length > 34 ? i.src.slice(0, 33) + '…' : i.src) : '↳'}</em></div>`;
    }).join('')}</div><p class="muted mc-foot">.text is ${p.size.text} bytes${p.instrs.some(i => i.size === 2) ? ' (with compressed instructions)' : ''} · .data ${p.size.data} bytes</p>`;
    const c = $('.mc-row.cur', box); if (c) { const bx = box.getBoundingClientRect(), cr = c.getBoundingClientRect(); if (cr.top < bx.top || cr.bottom > bx.bottom) box.scrollTop += cr.top - bx.top - 60; }
  }
  $('.mc', root).addEventListener('click', e => { const r = e.target.closest('.mc-row'); if (r) { scrollToLine(+r.dataset.line); } });

  function draw() {
    $('.fmt', root).textContent = signed ? 'signed' : 'unsigned';
    drawMc();
    const regs = $('.regs', root);
    if (!m) {
      regs.innerHTML = '<p class="muted">Press Run or Step to start the program.</p>';
      $('.stack', root).innerHTML = ''; $('.mem', root).innerHTML = ''; $('.out', root).textContent = '';
      curLine = 0; placeCur();
      return;
    }
    regs.innerHTML = ABI.map((n, i) => {
      const v = m.regs[i], ch = prevRegs && prevRegs[i] !== v;
      return `<div class="reg${ch ? ' ch' : ''}${v === 0 && !ch ? ' zero' : ''}" title="x${i}"><b>${n}<small>x${i}</small></b><code>${hex8(v)}</code><span>${signed ? v | 0 : v >>> 0}</span></div>`;
    }).join('') + `<div class="reg pc"><b>pc</b><code>${hex8(m.pc)}</code><span>${esc(m.symbolize(m.pc) || '')}</span></div>`;
    // stack: from sp up to the initial sp
    const sp = m.regs[2], fp = m.regs[8], rows = [];
    for (let k = 0; k < 12; k++) {
      const a = (sp + 4 * k) >>> 0;
      if (a >= RV.layout.SP0 || a < sp) break;
      const v = m.read(a, 4);
      const tag = [a === sp ? '← sp' : '', a === fp ? '← s0/fp' : '', m.p.byAddr.has(v) && v ? 'address in .text: ' + m.symbolize(v) : ''].filter(Boolean).join(' ');
      rows.push(`<div class="srow${a === sp ? ' top' : ''}"><code>${hex(a)}</code><code>${hex8(v)}</code><span>${v | 0}</span><em>${esc(tag)}</em></div>`);
    }
    $('.stack', root).innerHTML = rows.length ? rows.join('') : `<p class="muted">Empty (sp = ${hex(sp)}, its start value).</p>`;
    // memory: every data label, then a word dump from gp
    const changed = new Set(); (m.memChanged || []).forEach(([a, n]) => { for (let k = 0; k < n; k++) changed.add(a + k); });
    const syms = [...m.p.symbols].filter(([, s]) => s.section !== 'text').sort((a, b) => a[1].value - b[1].value);
    const W = { '.byte': 1, '.half': 2, '.short': 2, '.hword': 2, '.word': 4, '.long': 4, '.int': 4 };
    let h = syms.map(([name, sy]) => {
      const len = Math.max(1, Math.min(sy.size || 4, 64));
      let val, hot = false;
      for (let a = sy.value; a < sy.value + len; a++) if (changed.has(a)) hot = true;
      const w = W[sy.type];
      if (w) { const n = Math.max(1, Math.min(Math.floor(len / w), 16)), vs = []; for (let k = 0; k < n; k++) { const v = m.read(sy.value + k * w, w); vs.push(signed ? (w === 4 ? v | 0 : w === 2 ? (v << 16) >> 16 : (v << 24) >> 24) : v); } val = vs.join(', ') + (len / w > 16 ? ' …' : ''); }
      else if (/asci|string/.test(sy.type || '')) { const bytes = m.readBytes(sy.value, len); val = '"' + bytes.map(b => b === 10 ? '\\n' : b === 0 ? '\\0' : b === 9 ? '\\t' : b >= 32 && b < 127 ? String.fromCharCode(b) : '\\x' + b.toString(16)).join('') + '"'; }
      else { const bytes = m.readBytes(sy.value, Math.min(len, 16)); val = bytes.map(b => b.toString(16).padStart(2, '0')).join(' ') + (len > 16 ? ' …' : ''); }
      return `<div class="mrow${hot ? ' ch' : ''}"><b>${esc(name)}</b><code>${hex(sy.value)}</code><span>${esc(val)}</span></div>`;
    }).join('');
    const dataLen = Math.min(Math.max(m.p.size.data + m.p.size.bss, 16), 96);
    let dump = '';
    for (let off = 0; off < dataLen; off += 4) {
      const a = RV.layout.DATA + off, v = m.read(a, 4), hot = [0, 1, 2, 3].some(k => changed.has(a + k));
      dump += `<div class="drow${hot ? ' ch' : ''}"><code>${off}(gp)</code><code>${hex8(v)}</code><span>${signed ? v | 0 : v}</span></div>`;
    }
    $('.mem', root).innerHTML = (h || '') + `<details class="dump"${syms.length ? '' : ' open'}><summary>Words from gp</summary>${dump}</details>`;
    const out = $('.out', root);
    out.textContent = m.out;
    // status + current line
    const ins = m.current();
    if (m.status === 'exited') { status.textContent = `Finished${m.exitCode ? ` with exit code ${m.exitCode}` : ''} after ${m.steps} instructions`; status.className = 'sim-status ok'; curLine = 0; }
    else if (m.status === 'fault') { status.textContent = `${m.fault.signal === 'LIMIT' ? 'Stopped' : m.fault.signal}: ${m.fault.msg}`; status.className = 'sim-status bad'; curLine = m.fault.line || 0; curKind = 'bad'; }
    else { status.textContent = ins ? `Paused before line ${ins.line}${ins.parts > 1 ? ` (part ${ins.part + 1} of ${ins.parts})` : ''} · pc = ${hex(m.pc)}` : `pc = ${hex(m.pc)} (not one of your lines)`; status.className = 'sim-status'; curLine = ins ? ins.line : 0; curKind = ''; }
    if (m.notes.length && m.status === 'exited') status.title = m.notes.join('\n');
    placeCur();
    if (curLine) scrollToLine(curLine);
  }

  paint(); draw();
  if (opts.autorun) act('run');
  return {
    get code() { return ta.value; },
    set code(v) { ta.value = v; dirty = true; code = v; if (key) store.set(key, v); m = null; curLine = 0; paint(); draw(); },
    run: () => act('run'),
    focus: () => ta.focus()
  };
}

/* ---------- checking code against tests ---------- */
function testsHtml(results, tests) {
  const desc = t => [
    t.call ? `<code>${esc(t.call)}(${esc((t.args || []).join(', '))})</code>` : '',
    t.vars ? `<code>${esc(Object.entries(t.vars).map(([a, b]) => `${a} = ${[].concat(b).join(', ')}`).join('; '))}</code>` : '',
    t.stdin ? `<code>input: ${esc(JSON.stringify(t.stdin))}</code>` : ''
  ].filter(Boolean).join(' ');
  return `<div class="tests">${results.map((r, k) => `<div class="t-row ${r.ok ? 'ok' : 'bad'}"><b>${r.ok ? '✓' : '✗'}</b><span>${esc(tests[k].name || 'test ' + (k + 1))} ${desc(tests[k])}</span>${r.ok ? '' : `<em>${esc(r.msg)}</em>`}</div>`).join('')}</div>`;
}

/* ---------- router ---------- */
let cleanup = null;
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (cleanup) { cleanup(); cleanup = null; }
  window.scrollTo(0, 0);
  switch (parts[0]) {
    case 'play': return play();
    case 'lesson': return lesson(parts[1]);
    case 'ex': return exercise(parts[1]);
    case 'test': return labTest(parts[1]);
    case 'drill': return drill();
    case 'encode': return encoder();
    case 'pipeline': return pipeline();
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
const TOPICS = { data: 'Data and memory', arithmetic: 'Arithmetic', muldiv: 'Multiply and divide', logic: 'Logic and shifts', branches: 'Branches and jumps', loops: 'Loops', arrays: 'Arrays', strings: 'Strings', syscalls: 'System calls (ecall)', procedures: 'Procedures', stack: 'The stack', encoding: 'Instruction encoding' };
function hub() {
  const done = store.get('done', {}), read = store.get('read', {}), best = store.get('testBest', {}), drills = store.get('drillStats', { ok: 0, n: 0 });
  const byTopic = {};
  EXS.forEach(e => { (byTopic[e.topic] || (byTopic[e.topic] = [])).push(e); });
  app.innerHTML = `
  <section class="page">
    <header class="page-head">
      <h1>RISC-V lab</h1>
      <p>Lab part 0x02 (labs 9–11): RISC-V RV32I with the M and C extensions, as run in <a href="https://ripes.me/" target="_blank" rel="noopener">Ripes</a>. Everything here runs in the page: a simulator that encodes every instruction like the real thing, with the same memory layout as Ripes, plus an encoder, a pipeline diagram tool, lessons, exercises that check themselves and the RISC-V parts of the past lab tests.</p>
      <p class="muted">The lab handout: <a href="index.html#/doc/lab2/1">Lab part 0x02</a> · <a href="index.html#/doc/tut4/1">Tutoring 4: RISC-V</a> · the x86 part is in the <a href="asm.html">Assembly lab</a>.</p>
    </header>
    <div class="duo tri">
      <a class="feature" href="#/play"><h3>Simulator</h3><p>Write a program and step through it. Registers by ABI name, the stack, memory from gp, the console, and the machine code of every line.</p><span>Open the simulator →</span></a>
      <a class="feature" href="#/encode"><h3>Encoder</h3><p>Type an instruction to see its R/I/S/B/U/J fields and hex, or paste a hex word to decode it, as the test asks.</p><span>Open the encoder →</span></a>
      <a class="feature" href="#/pipeline"><h3>Pipeline</h3><p>Draw the 5-stage pipeline for a few instructions, with stalls or forwarding, and count the cycles.</p><span>Open the pipeline tool →</span></a>
      <a class="feature" href="#/drill"><h3>Drills</h3><p>Endless short questions like the test's: register values, auipc, encodings, pipeline cycles, CPI and cache mapping.</p><span>${drills.n ? `${drills.ok} / ${drills.n} right so far · ` : ''}Start →</span></a>
    </div>

    <h2 class="sec">Lessons <small>${LESSONS.filter(l => read[l.id]).length} / ${LESSONS.length} read</small></h2>
    ${LESSONS.length ? `<ol class="lessons">${LESSONS.map((l, i) => `<li><a href="#/lesson/${l.id}" class="${read[l.id] ? 'done' : ''}"><span class="lec-n">${String(i + 1).padStart(2, '0')}</span><span><b>${esc(l.title)}</b><small>${esc(l.blurb || '')}</small></span>${read[l.id] ? '<i>✓</i>' : ''}</a></li>`).join('')}</ol>` : '<p class="muted">No lessons yet.</p>'}

    <h2 class="sec">Lab tests <small>the RISC-V part (3 points), checked automatically</small></h2>
    ${[['Practice tests', t => t.kind !== 'past'], ['Past lab tests, translated', t => t.kind === 'past']].map(([h, f]) => TESTS.filter(f).length ? `<h3 class="topic">${h}</h3><div class="tlist">${TESTS.filter(f).map(t => `<a class="trow" href="#/test/${t.id}"><span class="tkind ${t.kind}">${t.kind === 'past' ? 'past' : 'practice'}</span><span><b>${esc(t.title)}</b><small>${t.questions.length} questions · ${t.total} points${t.minutes ? ` · ${t.minutes} min` : ''}</small></span>${best[t.id] != null ? `<em>best ${best[t.id]}%</em>` : '<em class="none">not taken</em>'}</a>`).join('')}</div>` : '').join('') || '<p class="muted">No lab tests yet.</p>'}

    <h2 class="sec">Exercises <small>${EXS.filter(e => done[e.id]).length} / ${EXS.length} solved</small></h2>
    ${Object.keys(TOPICS).filter(t => byTopic[t]).concat(Object.keys(byTopic).filter(t => !TOPICS[t])).map(t => `
      <h3 class="topic">${esc(TOPICS[t] || t)}</h3>
      <div class="exlist">${byTopic[t].map(e => `<a class="exrow${done[e.id] ? ' done' : ''}" href="#/ex/${e.id}"><span class="lvl l${e.level}" title="difficulty ${e.level} of 3">${'●'.repeat(e.level)}${'○'.repeat(3 - e.level)}</span><b>${esc(e.title)}</b>${done[e.id] ? '<i>✓</i>' : ''}</a>`).join('')}</div>`).join('') || '<p class="muted">No exercises yet.</p>'}
    <p class="muted foot">Your code and progress stay in this browser. The progress file on the Flashcards page carries them to another device.</p>
  </section>`;
}

/* ---------- playground ---------- */
const EXAMPLES = [
  { title: 'Sum of an array (from the handout, gp offsets)', code: `.data\n    n: .long 5\n    s: .long 0\n    v: .long 1, 2, 3, 4, 5\n.text\n.global main\nmain:\n    lw a0, 0(gp)        # load n into a0\n    addi a1, gp, 8      # a1 = address of v\n    li a2, 0            # a2 = running sum\n    li a3, 0            # a3 = index\nbegin:\n    bge a3, a0, final\n    slli a4, a3, 2      # a4 = 4 * index\n    add a4, a4, a1      # a4 = address of v[index]\n    lw a4, 0(a4)        # a4 = v[index]\n    add a2, a2, a4\n    addi a3, a3, 1\n    j begin\nfinal:\n    sw a2, 4(gp)        # s = sum\n    li a7, 93\n    li a0, 0\n    ecall\n` },
  { title: 'Compare two numbers and print a message', code: `.data\n    .long 6\n    .long 7\n    equal_msg: .asciz "The numbers are equal\\n"\n    different_msg: .asciz "The numbers are different\\n"\n.text\n.global main\nmain:\n    lw a0, 0(gp)\n    lw a1, 4(gp)\n    beq a0, a1, equal\n    li a7, 4\n    la a0, different_msg\n    ecall\n    j end\nequal:\n    li a7, 4\n    la a0, equal_msg\n    ecall\nend:\n    li a7, 93\n    li a0, 0\n    ecall\n` },
  { title: 'Four ways to reach a variable (%hi, %pcrel, la, gp)', code: `.data\n    a: .long 5\n.text\n.global main\nmain:\n    # Variant 1 (absolute)\n    lui a0, %hi(a)\n    lw a1, %lo(a)(a0)\n    # Variant 2 (PC-relative, using relocations)\nl0:\n    auipc a2, %pcrel_hi(a)\n    lw a3, %pcrel_lo(l0)(a2)\n    # Variant 3 (assembler shorthand: auipc + lw)\n    lw a4, a\n    # Variant 4 (relative to the global pointer)\n    lw a5, 0(gp)\n` },
  { title: 'Procedure with a stack frame', code: `.data\n    x: .long 3\n    y: .long 2\n    sum: .long 0\n    dif: .long 0\n.text\n.global main\nmain:\n    li s3, 10\n    lw a0, 0(gp)        # x\n    lw a1, 4(gp)        # y\n    addi a2, gp, 8      # &sum\n    call proc           # auipc ra + jalr: ra = return address\n    sw a0, 12(gp)       # dif = return value\n    li a7, 93\n    li a0, 0\n    ecall\n\n# int proc(int x, int y, int *sum): *sum = x + y, returns x - y\nproc:\n    addi sp, sp, -12\n    sw ra, 8(sp)\n    sw s0, 4(sp)\n    sw s3, 0(sp)        # we use s3, which is callee-saved\n    addi s0, sp, 12     # frame pointer = sp at entry\n    add s3, a0, a1\n    sw s3, 0(a2)\n    sub a0, a0, a1\n    lw s3, 0(sp)\n    lw s0, 4(sp)\n    lw ra, 8(sp)\n    addi sp, sp, 12\n    ret\n` },
  { title: 'Jumping into .data (a lab-test question)', code: `.data\n    x: .long 0x00f28293     # this word is the encoding of addi t0, t0, 15\n.text\n.global main\nmain:\n    la a0, x\n    jr a0               # run the bytes in .data as an instruction\n    li a7, 93\n    li a0, 0\n    ecall\n` },
  { title: 'auipc arithmetic (pc starts at 0)', code: `.text\n.global main\nmain:\n    auipc a0, 0x12345   # a0 = pc + (0x12345 << 12) = 0x12345000\n    srli a0, a0, 4      # 0x01234500\n    auipc a1, 0x10000   # pc is 8 now: a1 = 0x10000008\n    add a0, a0, a1      # 0x11234508\n` },
  { title: 'Print a number of each kind (ecall)', code: `.data\n    msg: .asciz "n = "\n.text\n.global main\nmain:\n    li a7, 4\n    la a0, msg\n    ecall\n    li a7, 1            # print int (signed)\n    li a0, -42\n    ecall\n    li a7, 11           # print char\n    li a0, '\\n'\n    ecall\n    li a7, 34           # print hex\n    li a0, -42\n    ecall\n    li a7, 11\n    li a0, '\\n'\n    ecall\n    li a7, 36           # print unsigned\n    li a0, -42\n    ecall\n    li a7, 10\n    ecall\n` },
  { title: 'Compressed instructions (RV32C)', code: `.data\n    v: .word 1, 2, 3, 4\n.text\n.global main\nmain:\n    la s0, v\n    c.li a0, 0          # 16-bit instructions: see the machine code panel\n    c.lw a1, 0(s0)\n    c.add a0, a1\n    c.lw a1, 4(s0)\n    c.add a0, a1\n    c.addi a0, 1\n    lw t0, 516(sp)      # offset too large: stays 32-bit\n` }
];
function play() {
  app.innerHTML = `<section class="page wide"><header class="page-head row"><div><a class="back" href="#/">← RISC-V lab</a><h1>Simulator</h1></div>
    <div class="examples"><select id="exPick" aria-label="Load an example"><option value="">Load an example…</option>${EXAMPLES.map((e, i) => `<option value="${i}">${esc(e.title)}</option>`).join('')}</select></div></header><div id="sim"></div></section>`;
  const sim = Sim($('#sim'), { key: 'play' });
  $('#exPick').onchange = e => { const ex = EXAMPLES[+e.target.value]; if (ex) { sim.code = ex.code; e.target.value = ''; } };
}

/* ---------- lessons ---------- */
function lesson(id) {
  const i = LESSONS.findIndex(l => l.id === id), l = LESSONS[i];
  if (!l) return hub();
  const read = store.get('read', {}); read[l.id] = 1; store.set('read', read);
  const prev = LESSONS[i - 1], next = LESSONS[i + 1];
  const [rd, rp] = (l.ref || '').split(/\s+/);
  app.innerHTML = `<section class="page narrow lesson">
    <a class="back" href="#/">← RISC-V lab</a>
    <header class="page-head"><p class="eyebrow">Lesson ${i + 1} of ${LESSONS.length}</p><h1>${esc(l.title)}</h1>${l.blurb ? `<p>${inline(l.blurb)}</p>` : ''}</header>
    <div class="rich">${rich(l.body)}</div>
    ${rd ? `<p class="muted ref">In the lab handout: <a href="index.html#/doc/${rd}/${rp || 1}">${rd === 'lab2' ? 'Lab part 0x02' : rd === 'tut4' ? 'Tutoring 4' : rd}, page ${rp || 1}</a></p>` : ''}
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
    <a class="back" href="#/">← RISC-V lab</a>
    <header class="page-head"><p class="eyebrow">${esc(TOPICS[ex.topic] || ex.topic)} · difficulty ${ex.level} of 3${done[ex.id] ? ' · <b class="good">solved</b>' : ''}</p><h1>${esc(ex.title)}</h1></header>
    <div class="ex-task rich">${rich(ex.task, { runnable: false })}${ex.at ? `<p class="muted">The result is checked when the program reaches the label <code>${esc(ex.at)}</code>, so keep that label.</p>` : ''}${ex.tests.some(t => t.call) ? '<p class="muted">The tests call your procedure directly with their own arguments and check that it returns with <code>ret</code> and restores s0–s11 and sp.</p>' : ''}</div>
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
    const results = ex.tests.map(t => RV.runTest(sim.code, t, ex.at));
    const ok = results.every(r => r.ok);
    if (ok) { const d = store.get('done', {}); d[ex.id] = 1; store.set('done', d); }
    $('#result').innerHTML = `<div class="callout ${ok ? 'good' : 'bad'}"><div><strong>${ok ? 'All tests pass.' : `${results.filter(r => r.ok).length} of ${results.length} tests pass.`}</strong> ${ok ? 'Well done.' : 'Each test runs your code with different data.'}</div>${ok && EXS[i + 1] ? `<a class="btn" href="#/ex/${EXS[i + 1].id}">Next exercise →</a>` : ''}</div>${testsHtml(results, ex.tests)}`;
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
  if ((m = /^(-)?0x([0-9a-f]+)$/.exec(t))) return (m[1] ? -1 : 1) * parseInt(m[2], 16);
  if ((m = /^(-)?0b([01]+)$/.exec(t))) return (m[1] ? -1 : 1) * parseInt(m[2], 2);
  if (/^-?\d+$/.test(t)) return parseInt(t, 10);
  if (/^-?\d*\.\d+$/.test(t)) return parseFloat(t);
  if (/^[0-9a-f]+$/.test(t) && /[a-f]/.test(t)) return parseInt(t, 16);
  return null;
}
function sameValue(input, answer, tol) {
  const a = parseNum(input), b = parseNum(answer);
  if (a !== null && b !== null) {
    if (!Number.isInteger(a) || !Number.isInteger(b)) return Math.abs(a - b) <= (tol || 0.006);
    return (a >>> 0) === (b >>> 0) || a === b;
  }
  const n = s => String(s).trim().toLowerCase().replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ').replace(/^"|"$/g, '');
  if (n(input) === n(answer)) return true;
  // an instruction answer: equal if it assembles to the same machine code
  const enc = s => { const p = RV.assemble('.text\n' + s); return p.ok && p.instrs.length ? p.instrs.map(i => i.word).join(',') : null; };
  const ea = enc(input), eb = enc(answer);
  return ea !== null && ea === eb;
}

function labTest(id) {
  const t = TESTS.find(x => x.id === id);
  if (!t) return hub();
  const saved = store.get('test.' + t.id, { a: {}, started: null });
  app.innerHTML = `<section class="page wide test">
    <a class="back" href="#/">← RISC-V lab</a>
    <header class="page-head row"><div><p class="eyebrow">${t.kind === 'past' ? 'Past lab test, translated' : 'Practice lab test'}</p><h1>${esc(t.title)}</h1>
      <p>${t.questions.length} questions · ${t.total} points${t.minutes ? ` · ${t.minutes} minutes` : ''}. Numbers in any base are fine (<code>0x1a</code>, <code>26</code>) unless a question says otherwise. Code questions are run against tests.</p></div>
      <div class="timer" id="timer"></div></header>
    ${t.intro ? `<div class="rich">${rich(t.intro, { runnable: false })}</div>` : ''}
    <ol class="qs">${t.questions.map((q, k) => `<li class="tq" data-k="${k}"><div class="tq-h"><b>Exercise ${esc(q.id)}</b><span>${q.points} p</span></div><div class="rich">${rich(q.q, { runnable: false })}</div>
      ${q.code ? `<div class="code-block">${lines(q.q).some(l => /^( {4}|\t)/.test(l)) ? '' : `<pre>${highlight(q.code)}</pre>`}<button class="btn ghost small run-snippet" type="button" data-code="${esc(q.code)}" title="Opens the simulator (try it after you answer)">Open in the simulator</button></div>` : ''}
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
    else if (q.type === 'text') box.innerHTML = `<textarea class="tans" rows="5" placeholder="Your answer">${esc(a || '')}</textarea>`;
    else if (q.type === 'code') { box.innerHTML = '<div class="tsim"></div>'; sims[k] = Sim($('.tsim', box), { key: 'test.' + t.id + '.' + q.id, code: q.starter || '.text\n.global main\nmain:\n\n', stdin: (q.tests && q.tests[0] && q.tests[0].stdin) || '' }); }
    box.addEventListener('input', e => {
      if (q.type === 'mc') saved.a[q.id] = +e.target.value;
      else if (q.type === 'value') { if (!e.target.dataset.j) return; const arr = saved.a[q.id] || []; arr[+e.target.dataset.j] = e.target.value; saved.a[q.id] = arr; }
      else if (q.type === 'text') saved.a[q.id] = e.target.value;
      else return;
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
  cleanup = () => clearInterval(iv);
  $('#clear').onclick = () => { if (confirm('Clear all your answers and restart the timer?')) { store.del('test.' + t.id); t.questions.forEach(q => store.del('code.test.' + t.id + '.' + q.id)); labTest(id); } };
  $('#finish').onclick = () => {
    let got = 0;
    t.questions.forEach((q, k) => {
      const r = $(`.tq[data-k="${k}"] .tq-r`), a = saved.a[q.id];
      let pts = 0, html = '';
      if (q.type === 'mc') {
        pts = a === q.answer ? q.points : 0;
        html = `<p class="${pts ? 'good' : 'bad'}">${pts ? 'Correct.' : `Correct answer: ${inline(q.options[q.answer])}`}</p>`;
      } else if (q.type === 'value') {
        const each = q.points / q.fields.length;
        html = '<div class="fres">' + q.fields.map((f, j) => {
          const ok = sameValue((a || [])[j] || '', f.answer, f.tol);
          if (ok) pts += each;
          return `<span class="${ok ? 'good' : 'bad'}">${inline(f.label)}: ${ok ? '✓' : `✗ answer <code>${esc(f.answer)}</code>`}</span>`;
        }).join('') + '</div>';
      } else if (q.type === 'code') {
        const res = (q.tests || []).map(tt => RV.runTest(sims[k].code, tt, q.at));
        const okN = res.filter(x => x.ok).length;
        pts = res.length ? q.points * okN / res.length : 0;
        html = testsHtml(res, q.tests) + `<details><summary>A solution</summary><div class="code-block"><pre>${highlight(q.solution || '')}</pre></div></details>`;
      } else {
        html = `<div class="model"><b>Model answer</b><div class="rich">${rich(q.answer, { runnable: false })}</div><p class="muted">Grade yourself: <select data-self="${k}"><option value="0">0</option><option value="0.5">half</option><option value="1">full</option></select> of ${q.points} p</p></div>`;
      }
      if (q.explain) html += `<details${pts < q.points ? ' open' : ''}><summary>Explanation</summary><div class="rich">${rich(q.explain)}</div></details>`;
      r.innerHTML = html;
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

/* ---------- encoder / decoder ---------- */
const OPCODES = { 0x33: 'OP (R-type ALU)', 0x13: 'OP-IMM (I-type ALU)', 0x03: 'LOAD', 0x23: 'STORE', 0x63: 'BRANCH', 0x6f: 'JAL', 0x67: 'JALR', 0x37: 'LUI', 0x17: 'AUIPC', 0x73: 'SYSTEM' };
function formatOf(d) {
  if (!d || d.c) return null;
  if (d.op === 'slli' || d.op === 'srli' || d.op === 'srai') return 'Ishift';
  return RV.FMT[d.op] || null;
}
// [hi, lo, label, kind] per format; kind picks the colour
const LAYOUT = {
  R: [[31, 25, 'funct7', 'f'], [24, 20, 'rs2', 'r'], [19, 15, 'rs1', 'r'], [14, 12, 'funct3', 'f'], [11, 7, 'rd', 'd'], [6, 0, 'opcode', 'o']],
  I: [[31, 20, 'imm[11:0]', 'i'], [19, 15, 'rs1', 'r'], [14, 12, 'funct3', 'f'], [11, 7, 'rd', 'd'], [6, 0, 'opcode', 'o']],
  Ishift: [[31, 25, 'funct7', 'f'], [24, 20, 'shamt', 'i'], [19, 15, 'rs1', 'r'], [14, 12, 'funct3', 'f'], [11, 7, 'rd', 'd'], [6, 0, 'opcode', 'o']],
  S: [[31, 25, 'imm[11:5]', 'i'], [24, 20, 'rs2', 'r'], [19, 15, 'rs1', 'r'], [14, 12, 'funct3', 'f'], [11, 7, 'imm[4:0]', 'i'], [6, 0, 'opcode', 'o']],
  B: [[31, 31, 'imm[12]', 'i'], [30, 25, 'imm[10:5]', 'i'], [24, 20, 'rs2', 'r'], [19, 15, 'rs1', 'r'], [14, 12, 'funct3', 'f'], [11, 8, 'imm[4:1]', 'i'], [7, 7, 'imm[11]', 'i'], [6, 0, 'opcode', 'o']],
  U: [[31, 12, 'imm[31:12]', 'i'], [11, 7, 'rd', 'd'], [6, 0, 'opcode', 'o']],
  J: [[31, 31, 'imm[20]', 'i'], [30, 21, 'imm[10:1]', 'i'], [20, 20, 'imm[11]', 'i'], [19, 12, 'imm[19:12]', 'i'], [11, 7, 'rd', 'd'], [6, 0, 'opcode', 'o']]
};
function fieldsHtml(w, d) {
  const f = formatOf(d);
  if (!f) return '';
  const bits = (hi, lo) => ((w >>> lo) & (2 ** (hi - lo + 1) - 1)) >>> 0;
  const regName = (lab, v) => lab === 'rd' || lab === 'rs1' || lab === 'rs2' ? ` = x${v} (${ABI[v]})` : '';
  return `<div class="encf">${LAYOUT[f].map(([hi, lo, lab, k]) => {
    const v = bits(hi, lo), b = v.toString(2).padStart(hi - lo + 1, '0');
    return `<div class="ef ef-${k}" style="flex:${hi - lo + 1}"><small>${hi === lo ? hi : `${hi}–${lo}`}</small><code>${b}</code><b>${esc(lab)}</b><span>${lab === 'opcode' ? hex(v) : (lab.startsWith('funct') ? hex(v) : v)}${regName(lab, v)}</span></div>`;
  }).join('')}</div>`;
}
function explainEncoding(w, d, pc) {
  const f = formatOf(d);
  const nib = w.toString(2).padStart(32, '0').replace(/(.{4})/g, '$1 ').trim();
  let imm = '';
  if (f === 'B') imm = `The B-type immediate is the offset in bytes from this instruction (${d.imm}); bit 0 is always 0 and is not stored. In 13 bits two's complement: <code>${((d.imm & 0x1fff) >>> 0).toString(2).padStart(13, '0')}</code>, scattered as imm[12] | imm[10:5] … imm[4:1] | imm[11].`;
  else if (f === 'J') imm = `The J-type immediate is the offset in bytes from this instruction (${d.imm}); in 21 bits: <code>${((d.imm & 0x1fffff) >>> 0).toString(2).padStart(21, '0')}</code>, stored as imm[20] | imm[10:1] | imm[11] | imm[19:12].`;
  else if (f === 'S') imm = `S-type splits the 12-bit offset ${d.imm} = <code>${((d.imm & 0xfff) >>> 0).toString(2).padStart(12, '0')}</code> into imm[11:5] (top) and imm[4:0] (where rd would be).`;
  else if (f === 'I') imm = `12-bit immediate ${d.imm} in two's complement: <code>${((d.imm & 0xfff) >>> 0).toString(2).padStart(12, '0')}</code>.`;
  else if (f === 'U') imm = `The 20-bit immediate goes to the upper bits: the register gets ${hex(d.imm)} &lt;&lt; 12 = ${hex(d.imm << 12)}${d.op === 'auipc' ? ' plus the pc' : ''}.`;
  return `<p>Format <b>${f === 'Ishift' ? 'I (shift: funct7 + shamt)' : f}</b> · opcode ${hex(w & 0x7f)} = ${esc(OPCODES[w & 0x7f] || '?')}. ${imm}</p>
    <p class="encbin"><span>binary</span><code>${nib}</code></p><p class="encbin"><span>hex</span><code>${hex8(w)}</code></p>`;
}
function encoder() {
  app.innerHTML = `<section class="page">
    <a class="back" href="#/">← RISC-V lab</a>
    <header class="page-head"><h1>Encoder and decoder</h1><p>Every RV32 instruction is 32 bits in one of six formats (compressed ones are 16). Type an instruction to see how it is built, or a hex word to see what it means. Branch and jump targets are offsets in bytes from the instruction itself (e.g. <code>beq t0, x0, -4</code>).</p></header>
    <div class="enc-in">
      <label class="field"><span>Instruction</span><input id="encIns" value="${esc(store.get('enc', 'add a0, a1, a2'))}" autocomplete="off" spellcheck="false"></label>
      <label class="field"><span>or a hex word to decode</span><input id="encHex" placeholder="0x00c58533" autocomplete="off" spellcheck="false"></label>
    </div>
    <div id="encOut" class="enc-out"></div>
    <h2 class="sec">Formats</h2>
    <div class="fmt-table">${Object.entries({ R: 'register–register: add, sub, and, or, xor, sll, srl, sra, slt, sltu, mul, div, rem', I: 'immediate, loads, jalr: addi, andi, ori, xori, slti, lw, lh, lb, lbu, lhu, jalr, ecall', S: 'stores: sw, sh, sb', B: 'branches: beq, bne, blt, bge, bltu, bgeu', U: 'upper immediate: lui, auipc', J: 'jump: jal' }).map(([f, t]) => `<div><b>${f}</b><div class="encf mini">${LAYOUT[f].map(([hi, lo, lab, k]) => `<div class="ef ef-${k}" style="flex:${hi - lo + 1}"><b>${esc(lab)}</b></div>`).join('')}</div><small>${esc(t)}</small></div>`).join('')}</div>
    <p class="muted foot">Opcodes: R 0110011 (0x33) · I-ALU 0010011 (0x13) · loads 0000011 (0x03) · S 0100011 (0x23) · B 1100011 (0x63) · jal 1101111 (0x6f) · jalr 1100111 (0x67) · lui 0110111 (0x37) · auipc 0010111 (0x17) · ecall 1110011 (0x73). All 32-bit instructions end in binary 11; compressed ones end in 00, 01 or 10.</p>
  </section>`;
  const out = $('#encOut');
  const showWord = (w, size, src) => {
    const d = size === 2 ? RV.decode16(w) : RV.decode32(w);
    if (!d) { out.innerHTML = `<div class="callout bad"><div>${hex(w)} is not a valid RV32IMC instruction${w === 0 ? ' (0 is reserved as illegal on purpose: running into zeroed memory stops at once)' : ''}.</div></div>`; return; }
    if (size === 2) { out.innerHTML = `<div class="enc-res"><p class="enc-ins"><code>${esc(RV.disasm(d))}</code> — a 16-bit compressed instruction, the same as <code>${esc(RV.disasm(Object.assign({}, d, { c: null })))}</code></p><p class="encbin"><span>binary</span><code>${w.toString(2).padStart(16, '0').replace(/(.{4})/g, '$1 ').trim()}</code></p><p class="encbin"><span>hex</span><code>0x${w.toString(16).padStart(4, '0')}</code></p><p class="muted">Low two bits ${(w & 3).toString(2).padStart(2, '0')} (not 11): the CPU knows it is 16 bits long.</p></div>`; return; }
    out.innerHTML = `<div class="enc-res"><p class="enc-ins"><code>${esc(RV.disasm(d))}</code>${src && src !== RV.disasm(d) ? ` <span class="muted">(you wrote <code>${esc(src)}</code>)</span>` : ''}</p>${fieldsHtml(w, d)}${explainEncoding(w, d)}</div>`;
  };
  const fromIns = () => {
    const s = $('#encIns').value.trim(); store.set('enc', s);
    if (!s) { out.innerHTML = ''; return; }
    const p = RV.assemble('.text\n' + s);
    if (!p.ok) { out.innerHTML = `<div class="callout bad"><div>${esc(p.errors[0].msg)}</div></div>`; return; }
    if (p.instrs.length > 1) {
      out.innerHTML = `<p>A pseudoinstruction: it becomes ${p.instrs.length} real instructions.</p>` + p.instrs.map(i => `<div class="enc-res"><p class="enc-ins"><code>${esc(i.text)}</code></p>${i.size === 4 ? fieldsHtml(i.word, i.d) : ''}<p class="encbin"><span>hex</span><code>${i.size === 2 ? '0x' + i.word.toString(16).padStart(4, '0') : hex8(i.word)}</code></p></div>`).join('');
      return;
    }
    const i = p.instrs[0];
    showWord(i.word, i.size, s);
  };
  $('#encIns').addEventListener('input', () => { $('#encHex').value = ''; fromIns(); });
  $('#encHex').addEventListener('input', () => {
    const v = $('#encHex').value.trim().toLowerCase().replace(/[\s_]/g, '');
    if (!v) { fromIns(); return; }
    const n = parseNum(/^0x|^0b/.test(v) ? v : '0x' + v);
    if (n === null) { out.innerHTML = '<div class="callout bad"><div>Write the word in hex (0x00c58533) or binary (0b…).</div></div>'; return; }
    const w = n >>> 0;
    showWord(w, (w & 3) !== 3 && w <= 0xffff ? 2 : 4);
  });
  fromIns();
}

/* ---------- pipeline ---------- */
// Read / written registers of a decoded instruction
function regsOf(d) {
  const o = d.op, reads = [], writes = [];
  if (['lui', 'auipc', 'jal'].includes(o)) { /* no sources */ }
  else if (RV.FMT[o] === 'R' || RV.FMT[o] === 'S' || RV.FMT[o] === 'B') reads.push(d.rs1, d.rs2);
  else if (o !== 'ecall' && o !== 'ebreak' && o !== 'fence') reads.push(d.rs1);
  if (o === 'ecall') reads.push(17, 10, 11, 12);
  if (!(RV.FMT[o] === 'S' || RV.FMT[o] === 'B') && d.rd) writes.push(d.rd);
  if (o === 'ecall') writes.push(10);
  return { reads: reads.filter(r => r), writes };
}
// mode 'stall': no forwarding, consumer ID >= producer WB. 'fwd': forwarding, only load-use stalls (EX >= load MEM + 1).
function schedule(instrs, mode) {
  const rows = [];
  instrs.forEach((ins, i) => {
    const d = ins.d, { reads, writes } = regsOf(d);
    const IF = i ? rows[i - 1].IF + 1 : 1;
    let ID = i ? rows[i - 1].ID + 1 : 2, why = [];
    reads.forEach(r => {
      for (let k = i - 1; k >= 0; k--) {
        if (!rows[k].writes.includes(r)) continue;
        const p = rows[k];
        const need = mode === 'stall' ? p.ID + 3 : (p.load ? p.ID + 2 : p.ID + 1);
        if (need > ID) { ID = need; }
        if (need >= (i ? rows[i - 1].ID + 1 : 2) && (mode === 'stall' || p.load)) why.push(`${ABI[r]} from #${k + 1}`);
        break;
      }
    });
    rows.push({ ins, IF, ID, EX: ID + 1, MEM: ID + 2, WB: ID + 3, writes, load: /^l[bhw]/.test(d.op), why, branch: RV.FMT[d.op] === 'B' || d.op === 'jal' || d.op === 'jalr' });
  });
  return rows;
}
function pipeline() {
  const saved = store.get('pipe', { code: 'lw t0, 4(gp)\nlw s1, 12(gp)\nadd t0, t0, s1\nsw t0, 0(gp)', mode: 'stall' });
  app.innerHTML = `<section class="page wide">
    <a class="back" href="#/">← RISC-V lab</a>
    <header class="page-head"><h1>5-stage pipeline</h1><p>IF fetch · ID decode and read registers · EX ALU · MEM data memory · WB write the register. A register written in WB can be read by ID in the same cycle (write in the first half, read in the second). Without hazards, n instructions take n + 4 cycles.</p></header>
    <div class="pipe-in">
      <label class="field grow"><span>Instructions (straight-line code; branches are drawn as not taken)</span><textarea id="pipeCode" rows="6" spellcheck="false">${esc(saved.code)}</textarea></label>
      <div class="pipe-modes" role="radiogroup" aria-label="Hazard handling">
        <label class="opt"><input type="radio" name="pm" value="stall"${saved.mode === 'stall' ? ' checked' : ''}> <span><b>Stalls only</b> (no forwarding): the next instruction waits in ID until the value is written back. What the test means by "hazards solved with stalls".</span></label>
        <label class="opt"><input type="radio" name="pm" value="fwd"${saved.mode === 'fwd' ? ' checked' : ''}> <span><b>Forwarding + hazard detection</b> (Ripes' "5-stage processor"): results go straight to EX; only a load followed by a use costs one stall.</span></label>
      </div>
    </div>
    <div id="pipeOut"></div>
  </section>`;
  const draw = () => {
    const code = $('#pipeCode').value, mode = $$('[name=pm]').find(r => r.checked).value;
    store.set('pipe', { code, mode });
    const p = RV.assemble('.text\n' + code);
    const out = $('#pipeOut');
    if (!p.ok) { out.innerHTML = `<div class="callout bad"><div>Line ${p.errors[0].line - 1}: ${esc(p.errors[0].msg)}</div></div>`; return; }
    if (!p.instrs.length) { out.innerHTML = ''; return; }
    const rows = schedule(p.instrs, mode), last = rows[rows.length - 1].WB, ideal = rows.length + 4;
    let h = `<div class="pipe-wrap"><table class="pipe"><thead><tr><th>#</th><th>instruction</th>${Array.from({ length: last }, (_, c) => `<th>${c + 1}</th>`).join('')}</tr></thead><tbody>`;
    rows.forEach((r, i) => {
      h += `<tr><td>${i + 1}</td><td><code>${esc(r.ins.text)}</code>${r.ins.parts > 1 ? ' <small class="muted">(from ' + esc(r.ins.src) + ')</small>' : ''}</td>`;
      for (let c = 1; c <= last; c++) {
        const st = c === r.IF ? 'IF' : c === r.ID ? 'ID' : c === r.EX ? 'EX' : c === r.MEM ? 'MEM' : c === r.WB ? 'WB' : c > r.IF && c < r.ID ? 'stall' : '';
        h += `<td class="${st ? 'st-' + st.toLowerCase() : ''}">${st === 'stall' ? '·' : st}</td>`;
      }
      h += '</tr>';
    });
    h += '</tbody></table></div>';
    const stalls = last - ideal;
    h += `<div class="callout"><div><strong>${last} cycles</strong> for ${rows.length} instruction${rows.length > 1 ? 's' : ''}: ${rows.length} + 4 = ${ideal} without hazards${stalls ? `, plus ${stalls} stall cycle${stalls > 1 ? 's' : ''}` : ''}. CPI here = ${last} / ${rows.length} = ${(last / rows.length).toFixed(2)}.</div></div>`;
    const deps = rows.map((r, i) => r.why.length ? `<li>#${i + 1} <code>${esc(r.ins.text)}</code> needs ${esc(r.why.join(', '))}: ${mode === 'stall' ? 'its ID waits for that WB' : 'the loaded value is ready only after MEM'}${r.ID - (i ? rows[i - 1].ID + 1 : 2) > 0 ? ` (${r.ID - (i ? rows[i - 1].ID + 1 : 2)} stall${r.ID - (i ? rows[i - 1].ID + 1 : 2) > 1 ? 's' : ''})` : ' (no stall needed: it is already late enough)'}.</li>` : '').join('');
    if (deps) h += `<h3 class="topic">Data hazards</h3><ul class="pipe-why">${deps}</ul>`;
    if (rows.some(r => r.branch)) h += '<p class="muted">Branches and jumps are drawn as not taken. A taken branch also flushes the instructions fetched after it (a control hazard).</p>';
    out.innerHTML = h;
  };
  $('#pipeCode').addEventListener('input', draw);
  $$('[name=pm]').forEach(r => r.addEventListener('change', draw));
  draw();
}

/* ---------- drills (generated) ---------- */
const R3 = ['t0', 't1', 't2', 'a0', 'a1', 'a2', 's1'];
const DRILLS = [
  () => { // arithmetic and logic trace
    const a = rnd(-200, 300), b = rnd(-100, 100), sh = rnd(1, 6);
    const body = [`li t0, ${a}`, `li t1, ${b}`, pick(['add', 'sub', 'xor', 'or', 'and']) + ' t2, t0, t1', `${pick(['slli', 'srli', 'srai'])} t2, t2, ${sh}`, pick(['addi t2, t2, ' + rnd(-20, 20), 'neg t2, t2', 'not t2, t2', 'slt t2, t2, t1', 'sltu t2, t2, t1'])];
    return { kind: 'trace', topic: 'Arithmetic, logic and shifts', reg: 't2', base: pick(['dec', 'hex']), body };
  },
  () => { // mul / div / rem
    const a = rnd(-500, 900), b = pick([rnd(2, 13), -rnd(2, 9), 0]);
    return { kind: 'trace', topic: 'mul, div, rem (M extension)', reg: pick(['a0', 'a1']), base: 'dec', body: [`li t0, ${a}`, `li t1, ${b}`, 'div a0, t0, t1', 'rem a1, t0, t1', pick(['mul a0, a0, t1', 'add a0, a0, a1', 'nop'])] };
  },
  () => { // auipc chains like the tests
    const u = rnd(0x10000, 0xfffff), s = rnd(1, 8) * 4 / 4, v = rnd(0, 0x1ffff);
    return { kind: 'trace', topic: 'auipc and the pc (pc starts at 0)', reg: 'a0', base: 'hex', body: [`auipc a0, ${hex(u)}`, `${pick(['srli', 'slli'])} a0, a0, ${s}`, `auipc a1, ${hex(v)}`, 'add a0, a0, a1'] };
  },
  () => { // auipc + branch
    const u = rnd(0x10000, 0xfffff), s = pick([4, 8]);
    return { kind: 'trace', topic: 'auipc and branches', reg: 'a0', base: 'hex', body: [`auipc a0, ${hex(u)}`, `auipc a1, ${hex(pick([u, u + 1, u]))}`, `${pick(['beq', 'bne', 'blt', 'bgeu'])} a0, a1, label`, `slli a0, a1, ${s}`, 'j final', 'label:', `srli a0, a1, ${s}`, 'final:'] };
  },
  () => { // lui / li expansions
    const v = rnd(-0x7fffffff, 0x7fffffff);
    return { kind: 'trace', topic: 'lui + addi (how li loads a 32-bit value)', reg: 't0', base: 'hex', body: [`lui t0, ${hex((v >>> 12) & 0xfffff)}`, `addi t0, t0, ${rnd(-2048, 2047)}`] };
  },
  () => { // loads: sign vs zero extension
    const w = rnd(0, 0xffffffff) >>> 0, off = rnd(0, 3), op = pick(['lb', 'lbu', 'lh', 'lhu']);
    const o = op.startsWith('lh') ? pick([0, 2]) : off;
    return { kind: 'trace', topic: 'Loads: little endian, sign vs zero extension', reg: 'a0', base: 'hex', data: [`x: .word ${hex(w)}`], body: ['la t0, x', `${op} a0, ${o}(t0)`] };
  },
  () => { // loop
    const n = rnd(2, 7), k = rnd(1, 4);
    return { kind: 'trace', topic: 'Loops with branches', reg: pick(['a0', 'a1']), base: 'dec', body: [`li t0, ${n}`, 'li a0, 0', `li a1, ${k}`, 'loop:', 'add a0, a0, t0', pick(['slli a1, a1, 1', 'addi a1, a1, 3', 'add a1, a1, a0']), 'addi t0, t0, -1', 'bnez t0, loop'] };
  },
  () => { // encode
    const r = () => pick(['zero', 'ra', 'sp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 't3', 's2']);
    const ins = pick([
      () => `${pick(['add', 'sub', 'and', 'or', 'xor', 'sll', 'slt', 'mul'])} ${r()}, ${r()}, ${r()}`,
      () => `${pick(['addi', 'andi', 'ori', 'xori'])} ${r()}, ${r()}, ${rnd(-2048, 2047)}`,
      () => `${pick(['lw', 'lb', 'lhu'])} ${r()}, ${rnd(-64, 64)}(${r()})`,
      () => `${pick(['sw', 'sb', 'sh'])} ${r()}, ${rnd(-64, 64)}(${r()})`,
      () => `${pick(['beq', 'bne', 'blt', 'bge'])} ${r()}, ${r()}, ${rnd(-32, 32) * 4}`,
      () => `${pick(['lui', 'auipc'])} ${r()}, ${hex(rnd(0, 0xfffff))}`,
      () => `jal ${pick(['ra', 'zero', 'a7'])}, ${rnd(-64, 64) * 4}`
    ])();
    const p = RV.assemble('.text\n' + ins);
    return { kind: 'encode', topic: 'Encode an instruction', ins: p.instrs[0].text, word: p.instrs[0].word, d: p.instrs[0].d };
  },
  () => { // decode
    const d = DRILLS[7]();
    return { kind: 'decode', topic: 'Decode a machine word', ins: d.ins, word: d.word, d: d.d };
  },
  () => { // pipeline cycles
    const regs = ['t0', 't1', 's1', 'a0', 'a1', 'a2'];
    const n = rnd(3, 5), lines = [];
    for (let i = 0; i < n; i++) {
      const prev = lines.length && Math.random() < 0.7 ? /^\S+ (\w+)/.exec(lines[lines.length - 1])[1] : pick(regs);
      lines.push(pick([
        () => `lw ${pick(regs)}, ${rnd(0, 8) * 4}(gp)`,
        () => `add ${pick(regs)}, ${prev}, ${pick(regs)}`,
        () => `addi ${pick(regs)}, ${prev}, ${rnd(1, 9)}`,
        () => `xor ${pick(regs)}, ${pick(regs)}, ${prev}`
      ])());
    }
    if (Math.random() < 0.6) lines.push(`sw ${/^\S+ (\w+)/.exec(lines[lines.length - 1])[1]}, ${rnd(0, 8) * 4}(gp)`);
    const mode = pick(['stall', 'stall', 'fwd']);
    const p = RV.assemble('.text\n' + lines.join('\n'));
    const rows = schedule(p.instrs, mode);
    return { kind: 'pipe', topic: 'Pipeline cycles', lines, mode, answer: rows[rows.length - 1].WB };
  },
  () => { // CPI / IPC
    const a = pick([20, 25, 30, 40, 50]), b = pick([20, 25, 30]), c = 100 - a - b;
    const ca = rnd(1, 4), cb = rnd(2, 6), cc = rnd(3, 10), extra = Math.random() < 0.4;
    const cpi = (a * ca + b * cb + c * (cc + (extra ? cb : 0))) / 100;
    return { kind: 'cpi', topic: 'CPI and IPC', text: `A 32-bit processor executes ${a}% arithmetic instructions (${ca} cycles each), ${b}% memory accesses (${cb} cycles each) and ${c}% floating-point instructions (${cc} cycles each${extra ? ', plus one extra memory access' : ''}).`, cpi, extra, parts: [[a, ca], [b, cb], [c, cc + (extra ? cb : 0)]] };
  },
  () => { // cache mapping
    const memBits = pick([16, 20, 22, 24, 32]), cacheKiB = pick([1, 2, 4, 8, 16]), blockB = pick([16, 32, 64, 128, 512]);
    const offBits = Math.log2(blockB), lines = cacheKiB * 1024 / blockB, idxBits = Math.log2(lines);
    const addr = rnd(0, 2 ** Math.min(memBits, 20) - 1);
    return { kind: 'cache', topic: 'Direct-mapped cache', memBits, cacheKiB, blockB, offBits, idxBits, lines, addr, blocks: 2 ** (memBits - offBits) };
  }
];

function traceProgram(d) {
  const code = `${d.data ? `.data\n${d.data.map(l => '    ' + l).join('\n')}\n` : ''}.text\n.global main\nmain:\n${d.body.map(l => /:$/.test(l) ? l : '    ' + l).join('\n')}\n`;
  const p = RV.assemble(code);
  if (!p.ok) return null;
  const m = new RV.Machine(p, { maxSteps: 10000 });
  const trace = [];
  while (m.status !== 'exited' && m.status !== 'fault' && trace.length < 200) {
    const ins = m.current(), before = Array.from(m.regs);
    if (!m.step() && m.status === 'fault') break;
    if (ins) trace.push({ ins, ch: ABI.map((r, i) => before[i] !== m.regs[i] ? `${r} = ${hex(m.regs[i])} (${m.regs[i] | 0})` : null).filter(Boolean) });
  }
  if (m.status === 'fault') return null;
  return { code, m, trace };
}

function drill() {
  const stats = store.get('drillStats', { ok: 0, n: 0 });
  app.innerHTML = `<section class="page narrow"><a class="back" href="#/">← RISC-V lab</a>
    <header class="page-head"><h1>Drills</h1><p>Work it out on paper first, the way the lab test asks. Hex answers start with <code>0x</code>; decimal answers may be negative; CPI to two decimals.</p><p class="muted" id="dstats"></p>
    <div class="dkinds">${['trace', 'encode', 'decode', 'pipe', 'cpi', 'cache'].map(k => `<label><input type="checkbox" value="${k}"${store.get('dk', ['trace', 'encode', 'decode', 'pipe', 'cpi', 'cache']).includes(k) ? ' checked' : ''}> ${{ trace: 'register values', encode: 'encode', decode: 'decode', pipe: 'pipeline', cpi: 'CPI / IPC', cache: 'cache' }[k]}</label>`).join('')}</div></header>
    <div id="drill"></div></section>`;
  const showStats = () => { $('#dstats').textContent = stats.n ? `${stats.ok} of ${stats.n} right` : ''; };
  $$('.dkinds input').forEach(c => c.addEventListener('change', () => { const on = $$('.dkinds input').filter(x => x.checked).map(x => x.value); store.set('dk', on.length ? on : ['trace']); next(); }));
  const next = () => {
    const kinds = store.get('dk', ['trace', 'encode', 'decode', 'pipe', 'cpi', 'cache']);
    let d;
    for (let k = 0; k < 50; k++) { d = pick(DRILLS)(); if (kinds.includes(d.kind)) break; }
    let qHtml = '', fields = [], explain = () => '';
    if (d.kind === 'trace') {
      const t = traceProgram(d);
      if (!t) return next();
      const v = t.m.reg(d.reg);
      qHtml = `<div class="code-block"><pre>${highlight(t.code)}</pre></div>`;
      fields = [{ label: `Value of <code>${d.reg}</code> at the end (${d.base === 'hex' ? 'in hex' : 'in decimal'})`, answer: d.base === 'hex' ? hex(v) : String(v | 0) }];
      explain = () => `<h3 class="topic">Trace</h3><div class="trace">${t.trace.map(s => `<div><code>${hex(s.ins.addr)}: ${esc(s.ins.text)}</code><span>${esc(s.ch.join(', ') || '(no register change)')}</span></div>`).join('')}</div><button class="btn ghost small" id="dopen" type="button">Open in the simulator</button>`;
      d.code = t.code;
    } else if (d.kind === 'encode') {
      qHtml = `<p>Write the machine code of <code>${esc(d.ins)}</code> in hex.</p>`;
      fields = [{ label: 'Encoding (hex)', answer: hex8(d.word) }];
      explain = () => fieldsHtml(d.word, d.d) + explainEncoding(d.word, d.d);
    } else if (d.kind === 'decode') {
      qHtml = `<p>Which instruction is encoded by <code>${hex8(d.word)}</code>? (Branch / jump offsets as numbers, e.g. <code>beq t0, zero, -8</code>.)</p>`;
      fields = [{ label: 'Instruction', answer: d.ins.replace(/ <0x[0-9a-f]+>$/, '') }];
      explain = () => fieldsHtml(d.word, d.d) + explainEncoding(d.word, d.d);
    } else if (d.kind === 'pipe') {
      qHtml = `<p>A 5-stage pipeline (IF, ID, EX, MEM, WB) ${d.mode === 'stall' ? 'resolves every data hazard with <b>stalls</b> (no forwarding)' : 'has <b>forwarding</b> and hazard detection'}. How many cycles does this take?</p><div class="code-block"><pre>${highlight(d.lines.join('\n'))}</pre></div>`;
      fields = [{ label: 'Cycles', answer: String(d.answer) }];
      explain = () => { store.set('pipe', { code: d.lines.join('\n'), mode: d.mode }); return `<p><a class="btn ghost small" href="#/pipeline">See the pipeline diagram →</a></p>`; };
    } else if (d.kind === 'cpi') {
      qHtml = `<p>${esc(d.text)} Compute the CPI and the IPC.</p>`;
      fields = [{ label: 'CPI', answer: d.cpi.toFixed(2), tol: 0.011 }, { label: 'IPC', answer: (1 / d.cpi).toFixed(3), tol: 0.006 }];
      explain = () => `<p>CPI = Σ frequency × cycles = ${d.parts.map(([f, c]) => `${f / 100} · ${c}`).join(' + ')} = <b>${+d.cpi.toFixed(4)}</b>${d.extra ? ' (the floating-point instruction also pays for its memory access)' : ''}. IPC = 1 / CPI ≈ <b>${(1 / d.cpi).toFixed(4)}</b>.</p>`;
    } else if (d.kind === 'cache') {
      const off = d.addr & (d.blockB - 1), idx = (d.addr >>> d.offBits) & (d.lines - 1), tag = Math.floor(d.addr / 2 ** (d.offBits + d.idxBits));
      qHtml = `<p>Main memory has 2<sup>${d.memBits}</sup> bytes, the cache ${d.cacheKiB} KiB, blocks of ${d.blockB} B, direct-mapped. Where does address <code>${hex(d.addr)}</code> go?</p>`;
      fields = [{ label: 'Blocks in memory', answer: String(d.blocks) }, { label: 'Cache lines', answer: String(d.lines) }, { label: 'Offset', answer: String(off) }, { label: 'Index (line)', answer: String(idx) }, { label: 'Tag', answer: String(tag) }];
      explain = () => `<p>Offset = log₂ ${d.blockB} = ${d.offBits} bits, index = log₂ ${d.lines} = ${d.idxBits} bits, the rest is the tag. Blocks in memory = 2<sup>${d.memBits}</sup> / ${d.blockB} = 2<sup>${d.memBits - d.offBits}</sup>; lines = ${d.cacheKiB} · 1024 / ${d.blockB} = ${d.lines}.</p><p>${hex(d.addr)} = <code>${d.addr.toString(2)}</code>: offset = last ${d.offBits} bits = ${off} (${hex(off)}), index = next ${d.idxBits} bits = ${idx} (${hex(idx)}), tag = the rest = ${tag} (${hex(tag)}).</p>`;
    }
    $('#drill').innerHTML = `<div class="drill"><p class="eyebrow">${esc(d.topic)}</p>${qHtml}
      <form id="dform" class="dform"><div class="fields">${fields.map((f, j) => `<label class="field"><span>${f.label}</span><input data-j="${j}" autocomplete="off" spellcheck="false"${j ? '' : ' autofocus'}></label>`).join('')}</div><button class="btn" type="submit">Check</button><button class="btn ghost" type="button" id="dskip">Skip</button></form>
      <div id="dres"></div></div>`;
    const first = $('#dform input'); if (first) first.focus();
    $('#dform').onsubmit = e => {
      e.preventDefault();
      if ($('#dres').dataset.done) { next(); return; }
      const res = fields.map((f, j) => sameValue($(`#dform input[data-j="${j}"]`).value, f.answer, f.tol));
      const ok = res.every(Boolean);
      stats.n++; if (ok) stats.ok++; store.set('drillStats', stats); showStats();
      $('#dres').dataset.done = 1;
      $('#dres').innerHTML = `<div class="callout ${ok ? 'good' : 'bad'}"><div><strong>${ok ? 'Right.' : 'Not quite.'}</strong> ${fields.map((f, j) => `${f.label.replace(/<[^>]+>/g, '')}: <code>${esc(f.answer)}</code>${res[j] ? ' ✓' : ''}`).join(' · ')}</div><button class="btn" type="button" id="dnext">Next →</button></div>${explain()}`;
      $('#dnext').onclick = next; $('#dnext').focus();
      const op = $('#dopen'); if (op) op.onclick = () => { store.set('code.play', d.code); location.hash = '#/play'; };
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

window.RVLAB = { sameValue, schedule, Sim, rich, highlight, inline, esc, testsHtml, runTest: RV.runTest };
if (!EMBED) route();
})();
