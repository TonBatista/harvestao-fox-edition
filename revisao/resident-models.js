import {instantiate as older} from './piloto.js';
import {instantiate as village,useDistanceMesh} from './vila-loader.js';
useDistanceMesh(true);
export function instantiate(id,colors){return id==='dandara'?older(id,colors):village(id,{colors});}
