// Compares assets/x86.js with Unicorn results produced by fuzz.py.
const X = require('../../assets/x86.js');
const cases = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
const NAMES = ['eax', 'ecx', 'edx', 'ebx', 'esi', 'edi'];
let bad = 0, faults = 0;
const DEF = { alu: 0x8d5, incdec: 0x8d4, logic: 0x8c5, shift: 0x0c5, not: 0, mov: 0 };   // flag bits compared per last-instruction kind
cases.forEach((c, n) => {
  const src = '.text\nmain:\n' + NAMES.map(r => `movl $${c.init[r]}, %${r}`).join('\n') + `\npushl $${c.init.eflags}\npopfl\n` + c.lines.join('\n') + '\nret\n';
  const p = X.assemble(src);
  if (!p.ok) { bad++; console.log('ASM', n, p.errors, c.lines); return; }
  const m = new X.Machine(p);
  m.run(new Set());
  if (c.fault || m.fault) {
    faults++;
    if (!(c.fault && m.fault)) { bad++; console.log('FAULT MISMATCH', n, c.fault, m.fault, c.lines); }
    return;
  }
  const diffs = [];
  NAMES.forEach((r, i) => { const mine = m.regs[X.R32.indexOf(r)] >>> 0; if (mine !== c.out[r] >>> 0) diffs.push(`${r} mine=${mine.toString(16)} uc=${(c.out[r] >>> 0).toString(16)}`); });
  // flags: only bits defined for the last instruction, and only if no earlier instruction left undefined flags that matter
  let mask = DEF[c.last] || 0;
  if (c.last === 'shift') { const l = c.lines[c.lines.length - 1]; mask = /\$1,/.test(l) ? 0x8c5 : 0; }
  if (c.lines[c.lines.length - 1].startsWith('adc') || c.lines[c.lines.length - 1].startsWith('sbb')) { const prev = c.kinds[c.kinds.length - 2]; if (prev && !['alu', 'incdec', 'logic', 'not', 'mov'].includes(prev)) mask = 0; }
  const mf = m.eflags() & mask, uf = c.out.eflags & mask;
  if (mf !== uf) diffs.push(`flags mine=${mf.toString(16)} uc=${uf.toString(16)} (mask ${mask.toString(16)})`);
  if (diffs.length) { bad++; if (bad < 25) console.log('DIFF', n, diffs.join('; '), '\n   ', c.lines.join(' | '), JSON.stringify(c.init)); }
});
console.log(`${cases.length} cases, ${faults} faulted (both), ${bad} mismatches`);
