"""Repair district street mouths by clipping pedestrian paving against through lanes.
Run with Python + QGIS/GEOS. Input comes from the current game modules, not a screenshot.
"""
import json, subprocess, math
from qgis.core import QgsGeometry as G,QgsPointXY as P,QgsRectangle
from pathlib import Path
q="globalThis.location={search:'?planta7'};const {paths}=await import('./v5-layout.js'),{surfaces}=await import('./block7-data.js'),{districtPaving}=await import('./district-paving.js');const {paving,walkUV}=await import('./plan7-paving.js');const city=Object.fromEntries(Object.entries(paving).map(([k,a])=>[k,a.flatMap((v,i)=>i%2?[]:[v,a[i+1],k==='walk'?walkUV[i]:v/(k==='road'?2.35:2.76),k==='walk'?walkUV[i+1]:a[i+1]/(k==='road'?2.35:2.76)])]));console.log(JSON.stringify({paths,surfaces,districtPaving,city}));"
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',q]))
def poly(a):
 p=[P(a[i],a[i+1]) for i in [0,4,8]]
 return G.fromPolygonXY([p+[p[0]]])
def triangles(a):
 for i in range(0,len(a),12):
  yield i,poly(a[i:i+12])
def bounds(g):
 return g.boundingBox()
def uv_at(a,x,z):
 x0,z0,u0,v0,x1,z1,u1,v1,x2,z2,u2,v2=a
 det=(x1-x0)*(z2-z0)-(x2-x0)*(z1-z0)
 if abs(det)<1e-10:return u0,v0
 w1=((x-x0)*(z2-z0)-(x2-x0)*(z-z0))/det
 w2=((x1-x0)*(z-z0)-(x-x0)*(z1-z0))/det
 return u0+w1*(u1-u0)+w2*(u2-u0),v0+w1*(v1-v0)+w2*(v2-v0)
def mesh(g,fun):
 if g.isEmpty() or g.area()<1e-8:return []
 out=[]
 for shape in g.constrainedDelaunayTriangulation().asGeometryCollection():
  if shape.area()<1e-8:continue
  ring=shape.asPolygon()[0]
  for pt in ring[:3]:
   x,z=pt.x(),pt.y();out.extend(round(i,5) for i in [x,z,*fun(x,z)])
 return out
avenues={0,1,2,4,5,6,7,11,12,13,14,15,16,19,20,22,23,24,25,26,27,28,31,32,33,41,42}
patches={}
for name in ['surfaces','districtPaving']:
 base=data[name]
 rd=G.unaryUnion([g for _,g in triangles(base['road'])])
 walk=G.unaryUnion([g for k in ['curb','walk','ochre'] for _,g in triangles(base.get(k,[]))])
 extent=walk.buffer(3,3);mask=[]
 for i,path in enumerate(data['paths']):
  if i>=34 and i not in (41,42):continue
  line=G.fromPolylineXY([P(x,z) for x,z in path])
  if not line.boundingBox().intersects(extent.boundingBox()):continue
  line=line.intersection(extent)
  if line.isEmpty():continue
  # A through lane already on the existing carriageway must not widen it.
  # Only the exposed segment outside that road owns the pedestrian crossing.
  exposed=line.difference(rd.buffer(.12,3))
  if exposed.isEmpty():continue
  width=2.61 if i in avenues else 1.8
  m=exposed.buffer(width,4).intersection(walk)
  if m.area()>.001:mask.append(m)
 if not mask:continue
 mask=G.unaryUnion(mask)
 # Keep the house yards/gardens untouched: only existing public walkway
 # polygons get reclassified at mouths, leaving plot footprints unchanged.
 result={'road':{'remove':[],'add':[]}}
 for k in ['curb','walk','ochre']:
  if k not in base:continue
  rm=[];ad=[];covered=0
  for i,t in triangles(base[k]):
   if t.area()<1e-8 or not t.boundingBox().intersects(mask.boundingBox()):continue
   cut=t.intersection(mask)
   if cut.isEmpty() or cut.area()<1e-7:continue
   left=t.difference(mask);a=base[k][i:i+12]
   rm.append(i//12);ad.extend(mesh(left,lambda x,z:uv_at(a,x,z)))
   result['road']['add'].extend(mesh(cut,lambda x,z:(x/2.35,z/2.35)))
   covered+=cut.area()
  if rm:result[k]={'remove':rm,'add':ad}
  print(name,k,'reclassified',round(covered,3),'triangles',len(rm),'replacement',len(ad)//12)
 patches[name]=result
# The actual screenshot is the eastern seam at (82,6.8). Replace its
# rounded, conflicting ends with a single road + kerb ring which spans
# both map chunks. Only the public right of way within this small patch
# is affected; residential yards/gardens are excluded.
def rectangle(x,z,a,b):return G.fromRect(QgsRectangle(x,z,a,b))
def line(coords):return G.fromPolylineXY([P(x,z) for x,z in coords])
from qgis.core import Qgis
area=rectangle(79.52,1.1,91.8,11.65)
axes=[line([(74,6.8),(82,6.8),(86,5),(92,5.92),(99,7)]),line([(86,5),(92,9),(93,16),(94,18)])]
# Restrict replacement to the paved corridor and immediate joins, retaining
# all green outside. Use square end caps so sidewalks never form an island
# across a continuation of the road.
r=G.unaryUnion([a.buffer(1.78,5,Qgis.EndCapStyle.Flat,Qgis.JoinStyle.Round,2) for a in axes]).intersection(area)
w=G.unaryUnion([a.buffer(3.02,5,Qgis.EndCapStyle.Flat,Qgis.JoinStyle.Round,2) for a in axes]).intersection(area)
oldroad=[];oldwalk=[]
for id in ['city','districtPaving']:
 base=data[id]
 # Use the already-reconciled surfaces for the second cut.
 previous=patches.get(id,{})
 def edited(k):
  a=base.get(k,[]);p=previous.get(k,{})
  skip=set(p.get('remove',[]));return [x for i in range(0,len(a),12) if i//12 not in skip for x in a[i:i+12]]+p.get('add',[])
 for k in ['road','walk','curb','ochre']:
  a=edited(k)
  for i,t in triangles(a):
   if not t.boundingBox().intersects(area.boundingBox()):continue
   cut=t.intersection(area)
   if cut.area()<1e-7:continue
   (oldroad if k=='road' else oldwalk).append(cut)
# Preserve old perpendicular network and remove any narrow footprint islands
# created by capped sidewalks. Keep only the contiguous new sidewalk band.
oldR=G.unaryUnion(oldroad);oldW=G.unaryUnion(oldwalk)
r=G.unaryUnion([r,oldR.intersection(area.difference(rectangle(80.02,1.6,91.3,11.15)))]).intersection(area)
# Existing roads at the seam are owned by the unified layer: no double draw.
f=G.unaryUnion([w,oldW,r]).intersection(area)
# The remaining sidewalk should stay near the joined roadway. Exclude a
# one-stone splinter or isolated triangle; the outer verge stays lawn.
outer=r.buffer(1.24,5).intersection(f)
curb=r.buffer(.18,3).intersection(outer).difference(r)
walk=outer.difference(r.buffer(.18,3))
# Use a consistent neutral stone at intersections and a mosaic only on
# straight runs at the other side of the patch. This avoids UV pinching.
junction={'road':mesh(r,lambda x,z:(x/2.35,z/2.35)),
          'curb':mesh(curb,lambda x,z:(x/2.4,z/2.4)),
          'ochre':mesh(walk,lambda x,z:(x/2.4,z/2.4))}
# Subdivide by metre strips for accurate terrain drape at variable heights.
def split_mesh(g,fun):
 out=[]
 for x in range(math.floor(area.boundingBox().xMinimum()),math.ceil(area.boundingBox().xMaximum())):
  for z in range(math.floor(area.boundingBox().yMinimum()),math.ceil(area.boundingBox().yMaximum())):
   tile=g.intersection(rectangle(x,z,x+1,z+1));out.extend(mesh(tile,fun))
 return out
junction={k:split_mesh(g,lambda x,z:(x/(2.35 if k=='road' else 2.4),z/(2.35 if k=='road' else 2.4))) for k,g in [('road',r),('curb',curb),('ochre',walk)]}
# Other open city/valley mouths get a short single stone surface over
# the chunk edge. It begins at the existing 3.44 m street width, gradually
# widens to the outer road, and never adds a sidewalk in a driving lane.
# River bridges are deliberately left alone.
mouths=[
 (82,28.5,1,0),(82,59,1,0),(55,70,0,1),(55,-13,0,-1),
 (37,83,1,0),(0,94,0,1),(15.45,-27,0,-1),(-17,-27,0,-1)
]
shapes=[]
for x,z,dx,dz in mouths:
 def at(t,w):return P(x+dx*t-dz*w,z+dz*t+dx*w)
 pts=[at(t,w) for t,w in [(-1.2,1.72),(0,1.72),(1.4,2.12),(3.25,2.45),(3.25,-2.45),(1.4,-2.12),(0,-1.72),(-1.2,-1.72)]]
 shapes.append(G.fromPolygonXY([pts+[pts[0]]]))
mouthRoad=G.unaryUnion(shapes)
for g in shapes:
 b=g.boundingBox()
 for x in range(math.floor(b.xMinimum()),math.ceil(b.xMaximum())):
  for z in range(math.floor(b.yMinimum()),math.ceil(b.yMaximum())):
   junction['road'].extend(mesh(g.intersection(rectangle(x,z,x+1,z+1)),lambda x,z:(x/2.35,z/2.35)))
clipArea=G.unaryUnion([area,mouthRoad])
# Clip original triangles against the joined surface. Rebuild edits
# relative to their original buffer so the runtime patch is deterministic.
for id in ['city','districtPaving']:
 base=data[id];previous=patches.get(id,{})
 result={}
 for k in ['road','curb','walk','ochre']:
  a=base.get(k,[]);prev=previous.get(k,{})
  skip=set(prev.get('remove',[]));ad=[];rm=set(skip)
  def keep(seq,orig):
   for i,t in triangles(seq):
    pts=seq[i:i+12]
    if orig and i//12 in skip:continue
    if not t.boundingBox().intersects(clipArea.boundingBox()) or t.intersection(clipArea).area()<1e-7:
     if not orig:ad.extend(pts)
     continue
    if orig:rm.add(i//12)
    ad.extend(mesh(t.difference(clipArea),lambda x,z:uv_at(pts,x,z)))
  keep(a,True);keep(prev.get('add',[]),False)
  result[k]={'remove':sorted(rm),'add':ad}
 patches[id]=result
print('Unified east mouth areas',r.area(),curb.area(),walk.area(),'other mouths',mouthRoad.area())
Path('street-joins-629.js').write_text('// Generated by tools/street-joins-629.py; public street mouths only.\nexport const joins='+json.dumps(patches,separators=(',',':'))+';\nexport const eastJunction='+json.dumps(junction,separators=(',',':'))+';\n')
print('Output bytes',Path('street-joins-629.js').stat().st_size)
