#!/usr/bin/env python3
import os,sys,json,re,shutil,hashlib,time,stat
from pathlib import Path
package=Path(__file__).resolve().parent
root=Path(sys.argv[1]).resolve(strict=True)
index=root/'index.html'
if not index.is_file():raise SystemExit('没有找到 index.html；请传入 3shape.cc 的实际静态网站根目录。')
html=index.read_text()
expected='index-CHrim3Wg.js'
if expected not in html:raise SystemExit('线上主程序版本与本补丁基线不符，未修改文件。请先核对站点根目录或版本。')
asset=root/'assets'/expected
wanted=json.loads((package/'baseline.json').read_text())['mainBundleSha256']
if not asset.is_file() or hashlib.sha256(asset.read_bytes()).hexdigest()!=wanted:raise SystemExit('线上主程序文件与基线哈希不符，未修改文件。')
if 'v29-mint.js' not in html and 'v29-mint-vip.js' not in html:raise SystemExit('未找到预期的铸造进度入口，未修改文件。')
# Only rewrite the supplemental mint entry; retain the deployed application and rules scripts.
html=re.sub(r'(["\'])\./assets/v29-mint(?:-vip)?\.js(?:\?[^"\']*)?\1','"./assets/v29-mint-vip.js?v=20261130-vip2"',html)
marker='<!-- three-shape-vip-overlay -->'
block=marker+'<script type="module" src="./assets/v29-vip.js?v=20261130-vip2"></script>'
html=re.sub(re.escape(marker)+r'<script\b[^>]*></script>','',html)
if '</head>' not in html:raise SystemExit('HTML 缺少 head 结束标签，未修改文件。')
html=html.replace('</head>',block+'</head>',1)
html=re.sub(r'<title>.*?</title>','<title>Three Shape · AGENT VIP 进阶</title>',html,flags=re.S)
html=re.sub(r'<meta[^>]*name=.description.[^>]*>', '<meta name="description" content="Three Shape · AGENT VIP 进阶：以 Agent ID 为核心的 VIP 身份进阶项目，水果收藏与挑战为游戏玩法，活动权益以规则为准。"/>', html)

changes={p.relative_to(package/'payload').as_posix():p.read_bytes() for p in (package/'payload').rglob('*') if p.is_file()}
changes['index.html']=html.encode()
manifest=root/'agent-manifest.json'
if manifest.is_file():
 m=json.loads(manifest.read_text());m['name']='Three Shape · AGENT VIP 进阶';m['description']='Agent ID-based VIP progression; fruit challenges are gameplay.';m['vip']={'config':'./api/vip.json','abi':'./contracts/abi/ThreeShapeDiamondVIPV29.json','entry':'./#vip'};changes['agent-manifest.json']=(json.dumps(m,ensure_ascii=False,indent=2)+'\n').encode()
backup=Path('/var/backups/three-shape-vip')/(time.strftime('%Y%m%d-%H%M%S')+'-'+str(os.getpid()))
backup.mkdir(parents=True)
records=[]
for rel in changes:
 target=root/rel
 if target.is_symlink():raise SystemExit('目标文件是符号链接，已停止：'+str(target))
 existed=target.exists();record={'path':rel,'existed':existed}
 if existed:record.update(uid=target.stat().st_uid,gid=target.stat().st_gid)
 records.append(record)
 if existed:
  dst=backup/'files'/rel;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(target,dst)
(backup/'manifest.json').write_text(json.dumps({'root':str(root),'files':records},indent=2))
shutil.copy2(package/'rollback.py',backup/'rollback.py')
(backup/'rollback.sh').write_text('#!/usr/bin/env bash\nset -euo pipefail\npython3 "$(dirname -- "$0")/rollback.py" "$(dirname -- "$0")"\n')
# Install assets first and replace HTML last, so all referenced resources already exist.
try:
 for rel,data in sorted(changes.items(),key=lambda item:item[0]=='index.html'):
  target=root/rel;target.parent.mkdir(parents=True,exist_ok=True)
  mode=stat.S_IMODE(target.stat().st_mode) if target.exists() else 0o644
  owner=target.stat() if target.exists() else index.stat()
  temp=target.with_name(target.name+'.vip-pending')
  temp.write_bytes(data);temp.chmod(mode)
  if os.geteuid()==0:os.chown(temp,owner.st_uid,owner.st_gid)
  os.replace(temp,target)
except Exception:
 import subprocess
 subprocess.run([sys.executable,str(backup/'rollback.py'),str(backup)],check=True)
 raise
print('发布完成：'+str(root))
print('备份目录：'+str(backup))
print('回滚命令：sudo bash '+str(backup/'rollback.sh'))
print('请打开 https://3shape.cc/?v=20261130-vip2 检查黑洞入口、新徽章及两处位置。')
print('静态文件已替换，无需修改 Nginx 配置或重启 MCP 服务。')
