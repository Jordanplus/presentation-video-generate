"""How many different instructions the quiet array-sum program retired, by the CVA6 repo's ISA table."""
import sys, collections, os
from pathlib import Path
sys.dont_write_bytecode=True
R=os.environ.get('CVA6_ROOT', str(Path.home()/'claude_prjs/open-riscv-cva6'))
sys.path.insert(0,R+'/dv/isa_cov')
import isa
T=Path(__file__).resolve().parents[4]/'output/demo/compare/rtl/rvfi.trace'
c=collections.Counter(); traps=0
for l in open(T):
    f=l.split()
    if f[0]=='T': traps+=1
    if f[0]=='R' and int(f[2],16)>=0x10000: c[isa.decode(int(f[3],16))]+=1
print("retired outside the boot ROM:",sum(c.values()),"traps:",traps)
print("instructions in the ISA table:",len(isa.CLASS))
print("different instructions executed:",len(c))
print("never executed: max", 'max' not in c, "sraw", 'sraw' not in c, "lbu", 'lbu' not in c, "div", 'div' not in c)
print(c.most_common())
