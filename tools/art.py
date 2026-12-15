"""Original layered landscape illustrations. Run from project root."""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np, math,random
W,H=1800,1000
def rgb(s):return tuple(bytes.fromhex(s))
def blend(a,b,f):return tuple(round(x*(1-f)+y*f) for x,y in zip(a,b))
def paint(name,colors):
 random.seed(37)
 top,base,sun,far,lit,shadow,pine,near,front=map(rgb,colors.split())
 im=Image.new('RGB',(W,H));g=ImageDraw.Draw(im)
 for y in range(H):g.line((0,y,W,y),blend(top,base,min(1,y/660)))
 def circle(x,y,r,c):g.ellipse((x-r,y-r,x+r,y+r),fill=c)
 x,y=1360,310
 halo=Image.new('RGB',(W,H),sun);mask=Image.new('L',(W,H))
 ImageDraw.Draw(mask).ellipse((x-240,y-240,x+240,y+240),200)
 im.paste(halo,mask=mask.filter(ImageFilter.GaussianBlur(140)))
 circle(x,y,118,sun)
 def ridge(points,rough,c):
  arr=np.interp(np.arange(W),*zip(*points))
  for size in (75,30,12,5,2):
   xx=np.arange(0,W+size,size)
   arr+=np.interp(np.arange(W),xx,[random.uniform(-1,1)*rough*(size/75)**.72 for _ in xx])
  g.polygon([(0,H),*enumerate(arr),(W,H)],fill=c)
  return arr
 ridge([(0,820),(700,715),(900,477),(976,503),(1070,421),(1150,477),(1250,395),(1360,487),(1720,331),(1800,370)],18,far)
 r=ridge([(0,800),(700,730),(935,550),(1050,600),(1175,510),(1230,530),(1470,314),(1530,380),(1600,421),(1730,305),(1800,360)],15,lit)
 for a,b in [(1470,1190),(1730,1470),(1175,940),(935,700)]:
  pts=[(xx,r[xx]) for xx in range(a,min(W,a+265))]
  pts.extend([(min(a+265,W),790),(a-150,770),(a-12,r[a]+165),(a-42,r[a]+182),(a-4,r[a]+89),(a-13,r[a]+95)])
  g.polygon(pts,fill=shadow)
 def tree(x,y,h,col):
  g.line((x,y,x,y-h),fill=col,width=max(1,int(h*.022)))
  for j in range(12):
   q=j/13; w=(.018+.16*q)*h*random.uniform(.68,1.08)
   k=y-h*(1-q)
   g.polygon([(x,k),(x-w,k+.24*h),(x,k+.20*h),(x+w,k+.24*h)],fill=col)
 r=ridge([(0,755),(320,754),(590,751),(900,700),(1180,657),(1800,430)],8,pine)
 for a in range(0,W,4):tree(a,r[a]+5,random.uniform(9,52)*(1+max(0,a-1400)/350),pine)
 def hill(a,b,c,co):
  xs=np.arange(W);h=a+b*np.sin(xs/420+c)
  g.polygon([(0,H),*enumerate(h),(W,H)],fill=co);return h
 hill(810,63,3.6,lit)
 h=hill(815,98,.4,near)
 for a in [1120,1158,1480,1600,1665,1690,1760]:
  tree(a,h[a]+5,random.uniform(76,185),front)
 # cabin and warm window
 x,y=1350,int(h[1350])
 g.polygon([(x-93,y+22),(x-93,y-72),(x-37,y-137),(x+102,y-104),(x+102,y-25)],fill=front)
 g.polygon([(x-87,y+21),(x-87,y-66),(x-37,y-127),(x+13,y-66),(x+13,y+1)],fill=blend(front,sun,.22))
 g.rectangle((x+50,y-145,x+68,y-90),fill=front)
 g.polygon([(x-37,y-137),(x+61,y-154),(x+120,y-87),(x+13,y-62)],fill=front)
 g.line([(x-103,y-60),(x-37,y-139),(x+61,y-157),(x+120,y-87)],fill=lit,width=11)
 for j in [-67,-39,32,65]:
  z=y-46-(j+67)//6
  g.rectangle((x+j,z,x+j+17,z+31),fill=(255,193,97))
 for a in [80,153,231,296,350,543,791,845,890,980,997,1510,1560,1740,1798]:
  tree(a,h[a]+22,random.uniform(54,172),front)
 hill(965,122,2.7,front)
 for j in range(6):
  x=random.randint(900,1230);y=random.randint(168,356);w=random.randint(9,20)
  g.line([(x-w,y-5),(x-5,y-3),(x,y+3),(x+6,y-3),(x+w,y-6)],fill=pine,width=3)
 arr=np.array(im,dtype=float)+np.random.default_rng(4).normal(0,3,(H,W,1))
 Image.fromarray(arr.clip(0,255).astype('uint8')).resize((1260,700),Image.Resampling.LANCZOS).save('mini/art/'+name+'.jpg',quality=91)
paint('cold','91c6ef fbeddb fff7d8 a1bdd7 dff4ff 80a9d2 416fa0 c9e8fc 18416a')
paint('mild','a2d8d5 fff2d7 fff4ba 95bcb9 d3e6d0 89b5a5 427d77 b6d5aa 194f4c')
paint('hot','ffbf90 ffe9ce fff4bd e7a174 ffd9ad ed9463 b35b44 f3af70 75382f')
