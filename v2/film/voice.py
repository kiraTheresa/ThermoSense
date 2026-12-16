from pathlib import Path
import json,subprocess as sp,wave
p=Path(__file__).parent
(p/'sound').mkdir(exist_ok=True)
for i,(a,b,line,caption) in enumerate(json.load(open(p/'script.json'))):
 f=p/'sound'/f'{i:02}.wav'
 sp.run(['say','-v','Tingting','-r',str([180,185,208,188,204,180,195,207,190,190,167][i]),'-o',str(f),'--file-format=WAVE','--data-format=LEI16@48000',line],check=True)
 with wave.open(str(f)) as w:print(i,w.getnframes()/48000,w.getnchannels())
