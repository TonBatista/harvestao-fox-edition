import {instantiate as village,useDistanceMesh} from './vila-loader.js?v=0.60.25';
useDistanceMesh(true);
export function instantiate(id,colors,options={}){return village(id,{...options,colors});}
