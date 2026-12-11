"""Compile Ton's retopologized GLB into a small, skinned Harvestão asset."""
from pathlib import Path
import io, json, struct, sys
import numpy as np
from PIL import Image
from collections import defaultdict
from scipy.sparse import coo_matrix

p=Path(sys.argv[1]).read_bytes()
jlen=struct.unpack_from('<I',p,12)[0]; j=json.loads(p[20:20+jlen]); binary=memoryview(p)[28+jlen:]
v=j['bufferViews']
def data(k):
 b=v[k];start=b.get('byteOffset',0);return binary[start:start+b['byteLength']]
def read(k):
 a=j['accessors'][k];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];cols={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
 return np.frombuffer(data(a['bufferView']),dtype=t,count=a['count']*cols,offset=a.get('byteOffset',0)).reshape(-1,cols).copy()
mesh=j['meshes'][0]['primitives'][0]; attr=mesh['attributes']
pos=read(attr['POSITION'])*1.5
normal=read(attr['NORMAL']);uv=read(attr['TEXCOORD_0']);uv[:,1]=1-uv[:,1]
tri=read(mesh['indices']).reshape(-1,3)
assert len(pos)<65536 and pos[:,1].max()>1.7 and abs(pos[:,1].min())<.001
def smooth(x,a,b):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
x,y,z=pos.T;lat=np.abs(x)
r=np.zeros((len(pos),24),dtype=np.float32)
head=smooth(y+.18*np.maximum(z-.08,0),1.037,1.11)
# The neck shares weight with the collar, but the backpack and straps do not.
head*=1-(1-smooth(z,-.19,-.09))*(1-smooth(y,1.067,1.151))
threshold=np.interp(y,[.52,.68,.83,.91,.96,1.007,1.05],[.243,.249,.237,.211,.179,.180,.188])
arms=smooth(lat,threshold-.035,threshold+.055)*(1-smooth(y,.94,1.022))*smooth(y,.485,.515)
arms*=1-(1-smooth(z,-.163,-.048))*(1-smooth(lat,.207,.345))
leg=(1-arms)*(1-head)*(1-smooth(y,.51,.667));arms*=1-head
r[:,1]=head;r[:,0]=1-head-arms-leg
for side in (0,1):
 side_gate=np.where(x>=0,side==1,side==0)
 a=arms*side_gate
 shoulder=np.minimum(a,r[:,0])*np.clip(1-abs(y-.890)/.14,0,1)*.30
 r[:,0]-=shoulder
 support=np.minimum(a*.55,shoulder)
 r[:,16+side]=shoulder+support;a-=support
 along=(lat-.347)*.59-(y-.757)*.81
 e=smooth(along,-.077,.092);elbow=.52*(1-smooth(np.abs(along),.015,.083))
 wrist=smooth((lat-.462)*.66-(y-.652)*.75,-.044,.063)
 finger=smooth((lat-.498)*.68-(y-.590)*.73,.014,.065)*smooth(lat,.436,.512)
 thumb=smooth(z,.083,.142)*(1-smooth(lat,.459,.512))*(1-smooth(y,.579,.633))*smooth(lat,.408,.455)
 finger*=1-thumb
 remain=1-finger-thumb
 r[:,2+side]=a*(1-e)*(1-elbow)*remain
 r[:,10+side]=a*e*(1-elbow)*(1-wrist)*remain
 r[:,18+side]=a*e*(1-elbow)*wrist*remain
 r[:,14+side]=a*elbow*remain
 r[:,20+side]=a*finger;r[:,22+side]=a*thumb
 leg_right=smooth(x,-.035,.035)
 q=leg*(leg_right if side else (1-leg_right))
 knee=1-smooth(y,.257,.451);boot=1-smooth(y,.122,.200)
 assist=.47*(1-smooth(np.abs(y-.344),.014,.085))
 b=4+side*3
 r[:,b]=q*(1-knee)*(1-assist);r[:,b+1]=q*knee*(1-boot)*(1-assist)
 r[:,b+2]=q*knee*boot*(1-assist);r[:,12+side]=q*assist
# Weld UV duplicates only for smoothing; match weights across texture seams.
_,weld=np.unique(np.round(pos*100000).astype('i4'),axis=0,return_inverse=True)
nW=int(weld.max())+1
_,rep=np.unique(weld,return_index=True)
topo=weld[tri]
edges=np.concatenate([topo[:,[0,1]],topo[:,[1,2]],topo[:,[2,0]]])
edges=np.unique(np.concatenate([edges,edges[:,::-1]]),axis=0)
arr=coo_matrix((np.ones(len(edges)),(edges[:,0],edges[:,1])),shape=(nW,nW)).tocsr()
deg=np.maximum(1,np.asarray(arr.sum(axis=1)).ravel())[:,None]
ref=r[rep];curr=ref.copy()
rate=np.full((nW,1),.43);rate[(ref[:,1]>.996)|(ref[:,6]>.996)|(ref[:,9]>.996)]=0
for i in range(4): curr=(arr@curr/deg)*rate+ref*(1-rate)
w=curr[weld]; js=np.argsort(-w,axis=1)[:,:4]; ws=np.take_along_axis(w,js,axis=1);ws/=ws.sum(axis=1,keepdims=True)
qw=np.round(ws*255).astype('i2');qw[:,0]+=255-qw.sum(axis=1)
assert qw.min()>=0 and qw.max()<=255
nr=np.zeros((len(pos),4),'i1');nr[:,:3]=np.round(np.clip(normal,-1,1)*127)
colors=np.full((len(pos),4),255,'u1')
meta=json.dumps(dict(vertexCount=len(pos),indexCount=tri.size,uv=True,groups=[dict(role='atlas-fixed',start=0,count=tri.size)],bounds=dict(min=pos.min(axis=0).tolist(),max=pos.max(axis=0).tolist())),separators=(',',':')).encode()
buf=b'HFX1'+struct.pack('<I',len(meta))+meta+b'\0'*((-len(meta))%4)
buf+=pos.astype('<f4').tobytes()+nr.tobytes()+colors.tobytes()+js.astype('u1').tobytes()+qw.astype('u1').tobytes()+tri.astype('<u2').tobytes()
buf+=b'\0'*((-len(buf))%4)+uv.astype('<f4').tobytes()
dst=Path('farmer-ton/meshy-assets');dst.mkdir(exist_ok=True)
(dst/'fazendeira.bin').write_bytes(buf)
m=j['materials'][mesh['material']]
def tex(ref,name,size,quality):
 tid=m['pbrMetallicRoughness']['baseColorTexture']['index'] if ref=='base' else m['normalTexture']['index']
 image=j['images'][j['textures'][tid]['source']]
 im=Image.open(io.BytesIO(data(image['bufferView']))).convert('RGB');im.thumbnail((size,size),Image.Resampling.LANCZOS);im.save(dst/name,'WEBP',quality=quality,method=6)
tex('base','fazendeira-cor.webp',1024,90)
tex('normal','fazendeira-normal.webp',512,77)
print(len(pos),len(tri),[(f.name,f.stat().st_size) for f in dst.iterdir()])
