// Coordenadas locais do lago. A varanda fica do lado sul de cada casa.
export const lakeCabins=[
 {x:14,z:-15.5,wall:'#e8b688',roof:'#7f9790',label:'Casa do Remanso'},
 {x:-14.5,z:-15.2,wall:'#e8cf9c',roof:'#a86650',label:'Casa das Garças'}
];
// One short jetty per cabin. Timber, walk surface and water openings share dimensions.
// The lower deck is asymmetric about the historic lane at 48.72.
export const lakeBridges=[[20.5,2.82],[47.55,3.28]];
export const piers=[
 {x:-14.5,z:-9.45,w:1.96,d:4.5,h:.168},
 {x:-6,z:-11.71,w:2.64,d:5.38,h:.175},
 {x:14,z:-9.6,w:2.08,d:4.8,h:.168}
];
export const decks=[
 {x:-3.92,z:-14.19,w:2.6,d:1.36,h:.175},
 ...piers,
 ...lakeCabins.map(o=>({x:o.x,z:o.z+2.22,w:6.5,d:3.34,h:.168}))
];
export function porchHeight(x,z){
 for(const p of decks)if(Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)return p.h;
 if(Math.abs(x-15)<=2.65&&lakeBridges.some(([v,r])=>Math.abs(z-v)<r+.01))return .053;
 return 0;
}
