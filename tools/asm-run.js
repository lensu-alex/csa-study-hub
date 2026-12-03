#!/usr/bin/env node
// Run an AT&T x86 program in the site's simulator (assets/x86.js) from the command line.
//   node tools/asm-run.js prog.s [--stdin "5 3\n"] [--bp label] [--vars '{"n":4,"v":[1,2,3,4]}'] [--mem label:type:count]
// Prints assembler errors, or registers/flags/output at the breakpoint (or at the end).
const fs = require('fs'), X = require('../assets/x86.js');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const file = args[0], src = file === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(file, 'utf8');
const vars = opt('--vars') ? JSON.parse(opt('--vars')) : {};
const p = X.assemble(src, { vars });
if (!p.ok) { p.errors.forEach(e => console.log(`line ${e.line}: ${e.msg}`)); process.exit(1); }
const m = new X.Machine(p, { stdin: (opt('--stdin') || '').replace(/\\n/g, '\n') });
const bp = opt('--bp'), bps = new Set();
if (bp) { const sy = p.symbols.get(bp); if (!sy || sy.instr === undefined) { console.log('no such label in .text: ' + bp); process.exit(1); } bps.add(sy.instr); }
const r = m.run(bps);
console.log(r === 'break' ? `stopped at ${bp} (line ${m.current().line})` : r === 'exit' ? `exited with code ${m.exitCode}` : `FAULT ${m.fault.signal}: ${m.fault.msg} (line ${m.fault.line})`);
X.R32.forEach((n, i) => console.log(`${n.padEnd(4)} 0x${m.regs[i].toString(16).padStart(8, '0')}  ${m.regs[i]}  ${m.regs[i] | 0}`));
console.log('flags', m.flagNames().join(' '));
if (m.out) console.log('stdout: ' + JSON.stringify(m.out));
m.notes.forEach(n => console.log('note: ' + n));
(args.filter((a, i) => args[i - 1] === '--mem')).forEach(spec => {
  const [label, type = 'long', count = 1] = spec.split(':'), sz = { byte: 1, word: 2, long: 4 }[type], a = p.symbols.get(label).value;
  const vals = []; for (let k = 0; k < +count; k++) vals.push(m.read(a + k * sz, sz));
  console.log(`${label}: ${vals.join(', ')}`);
});
