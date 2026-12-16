"""Refresh public sample data. One request per city, never any user location."""
import json,subprocess as sp,datetime as dt,statistics as stats,sys,os
from pathlib import Path
cities={'上海':(31.23,121.47),'南京':(32.06,118.8),'杭州':(30.27,120.16),'武汉':(30.59,114.3),'长沙':(28.23,112.94),'成都':(30.57,104.07),'太原':(37.87,112.55),'北京':(39.90,116.41),'广州':(23.13,113.26),'合肥':(31.82,117.23)}
cache=Path(sys.argv[1]);cache.mkdir(parents=True,exist_ok=True)
def get(url,key):
 file=cache/key
 if not file.exists():
  sp.run(['curl','-fsSL','--max-time','45','--retry','1',url,'-o',str(file)+'.tmp'],check=True)
  Path(str(file)+'.tmp').rename(file)
 return json.loads(file.read_text())
def city(name,pair):
 a,b=pair
 query=f'latitude={a}&longitude={b}&timezone=Asia%2FShanghai'
 wx=get('https://api.open-meteo.com/v1/forecast?'+query+'&daily=temperature_2m_min&current=temperature_2m,relative_humidity_2m,wind_speed_10m&wind_speed_unit=ms&past_days=1&forecast_days=2',name+'-now')
 history=get('https://archive-api.open-meteo.com/v1/archive?'+query+'&start_date=1991-01-01&end_date=2020-12-31&models=era5_land&daily=temperature_2m_min',name+'-hist')['daily']
 assert len(history['time'])==10958
 # Reference daily mean of minima in a seven-day calendar window; omit leap day.
 bins={}
 for day,val in zip(history['time'],history['temperature_2m_min']):
  if day[5:]!='02-29' and val is not None:bins.setdefault(day[5:],[]).append(val)
 days=sorted(bins)
 assert len(days)==365 and all(len(b)==30 for b in bins.values())
 normal=[round(stats.mean(v for j in range(-3,4) for v in bins[days[(i+j)%365]]),1) for i in range(365)]
 return dict(name=name,lat=a,lon=b,normal=normal,snapshot={'time':wx['current']['time'],'t':wx['current']['temperature_2m'],'h':wx['current']['relative_humidity_2m'],'v':wx['current']['wind_speed_10m'],'low':wx['daily']['temperature_2m_min'][-1],'date':wx['daily']['time'][-1]})
data=[]
for name,pair in cities.items():
 c=city(name,pair);data.append(c);print(name,c['snapshot'],flush=True)
Path('mini/climate.js').write_text('// Open-Meteo, ERA5-Land. CC BY 4.0. See v2/docs/Sources.md\nmodule.exports='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
