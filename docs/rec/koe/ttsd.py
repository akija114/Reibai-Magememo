# 声の係：文を受け取って玄野武宏の声の wav を作り、長さ（秒）を返す
import os,glob,hashlib,wave,json
from pathlib import Path
from http.server import HTTPServer,BaseHTTPRequestHandler
from voicevox_core import VoicevoxCore,AccelerationMode
import pyopenjtalk
dic=glob.glob(os.path.dirname(pyopenjtalk.__file__)+"/open_jtalk_dic*")[0]
c=VoicevoxCore(acceleration_mode=AccelerationMode.CPU,open_jtalk_dict_dir=Path(dic));SID=11;c.load_model(SID)
OUT=os.path.dirname(os.path.abspath(__file__))+"/rec/voice/"
# 読みまちがいを直す（声にする時だけ・2026-12-13 ユーザー：曲げを「きょくげ」と言っている）
YOMI=[("曲げ","まげ"),("長押し","ながおし"),("右上","みぎうえ"),("読込","よみこみ"),("シー","しー")]
class H(BaseHTTPRequestHandler):
  def do_POST(s):
    t=s.rfile.read(int(s.headers['Content-Length'])).decode()
    for a,b in YOMI:t=t.replace(a,b)
    f=OUT+hashlib.md5(t.encode()).hexdigest()[:12]+".wav"
    if not os.path.exists(f):
      q=c.audio_query(t,SID);q.speed_scale=1.08;q.post_phoneme_length=0.05;q.pre_phoneme_length=0.05
      open(f,"wb").write(c.synthesis(q,SID))
    w=wave.open(f);d=w.getnframes()/w.getframerate();w.close()
    b=json.dumps({"f":f,"d":d}).encode();s.send_response(200);s.end_headers();s.wfile.write(b)
  def log_message(s,*a):pass
HTTPServer(("127.0.0.1",8799),H).serve_forever()
