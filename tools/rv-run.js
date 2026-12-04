#!/usr/bin/env node
// Run a RISC-V program in the site's simulator (assets/rv32.js) from the command line.
//   node tools/rv-run.js prog.s [--stdin "5\n"] [--bp label] [--vars '{"n":4,"v":[1,2,3,4]}'] [--mem label:word:count]
//   node tools/rv-run.js prog.s --call proc --args '["&v", 5]'     (call a procedure like the exercise tests do)
//   node tools/rv-run.js prog.s --json                            (machine code + final state, for tools/test/rvfuzz.py)
// Prints assembler errors, or registers/output at the breakpoint (or at the end).
const fs = require('fs'), RV = require('../assets/rv32.js');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const file = args[0], src = file === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(file, 'utf8');
const p = RV.assemble(src, { vars: opt('--vars') ? JSON.parse(opt('--vars')) : {} });
if (!p.ok) { p.errors.forEach(e => console.log(`line ${e.line}: ${e.msg}`)); process.exit(1); }
p.warnings.forEach(w => console.log(`warning, line ${w.line}: ${w.msg}`));
let m, r;
if (opt('--call')) {
  const c = RV.callProc(p, opt('--call'), JSON.parse(opt('--args') || '[]'), { stdin: (opt('--stdin') || '').replace(/\\n/g, '\n') });
  if (!c.m) { console.log(c.msg); process.exit(1); }
  m = c.m; r = c.result;
  console.log(r === 'return' ? `returned from ${opt('--call')}` : r === 'fault' ? `FAULT ${m.fault.signal}: ${m.fault.msg} (line ${m.fault.line})` : `did not return (${r})`);
  if (c.notPreserved.length) console.log('NOT PRESERVED (callee-saved): ' + c.notPreserved.join(', '));
} else {
  m = new RV.Machine(p, { stdin: (opt('--stdin') || '').replace(/\\n/g, '\n') });
  const bp = opt('--bp'), bps = new Set();
  if (bp) { const sy = p.symbols.get(bp); if (!sy || sy.section !== 'text') { console.log('no such label in .text: ' + bp); process.exit(1); } bps.add(sy.value); }
  r = m.run(bps);
  if (args.includes('--json')) {
    const text = []; for (let a = p.base.text; a < p.textEnd; a++) text.push(m.p.mem.get(a) || 0);
    const data = []; for (let a = p.base.data; a < p.base.data + p.size.data; a++) data.push(p.mem.get(a) || 0);
    console.log(JSON.stringify({ text, data, regs: Array.from(m.regs), status: m.status, pc: m.pc, mem: m.readBytes(p.base.data, p.size.data), dis: p.instrs.map(i => [i.addr, i.word, i.size, i.text]) }));
    process.exit(0);
  }
  console.log(r === 'break' ? `stopped at ${bp} (line ${m.current() ? m.current().line : '?'})` : r === 'exit' ? `exited with code ${m.exitCode}` : `FAULT ${m.fault.signal}: ${m.fault.msg} (line ${m.fault.line})`);
}
for (let i = 0; i < 32; i += 2) console.log([i, i + 1].map(k => `${(RV.ABI[k] + (k > 9 ? '' : ' ') + '/x' + k).padEnd(9)} 0x${m.regs[k].toString(16).padStart(8, '0')} ${String(m.regs[k] | 0).padStart(11)}`).join('    '));
console.log(`pc        0x${m.pc.toString(16).padStart(8, '0')}   instructions executed: ${m.steps}`);
if (m.out) console.log('output: ' + JSON.stringify(m.out));
m.notes.forEach(n => console.log('note: ' + n));
args.filter((a, i) => args[i - 1] === '--mem').forEach(spec => {
  const [label, type = 'word', count = 1] = spec.split(':'), sz = { byte: 1, half: 2, word: 4, long: 4 }[type], a = p.symbols.get(label).value;
  const vals = []; for (let k = 0; k < +count; k++) vals.push(m.read(a + k * sz, sz) | 0);
  console.log(`${label}: ${vals.join(', ')}`);
});
