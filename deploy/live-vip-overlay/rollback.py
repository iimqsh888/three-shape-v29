import sys,json,shutil,os
from pathlib import Path
backup=Path(sys.argv[1]);data=json.loads((backup/'manifest.json').read_text());root=Path(data['root'])
for item in sorted(data['files'],key=lambda x:x['path']=='index.html'):
 target=root/item['path']
 if item['existed']:
  source=backup/'files'/item['path'];target.parent.mkdir(parents=True,exist_ok=True);temp=target.with_name(target.name+'.vip-rollback');shutil.copy2(source,temp)
  if os.geteuid()==0:os.chown(temp,item['uid'],item['gid'])
  os.replace(temp,target)
 elif target.exists():target.unlink()
print('已恢复发布前的文件：'+str(root))
