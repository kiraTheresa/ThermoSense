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
values=json.load(open('film/samples.json'))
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
@lru_cache(12)
def asset(name):
 path='mini/art/'+name[1:]+'.jpg' if name.startswith('@') else 'assets/'+name+'.png'
 return Image.open(path).convert('RGB')
@lru_cache(12)
def bg(key):
 colors={'ice':([233,244,253],[161,202,239]),'mint':([241,250,244],[164,214,201]),'dusk':([15,41,72],[35,91,140]),'warm':([255,248,235],[250,201,165])}
 c,d=map(np.array,colors[key])
 y,x=np.ogrid[:H,:W]
 alpha=(.85*np.exp(-((x-1530)/795)**2-((y-360)/825)**2)+.09*y/H)[:,:,None]
 noise=np.random.default_rng(7).normal(0,1.15,(H,W,1))
 return Image.fromarray((c+(d-c)*alpha+noise).clip(0,255).astype('uint8'))
@lru_cache(24)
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
def phone(im,name,x,y,top,width=608,height=830):
 pic=crop(name,(0,top,390,top+390*height/width),width)
 b=Image.new('RGB',(width+24,height+24),'#112c47')
 b.paste(pic,(12,12),mask(width,height,47))
 panel(im,b,x-12,y-12,58)
def line(im,x,y,w,color):
 ImageDraw.Draw(im).rounded_rectangle((x,y,x+w,y+5),3,fill=color)
def header(im,n,t,dark=False):
 c=white if dark else ink
 label(im,120,92,'ThermoSense',34,c,True,latin=True)
 label(im,1800,92,'%02d   /   11'%(n+1),27,c,anchor='rm',latin=True)
 line(im,121,141,1678,'#6685a0' if dark else '#a9c7d9')
 line(im,121,141,int(1678*(5*n+t)/55)+1,orange if dark else blue)
def reveal(im,x,y,s,size,t,c=ink,bold=True):
 q=out(t/.76)
 if q<=0:return
 f=font(size,bold,False)
 layer=Image.new('RGBA',(int(f.getlength(s))+24,size*2))
 label(layer,7,size,s,size,c,bold)
 layer.putalpha(layer.getchannel('A').point(lambda a:a*q))
 im.paste(layer,(x-7,round(y-size+42*(1-q))),layer)
def winds(im,t):
 dr=ImageDraw.Draw(im,'RGBA')
 for j in range(7):
  pts=[(x,round(780+32*j+66*math.sin(x/260+t*.78+j*.13))) for x in range(0,W,5)]
  dr.line(pts,fill=(74,145,193,50),width=2)
  k=int((t*66+j*58)%360);dr.line(pts[k:k+19],fill=(69,142,190,110),width=3)
def scenery(name,t):
 w=round(W*(1.055+.012*t))
 h=round(w/1.8)
 im=asset('@'+name).resize((w,h),Image.Resampling.BICUBIC)
 x=int((w-W)*.48);y=int((h-H)*.36)
 return im.crop((x,y,x+W,y+H))
def scene(n,t):
 if n in (0,10):
  im=scenery('cold' if n==0 else 'hot',t)
  if n==0:
   dr=ImageDraw.Draw(im,'RGBA')
   for j in range(95):
    x=(73*j+math.sin(j+t)*24-17*t)%W;y=(j*179+t*(22+j%54))%H;r=1+j%4
    dr.ellipse((x-r,y-r,x+r,y+r),fill=(255,255,255,125))
   reveal(im,139,162,'知温    /    ThermoSense',39,t)
   reveal(im,121,368,'18°C',235,t-.12)
   reveal(im,141,586,'手脚怎么还这么冷？',76,t-.84)
  else:
   c='#542c25'
   icon=crop('mobile',(15,15,50,51),128)
   im.paste(icon,(145,192),mask(icon.width,icon.height,40))
   reveal(im,309,255,'知温',114,t,c)
   reveal(im,140,413,'ThermoSense',103,t-.16,c)
   reveal(im,146,576,'感知冷暖，照顾自己。',55,t-.52,c,False)
  return im
 dark=n in [6,8]
 im=bg('dusk' if dark else 'mint' if n in (4,5) else 'warm' if n==9 else 'ice').copy()
 if n in [1,2,6,7]:winds(im,t+n*5)
 header(im,n,t,dark)
 X=150
 if n in [1,2,3,4,6,9]:
  data={1:('01    室内评估','从身边的','温度开始。','18°C   ·   久坐办公','mobile'),2:('02    环境参数','看见影响','散热的因素。','','mobile'),3:('03    个人条件','坐着办公，','穿了多少？','1.0 clo   /   1.1 met','layers'),4:('04    固定对比','如果多穿','一件呢？','毛衣长裤    →    厚冬装','layers'),6:('05    室外评估','5°C 的室外，','越湿越冷吗？','UTCI   /   通用热气候指数','outdoor'),9:('07    适用边界','屋里只有 3°C，','先去暖处。','超出范围，暂停估算 PMV','coldroom')}
  tag,a,b,c,name=data[n]
  col=white if dark else ink
  reveal(im,X,256,tag.split()[-1],37,t,orange if dark else blue)
  reveal(im,X,409,a,94,t-.13,col)
  reveal(im,X,534,b,94,t-.24,col)
  reveal(im,X,692,c,43,t-.5,'#c6e1fa' if dark else muted,False)
  x=1120+(1-out(t/.83))*200 if n in [1,6,9] else 1120
  y=192;w=580;h=736
  top=0
  
  if n==2:
   top=440*ease(t/1.65)
   for j,s in enumerate(['湿度  50%','相对风速  0.1 m/s','辐射温差  0°C']):
    reveal(im,X,652+65*j,s,36,t-.48-j*.42,muted,False)
  if n==3:top=440+350*ease(t/1.5)
  if n==4:
   top=(790 if t<2.5 else 807)*(1-ease((t-2.55)/1.35))
   if t>2.5:name='clothing'
  phone(im,name,x,y,top,w,h)
  if n==1:pulse(im,x+252*w/390,y+36*w/390,t-1.875)
  if n==3:pulse(im,x+187*w/390,y+(1133-top)*w/390,t-2.5)
  if n==4:pulse(im,x+306*w/390,y+(1054+(17 if t>=2.5 else 0)-top)*w/390,t-2.26)
  if n==6:pulse(im,x+326*w/390,y+36*w/390,t-.625)
 elif n==5:
  reveal(im,128,242,'同样 18°C，从偏冷到舒适。',64,t)
  for j,(nm,desc,score) in enumerate([('mobile','毛衣长裤','28%'),('clothing','厚冬装','9%')]):
   x=135+856*j;y=345+round(92*(1-out((t-.12-j*.34)/.85)))
   panel(im,crop(nm,(16,67,361,332),668),x+59,y)
   label(im,x+75,y+556,desc,40,ink,True)
   label(im,x+709,y+556,'预计不满意率  '+score,35,muted,anchor='rm')
  label(im,953,590,'→',76,blue,anchor='mm')
 elif n==7:
  q=ease((t-.55)/3.8);idx=round(q*40)
  name='rh'+str(idx);rh=math.floor(idx*2.5+.5)
  reveal(im,140,246,'只改变相对湿度',64,t)
  panel(im,crop(name,(16,67,374,258),765),135,367)
  panel(im,crop(name,(17,594,373,877),784),1005,291)
  x=1005+(85+205*rh/100-17)*784/356
  y=291+(780-594)*784/356
  pulse(im,x,y,t-.5)
  if .65<t<4.4:
   ImageDraw.Draw(im,'RGBA').ellipse((x-36,y-36,x+36,y+36),fill=(255,171,67,115),outline='white',width=4)
  label(im,140,860,'5°C    /    10 米风速 3 m/s    /    无辐射温差',34,muted)
 elif n==8:
  reveal(im,127,243,'这一次，升高了 2.9°C',72,t,white)
  reveal(im,130,345,'UTCI 等效温度    ·    气温 5°C，风速 3 m/s，辐射温差 0°C',35,t-.1,'#c7e4fe',False)
  dr=ImageDraw.Draw(im)
  for j in range(5):
   xx=200+j*375;dr.line((xx,456,xx,823),fill='#46769b',width=2)
   label(im,xx,878,str(j*25)+'%',34,white,anchor='mm')
  pts=[(200+i*15,round(782-(v-values[0])*92)) for i,v in enumerate(values)]
  k=round(100*ease((t-.28)/2.72))
  dr.line(pts[:k+1],fill=orange,width=9,joint='curve')
  for i in [0,k]:
   x,y=pts[i];dr.ellipse((x-13,y-13,x+13,y+13),fill=orange,outline=white,width=4)
   if i==0 or i>12:label(im,x,y-57,num(values[i])+'°C',45,white,True,anchor='mm')
  label(im,948,929,'相对湿度  /  RH',30,'#c6ddf1',anchor='mm')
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
  for i,t in enumerate([3,8,13,18,22,24.4,28,33,37,44,48,53]):
   sheet.paste(frame(round(t*30)).resize((720,405),Image.Resampling.LANCZOS),(i%2*720,i//2*405))
  sheet.save('film/contact.jpg',quality=95)
 else:
  enc=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-','-i','film/mix.wav','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-movflags','+faststart','知温.mp4'],stdin=sp.PIPE)
  for i in range(1650):
   if i%150==0:print('shot',i//150+1,flush=True)
   enc.stdin.write(frame(i).tobytes())
  enc.stdin.close()
  if enc.wait():raise RuntimeError('Encoding failed')
