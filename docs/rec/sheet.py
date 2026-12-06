import sys,glob
from PIL import Image
d=sys.argv[1];fs=sorted(glob.glob(d+'/*.png'));per=int(sys.argv[2]) if len(sys.argv)>2 else 8
for k in range(0,len(fs),per):
  sel=fs[k:k+per];W=Image.new('RGB',(240*len(sel),427),'white')
  for i,f in enumerate(sel): W.paste(Image.open(f).resize((240,427)),(i*240,0))
  W.save('%s_s%d.png'%(d,k//per))
print(len(fs))
