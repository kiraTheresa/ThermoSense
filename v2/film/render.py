"""Render ThermoSense from the tested UI. python film/render.py [proof]."""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pathlib import Path
from functools import lru_cache
import numpy as np,subprocess as sp,glob,sys,math,json,os
root=Path(__file__).resolve().parent.parent
os.chdir(root)
W,H=1920,1080
FPS=30
script=json.load(open('film/script.json'))
cn=os.getenv('CN_FONT') or glob.glob('/System/Library/AssetsV2/com_apple_MobileAsset_Font*/*/AssetData/PingFang.ttc')[0]
en='/System/Library/Fonts/HelveticaNeue.ttc'
ink='#102e50';blue='#2066b1';white='#ffffff';muted='#496981';orange='#ffb653'
@lru_cache(None)
def font(size,bold,latin):
 return ImageFont.truetype(en if latin else cn,size,index=(1 if bold else 0) if latin else (11 if bold else 3))
def label(im,x,y,s,size,col=ink,bold=False,anchor='lm',latin=False):
 ImageDraw.Draw(im).text((round(x),round(y)),s,font=font(size,bold,latin),fill=col,anchor=anchor)
def ease(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
def out(x):return 1-(1-min(1,max(0,x)))**4
def num(x):
 return ('%.1f'%x).replace('-','−')
@lru_cache(16)
def asset(name):
 path='assets/'+name+'.png'
 return Image.open(path).convert('RGB')
@lru_cache(12)
def mask(w,h,r):
 m=Image.new('L',(w,h));ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),r,fill=255);return m
@lru_cache(18)
def shade(w,h,r):
 m=Image.new('L',(w+160,h+160));m.paste(mask(w,h,r),(80,80));return m.filter(ImageFilter.GaussianBlur(34)).point(lambda v:v*.2)
def panel(im,pic,x,y,r=38):
 x,y=round(x),round(y);w,h=pic.size
 im.paste((5,24,51),(x-80,y-54,x+w+80,y+h+106),shade(w,h,r))
 im.paste(pic,(x,y),mask(w,h,r))
def crop(name,box,width):
 x,y,u,v=box
 return asset(name).resize((width,round(width*(v-y)/(u-x))),Image.Resampling.BICUBIC,box=tuple(round(a*3) for a in box))
def pulse(im,x,y,t):
 if 0<t<.9:
  a=ease(t/.9);r=15+62*a
  dr=ImageDraw.Draw(im,'RGBA')
  dr.ellipse((x-r,y-r,x+r,y+r),fill=(36,129,240,int(60*(1-a))),outline=(18,87,168,int(218*(1-a))),width=5)
  dr.ellipse((x-15,y-15,x+15,y+15),fill=(252,170,56,int(255*(1-a))),outline='white',width=3)
def reveal(im,x,y,s,size,t,c=ink,bold=True):
 q=out(t/.76)
 if q<=0:return
 f=font(size,bold,False)
 layer=Image.new('RGBA',(int(f.getlength(s))+24,size*2))
 label(layer,7,size,s,size,c,bold)
 layer.putalpha(layer.getchannel('A').point(lambda a:a*q))
 im.paste(layer,(x-7,round(y-size+42*(1-q))),layer)
cream='#fcf9f2'
navy='#102138'
amber='#ffb15d'
rust='#a5421d'
@lru_cache(10)
def painted(name,kind):
 im=asset(name).resize((W,H),Image.Resampling.LANCZOS)
 x=np.linspace(0,1,W)
 opacity=np.interp(x,[0,.35,.7,1],[.49,.3,0,0]) if kind=='hero' else np.full(W,.73)
 overlay=Image.new('RGB',(W,H),navy)
 im.paste(overlay,mask=Image.fromarray(np.tile((opacity*255).astype('uint8'),(H,1))))
 return im
def spark(im,x,y,r,c,angle=0):
 d=ImageDraw.Draw(im)
 for j in range(4):
  u=angle+j*math.pi/4
  dx,dy=r*math.cos(u),r*math.sin(u)
  d.line((x-dx,y-dy,x+dx,y+dy),fill=c,width=round(r*.21))
def brand(im,dark=True):
 c=cream if dark else navy
 spark(im,151,95,28,amber if dark else rust)
 label(im,197,95,'知温',43,c,True)
 label(im,300,96,'ThermoSense',30,c,True,latin=True)
def source(im,text):
 label(im,125,902,text,28,'#d3e2ef')
def rail(im,t):
 dr=ImageDraw.Draw(im)
 for j in range(51):
  x=165+j*31.8
  h=22 if j%5 else 49
  y=round(710+42*(1-out(t-j*.012)))
  dr.line((x,y,x,y+h),fill='#a6c2df' if j<=17 else '#506986',width=3)
  if j%5==0:label(im,x,806,str(j//5)+'°',32,'#c6d4e5',anchor='mm')
 x=165+17.5*31.8
 dr.ellipse((x-13,697,x+13,723),fill=amber)
def scale(im,t):
 dr=ImageDraw.Draw(im)
 for j in range(11):
  x=160+156*j
  dr.line((x,367,x,746),fill='#31465e',width=2)
  label(im,x,793,str(j)+'°',30,'#a4bed5',anchor='mm')
 for j,(name,val,c) in enumerate([('往年同期 18 时',7.7,'#accced'),('12 月 15 日 18 时',3.5,amber)]):
  y=443+j*205;progress=out((t-.16-j*.55)/1.8)
  end=160+156*progress*val
  dr.rounded_rectangle((160,y,end+2,y+18),9,fill=c)
  label(im,160,y-46,name,34,cream)
  label(im,end+26,y+7,num(val*progress)+'°C',60,c,True)
def device(im,name,left,top,w=640,height=815,y=98):
 cap=crop(name,(0,top,390,top+390*height/w),w)
 bezel=Image.new('RGB',(w+24,height+24),'#253042')
 bezel.paste(cap,(12,12),mask(w,height,38))
 panel(im,bezel,left-12,y-12,50)
def note(im,x,y,s,size,t,col=cream):reveal(im,x,y,s,size,t,col)
def scene(n,t):
 if n in (0,4,8,10):
  im=painted({0:'walk',4:'night',8:'desk',10:'night'}[n],'hero').copy()
  if n!=10:brand(im)
  if n==0:
   note(im,128,320,'杭 州    /    2026.12.15    18:00',43,t-.12,amber)
   note(im,109,530,'3.5°C',214,t-.62)
   source(im,'室外气温   ·   Open-Meteo 模型数据     /     冬季情境插画')
  if n==4:
   note(im,120,355,'同一间宿舍。',82,t-.1)
   note(im,125,525,'「我觉得还好。」',58,t-1.05,amber)
   note(im,125,637,'「我冷得睡不着。」',58,t-2.22)
  if n==8:
   note(im,122,252,'坐在桌前，脚底凉？',69,t-.14)
   p=crop('desk-demo',(24,560,366,686),772)
   panel(im,p,122,374+(1-out((t-.48)/.8))*260,23)
   for j in range(3):
    a=(t*.26+j/3)%1
    pts=[(1450+math.sin(z/28+a*5)*13+j*13,655-z-150*a) for z in range(110)]
    ImageDraw.Draw(im,'RGBA').line(pts,fill=(255,242,210,round(68*math.sin(a*math.pi))),width=5)
  if n==10:
   spark(im,174,326,52,amber,t*.17)
   note(im,254,325,'知温',121,t,amber)
   note(im,123,496,'ThermoSense',84,t-.19)
   note(im,130,655,'愿你睡个暖和觉。',55,t-.6)
  return im
 if n in [1,2,3,9]:
  im=Image.new('RGB',(W,H),navy)
  brand(im)
  if n==1:
   note(im,126,302,'温度计说，三度半。',71,t-.05,'#b5cde8')
   note(im,118,495,'这算冷吗？',146,t-.71)
   rail(im,t-.31)
  elif n==2:
   note(im,129,244,'把杭州的傍晚，放在一起比。',71,t-.1)
   scale(im,t)
   source(im,'Open-Meteo · ERA5-Land   /   1991–2020 年 12 月 12–18 日，每天 18 时，共 210 个样本')
  elif n==3:
   note(im,125,283,'杭州  ·  12 月 15 日 18 时',44,t-.05,'#bbcee6')
   note(im,119,449,'低了 4.2°C',123,t-.22,amber)
   note(im,129,635,'风里很冷，记得挡风。',59,t-.91)
   device(im,'weather',1010+round(190*(1-out(t/.78))),288,790,615,210)
   source(im,'2026 年杭州城市网格示例    /    与往年同期同一时刻比较')
  else:
   note(im,124,310,'屋里只有 3°C？',85,t-.08)
   note(im,122,479,'先去暖处。',111,t-.23,amber)
   note(im,127,688,'请身边的人陪你。',49,t-.7)
   device(im,'cold',1030,382,686,788,118)
   source(im,'室温为演示输入，与杭州室外天气分开。')
  return im
 im=Image.new('RGB',(W,H),cream)
 brand(im,False)
 if n==5:
  note(im,127,339,'盖了厚被子，',87,t-.1,navy)
  note(im,127,468,'还是冷。',99,t-.35,rust)
  note(im,131,694,'你冷在哪里？',55,t-1.6,navy)
  w=585;left=1090+round(200*(1-out(t/.79)))
  device(im,'start' if t<3.75 else 'back',left,0,w,838,78)
  pulse(im,left+283*w/390,78+418*w/390,t-3.49)
 elif n in [6,7]:
  note(im,127,312,'后背凉？' if n==6 else '还是冷？',70,t-.07,rust)
  note(im,123,473,'给身下' if n==6 else '再看看床垫',94,t-.19,navy)
  note(im,123,596,'多铺一层。' if n==6 else '和旁边的墙。',94,t-.38,navy)
  w=585;top=round(343*ease(t/1.23)) if n==6 else 343
  device(im,'back' if n==6 or t<.7 else 'again',1090,top,w,838,78)
  if n==7:pulse(im,1090+169*w/390,78+(703-top)*w/390,t-.44)
 return im
def frame(i):
 n=i//150;t=i%150/30
 im=scene(n,t)
 if n and t<.3:im=Image.blend(scene(n-1,4.98),im,ease(t/.3))
 if .2<=t<4.85:
  s=script[n][3]
  w=round(font(38,False,False).getlength(s)/2)+40
  dr=ImageDraw.Draw(im,'RGBA')
  dr.rounded_rectangle((960-w,966,960+w,1046),radius=28,fill=(6,23,42,222))
  label(im,960,1005,s,38,white,anchor='mm')
 if i>1627:im=Image.blend(im,Image.new('RGB',(W,H),'#0c2036'),ease((i-1627)/22))
 return im
if __name__=='__main__':
 if 'proof' in sys.argv:
  sheet=Image.new('RGB',(1440,6*405),'#0c2036')
  for i,t in enumerate([3,8,13,18,24,28,29.1,33,37,44,48,53]):
   sheet.paste(frame(round(t*30)).resize((720,405),Image.Resampling.LANCZOS),(i%2*720,i//2*405))
  sheet.save('film/contact.jpg',quality=95)
 else:
  enc=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-','-i','film/mix.wav','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-movflags','+faststart','知温·杭州.mp4'],stdin=sp.PIPE)
  for i in range(1650):
   if i%150==0:print('shot',i//150+1,flush=True)
   enc.stdin.write(frame(i).tobytes())
  enc.stdin.close()
  if enc.wait():raise RuntimeError('Encoding failed')
