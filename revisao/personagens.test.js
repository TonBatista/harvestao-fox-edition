import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {snapshotDraft, applyDraft, currentEditorLook} from './interface.js';
import {TEST_PLAYER,TEST_NPCS} from '../personagens/interaction-pilot.mjs';
import {FOX_SAVE_KEY} from '../fox-save-transfer.js';
const mock=()=>{let m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const look={playerName:'Ton',sex:'female',braids:true,outfit:'overalls',hat:'cap',hairColor:'#bd885c',clothesColor:'#775a7e'};
test('ver os personagens não muda o visual legado ou o save',()=>{
 const draft=mock(),profile={...look};draft.setItem(FOX_SAVE_KEY,'farm-save');
 assert.equal(applyDraft(draft,profile,snapshotDraft(draft,profile)),false);
 assert.deepEqual(profile,look);assert.equal(draft.getItem(FOX_SAVE_KEY),'farm-save');
 assert.equal(currentEditorLook(profile).hair,'braids');
});
test('mudanças persistem no perfil e só os NPCs aprovados entram',()=>{
 const draft=mock(),profile={...look},seed=snapshotDraft(draft,profile);
 const data=JSON.parse(seed.player); data.look.hat='Newsboy';
 draft.setItem(TEST_PLAYER,JSON.stringify(data));
 draft.setItem(TEST_NPCS,JSON.stringify({version:1,looks:{cidinha:{colors:{top:'#774488'}},tome:{},intruso:{}}}));
 assert.equal(applyDraft(draft,profile,seed),true);
 assert.equal(profile.modularAvatar.look.hat,'Newsboy');
 assert.equal(profile.residentLooks.cidinha.colors.top,'#774488');assert.equal(profile.residentLooks.intruso,undefined);
 assert.equal(profile.playerName,'Ton');
 assert.equal(JSON.parse(snapshotDraft(mock(),profile).player).look.hat,'Newsboy');
});
test('o menu do jogo só tem um botão Personagens e não tem praça de teste',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.equal((html.match(/>Personagens<\/button>/g)||[]).length,1);assert.doesNotMatch(html,/Praça de teste|Meu perfil e avatar/);
});
