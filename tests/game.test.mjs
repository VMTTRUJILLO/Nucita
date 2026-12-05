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
  const events=[],g=new Game(e=>events.push(e));g.hitGift({id:0});g.hitGift({id:0});assert.equal(events.filter(e=>e.type==='gift').length,1);g.player.x=g.level.goal.x+40;for(let i=0;i<360;i++)g.update(1/60);assert.equal(events.filter(e=>e.type==='goal-start').length,1);assert.equal(events.filter(e=>e.type==='finish').length,1);
});
test('nivel: doce meses, 54 enemigos, doce huecos y 120 corazones',()=>{
  const level=createLevel();assert.equal(level.enemies.length,54);assert.equal(new Set(level.enemies.map(e=>e.id)).size,54);assert.equal(level.checkpoints.length,12);assert.equal(level.gaps.length,12);assert.equal(level.hearts.length,120);assert.ok(level.gaps.every(g=>g.w<=156));assert.equal(new Set(level.hearts.map(h=>h.id)).size,120);
});
test('recorrido completo mediante movimiento y saltos, sin teletransporte',()=>{
  for(const character of ['her','him']){
    let deaths=0;const g=new Game(e=>{if(e.type==='respawn')deaths++;});g.reset(character);
    for(let frame=0;frame<24000&&!g.finished;frame++){
      const p=g.player,front=p.x+p.w;
      const platform=g.level.platforms.find(b=>b.x>=front-1&&b.x-front<67&&b.y<p.y+p.h-5&&b.y>p.y-90);
      const gift=g.level.gifts.find(b=>b.x>=front-1&&b.x-front<60&&b.y<p.y+p.h-5&&b.y>p.y-90);
      const gap=g.level.gaps.find(b=>b.x>=front&&b.x-front<33);
      const hazard=g.level.traps.find(b=>(b.kind==='spikes'||b.active||b.warning)&&b.x>=front&&b.x-front<(b.kind==='spikes'?120:75)&&p.y+p.h>b.y);
      const enemy=g.level.enemies.find(e=>!g.defeated.has(e.id)&&e.x>=front-5&&e.x-front<95&&p.y+p.h>e.y);
      g.update(1/60,{right:true,fire:true,jumpPressed:p.grounded&&!!(platform||gift||gap||hazard||enemy)});
    }
    assert.equal(g.finished,true,`bloqueo en x=${g.player.x}, checkpoint=${g.checkpoint}, caídas=${deaths}`);assert.equal(g.checkpoint,11);assert.ok(g.collected.size>35);
  }
});

test('los doce meses aumentan la presión y se reparten en tres paisajes',async()=>{
  const {difficultyForMonth,sceneryForMonth}=await import('../web/src/game.js');
  assert.deepEqual(Array.from({length:12},(_,i)=>sceneryForMonth(i)),[0,0,0,0,1,1,1,1,2,2,2,2]);
  for(let i=1;i<12;i++){
    const before=difficultyForMonth(i-1),after=difficultyForMonth(i);
    assert.ok(after.shotSpeed>before.shotSpeed&&after.shotInterval<before.shotInterval);
    assert.ok(after.enemyCount>=before.enemyCount&&after.gapWidth>before.gapWidth);
  }
});
test('la intro ordena encuentro, baile, beso y recuerdo antes de jugar',async()=>{
  const {introStage,INTRO_SECONDS}=await import('../web/src/game.js');
  assert.deepEqual([0,4,10,15,23,30,40,51,INTRO_SECONDS].map(introStage),['meeting','dance','twirl','laugh','kiss','months','proposal','remember','done']);
});
test('los corazones derrotan al chismoso; los últimos meses requieren dos impactos',()=>{
  for(const chapter of [0,6]){
    const g=new Game();g.player.x=chapter*1680+870;
    const enemy=g.level.enemies.find(e=>e.chapter===chapter);
    g.update(1/60,{firePressed:true});
    for(let i=0;i<25;i++)g.update(1/60);
    assert.equal(g.defeated.has(enemy.id),chapter===0);
    if(chapter===6){assert.equal(enemy.hp,1);g.update(1/60,{firePressed:true});for(let i=0;i<25;i++)g.update(1/60);assert.ok(g.defeated.has(enemy.id));}
  }
});
test('las bolas de fuego dañan sin poder y el aura las bloquea',()=>{
  for(const protectedByKiss of [false,true]){
    const events=[],g=new Game(e=>events.push(e));g.player.x=870;g.level.enemies[0].shootTimer=0;
    if(protectedByKiss)g.lovePower=30;
    g.update(1/60);assert.ok(g.projectiles.some(b=>b.kind==='fireball'&&b.vx<0));
    for(let i=0;i<70;i++)g.update(1/60);
    assert.equal(events.some(e=>e.type==='respawn'),!protectedByKiss);
    if(protectedByKiss)assert.ok(events.some(e=>e.type==='block'));
  }
});
test('besar activa exactamente 30 s, permite derrotar por contacto y no se repite',()=>{
  for(const character of ['her','him']){
    const events=[],g=new Game(e=>events.push(e));g.reset(character);
    const partner=g.level.partners[0];g.player.x=partner.x-35;g.update(1/60);
    assert.ok(g.kiss);assert.equal(g.lovePower,0);
    const savedDuringKiss=g.snapshot(),restored=new Game();assert.ok(restored.restore(savedDuringKiss));assert.equal(restored.lovePower,30);
    while(g.kiss)g.update(1/60);
    assert.equal(g.lovePower,30);assert.equal(events.filter(e=>e.type==='power-start').length,1);
    const enemy=g.level.enemies[0];g.player.x=enemy.x;g.update(1/60);assert.ok(g.defeated.has(enemy.id));
    g.player.x=partner.x-35;g.update(1/60);assert.equal(g.kiss,null);
    g.player.x=160;g.level.enemies=[];g.level.traps=[];
    for(let i=0;i<1800;i++)g.update(1/60);
    assert.equal(g.lovePower,0);assert.equal(events.filter(e=>e.type==='power-end').length,1);
  }
});
test('el túnel conserva el tiempo del poder y no dispara corazones',()=>{
  const g=new Game();g.lovePower=19;g.enterSecret();
  for(let i=0;i<300;i++)g.update(1/60,{fire:true});
  assert.equal(g.lovePower,19);assert.equal(g.projectiles.length,0);g.exitSecret();g.update(1/60);
  assert.ok(g.lovePower<19);
});

// Patrols must not walk into holes or onto traps, even at their furthest point.
test('las patrullas tienen suelo seguro y el vapor avisa al menos un segundo',()=>{
  const g=new Game();
  for(const enemy of g.level.enemies){
    const left=enemy.origin-enemy.range,right=enemy.origin+enemy.range+enemy.w;
    assert.ok(g.level.grounds.some(b=>left>=b.x&&right<=b.x+b.w));
    assert.ok(g.level.traps.every(b=>right<=b.x||left>=b.x+b.w));
  }
  const jet=g.level.traps.find(b=>b.kind==='steam');let warned=0,sawWarning=false;
  for(let i=0;i<300;i++){
    g.update(1/60);
    if(jet.warning){warned+=1/60;sawWarning=true;}
    if(jet.active&&sawWarning)break;
  }
  assert.ok(warned>=1,`aviso de ${warned} segundos`);
});
