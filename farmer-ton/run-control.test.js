import test from 'node:test';
import assert from 'node:assert/strict';
import {playerRunSpeed,playerRunMotion,RUN_MAX_SPEED,RUN_DEAD_ZONE} from './run-control.js';
test('default stick pace is running regardless of pressure and without a modifier',()=>{
 for(const n of [-1,0,.01,RUN_DEAD_ZONE,NaN])assert.equal(playerRunSpeed(n),0);
 const jog=playerRunSpeed(RUN_DEAD_ZONE+.001);
 assert.ok(jog>2.8&&jog<RUN_MAX_SPEED);
 assert.ok(playerRunSpeed(.45)>jog);
 assert.equal(playerRunSpeed(1),RUN_MAX_SPEED);
 assert.equal(playerRunMotion(jog,true),1);
 assert.equal(playerRunMotion(jog,false),0);
});
