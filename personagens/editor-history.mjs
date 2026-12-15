import {normalizeLook} from './character-look.mjs';
// Independent, bounded session history per character. Continuous gestures
// merge into one edit when the caller uses the same live-edit key.
export function createHistory(){
 const tracks=new Map();let id='',activeKey=null;
 const get=()=>tracks.get(id);
 const clone=normalizeLook;
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 return {
  select(target,start){activeKey=null;id=target;if(!tracks.has(id))tracks.set(id,{now:clone(start),undo:[],redo:[]});else get().now=clone(start);},
  record(next,key=null){const t=get(),n=clone(next);if(equal(n,t.now))return false;
   if(!key||key!==activeKey){t.undo.push(t.now);if(t.undo.length>45)t.undo.shift();}
   activeKey=key;t.now=n;t.redo.length=0;return true;
  },
  settle(){activeKey=null;},
  undo(){this.settle();const t=get();if(!t.undo.length)return null;t.redo.push(t.now);t.now=t.undo.pop();return clone(t.now);},
  redo(){this.settle();const t=get();if(!t.redo.length)return null;t.undo.push(t.now);t.now=t.redo.pop();return clone(t.now);},
  get canUndo(){return !!get()?.undo.length;},get canRedo(){return !!get()?.redo.length;}
 };
}
