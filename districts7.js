// Coordinates in the host region. Front is +Z, with a clear opening on the door axis.
const rows={
 joana:[-29,-7,3.22,3.35],clara:[-22.5,-7,3.15,3.08],
 miguel:[-32,53,3.15,3.36],lia:[-25.6,53,3.04,3.1],
 emerson:[62,107,3.72,3.76],bianca:[73,107,4.05,3.76],
 monica:[61,120,3.98,3.76],thomas:[69,120,3.65,3.76],
 aurora:[93,-69,3.51,3.76],ravi:[101,-69,3.83,3.76],
 celia:[91,-56,3.7,3.76],olivia:[99,-56,3.68,3.76],
 dandara:[116.8,-12,3.25,3.76],davi:[106,0,3.36,3.76]
};
export const plots=Object.fromEntries(Object.entries(rows).map(([id,[x,z,half,front]],i)=>[id,{
 town:i<4,site:[x,z],half,front,door:[x-.5,z+2.5],exit:[x-.5,z+3.7],lane:[x-.5,z+7]
}]));
export const rowsOf=town=>Object.fromEntries(Object.entries(plots).filter(([,p])=>p.town===town).map(([id,p])=>[id,p.site]));
export const streetsEast=[
 [[55,104],[55,114],[78,114],[85,114],[85,105]],
 [[55,114],[52,127],[76,127],[78,114]],
 [[87,-71],[87,-62],[108,-62],[108,-63]],
 [[82,-49],[96,-49],[108,-49],[108,-63]],
 [[117,-5],[99,-5],[99,7],[107,7]],
 [[110,-13],[110,-5]],[[87,-62],[82,-58],[82,-49]],[[99,7],[86,5]]
];
// Street façades only. Existing resident portals keep their identity.
export const infill=[
 ['ipê',21.45,3.7,3.24,3.84,'#ecba79','#9d5339','tome'],
 ['hortênsia',28.12,3.34,3.18,3.72,'#8cbeb3','#6f5962','familia'],
 ['pitanga',21.33,24.7,3.1,3.94,'#df9978','#537283','caio'],
 ['alecrim',27.85,25.35,3.12,3.29,'#a3bd88','#ab5d3a','tome'],
 // North: leave the inn's service alley open to the east.
 ['manacá',24.84,-22.91,2.7,3.15,'#94bbc3','#a95132','caio',4.24],
 ['jabuticaba',30.45,-22.94,2.7,3.14,'#e6bd89','#6f6259','tome',4.38],
 // Rosa's exit runs between the two western parcels.
 ['cedro',-29.17,22.2,2.36,2.94,'#ebb29d','#8d4941','familia',3.82],
 ['lírio',-22.62,22.18,2.53,2.93,'#b4cb94','#5e7176','caio',4.07],
 ['amora',40.05,23.36,3.38,3.57,'#e6ac68','#665252','familia',4.85],
 ['violeta',46.64,23.12,2.94,3.84,'#bca5bd','#9b4e36','tome',4.35],
 ['goiaba',2.31,44.51,3.1,3.5,'#83b5a6','#995542','tome',4.52],
 ['tulipa',8.58,44.24,3.03,3.77,'#e2a684','#69524b','caio',4.12],
 ['azaleia',22.04,44.31,3.08,3.7,'#ecce91','#526577','familia',4.74],
 ['quaresma',28.14,44.67,2.95,3.34,'#9dbace','#b46241','caio',4.27]
].map(([id,x,z,half,front,wall,roof,style,width=4.6])=>({id,site:[x,z],half,front,wall,roof,style,width}));
