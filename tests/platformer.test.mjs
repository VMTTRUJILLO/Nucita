import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,FLOOR,PLAYER_H,MONTH_WIDTH} from '../web/src/game.js';
import {Controls} from '../web/src/controls.js';
import {STORY} from '../web/config.js';
import {memoryContent,memoryDate,memoryLabel,validMemories,isDiaryPageUnlocked,letterSignature,letterContent,ANNIVERSARY_PAGE,LETTER_PAGE,DIARY_PAGE_COUNT} from '../web/src/memories.js';

const steps=(game,n,input={})=>{for(let i=0;i<n;i++)game.update(1/60,input);};

test('las doce banderas desbloquean exactamente doce fotos, incluida la primera',()=>{
  const events=[],g=new Game(e=>events.push(e));
  for(const flag of g.level.checkpoints){g.player.x=flag.x;g.update(1/60);}
  assert.deepEqual(events.filter(e=>e.type==='checkpoint').map(e=>e.index),Array.from({length:12},(_,i)=>i));
  g.respawn();steps(g,3);assert.equal(events.filter(e=>e.type==='checkpoint').length,12);
  const restoredEvents=[],restored=new Game(e=>restoredEvents.push(e));restored.restore(g.snapshot());steps(restored,3);
  assert.equal(restored.memories.size,12);assert.equal(restoredEvents.filter(e=>e.type==='checkpoint').length,0);
});
test('un guardado nuevo no adelanta la foto inicial y los antiguos recuperan las ya cruzadas',()=>{
  const g=new Game(),restored=new Game();restored.restore(g.snapshot());assert.equal(restored.memories.size,0);restored.update(1/60);assert.equal(restored.memories.size,1);
  restored.restore({v:2,checkpoint:4});assert.deepEqual([...restored.memories],[0,1,2,3,4]);
  restored.restore({v:3,checkpoint:4,memories:[0,-1,99,5,'2',3],broken:['fake']});assert.deepEqual([...restored.memories],[0,3]);assert.equal(restored.broken.size,0);
});
test('pisar a un enemigo desde arriba rebota; tocarlo de lado sigue siendo peligroso',()=>{
  for(const kind of ['walker','guard','hopper']){
    const events=[],g=new Game(e=>events.push(e)),e=g.level.enemies[0];
    Object.assign(e,{kind,origin:300,x:300,y:FLOOR-49,range:0,hp:1,phase:0});g.level.enemies=[e];g.level.platforms=[];g.level.bricks=[];g.level.traps=[];
    Object.assign(g.player,{x:300,y:e.y-PLAYER_H-2,vy:180,grounded:false});steps(g,2);
    assert.ok(g.defeated.has(e.id));assert.ok(g.player.vy<0);assert.equal(events.filter(e=>e.type==='respawn').length,0);
  }
  const events=[],g=new Game(e=>events.push(e));const e=g.level.enemies[0];Object.assign(e,{range:0});g.player.x=e.x;g.update(1/60);assert.ok(events.some(e=>e.type==='respawn'));
});
test('las puertas cruzan el hueco del mismo mes y permiten regresar sin repetir fotos',()=>{
  const events=[],g=new Game(e=>events.push(e));
  for(const door of g.level.doors){
    g.player.x=door.from;g.player.y=FLOOR-PLAYER_H;g.player.grounded=true;g.doorCooldown=0;g.update(1/60,{interactPressed:true});assert.ok(g.doorTravel);steps(g,40);
    assert.equal(g.player.x,door.to);assert.equal(Math.floor(g.player.x/MONTH_WIDTH),door.chapter);assert.ok(g.invincible>0);
    const memories=g.memories.size;steps(g,65);g.update(1/60,{interactPressed:true});steps(g,40);assert.equal(g.player.x,door.from);assert.equal(g.memories.size,memories);
  }
});
test('los ladrillos se rompen desde abajo, no al aterrizar, y se conservan en el guardado',()=>{
  const g=new Game(),b=g.level.bricks[0];g.level.platforms=[];g.level.enemies=[];g.level.traps=[];
  Object.assign(g.player,{x:b.x+6,y:b.y+b.h+1,vy:-300,grounded:false,coyote:0});g.update(1/60);assert.ok(g.broken.has(b.id));
  const restored=new Game();restored.restore(g.snapshot());assert.ok(restored.broken.has(b.id));
  const other=g.level.bricks[1];Object.assign(g.player,{x:other.x+6,y:other.y-PLAYER_H-1,vy:120,grounded:false});g.update(1/60);assert.equal(g.broken.has(other.id),false);assert.equal(g.player.grounded,true);
});
test('el resorte impulsa desde arriba y los atajos nunca dejan al jugador sobre un peligro',()=>{
  const g=new Game(),spring=g.level.springs[0];g.level.enemies=[];
  Object.assign(g.player,{x:spring.x+5,y:spring.y-PLAYER_H-2,vy:180,grounded:false});steps(g,2);assert.ok(g.player.vy< -700);
  for(const door of g.level.doors)for(const x of [door.from,door.to]){
    assert.ok(g.level.grounds.some(b=>x>=b.x&&x+28<=b.x+b.w));
    assert.ok(g.level.traps.every(b=>x+28<=b.x||x>=b.x+b.w));
  }
});
test('coyote time, salto anticipado y altura variable responden a pulsaciones cortas',()=>{
  const g=new Game();g.level.enemies=[];g.level.traps=[];g.level.platforms=[];g.level.bricks=[];
  Object.assign(g.player,{grounded:false,coyote:.1,vy:60,y:396});g.update(1/60,{jumpPressed:true});assert.ok(g.player.vy< -500);
  g.update(1/60,{jumpReleased:true});assert.ok(g.player.vy> -260);
  Object.assign(g.player,{x:160,y:FLOOR-PLAYER_H-5,vy:200,grounded:false,coyote:0,buffer:0});g.update(1/60,{jumpPressed:true});steps(g,2);assert.ok(g.player.vy< -500);
  g.respawn();assert.equal(g.player.grounded,true);assert.equal(g.player.buffer,0);assert.equal(g.player.vx,0);
});
test('multitáctil: mover, saltar y disparar juntos; soltar un dedo no cancela otro',()=>{
  const c=new Controls();c.press('thumb','right');c.press('jump1','jump');c.press('jump2','jump');c.press('fire','fire');
  assert.equal(c.state.right,true);assert.equal(c.state.fire,true);assert.equal(c.state.jumpPressed,true);c.consume();
  c.release('jump1');assert.equal(c.state.jumpReleased,false);c.release('jump2');assert.equal(c.state.jumpReleased,true);assert.equal(c.state.right,true);
  c.press('thumb','left');assert.equal(c.state.right,false);assert.equal(c.state.left,true);c.clear();assert.equal(c.held.size,0);assert.ok(Object.values(c.state).every(v=>v===false));
});
test('Nucita abre el diario sin desplazar enero, marzo, abril ni el aniversario',()=>{
  assert.equal(STORY.memories.length,13);assert.equal(memoryDate(0,'en'),'December 9, 2025');assert.equal(memoryDate(11,'en'),'November');
  assert.equal(memoryLabel(0),'Nucita');assert.equal(memoryDate(1),'enero');assert.equal(memoryDate(ANNIVERSARY_PAGE,'es'),'diciembre');
  for(let i=1;i<=12;i++)assert.equal(memoryLabel(i),`Mes ${String(i).padStart(2,'0')}`);
  assert.equal(memoryLabel(1,'en'),'Month 01');assert.equal(memoryLabel(13),'');
  assert.ok(memoryContent(STORY,0).caption.includes('pedirte que uniéramos oficialmente nuestros corazones'));
  assert.ok(memoryContent(STORY,2).caption.includes('nuestro segundo mes'));
  assert.ok(memoryContent(STORY,3).caption.includes('primera ida a Neiva'));
  assert.ok(memoryContent(STORY,4).caption.includes('Ya 4 meses'));
  assert.ok(memoryContent(STORY,7).caption.includes('celebrar por primera vez tu cumpleaños'));
  assert.ok(memoryContent(STORY,9).caption.includes('Dollarcity'));
  assert.ok(memoryContent(STORY,10).caption.includes('segundo Halloween'));
  assert.ok(memoryContent(STORY,11).caption.includes('te me graduaste'));
  assert.ok(memoryContent(STORY,ANNIVERSARY_PAGE).caption.startsWith('Se completó, mi amor.'));
  assert.equal(memoryContent(STORY,ANNIVERSARY_PAGE).photo,'');
  assert.ok(memoryContent(STORY,0).photo.endsWith('01-diciembre-2025.jpg'));
  assert.equal(memoryContent(STORY,ANNIVERSARY_PAGE,'en').caption,memoryContent(STORY,ANNIVERSARY_PAGE,'es').caption);
  assert.ok(letterContent(STORY).startsWith('Mi princesita chiquita de ojitos cafés:'));assert.equal(letterSignature(STORY),'De tu chiquito');
  assert.equal(letterContent({finalMessage:{es:'Mi carta <3',en:''}},'en'),'Mi carta <3');
  const custom={memories:[{photo:'./assets/memories/01.jpg',caption:{es:'Un recuerdo <3'},alt:{es:'Nuestra foto'}}]};
  assert.equal(memoryContent(custom,0,'en').caption,'Un recuerdo <3');assert.equal(memoryContent(custom,0,'en').alt,'Nuestra foto');
  assert.deepEqual(validMemories([1,0,1,-1,12,'2',11,null]),[0,1,11]);
});
test('las doce banderas no abren el aniversario ni la carta hasta terminar; los álbumes antiguos completos sí',()=>{
  const album={unlocked:new Set(Array.from({length:12},(_,i)=>i)),complete:false};
  assert.equal(isDiaryPageUnlocked(album,11),true);
  assert.equal(isDiaryPageUnlocked(album,ANNIVERSARY_PAGE),false);
  assert.equal(isDiaryPageUnlocked(album,LETTER_PAGE),false);
  album.complete=true;
  for(let i=0;i<DIARY_PAGE_COUNT;i++)assert.equal(isDiaryPageUnlocked(album,i),true);
  album.unlocked.clear();assert.equal(isDiaryPageUnlocked(album,ANNIVERSARY_PAGE),true);assert.equal(isDiaryPageUnlocked(album,LETTER_PAGE),true);
  for(const i of [-1,DIARY_PAGE_COUNT,'12',NaN])assert.equal(isDiaryPageUnlocked(album,i),false);
  const fresh={unlocked:new Set([0]),complete:false};assert.equal(isDiaryPageUnlocked(fresh,0),true);assert.equal(isDiaryPageUnlocked(fresh,1),false);
});
