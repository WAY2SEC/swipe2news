#!/usr/bin/env python3
"""One-off promo voice-over (owner 9 Dec 2026): turns promo/voice/<name>-script.json lines into MP3s with the
same Google Chirp 3 HD Telugu voice as the app's Listen button. Needs GOOGLE_TTS_KEY (GitHub secret)."""
import base64, json, os, sys, urllib.request
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name=sys.argv[1] if len(sys.argv)>1 else 'journey'
cfg=json.load(open(os.path.join(ROOT,'promo','voice',name+'-script.json'),encoding='utf-8'))
key=os.environ.get('GOOGLE_TTS_KEY','').strip()
if not key: print('no key'); sys.exit(1)
out=os.path.join(ROOT,'promo','voice',name); os.makedirs(out,exist_ok=True)
for k,t in cfg['lines'].items():
  body={'input':{'text':t},'voice':{'languageCode':'te-IN','name':cfg.get('voice','te-IN-Chirp3-HD-Charon')},
        'audioConfig':{'audioEncoding':'MP3','speakingRate':cfg.get('rate',1.0),'sampleRateHertz':24000}}
  req=urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize?key='+key,data=json.dumps(body).encode(),headers={'Content-Type':'application/json'})
  with urllib.request.urlopen(req,timeout=60) as r: open(os.path.join(out,k+'.mp3'),'wb').write(base64.b64decode(json.loads(r.read().decode())['audioContent']))
  print('ok',k)
