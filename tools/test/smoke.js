const X = require('../../assets/x86.js');
function run(src, opts = {}) {
  const p = X.assemble(src, opts);
  if (!p.ok) { console.log('ASM ERRORS', p.errors); return; }
  const m = new X.Machine(p, opts);
  const bps = new Set((opts.bp || []).map(l => p.symbols.get(l).instr));
  const r = m.run(bps);
  const R = {}; X.R32.forEach((n, i) => R[n] = '0x' + m.regs[i].toString(16));
  console.log(r, m.exitCode, m.fault && m.fault.msg, JSON.stringify(m.out), R, m.flagNames().join(' '), m.notes);
  return m;
}
run(`.data
x: .long 5
y: .long 20
.text
.global main
main:
movl x, %ebx
movl y, %eax
movl $15, %edx
mul %ebx
add %edx, %eax
movl $2, %esi
divl %esi
movl %edx, %ecx
addl $20, %ecx
et_loop:
inc %ebx
inc %edx
dec %eax
loop et_loop
add %edx, %eax
et_exit:
movl $1, %eax
xorl %ebx, %ebx
int $0x80`, { bp: ['et_exit'] });
run(`.data
.text
.global main
main:
movl $0xd8eb6d7f, %ecx
sub %eax, %eax
sub %ebx, %ebx
movl $0, %edx
movw %cx, %dx
movb %dh, %al
movb %dl, %bh
addw %ax, %bx
cmp %ebx, %edx
jg et
et_loop:
cmp $0, %eax
je et_exit
dec %ebx
dec %eax
jmp et_loop
et:
cmp $0, %eax
je et_exit
inc %ebx
dec %eax
jmp et_loop
et_exit:
movl $1, %eax
xorl %ebx, %ebx
int $0x80`, { bp: ['et_exit'] });
run(`.data
x: .long 0x4000002
z: .long 0x2000
t: .long 0b1000000000000000
.text
.global main
main:
movl x, %eax
mull z
et1:
divl t
decl %eax
et_exit:
movl $1, %eax
xorl %ebx, %ebx
int $0x80`);
run(`.data
fmt: .asciz "sum=%d avg=%.2f %s %c|%5d|%-4x|\\n"
s: .asciz "hi"
v: .long 1,2,3,4
n: .long 4
f: .double 2.5
in: .space 4
fin: .asciz "%d"
.text
.global main
main:
  pushl $in
  pushl $fin
  call scanf
  addl $8, %esp
  movl n, %ecx
  xorl %eax, %eax
  lea v, %esi
L: addl -4(%esi,%ecx,4), %eax
  loop L
  addl in, %eax
  pushl $255
  pushl $42
  pushl $65
  pushl $s
  pushl f+4
  pushl f
  pushl %eax
  pushl $fmt
  call printf
  addl $32, %esp
  pushl $0
  call fflush
  popl %eax
  movl $1, %eax
  movl $3, %ebx
  int $0x80`, { stdin: '7\n' });
run(`.data
msg: .asciz "no newline"
.text
.global main
main:
  pushl $msg
  call printf
  popl %eax
  movl $1,%eax
  movl $0,%ebx
  int $0x80`);
run(`.data
a: .float 1.5
b: .float 2.25
r: .float 0
.text
.global main
main:
 flds a
 fadds b
 fstps r
 movss a, %xmm0
 mulss b, %xmm0
 cvttss2si %xmm0, %eax
 movl r, %ebx
 ret`);
// errors
console.log(X.assemble(`.text\nmain:\n movl $1, 4\n mov $5, x\n add %ax, %ebx\n jmp nowhere\n foo %eax\n`).errors);
