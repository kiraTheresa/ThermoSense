"""Reference vectors from pythermalcomfort==4.8.1. Run from project root."""
import json,random,math
from pythermalcomfort.models import pmv_ppd_iso,utci
random.seed(87)
rows=[]
for out in [False,True]:
 for j in range(160):
  t=random.randint(-50,50) if out else random.randint(10,30)
  v=random.randint(5,170)/10 if out else random.randint(0,50)/100
  h=random.randint(0,100)
  d=random.randint(-30,70) if out else random.randint(-5,5)
  met=random.choice([1,1.1,1.4,1.7])
  clo=random.choice([.5,1,1.4])
  args=dict(tdb=t,tr=t+d,rh=h,round_output=False)
  ref=utci(v=v,**args) if out else pmv_ppd_iso(vr=v,clo=clo,met=met,**args)
  val=float(ref.utci if out else ref.pmv)
  rows.append([dict(t=t,v=v,h=h,d=d,met=met,clo=clo,out=out),None if math.isnan(val) else val,None if out or math.isnan(val) else float(ref.ppd)])
json.dump(rows,open('tests/reference.json','w'),allow_nan=False)
