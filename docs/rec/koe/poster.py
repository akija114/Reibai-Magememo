import sys,glob
from PIL import Image,ImageDraw,ImageFont
FT='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
def font(s):return ImageFont.truetype(FT,s)
def make(name,title,cap,bi,ai,out):
  fs=sorted(glob.glob('out_%s/*.png'%name))
  W,H=540,960;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
  for y in range(H):
    t=y/H;c=(int(16+(15-16)*t),int(70+(23-70)*t),int(200+(60-200)*t));d.line([(0,y),(W,y)],fill=c)
  f=font(44);tw=d.textlength(title,font=f)
  if tw>W-40:f=font(int(44*(W-40)/tw));tw=d.textlength(title,font=f)
  d.text(((W-tw)/2,178),title,font=f,fill='white',anchor='lm',stroke_width=1,stroke_fill='white')
  for k,(idx,x,tag,col) in enumerate([(bi,14,'まえ',(100,116,139)),(ai,294,'あと',(234,88,12))]):
    fr=Image.open(fs[idx]).convert('RGB').resize((246,437),Image.LANCZOS)
    m=Image.new('L',(246,437),0);ImageDraw.Draw(m).rounded_rectangle([0,0,245,436],14,fill=255)
    d.rounded_rectangle([x-4,258,x+249,262+440],18,fill=col)
    im.paste(fr,(x,262),m)
    d.rounded_rectangle([x+8,236,x+98,274],10,fill=col)
    d.text((x+53,255),tag,font=font(26),fill='white',anchor='mm',stroke_width=1,stroke_fill='white')
  d.polygon([(272,462),(272,502),(286,482)],fill=(250,204,21))
  f=font(26);tw=d.textlength(cap,font=f)
  if tw>W-30:f=font(int(26*(W-30)/tw))
  d.text((W/2,762),cap,font=f,fill=(253,224,71),anchor='mm',stroke_width=1,stroke_fill=(253,224,71))
  im.save(out,quality=85)
cfg={'tsukaikata1':('描いて曲げ〜曲げ手順','指でなぞる ▶ 曲げ手順が出る'),
'v_add':('曲げを1つずつ足す','長さ・角度・向き ▶ 曲げが1つ増える'),
'v_memo':('長さだけ先にメモ','測った長さ ▶ あとで角度を決める'),
'v_shape':('形から選ぶ','形を選んで長さ ▶ クランクができる'),
'v_calc':('長さの欄で計算','600+250 ▶ 850 になる'),
'v_q45':('45°・30°で曲げる','ずらす高さ ▶ 斜めの長さが出る'),
'v_cvk':('短いクランクを45°に','90°で無理 ▶ 45°で曲げられる'),
'v_mj':('2本を斜め1本に','2つの曲げ ▶ 斜め1本に'),
'v_goal':('残りの配管の長さで合わせる','残りの長さに ▶ ぴったり合う'),
'v_cut':('4m超えは切って分ける','長い1本 ▶ 4mずつに分かれる'),
'v_view':('3Dの見方','回す・大きく ▶ 見やすく'),
'v_basic':('サイズ・新規・戻す','上と下のボタン ▶ これだけ覚える'),
'v_save':('保存して開く','名前を付けて保存 ▶ いつでも開く'),
'tsukaikata2':('作った曲げをLINEで送る','送るボタン ▶ リンクで送れる'),
'v_recv':('送られた曲げを開く','届いた文を貼る ▶ 同じ曲げが開く')}
n=sys.argv[1];t,c=cfg[n];make(n,t,c,int(sys.argv[2]),int(sys.argv[3]),'post_%s.jpg'%n)
