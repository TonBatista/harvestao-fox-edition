// Coordenadas locais do lago. A varanda fica do lado sul de cada casa.
export const lakeCabins=[
 {x:14,z:-15.5,wall:'#e8b688',roof:'#7f9790',label:'Casa do Remanso'},
 {x:-14.5,z:-15.2,wall:'#e8cf9c',roof:'#a86650',label:'Casa das Garças'}
];
export function porchHeight(x,z){
 for(const home of lakeCabins){
  if(Math.abs(x-home.x)<=3.25&&z>=home.z+.55&&z<=home.z+3.89)return .168;
 }
 return 0;
}
