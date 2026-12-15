"""Local delivery archives omit account-specific IDE settings."""
from pathlib import Path
import json,zipfile
root=Path(__file__).resolve().parent.parent
for small in (True,False):
 name='知温-小程序.zip' if small else 'ThermoSense-完整工程.zip'
 with zipfile.ZipFile(root/name,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  for f in sorted((root/'mini' if small else root).rglob('*')):
   p=f.relative_to(root)
   if not f.is_file() or f.name.startswith('.') or f.suffix=='.zip' or set(p.parts)&{'node_modules','__pycache__','.git','project.private.config.json'}:continue
   if f.name=='project.config.json':
    config=json.loads(f.read_text())
    config['appid']=''
    z.writestr(str(p),json.dumps(config,indent=2))
   else:z.write(f,str(p))
 with zipfile.ZipFile(root/name) as z:
  assert z.testzip() is None
  assert not json.loads(z.read('mini/project.config.json'))['appid']
  assert 'mini/pages/home/index.json' in z.namelist()
  print(name,len(z.namelist()),(root/name).stat().st_size)
