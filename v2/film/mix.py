"""Original 96 bpm instrumental score, UI sounds and narration. 48 kHz stereo."""
import numpy as np,wave,json,subprocess as sp
from pathlib import Path
p=Path(__file__).parent
sr=48000
N=55*sr
pi=np.pi
bus=np.zeros((N,2))
voice=np.zeros(N)
rng=np.random.default_rng(74)
def play(start,y,pan=.5):
 k=int(start*sr);n=min(len(y),N-k)
 bus[k:k+n]+=y[:n,None]*np.sqrt([1-pan,pan])
def note(at,n,d,g,pan=.5,kind='bell'):
 t=np.arange(int(sr*d))/sr;f=440*2**((n-69)/12)
 w=t*2*pi*f
 if kind=='pad':
  y=(np.sin(w)+.42*np.sin(w*1.002)+.18*np.sin(w*1.996))*np.sin(t/d*pi)**1.6
 elif kind=='bass':
  y=(np.sin(w)+.16*np.sin(2*w))*np.exp(-t*1.9)*(1-np.exp(-t*35))
 elif kind=='click':
  y=np.sin(w*(1-.75*t))*np.exp(-t*34)*(1-np.exp(-t*400))
 else:
  y=(np.sin(w)+.3*np.sin(w*2.001)*np.exp(-t*4)+.14*np.sin(w*3.98)*np.exp(-t*6))*np.exp(-t*2.3)*(1-np.exp(-t*130))
 y*=np.minimum(1,(d-t)*10)
 play(at,y*g,pan)
 if kind=='bell':
  play(at+.3125,y*.21*g,1-pan);play(at+.625,y*.11*g,pan)
chords=[[38,57,61,64,66],[35,54,57,61,62],[31,50,54,59,62],[33,52,57,59,61]]
for b in range(22):
 at=b*2.5
 c=chords[([1,1,2,2,3,0,2,3,0,2,1,3,2,0,1,3,2,0,1,3,2,0])[b]]
 note(at,c[0],2.6,.115,kind='bass')
 for j,n in enumerate(c[1:]):
  note(at+j*.045,n,3.9,.032,.18+j*.21,'pad')
 for j,q in enumerate(([2,4,3,1],[4,3,2,3],[3,2,4,3],[1,2,3,4])[b%4]):
  if b in [0,1,18,19,21] and j%2:continue
  note(at+j*.625,c[q]+(12 if j==0 or b in [10,11] else 0),1.9,.063 if not j else .035,.35+.3*(j%2))
 if 6<=b<18:
  for j in range(8):
   t=np.arange(4800)/sr
   noise=rng.normal(size=len(t))
   hats=np.diff(noise,prepend=0)*np.exp(-65*t)*.006
   play(at+j*.3125,hats,.4 if j%2 else .6)
   if j in (0,4,7):
    play(at+j*.3125,np.sin(2*pi*(50*t-2*np.exp(-40*t)))*np.exp(-38*t)*(.075 if j==0 else .037))
for t in [6.875,11.25,12.5,16.25,21.25,22.5,28.75,35.625,40.625,50]:
 note(t,83,.25,.085,.6,'click')
 note(t+.06,90,.19,.045,.4,'click')
for at in [0,1.2,4.4,9.35,14.35,15.3,16.7,19.35,24.35,39.35,44.35,49.35]:
 noise=rng.normal(size=sr*2)
 play(at,np.convolve(noise,np.ones(65)/65,mode='same')*.21*np.hanning(len(noise)))
def stamp(t):
 m=int(round(1000*t))
 return f'00:00:{m//1000:02},{m%1000:03}'
subs=[]
for i,(a,b,line,caption) in enumerate(json.load(open(p/'script.json'))):
 with wave.open(str(p/'sound'/f'{i:02}.wav')) as w:
  assert w.getframerate()==sr
  y=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
  y=y[:np.where(np.abs(y)>.002)[0][-1]+1000]
  y*=.103/(np.mean(y*y)**.5)
  y=np.tanh(y*1.4)*.78
  start=int((a+.29)*sr)
  voice[start:start+len(y)]=y
  end=a+.29+len(y)/sr
  print(i,round(end,3),b)
  assert end<b-.1
  subs.append(f'{i+1}\n{stamp(a+.2)} --> {stamp(b-.15)}\n{caption}\n')
(p/'知温.srt').write_text('\n'.join(subs))
for j in [1,2,3]:
 off=int(j*sr*.058)
 bus[off:]+=voice[:-off,None]*(.046/j)
t=np.arange(N)/sr
bus*=np.clip((55-t)/1.5,0,1)[:,None]
mix=voice[:,None]+bus*.72
with wave.open(str(p/'mix.wav'),'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr)
 w.writeframes((np.clip(mix,-.98,.98)*32767).astype('<i2').tobytes())
