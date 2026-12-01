import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Game, FLOOR, PLAYER_H, createLevel } from '../web/src/game.js';

test('100 expresiones únicas, con texto y nombre de idioma en ambas interfaces',async()=>{
  const rows=JSON.parse(await readFile(new URL('../web/assets/love-phrases.json',import.meta.url)));
  assert.equal(rows.length,100);assert.equal(new Set(rows.map(r=>r.language)).size,100);
  assert.ok(rows.every(r=>r.text.trim()&&r.languageEn.trim()));
});
test('la caída vuelve a la bandera sin quitar los corazones recogidos',()=>{
  const g=new Game();g.checkpoint=5;g.collected.add('0-a');g.player.y=700;g.update(1/60);
  assert.equal(g.player.x,g.level.checkpoints[5].x);assert.equal(g.player.y,FLOOR-PLAYER_H);assert.equal(g.collected.size,1);
});
test('salto y aterrizaje reales con ambos personajes',()=>{
  for(const character of ['her','him']){const g=new Game();g.reset(character);g.update(1/60,{jumpPressed:true});assert.ok(g.player.vy<0);let highest=g.player.y;for(let i=0;i<90;i++){g.update(1/60);highest=Math.min(highest,g.player.y);}assert.ok(highest<FLOOR-PLAYER_H-100);assert.equal(g.player.y,FLOOR-PLAYER_H);assert.ok(g.player.grounded);}
});
test('túnel opcional: entrada por interacción, regalos y regreso conservan estado',()=>{
  const events=[],g=new Game(e=>events.push(e));g.player.x=g.level.tunnel.x+30;g.collected.add('0-a');const before=g.player.x;g.update(1/60,{interactPressed:true});assert.equal(g.scene,'secret');g.hitGift({id:9});assert.ok(events.some(e=>e.type==='love-page'&&e.index===90));g.exitSecret();assert.equal(g.player.x,before);assert.equal(g.scene,'world');assert.equal(g.collected.size,1);
});
test('guardado validado, datos corruptos no rompen la partida',()=>{
  const g=new Game();assert.equal(g.restore({v:1,checkpoint:999}),false);assert.equal(g.restore(null),false);
  assert.equal(g.restore({v:1,checkpoint:7,character:'him',collected:['0-a','fake'],opened:[5,999],elapsed:-8}),true);assert.equal(g.character,'him');assert.deepEqual([...g.collected],['0-a']);assert.deepEqual([...g.opened],[5]);assert.equal(g.elapsed,0);assert.equal(g.player.x,g.level.checkpoints[7].x);
});
test('cada regalo se abre una sola vez y la meta emite una sola celebración',()=>{
  const events=[],g=new Game(e=>events.push(e));g.hitGift({id:0});g.hitGift({id:0});assert.equal(events.filter(e=>e.type==='gift').length,1);g.player.x=g.level.goal.x+40;for(let i=0;i<30;i++)g.update(1/60);assert.equal(events.filter(e=>e.type==='finish').length,1);
});
test('nivel: doce meses, doce saltos de agua y 120 corazones',()=>{
  const level=createLevel();assert.equal(level.checkpoints.length,12);assert.equal(level.gaps.length,12);assert.equal(level.hearts.length,120);assert.ok(level.gaps.every(g=>g.w<=144));assert.equal(new Set(level.hearts.map(h=>h.id)).size,120);
});
test('recorrido completo mediante movimiento y saltos, sin teletransporte',()=>{
  for(const character of ['her','him']){
    let deaths=0;const g=new Game(e=>{if(e.type==='respawn')deaths++;});g.reset(character);
    for(let frame=0;frame<24000&&!g.finished;frame++){
      const p=g.player,front=p.x+p.w;
      const platform=g.level.platforms.find(b=>b.x>=front-1&&b.x-front<67&&b.y<p.y+p.h-5&&b.y>p.y-90);
      const gift=g.level.gifts.find(b=>b.x>=front-1&&b.x-front<60&&b.y<p.y+p.h-5&&b.y>p.y-90);
      const gap=g.level.gaps.find(b=>b.x>=front&&b.x-front<33);
      const enemy=g.level.enemies.find(e=>!g.defeated.has(e.id)&&e.x>=front-5&&e.x-front<95&&p.y+p.h>e.y);
      g.update(1/60,{right:true,jumpPressed:p.grounded&&!!(platform||gift||gap||enemy)});
    }
    assert.equal(g.finished,true,`bloqueo en x=${g.player.x}, checkpoint=${g.checkpoint}, caídas=${deaths}`);assert.equal(g.checkpoint,11);assert.ok(g.collected.size>35);
  }
});
