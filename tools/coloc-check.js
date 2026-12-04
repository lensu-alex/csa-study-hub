#!/usr/bin/env node
// Check the colocviu page data: data/coloc.js (past papers composed from the x86 and RISC-V lab tests) and
// data/coloc-practice.js (generated full papers with inline questions). Every referenced question must exist, every
// code question's solution must pass its tests with the right simulator (lab: "asm" = x86, "rv" = RISC-V), the starter
// must not, and points must add up. Prints "no problems" or the list; exit 1 if any.
//   node tools/coloc-check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const noop = () => {};
const doc = { querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, documentElement: { dataset: {} } };
const ctx = { window: null, document: doc, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false }), console, location: { hash: '' } };
ctx.window = ctx; ctx.window.LAB_EMBED = true; ctx.addEventListener = noop;
vm.createContext(ctx);
['assets/x86.js', 'assets/gdb.js', 'assets/rv32.js', 'data/asm-tests.js', 'data/rv-tests.js', 'assets/asm.js', 'assets/rv.js', 'data/coloc.js', 'data/coloc-practice.js']
  .forEach(f => { const file = path.join(root, f); if (fs.existsSync(file)) vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: f }); });
const LAB = { asm: ctx.ASM, rv: ctx.RVLAB };
const TESTS = { asm: ctx.ASM_TESTS || [], rv: ctx.RV_TESTS || [] };
const ASM_ASSEMBLE = src => ctx.X86.assemble(src), RV_ASSEMBLE = src => ctx.RV.assemble(src);
const problems = [], say = (w, m) => problems.push(`${w}: ${m}`);

function checkQuestion(w, q, lab) {
  if (!LAB[lab]) { say(w, `unknown lab "${lab}" (asm or rv)`); return 0; }
  if (!(q.points > 0)) say(w, 'no points');
  if (q.type === 'code') {
    if (!q.tests || !q.tests.length) say(w, 'code question without tests');
    else {
      q.tests.forEach((t, k) => { const r = LAB[lab].runTest(q.solution || '', t, q.at); if (!r.ok) say(w, `solution fails test ${t.name || k + 1}: ${r.msg}`); });
      if (q.starter && q.tests.every(t => LAB[lab].runTest(q.starter, t, q.at).ok)) say(w, 'starter already passes all tests');
    }
  } else if (q.type === 'mc') { if (!(q.answer >= 0 && q.answer < (q.options || []).length)) say(w, 'mc answer index out of range'); }
  else if (q.type === 'value') { if (!q.fields || !q.fields.length || q.fields.some(f => f.answer === undefined || f.answer === '')) say(w, 'value field without answer'); }
  else if (q.type === 'text') { if (!q.answer || !q.answer.length) say(w, 'text question without model answer'); }
  else say(w, `unknown type ${q.type}`);
  if (q.code) { const p = (lab === 'asm' ? ASM_ASSEMBLE : RV_ASSEMBLE)(q.code); if (!p.ok) say(w, `code does not assemble: line ${p.errors[0].line}: ${p.errors[0].msg}`); }
  // x86 value fields that name a register are checked by running the program (as asm.js does for drills)
  if (lab === 'asm' && q.type === 'value' && q.code) q.fields.forEach(f => {
    if (!f.reg) return;
    const p = ctx.X86.assemble(q.code); if (!p.ok) return;
    const m = new ctx.X86.Machine(p, {});
    if (f.at) { const sy = p.symbols.get(f.at); if (!sy) { say(w, `field ${f.label}: no label ${f.at}`); return; } if (m.ip !== sy.instr) m.run(new Set([sy.instr])); }
    else m.run(new Set());
    for (let k = 0; k < (f.step || 0); k++) m.step();
    const got = m.reg(f.reg), want = String(f.answer).trim();
    const n = /^-?0x/i.test(want) ? parseInt(want, 16) : parseInt(want, 10);
    if (!Number.isNaN(n) && (got >>> 0) !== (n >>> 0)) say(w, `field ${f.label}: simulator gives ${got | 0} (0x${(got >>> 0).toString(16)}), answer says ${want}`);
  });
  return q.points || 0;
}

const ids = new Set();
function checkPaper(p, kind) {
  const w0 = `${kind} ${p.id}`;
  if (ids.has(p.id)) say(w0, 'duplicate id'); ids.add(p.id);
  if (!p.parts || !p.parts.length) { say(w0, 'no parts'); return; }
  let sum = 0;
  p.parts.forEach((part, pi) => {
    (part.items || []).forEach(it => {
      const t = TESTS[it.lab] && TESTS[it.lab].find(x => x.id === it.test);
      if (!t) { say(w0, `part ${pi + 1}: no ${it.lab} test ${it.test}`); return; }
      const qs = it.q ? [].concat(it.q).map(id => t.questions.find(q => q.id === id) || (say(w0, `no question ${id} in ${it.test}`), null)).filter(Boolean) : t.questions;
      qs.forEach(q => { sum += q.points; });
    });
    (part.questions || []).forEach((q, k) => { sum += checkQuestion(`${w0} part ${pi + 1} q ${q.id || k + 1}`, q, q.lab || part.lab); });
  });
  if (p.total !== undefined && Math.abs(sum - p.total) > 1e-9) say(w0, `points add up to ${sum}, total says ${p.total}`);
}
(ctx.COLOC || []).forEach(p => checkPaper(p, 'past'));
(ctx.COLOC_PRACTICE || []).forEach(p => checkPaper(p, 'practice'));
console.log(`${(ctx.COLOC || []).length} past papers, ${(ctx.COLOC_PRACTICE || []).length} practice papers`);
console.log(problems.length ? problems.join('\n') : 'no problems');
process.exit(problems.length ? 1 : 0);
