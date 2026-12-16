from pathlib import Path
import zipfile,json,re
root=Path(__file__).resolve().parents[2]
for full in (False,True):
 dest=root/'v2'/('知温-杭州-完整工程.zip' if full else '知温-杭州-小程序.zip')
 with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  for f in sorted(root.rglob('*')):
   p=f.relative_to(root)
   if not f.is_file() or p.suffix=='.zip' or f.name.startswith('.') or f.name=='project.private.config.json' or '__pycache__' in p.parts:continue
   if p.parts[0]!='mini' and not (full and p.parts[0] in ['v2','tests','package.json','package-lock.json','知温.html','tools','web']):continue
   if f.name=='project.config.json':
    settings=json.loads(f.read_text());settings['appid']=''
    z.writestr(str(p),json.dumps(settings,indent=2))
   else:z.write(f,str(p))
  if full:z.writestr('README.md','请打开 v2/README.md 查看使用和验证说明。')
 with zipfile.ZipFile(dest) as z:
  assert z.testzip()==None
  assert not json.loads(z.read('mini/project.config.json'))['appid']
  assert not any(re.search(rb'wx[a-f0-9]{16}',z.read(n)) for n in z.namelist() if n.endswith(('.json','.js','.md','.log','.html')))
  for page in json.loads(z.read('mini/app.json'))['pages']:
   for ext in ('js','json','wxml','wxss'):assert f'mini/{page}.{ext}' in z.namelist()
  print(dest.name,len(z.namelist()),dest.stat().st_size)
