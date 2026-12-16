#!/usr/bin/env node
// Validate the practice exercises (format: tools/PRACTICE-GUIDE.md).
//   node tools/practice-check.js                      every data/practice-*.js (and checks index.html loads them all)
//   node tools/practice-check.js data/practice-x.js   only these files
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'data/slides.js'));
require(path.join(ROOT, 'data/practice-chapters.js'));
const X = require(path.join(ROOT, 'assets/x86.js')), RV = require(path.join(ROOT, 'assets/rv32.js'));
const docs = {}; window.CSA_DOCS.forEach(d => { docs[d.id] = d; });
const SETS = window.CSA_PRACTICE_SETS;

const all = fs.readdirSync(path.join(ROOT, 'data')).filter(f => /^practice-.*\.js$/.test(f) && f !== 'practice-chapters.js').map(f => 'data/' + f);
const files = process.argv.slice(2).length ? process.argv.slice(2) : all;
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);

if (!process.argv.slice(2).length) {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  all.concat(['data/practice-chapters.js']).forEach(f => { if (!html.includes(`src="${f}`)) bad('index.html', `does not load ${f}`); });
}

const seen = new Map();
for (const f of files) {
  window.CSA_PRACTICE = [];
  try { delete require.cache[require.resolve(path.resolve(ROOT, f))]; require(path.resolve(ROOT, f)); }
  catch (e) { bad(f, 'does not load: ' + e.message); continue; }
  for (const [i, x] of window.CSA_PRACTICE.entries()) {
    const w = `${f} #${i} ${x && x.id}`;
    if (!x || typeof x !== 'object') { bad(w, 'not an object'); continue; }
    if (typeof x.id !== 'string' || !x.id) bad(w, 'missing id');
    else if (seen.has(x.id)) bad(w, `duplicate id (also in ${seen.get(x.id)})`); else seen.set(x.id, f);
    const set = SETS[x.set];
    if (!set) { bad(w, `unknown set ${x.set}`); continue; }
    if (!set.chapters.some(c => c.id === x.ch)) bad(w, `unknown chapter ${x.ch} in set ${x.set}`);
    if (x.set === 'final' && x.id && !/^f-[a-z0-9-]+-o?\d+$/.test(x.id)) bad(w, 'final ids look like f-<ch>-<k> or f-<ch>-o<k>');
    if (x.set === 'coloc' && x.id && !/^c-[a-z0-9-]+-\d+$/.test(x.id)) bad(w, 'coloc ids look like c-<ch>-<k>');
    if (![1, 2, 3].includes(x.lvl)) bad(w, 'lvl must be 1, 2 or 3');
    for (const k of ['q', 'a', 'ans', 'topic']) if (typeof x[k] !== 'string' || !x[k].trim()) bad(w, `missing ${k}`);
    if (!Array.isArray(x.hints) || x.hints.length < 1 || x.hints.length > 3 || x.hints.some(h => typeof h !== 'string' || !h.trim())) bad(w, 'hints: 1 to 3 strings');
    if (x.orig && x.set !== 'final') bad(w, 'orig is only for the final set');
    if (x.orig && !/^s[0-5]$/.test(x.doc || '')) bad(w, 'an orig exercise must point to its seminar (doc s0..s5)');
    if (x.set === 'coloc' && (typeof x.like !== 'string' || !x.like.trim())) bad(w, 'coloc exercises need like');
    if (!docs[x.doc]) bad(w, `unknown doc ${x.doc}`);
    else if (!(Number.isInteger(x.p) && x.p >= 1 && x.p <= docs[x.doc].pages.length)) bad(w, `p must be 1..${docs[x.doc].pages.length} for ${x.doc}`);
    const known = ['id', 'set', 'ch', 'lvl', 'orig', 'doc', 'p', 'like', 'topic', 'q', 'hints', 'a', 'ans', 'run'];
    Object.keys(x).filter(k => !known.includes(k)).forEach(k => bad(w, `unknown field ${k}`));
    for (const k of ['q', 'a', ...(x.hints || []).map((_, j) => j)]) {
      const s = typeof k === 'number' ? x.hints[k] : x[k];
      if (typeof s === 'string' && (s.split('\n').filter(l => l.trim() === '```').length % 2)) bad(w, `${typeof k === 'number' ? 'hint ' + (k + 1) : k}: unclosed \`\`\` block`);
      if (typeof s === 'string' && /\\\(|\\\[|\$\$/.test(s)) bad(w, `${k}: looks like LaTeX, write plain text`);
    }
    if (x.run) {
      if (!['asm', 'rv'].includes(x.run.sim) || typeof x.run.code !== 'string') bad(w, 'run must be { sim: "asm" | "rv", code }');
      else {
        const p = x.run.sim === 'asm' ? X.assemble(x.run.code, {}) : RV.assemble(x.run.code, {});
        if (!p.ok) bad(w, 'run code does not assemble: ' + p.errors.map(e => `line ${e.line}: ${e.msg}`).join('; '));
      }
    }
  }
}

const n = seen.size;
if (problems.length) { problems.forEach(p => console.log(p)); console.log(`${problems.length} problem(s), ${n} exercises`); process.exit(1); }
console.log(`all good: ${n} exercises in ${files.length} file(s)`);
