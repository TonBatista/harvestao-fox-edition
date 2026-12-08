import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {freshState} from './simulation.js?v=0.56.0';
import {axeGrade,forgeAxe,resourceCleared,strikeResource,skillState,restoreTool,wearTool,LARGE_STUMP_PRACTICE} from './player-skills.js?v=2';
import {addLargeFarmStumps} from './large-stumps-art.js';
function staged(practice=0,grade=0){const s=freshState();s.tool='axe';s.lumber=0;s.stamina=100;s.fatigue=0;const p=skillState(s);if(grade)p.axeGrade=grade;p.practice.axe=practice;return s}
const point={kind:'largeStump',id:'fox-stump-0'};
test('an upgraded axe and 20 practice are required independently, with no reward or energy loss for rejected attempts',()=>{
 const skillOnly=staged(LARGE_STUMP_PRACTICE),gradeOnly=staged(LARGE_STUMP_PRACTICE-1,1);
 assert.equal(axeGrade(skillOnly),0);
 assert.match(strikeResource(skillOnly,point).message,/Machado de cobre/);
 assert.match(strikeResource(gradeOnly,point).message,/20 usos/);
 for(const s of [skillOnly,gradeOnly]){assert.equal(s.stamina,100);assert.equal(s.lumber,0);assert.equal(s.progression.resources[point.id],undefined)}
 assert.ok(!strikeResource(staged(40,2),{...point,id:'fox-wood-0'}).changed);
});
test('forge upgrades are paid, persist on load, and only breakage—not wear repair—resets grade',()=>{
 const s=staged(50);s.money=500;s.finds={'Pedra de forja':4};
 assert.equal(forgeAxe(s).changed,true);assert.equal(s.money,380);assert.equal(s.finds['Pedra de forja'],3);assert.equal(axeGrade(s),1);
 s.progression.wear.axe=998;assert.ok(restoreTool(s,'axe').changed);assert.equal(axeGrade(s),1);
 assert.equal(forgeAxe(s).changed,true);const loaded=JSON.parse(JSON.stringify(s));assert.equal(axeGrade(loaded),2);
 loaded.progression.wear.axe=25;wearTool(loaded,'axe',()=>0);assert.equal(axeGrade(loaded),0);
 assert.equal(loaded.progression.practice.axe,50);
});
test('partial chops survive reload; large stumps are removed only once, even next season',()=>{
 let s=staged(LARGE_STUMP_PRACTICE,1);assert.ok(!strikeResource(s,point).resourceCleared);
 s=JSON.parse(JSON.stringify(s));
 for(let i=0;i<3;i++)assert.ok(!strikeResource(s,point).resourceCleared);
 assert.equal(strikeResource(s,point).resourceCleared,true);assert.equal(s.lumber,12);
 s=JSON.parse(JSON.stringify(s));s.season++;
 assert.equal(resourceCleared(s,point.id),true);assert.equal(strikeResource(s,point).changed,false);assert.equal(s.lumber,12);
});
test('farm marker creation skips obstacles, places visible ringed collidable stumps, and never rebuilds cleared ones',()=>{
 const s=staged(25,1),freshKit=()=>({
  fixed:new T.Group(),colliders:[],portals:[],interactions:[],
  roundSolid(x,z,r,o){this.colliders.push({x,z,r,...o});},
  interact(a){this.interactions.push(a);},
 });
 const k=freshKit();addLargeFarmStumps(k,s,[{x:-16.9,z:11.7,r:.7}]);
 assert.equal(k.interactions.length,4);assert.equal(k.colliders.length,k.fixed.children.length);
 assert.notEqual(k.interactions[0].x,-16.9);
 assert.ok(k.fixed.children.every(o=>o.children.some(m=>m.geometry.type==='TorusGeometry')));
 while(!resourceCleared(s,point.id))assert.ok(strikeResource(s,point).changed);
 const regenerated=freshKit();addLargeFarmStumps(regenerated,s,[]);
 assert.equal(regenerated.fixed.children.length,3);
 assert.ok(!regenerated.interactions.some(i=>i.data.id===point.id));
});
