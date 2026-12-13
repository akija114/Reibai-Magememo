# 声を時刻どおりに並べて1本の wav にする
import sys,json,wave,numpy as np
A,tot,out=json.loads(open(sys.argv[1]).read()),float(sys.argv[2]),sys.argv[3];SR=24000
buf=np.zeros(int(tot/1000*SR)+SR,np.float32)
for ms,f in A:
  w=wave.open(f);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32);w.close()
  if sr!=SR:x=np.interp(np.arange(0,len(x),sr/SR),np.arange(len(x)),x)
  i=int(ms/1000*SR);buf[i:i+len(x)]+=x[:len(buf)-i]
buf=np.clip(buf*1.15,-32767,32767).astype(np.int16)
w=wave.open(out,"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(buf.tobytes());w.close()
