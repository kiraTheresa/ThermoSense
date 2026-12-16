"""Build the Hangzhou hour-of-day reference. Input is the Open-Meteo archive in Sources.md."""
import json,sys,statistics
from pathlib import Path
h=json.load(open(sys.argv[1]))['hourly']
assert len(h['time'])==len(h['temperature_2m'])==10958*24
bins={}
for day,temp in zip(h['time'],h['temperature_2m']):
 if day[5:10]=='02-29':continue
 key=day[5:10]
 bins.setdefault(key,[[] for _ in range(24)])[int(day[11:13])].append(temp)
days=sorted(bins)
assert len(days)==365
result=[]
for i,day in enumerate(days):
 row=[]
 for hour in range(24):
  temps=[v for j in range(i-3,i+4) for v in bins[days[j%365]][hour] if v!=None]
  assert len(temps)==210
  row.append(round(statistics.mean(temps),1))
  if day=='12-15' and hour==18:print(day,hour,row[-1],sum(t>3.5 for t in temps),len(temps))
 result.append(row)
Path('mini/hours.js').write_text('// Hangzhou, Open-Meteo ERA5-Land 1991-2020. CC BY 4.0. See v2/docs/Sources.md\nmodule.exports='+json.dumps(result,separators=(',',':')))
