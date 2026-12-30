"""Run from repository root with Node and Shapely >= 2.1.
Keep plan7.js and the generated road mesh in sync.
"""
import json,subprocess
from shapely import LineString,Polygon,Point,box,union_all,get_parts,constrained_delaunay_triangles
def read(q):return json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{spine,table,east}} from './plan7.js';console.log(JSON.stringify({q}))"]))
from districts7 import parcels,mesh
axis=read('spine')
left,right,top,bottom=read('east')
box7=box(-37,-27,37,94).union(box(left,top,right,bottom))
def ribbon(foot,extra):
 return union_all([LineString([(s['x'],s['z']),(s['u'],s['v'])]).buffer(s['w']+extra,quad_segs=3)for s in axis if s['foot']==foot]).intersection(box7)
road=ribbon(False,0)
# The river bend and the west street share one carriageway between junctions.
# Keep the town-side walk, excluding the redundant inner curb and mosaic.
road=road.union(box(-37,-12.75,-34.4,36))
plaza=Polygon([(-13.9,-18),(12.6,-14),(12.6,25.05),(-13.9,25.05)])
# Stone apron and eight radial footpaths. Turf remains between walks.
from math import sin,cos,pi
centre=round(read("table().find(r=>r.chave==='village:coreto').anchor")[1],3)
ring=Point(0,centre).buffer(7.1,quad_segs=4)
rays=[LineString([(0,centre),(20*cos(i*pi/4),centre+20*sin(i*pi/4))]).buffer(.91) for i in range(8)]
park=union_all([ring,*rays,LineString([(0,-14),(0,centre)]).buffer(2.45),plaza.boundary.buffer(1.05),box(-4,-16,4,-8)]).intersection(plaza)
walk=union_all([ribbon(False,1.15),ribbon(True,.12),park])
matrix=read('table()')
yard,green=parcels(True)
walk=walk.union(yard)
# Pedestrian lane from the square side to the eastern sidewalk.
walk=walk.union(box(16,28.64,34,30.29))
# Shared pedestrian frontages link both ends to the local sidewalks.
for strip in [box(34,26.94,55,28.62),box(-3,48,34,49.48)]:
 walk=walk.union(strip)
for r in matrix:
 if not r['link'] or r['chave'].startswith('residentHome:'):continue
 x,z=r['anchor']
 walk=walk.union(box(x-3.26,z-2.45,x+3.26,z+3.47))
 x,z=r['anchor'];u,v=r['link']
 if v<z+2:
  d=1 if u>x else -1
  l=[(x-.5,z+2),(x-.5,z+4),(x+4.15*d,z+4),(x+4.15*d,v),(u,v)]
 else:l=[(x-.5,z+2),(x-.5,z+3.5),(u,v)]
 walk=walk.union(LineString(l).buffer(.78,quad_segs=3))
# Clip every finish on the same grade breaks. Independent simplification
# used to bridge corner radii with straight chords through neighbouring tiles.
breaks=[-27,-26,-25,-24,-23,31,32,33,34,35,36,94]
def strips(area):
 for a,b in zip(breaks,breaks[1:]):
  if area.is_empty or area.bounds[1]>=b or area.bounds[3]<=a:continue
  clip=area.intersection(box(-37,a,right,b))
  if clip.area>0:yield clip
def tris(area):
 out=[]
 for clip in strips(area):
  for tri in get_parts(constrained_delaunay_triangles(clip)):
   out.extend([round(i,5)for xy in list(tri.exterior.coords)[:3] for i in xy])
 return out
# Reserve the Portuguese mosaic for the ceremonial axis and forecourt.
sidewalk=walk.difference(road)
axisTile=sidewalk.intersection(box(-1.74,-9.45,1.74,11.36))
curb=sidewalk.intersection(road.buffer(.18,quad_segs=2))
# Chain consecutive segments by street. Curbs and corner returns share boundaries.
runs=[]
for t in axis:
 if t['foot']:continue
 start=(t['x'],t['z'])
 if not runs or runs[-1][0][-1]!=start or runs[-1][1]!=t['w']:runs.append(([start],t['w']))
 runs[-1][0].append((t['u'],t['v']))
waves=[];uv=[]
def emit(name,patch,project):
 for clip in strips(patch.buffer(0)):
  for tri in get_parts(constrained_delaunay_triangles(clip.segmentize(1.1))):
   for x,z in list(tri.exterior.coords)[:3]:
    waves.extend([round(x,5),round(z,5)])
    uv.extend(round(i,5) for i in project(x,z))
emit('walk',axisTile,lambda x,z:(z/3.24,x/2.6))
rest=mesh([(LineString(a),w+1.15)for a,w in runs],sidewalk-axisTile-curb,emit)
data={'road':tris(road),'walk':waves,'curb':tris(curb),'ochre':tris(rest),'grass':tris(green-walk-road)}
# The flower beds follow the negative space of the radial paths.
from shapely import maximum_inscribed_circle
limits=plaza.difference(walk.union(road)).difference(union_all([box(-13,-6,-7,.4),box(7,1,13,8)]))
beds=[]
for part in get_parts(limits.buffer(-.44).buffer(.26,quad_segs=3)):
 if part.area<5:continue
 c,r=maximum_inscribed_circle(part,tolerance=.08).coords
 if Point(c).distance(Point(r))<.78:continue
 beds.append(dict(center=c,edge=list(part.simplify(.09).exterior.coords)[:-1]))
open('plan7-beds.js','w').write('// From tools/plan7-paving.py\nexport const beds='+json.dumps(beds,separators=(',',':'))+';\n')
print({k:len(v)//6 for k,v in data.items()})
open('plan7-paving.js','w').write('// Generated from plan7.spine and parcel entrances. No overlapping pavements.\nexport const paving='+json.dumps(data,separators=(',',':'))+';\n')


with open('plan7-paving.js','a') as f:f.write('export const walkUV='+json.dumps(uv,separators=(',',':'))+';\n')
