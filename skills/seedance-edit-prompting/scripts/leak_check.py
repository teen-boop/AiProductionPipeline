"""leak_check.py SRC GEN [--src2 CLEAN] [--csv out.csv]
Per generated frame: is it a copy of a source frame?
For every GEN frame finds the best-matching SRC frame (search all frames) by
  detail = correlation of high-pass luma at 320x180 (fine texture, edges)
  color  = mean abs Lab a/b difference at 64x36 (0 = same colours)
A redrawn frame can share the composition (motion copy) but not the fine detail and colour.
LEAK when detail >= 0.45 and color <= 6. Prints per-frame table and a summary."""
import sys, cv2, numpy as np, argparse
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('gen')
ap.add_argument('--src2'); ap.add_argument('--csv'); ap.add_argument('--detail', type=float, default=0.45)
ap.add_argument('--color', type=float, default=6.0); a = ap.parse_args()
def load(p):
    c = cv2.VideoCapture(p); D=[]; C=[]
    while True:
        ok, f = c.read()
        if not ok: break
        g = cv2.cvtColor(cv2.resize(f,(320,180),interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
        hp = g - cv2.GaussianBlur(g,(0,0),3); hp = (hp-hp.mean())/(hp.std()+1e-6)
        lab = cv2.cvtColor(cv2.resize(f,(64,36),interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2LAB).astype(np.float32)
        D.append(hp.ravel()); C.append(lab[...,1:].ravel())
    return np.array(D), np.array(C)
srcs = [a.src] + ([a.src2] if a.src2 else [])
SD, SC = zip(*[load(p) for p in srcs]); SD = np.concatenate(SD); SC = np.concatenate(SC)
GD, GC = load(a.gen); n = len(SD[0])
corr = GD @ SD.T / n
rows=[]; leaks=[]
for i in range(len(GD)):
    j = int(corr[i].argmax()); d = float(corr[i,j]); c = float(np.abs(GC[i]-SC[j]).mean())
    L = d >= a.detail and c <= a.color
    rows.append((i,j,d,c,L));
    if L: leaks.append(i)
for i,j,d,c,L in rows: print(f"{i:4d} src{j:4d} detail {d:5.2f} color {c:5.1f} {'LEAK' if L else ''}")
def spans(x):
    out=[]; 
    for k in x:
        if out and k==out[-1][1]+1: out[-1][1]=k
        else: out.append([k,k])
    return out
print(f"\nSUMMARY {a.gen}: {len(leaks)}/{len(GD)} frames leak  spans {spans(leaks)}  max detail {max(r[2] for r in rows):.2f}")
if a.csv:
    open(a.csv,'w').write('gen,src,detail,color,leak\n'+''.join(f"{r[0]},{r[1]},{r[2]:.3f},{r[3]:.2f},{int(r[4])}\n" for r in rows))
sys.exit(1 if leaks else 0)
