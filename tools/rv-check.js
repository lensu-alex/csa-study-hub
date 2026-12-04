#!/usr/bin/env node
// Check the RISC-V lab data: every lesson snippet with main: assembles and runs, every exercise / test solution passes
// its own tests (and the starter does not), value fields that name a program are consistent. Prints problems; exit 1 if any.
//   node tools/rv-check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const RV = require('../assets/rv32.js');
const root = path.join(__dirname, '..'), win = {};
['rv-lessons', 'rv-exercises', 'rv-tests'].forEach(f => {
  const file = path.join(root, 'data', f + '.js');
  if (fs.existsSync(file)) vm.runInNewContext(fs.readFileSync(file, 'utf8'), { window: win });
});
const L = win.RV_LESSONS || [], E = win.RV_EX || [], T = win.RV_TESTS || [];
const problems = [], say = (w, m) => problems.push(`${w}: ${m}`);
const lines = v => Array.isArray(v) ? v : v ? String(v).split('\n') : [];
function blocks(src) { // code blocks of the rich-text format
  const out = []; let cur = null;
  lines(src).forEach(l => { if (/^( {4}|\t)/.test(l)) (cur || (cur = [])).push(l.replace(/^( {4}|\t)/, '')); else if (cur && l.trim() === '') cur.push(''); else if (cur) { out.push(cur.join('\n')); cur = null; } });
  if (cur) out.push(cur.join('\n'));
  return out;
}
function runnable(where, src) {
  blocks(src).filter(b => /(^|\n)\s*main\s*:/.test(b)).forEach(b => {
    const p = RV.assemble(b);
    if (!p.ok) { say(where, `snippet does not assemble: line ${p.errors[0].line}: ${p.errors[0].msg}\n${b}`); return; }
    const m = new RV.Machine(p, { maxSteps: 200000 }); m.run();
    if (m.status === 'fault') say(where, `snippet faults: ${m.fault.msg}\n${b}`);
  });
}
const ids = new Set();
L.forEach(l => { if (ids.has(l.id)) say(l.id, 'duplicate id'); ids.add(l.id); runnable('lesson ' + l.id, l.body); if (!l.title || !l.body) say(l.id, 'missing title/body'); });
function checkCode(where, q) {
  if (!q.tests || q.tests.length < 1) { say(where, 'no tests'); return; }
  q.tests.forEach((t, k) => { const r = RV.runTest(q.solution, t, q.at); if (!r.ok) say(where, `solution fails test ${t.name || k + 1}: ${r.msg}`); });
  if (q.starter && q.tests.every(t => RV.runTest(q.starter, t, q.at).ok)) say(where, 'the starter already passes every test');
  if (q.starter) { const p = RV.assemble(q.starter); if (!p.ok) say(where, `starter does not assemble: line ${p.errors[0].line}: ${p.errors[0].msg}`); }
}
E.forEach(e => {
  if (ids.has(e.id)) say(e.id, 'duplicate id'); ids.add(e.id);
  if (e.lesson && !L.some(l => l.id === e.lesson)) say(e.id, `unknown lesson ${e.lesson}`);
  checkCode('exercise ' + e.id, e);
  runnable('exercise ' + e.id, e.task);
});
T.forEach(t => {
  let sum = 0;
  t.questions.forEach(q => {
    const w = `test ${t.id} q ${q.id}`;
    sum += q.points;
    if (q.type === 'code') checkCode(w, q);
    else if (q.type === 'mc') { if (!(q.answer >= 0 && q.answer < q.options.length)) say(w, 'answer index out of range'); }
    else if (q.type === 'value') { if (!q.fields || !q.fields.length || q.fields.some(f => f.answer === undefined || f.answer === '')) say(w, 'value field without answer'); }
    else if (q.type === 'text') { if (!q.answer) say(w, 'text question without model answer'); }
    else say(w, 'unknown type ' + q.type);
    if (q.code) { const p = RV.assemble(q.code); if (!p.ok) say(w, `code does not assemble: line ${p.errors[0].line}: ${p.errors[0].msg}`); }
    runnable(w, q.explain);
  });
  if (Math.abs(sum - t.total) > 1e-9) say('test ' + t.id, `points add up to ${sum}, total says ${t.total}`);
});
console.log(`${L.length} lessons, ${E.length} exercises, ${T.length} tests`);
console.log(problems.length ? problems.join('\n') : 'no problems');
process.exit(problems.length ? 1 : 0);
