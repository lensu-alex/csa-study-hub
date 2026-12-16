/* Colocviu (final lab assessment): whole papers, x86 + RISC-V + general parts in the original order, one timer.
   Past papers (data/coloc.js) point at questions of the x86 and RISC-V lab tests; practice papers
   (data/coloc-practice.js) carry their own questions. Question widgets and grading come from asm.js and rv.js. */
(() => {
'use strict';

const LAB = { asm: window.ASM, rv: window.RVLAB };
const TESTS = { asm: window.ASM_TESTS || [], rv: window.RV_TESTS || [] };
const PAST = window.COLOC || [], PRACTICE = window.COLOC_PRACTICE || [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const app = $('#app');
const store = {
  get(k, d) { try { const v = localStorage.getItem('csa.coloc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('csa.coloc.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  del(k) { try { localStorage.removeItem('csa.coloc.' + k); } catch (e) { /* private mode */ } }
};
const esc = LAB.asm.esc, inline = LAB.asm.inline;
// the question text already shows the program (4-space lines): do not print q.code a second time
const hasCode = v => (Array.isArray(v) ? v : String(v || '').split('\n')).some(l => /^( {4}|\t)/.test(l));
const round = x => Math.round(x * 100) / 100;

// A paper as parts of { lab, q } (questions resolved from the lab tests when the paper only points at them)
function resolve(p) {
  return p.parts.map(part => {
    const qs = [];
    (part.items || []).forEach(it => {
      const t = TESTS[it.lab].find(x => x.id === it.test);
      if (!t) return;
      (it.q ? [].concat(it.q).map(id => t.questions.find(q => q.id === id)).filter(Boolean) : t.questions).forEach(q => qs.push({ lab: it.lab, q }));
    });
    (part.questions || []).forEach(q => qs.push({ lab: q.lab || part.lab, q }));
    // shared material printed before the questions (e.g. the objdump listing kept in the lab test's intro)
    const lead = (part.items || []).filter(it => it.lead !== undefined).map(it => ({ lab: it.lab, lines: (TESTS[it.lab].find(x => x.id === it.test).intro || []).slice(it.lead) }));
    if (part.lead) lead.push({ lab: part.lab || 'asm', lines: part.lead });
    return { title: part.title, qs, lead };
  });
}
const totalOf = parts => round(parts.reduce((s, p) => s + p.qs.reduce((a, x) => a + x.q.points, 0), 0));
const all = () => PAST.map(p => Object.assign({ kind: 'past' }, p)).concat(PRACTICE.map(p => Object.assign({ kind: 'practice' }, p)));

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (cleanup) { cleanup(); cleanup = null; }
  window.scrollTo(0, 0);
  if (parts[0] === 'paper') return paper(parts[1]);
  return hub();
}
let cleanup = null;
window.addEventListener('hashchange', route);

function row(p) {
  const best = store.get('best', {}), parts = resolve(p);
  const labs = new Set(parts.flatMap(x => x.qs.map(y => y.lab)));
  return `<a class="trow" href="#/paper/${p.id}"><span class="tkind ${p.kind}">${p.kind === 'past' ? 'past' : 'practice'}</span><span><b>${esc(p.title)}</b><small>${parts.reduce((s, x) => s + x.qs.length, 0)} questions · ${totalOf(parts)} points · ${p.minutes} min · ${labs.has('rv') ? 'x86 + RISC-V' : 'x86 only'}</small></span>${best[p.id] != null ? `<em>best ${best[p.id]}%</em>` : '<em class="none">not taken</em>'}</a>`;
}
function hub() {
  const past = PAST.map(p => Object.assign({ kind: 'past' }, p)), prac = PRACTICE.map(p => Object.assign({ kind: 'practice' }, p));
  app.innerHTML = `<section class="page">
    <header class="page-head"><h1>Colocviu</h1>
      <p>The final lab assessment in January (20% of the grade): one paper with an x86 part, a RISC-V part (since 2024) and general questions on performance, caches and floating point. Here every paper is whole, in its original order, with one timer. Code questions run against tests and value answers are checked automatically. For text answers you see the model answer and mark yourself. To practise one kind of question at a time, use the <a href="index.html#/practice/coloc">colocviu exercises</a>, chapter by chapter.</p>
      <p class="muted">Practising one topic at a time? The same questions are also in the <a href="asm.html">Assembly lab</a> and the <a href="rv.html">RISC-V lab</a>. The written final exam is on the <a href="exams.html">Final exams</a> page.</p></header>
    <h2 class="sec">Practice papers <small>new, in the style of the 2024 and 2025 papers</small></h2>
    ${prac.length ? `<div class="tlist">${prac.map(row).join('')}</div>` : '<p class="muted">Being written.</p>'}
    <h2 class="sec">Past papers <small>translated, answers checked in the simulators</small></h2>
    ${[['With RISC-V (2024 onwards)', p => /^202[45]/.test(p.id)], ['x86 only (2020–2023)', p => !/^202[45]/.test(p.id)]].map(([h, f]) => `<h3 class="topic">${h}</h3><div class="tlist">${past.filter(f).map(row).join('')}</div>`).join('')}
    <p class="muted foot">Answers and code stay in this browser.</p>
  </section>`;
}

function paper(id) {
  const p = all().find(x => x.id === id);
  if (!p) return hub();
  const parts = resolve(p), total = totalOf(parts);
  const saved = store.get('paper.' + p.id, { a: {}, started: null });
  const save = () => store.set('paper.' + p.id, saved);
  let n = 0;
  app.innerHTML = `<section class="page wide test">
    <a class="back" href="#/">← Colocviu</a>
    <header class="page-head row"><div><p class="eyebrow">${p.kind === 'past' ? 'Past paper, translated' : 'Practice paper'} · ${parts.reduce((s, x) => s + x.qs.length, 0)} questions · ${total} points · ${p.minutes} minutes</p><h1>${esc(p.title)}</h1></div>
      <div class="timer" id="timer"></div></header>
    ${p.intro ? `<div class="rich">${LAB.asm.rich(p.intro, { runnable: false })}</div>` : ''}
    ${parts.map((part, pi) => `<h2 class="sec part-h">${esc(part.title)} <small>${part.qs[0] && part.qs.every(x => x.lab === part.qs[0].lab) ? (part.qs[0].lab === 'rv' ? 'RISC-V' : 'x86') : 'mixed'}</small></h2>
      ${part.lead.map(l => `<div class="rich part-lead">${LAB[l.lab].rich(l.lines, { runnable: false })}</div>`).join('')}
      <ol class="qs">${part.qs.map(({ lab, q }) => { const k = n++; const L = LAB[lab]; return `<li class="tq lab-${lab}" data-k="${k}"><div class="tq-h"><b>Exercise ${esc(q.id)}</b><span>${q.points} p</span></div><div class="rich">${L.rich(q.q, { runnable: false })}</div>
        ${q.code && !hasCode(q.q) ? `<div class="code-block"><pre>${L.highlight(q.code)}</pre></div>` : ''}${q.gdb ? `<p class="gdbcmds">In gdb: <code>${esc(q.gdb)}</code></p>` : ''}
        <div class="tq-a"></div><div class="tq-r"></div></li>`; }).join('')}</ol>`).join('')}
    <div class="ex-actions"><button class="btn big" id="finish" type="button">Finish and check</button><button class="btn ghost" id="clear" type="button">Clear my answers</button></div>
    <div id="score"></div>
  </section>`;
  const flat = parts.flatMap((part, pi) => part.qs.map(x => Object.assign({ part: pi }, x)));
  const key = (x, k) => `${k}:${x.q.id}`;
  const sims = {};
  if (!saved.started) { saved.started = Date.now(); save(); }
  flat.forEach((x, k) => {
    const { q, lab } = x, L = LAB[lab], box = $(`.tq[data-k="${k}"] .tq-a`), a = saved.a[key(x, k)];
    if (q.type === 'mc') box.innerHTML = `<div class="opts">${q.options.map((o, j) => `<label class="opt"><input type="radio" name="q${k}" value="${j}"${a === j ? ' checked' : ''}> <span>${inline(o)}</span></label>`).join('')}</div>`;
    else if (q.type === 'value') box.innerHTML = `<div class="fields">${q.fields.map((f, j) => `<label class="field"><span>${inline(f.label)}</span><input data-j="${j}" value="${esc((a || [])[j] || '')}" autocomplete="off" spellcheck="false"></label>`).join('')}</div>`;
    else if (q.type === 'text') box.innerHTML = `<textarea class="tans" rows="5" placeholder="Your answer">${esc(a || '')}</textarea>`;
    else if (q.type === 'code') {
      box.innerHTML = '<div class="tsim"></div>';
      const start = q.starter || (lab === 'rv' ? '.text\n.global main\nmain:\n\n' : '.data\n.text\n.global main\nmain:\n\n    movl $1, %eax\n    xorl %ebx, %ebx\n    int $0x80\n');
      sims[k] = L.Sim($('.tsim', box), { key: `coloc.${p.id}.${q.id}`, code: start, stdin: (q.tests && q.tests[0] && q.tests[0].stdin) || '' });
    }
    box.addEventListener('input', e => {
      const kk = key(x, k);
      if (q.type === 'mc') saved.a[kk] = +e.target.value;
      else if (q.type === 'value') { if (!e.target.dataset.j) return; const arr = saved.a[kk] || []; arr[+e.target.dataset.j] = e.target.value; saved.a[kk] = arr; }
      else if (q.type === 'text') saved.a[kk] = e.target.value;
      else return;
      save();
    });
  });
  const timer = $('#timer');
  const tick = () => {
    if (!p.minutes || !document.body.contains(timer)) return;
    const left = p.minutes * 60 - Math.floor((Date.now() - saved.started) / 1000);
    timer.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : 'time is up';
    timer.classList.toggle('late', left <= 0);
  };
  tick(); const iv = setInterval(tick, 1000);
  cleanup = () => clearInterval(iv);
  $('#clear').onclick = () => {
    if (!confirm('Clear all your answers and restart the timer?')) return;
    store.del('paper.' + p.id);
    flat.forEach(x => { try { localStorage.removeItem(`csa.${x.lab}.code.coloc.${p.id}.${x.q.id}`); } catch (e) { /* private mode */ } });
    paper(id);
  };
  $('#finish').onclick = () => {
    const got = parts.map(() => 0);
    flat.forEach((x, k) => {
      const { q, lab } = x, L = LAB[lab], r = $(`.tq[data-k="${k}"] .tq-r`), a = saved.a[key(x, k)];
      let pts = 0, html = '';
      if (q.type === 'mc') {
        pts = a === q.answer ? q.points : 0;
        html = `<p class="${pts ? 'good' : 'bad'}">${pts ? 'Correct.' : `Correct answer: ${inline(q.options[q.answer])}`}</p>`;
      } else if (q.type === 'value') {
        const each = q.points / q.fields.length;
        html = '<div class="fres">' + q.fields.map((f, j) => {
          const ok = L.sameValue((a || [])[j] || '', f.answer, f.tol);
          if (ok) pts += each;
          return `<span class="${ok ? 'good' : 'bad'}">${inline(f.label)}: ${ok ? '✓' : `✗ answer <code>${esc(f.answer)}</code>`}</span>`;
        }).join('') + '</div>';
      } else if (q.type === 'code') {
        const res = (q.tests || []).map(t => L.runTest(sims[k].code, t, q.at));
        pts = res.length ? q.points * res.filter(t => t.ok).length / res.length : 0;
        html = L.testsHtml(res, q.tests) + `<details><summary>A solution</summary><div class="code-block"><pre>${L.highlight(q.solution || '')}</pre></div></details>`;
      } else {
        html = `<div class="model"><b>Model answer</b><div class="rich">${L.rich(q.answer, { runnable: false })}</div><p class="muted">Grade yourself: <select data-self="${k}"><option value="0">0</option><option value="0.5">half</option><option value="1">full</option></select> of ${q.points} p</p></div>`;
      }
      if (q.explain) html += `<details${pts < q.points ? ' open' : ''}><summary>Explanation</summary><div class="rich">${L.rich(q.explain, { runnable: false })}</div></details>`;
      r.innerHTML = html;
      got[x.part] += pts;
    });
    const show = () => {
      const per = got.slice();
      $$('[data-self]').forEach(s => { const x = flat[+s.dataset.self]; per[x.part] += x.q.points * +s.value; });
      const sum = per.reduce((a, b) => a + b, 0), pct = Math.round(sum / total * 100);
      const best = store.get('best', {}); if (best[p.id] == null || pct > best[p.id]) { best[p.id] = pct; store.set('best', best); }
      $('#score').innerHTML = `<div class="callout ${pct >= 50 ? 'good' : 'bad'}"><div><strong>${round(sum)} of ${total} points (${pct}%).</strong> ${parts.map((part, i) => `${esc(part.title.replace(/\s*\(.*\)$/, ''))}: ${round(per[i])} / ${round(part.qs.reduce((s, x) => s + x.q.points, 0))}`).join(' · ')}. Text answers count with the grade you give yourself.</div><a class="btn ghost" href="#/">All papers</a></div>`;
    };
    $$('[data-self]').forEach(s => s.addEventListener('change', show));
    show();
    $('#score').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
}

$('#theme').addEventListener('click', () => {
  const r = document.documentElement;
  const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('csa.theme', JSON.stringify(r.dataset.theme)); } catch (e) { /* private mode */ }
});
route();
})();
