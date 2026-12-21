// Coordenadas locais do lago. A varanda fica do lado sul de cada casa.
export const lakeCabins=[
 {x:14,z:-15.5,wall:'#e8b688',roof:'#7f9790',label:'Casa do Remanso'},
 {x:-14.5,z:-15.2,wall:'#e8cf9c',roof:'#a86650',label:'Casa das Garças'}
];
export function porchHeight(x,z){
 if(x>=-4.6&&x<=-.95&&Math.abs(z+14.03)<.74)return .176;
 if(Math.abs(x+6)<=1.41&&z>=-15.06&&z<=-8.98)return .175;
 for(const home of lakeCabins){
  if(Math.abs(x-home.x)<=3.25&&z>=home.z+.55&&z<=home.z+3.89)return .168;
 }
 return 0;
}
