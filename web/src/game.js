export const FLOOR = 446;
export const WORLD_WIDTH = 20480;
export const SECRET_WIDTH = 1600;
export const PLAYER_W = 28;
export const PLAYER_H = 52;
export const MONTHS = ['Diciembre','Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre'];
export const MONTHS_EN = ['December','January','February','March','April','May','June','July','August','September','October','November'];
export const CHAPTERS = ['El comienzo','Elegirte cada día','Pequeñas alegrías','De la mano','Nuestro refugio','Mil sonrisas','La mitad del camino','Contigo, todo','Un mundo nuestro','Más aventuras','Cerquita de ti','Y lo que nos falta'];
export const CHAPTERS_EN = ['The beginning','Choosing you daily','Little joys','Hand in hand','Our little haven','A thousand smiles','Halfway together','Everything with you','A world of our own','More adventures','Close to you','So much still ahead'];
export const GIFT_TEXTS = ['Mi aventura favorita eres tú.','Tu sonrisa hace bonito cualquier día.','Un salto más, un recuerdo más.','Contigo, hasta lo sencillo es especial.','Aquí siempre hay un abrazo para ti.','La vida es más bonita de tu mano.','Doce meses. Mil razones para elegirte.','Qué suerte coincidir contigo.','Te elijo en todos mis mundos.','Nuestro mejor nivel todavía está por venir.','Siempre hay un camino de regreso a ti.','Esta historia apenas comienza.'];
export const GIFT_TEXTS_EN = ['You are my favorite adventure.','Your smile makes every day brighter.','One more jump, one more memory.','With you, simple things feel special.','There is always a hug here for you.','Life is lovelier holding your hand.','Twelve months. A thousand reasons to choose you.','How lucky I am to have found you.','I choose you in every world.','Our best level is still ahead.','There is always a path back to you.','Our story is just beginning.'];

export const MONTH_WIDTH = 1680;
export const POWER_SECONDS = 30;
export const INTRO_SECONDS = 58;
export const sceneryForMonth = month => Math.min(2, Math.max(0, Math.floor(month / 4)));
export const difficultyForMonth = month => ({
  month, zone: sceneryForMonth(month), enemyCount: 2 + Math.floor(month / 2),
  shotSpeed: 140 + month * 11, shotInterval: 3.2 - month * .16,
  enemyHealth: month < 6 ? 1 : 2, gapWidth: 112 + month * 4,
  spikeCount: month === 0 ? 0 : 1 + Math.floor(month / 4),
  platformWidth: 144 - month * 4,
});
export function introStage(seconds) {
  if(seconds < 4) return 'meeting';
  if(seconds < 9) return 'dance';
  if(seconds < 13) return 'twirl';
  if(seconds < 22) return 'laugh';
  if(seconds < 27) return 'kiss';
  if(seconds < 37) return 'months';
  if(seconds < 49) return 'proposal';
  if(seconds < INTRO_SECONDS) return 'remember';
  return 'done';
}
export function createLevel() {
  const grounds=[], platforms=[], hearts=[], gifts=[], enemies=[], checkpoints=[], gaps=[], traps=[], partners=[], bricks=[], doors=[], springs=[];
  let edge=0;
  for(let chapter=0;chapter<12;chapter++) {
    const base=chapter*MONTH_WIDTH, d=difficultyForMonth(chapter);
    checkpoints.push({x:base+160,y:FLOOR,index:chapter});
    const gap={x:base+1190,w:d.gapWidth};
    gaps.push(gap);grounds.push({x:edge,y:FLOOR,w:gap.x-edge,h:150});edge=gap.x+gap.w;
    [{x:400,y:354-(chapter%3)*6,w:d.platformWidth},{x:590,y:292+(chapter%2)*12,w:d.platformWidth-20},{x:810,y:350,w:d.platformWidth}].forEach((b,j)=>platforms.push({x:base+b.x,y:b.y,w:b.w,h:22,originY:b.y,moving:chapter>=3&&j===1,amplitude:10+chapter,phase:chapter}));
    gifts.push({id:chapter,x:base+840,y:308,w:40,h:40});
    // Breakable masonry beside the surprise block: an optional upper route.
    for(const offset of [-40,40])bricks.push({id:`b${chapter}-${offset}`,kind:'brick',x:base+840+offset,y:308,w:40,h:40});
    if(chapter%3===1)springs.push({x:base+1120,y:FLOOR-18,w:38,h:18,pressed:0});
    if(chapter%4===2)doors.push({id:doors.length,chapter,from:base+950,to:base+1380});
    for(let n=0;n<5;n++)hearts.push({id:`${chapter}-low-${n}`,x:base+285+n*160,y:FLOOR-35});
    hearts.push({id:`${chapter}-a`,x:base+450,y:319},{id:`${chapter}-b`,x:base+635,y:255},{id:`${chapter}-c`,x:base+880,y:315},{id:`${chapter}-gap`,x:gap.x+gap.w/2,y:345},{id:`${chapter}-end`,x:base+1500,y:407});
    // The first encounter leaves room to learn the new heart attack.
    const positions=[1000,1430,340,770,1090,570,1630];
    for(let n=0;n<d.enemyCount;n++){
      const x=chapter===11&&n===1?19918:base+positions[n];
      const kind=chapter>=3&&n%3===2?'hopper':chapter>=6&&n%3===1?'guard':'walker';
      enemies.push({id:chapter*10+n,kind,chapter,x,y:(chapter===11&&n===1?362:FLOOR)-49,floorY:chapter===11&&n===1?362:FLOOR,w:28,h:49,origin:x,range:chapter===11&&n===1?0:n>=4?10:chapter?18+chapter*2:12,phase:chapter+n,face:-1,hp:d.enemyHealth,shootTimer:2.2+n*.7,hitFlash:0,...{shotSpeed:d.shotSpeed,shotInterval:d.shotInterval}});
    }
    if(d.spikeCount){
      traps.push({id:`s${chapter}-0`,kind:'spikes',x:base+670,y:FLOOR-26,w:28+chapter*2,h:26,chapter});
      if(d.spikeCount>=2)traps.push({id:`s${chapter}-1`,kind:'spikes',x:base+510,y:FLOOR-26,w:32+chapter,h:26,chapter});
      if(d.spikeCount>=3)traps.push({id:`s${chapter}-2`,kind:'spikes',x:base+256,y:FLOOR-26,w:30+chapter,h:26,chapter});
    }
    // Clearly telegraphed steam jets in the thermal springs; gusts on the mountain.
    if(chapter>=4)traps.push({id:`j${chapter}`,kind:chapter<8?'steam':'gust',x:base+1570,y:FLOOR-80,w:28,h:80,chapter,period:4.5-chapter*.12,active:false,warning:false});
  }
  grounds.push({x:edge,y:FLOOR,w:WORLD_WIDTH-edge,h:150});
  // A staircase leads to the anniversary flag; each step can be jumped separately.
  for(let step=0;step<5;step++)platforms.push({kind:'stairs',x:19825+step*44,y:FLOOR-(step+1)*28,w:44,h:(step+1)*28});
  [3590,10310,17030].forEach((x,id)=>partners.push({id,x,y:FLOOR-52,w:28,h:52}));
  return {grounds,platforms,hearts,gifts,enemies,checkpoints,gaps,traps,partners,bricks,doors,springs,tunnel:{x:5150,y:FLOOR,w:88,h:110},goal:{x:20150,y:FLOOR,w:220,h:210}};
}
export const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const approach=(value,target,step)=>value<target?Math.min(target,value+step):Math.max(target,value-step);
export class Game {
  constructor(onEvent=()=>{}){this.onEvent=onEvent;this.reset();}
  reset(character='her'){
    this.level=createLevel();this.character=character;this.scene='world';
    this.player={x:160,y:FLOOR-PLAYER_H,vx:0,vy:0,w:PLAYER_W,h:PLAYER_H,grounded:true,face:1,coyote:.12,buffer:0};
    this.collected=new Set();this.opened=new Set();this.defeated=new Set();this.kissed=new Set();this.checkpoint=0;this.elapsed=0;this.invincible=0;this.lovePower=0;this.kiss=null;
    this.finished=false;this.finishSequence=null;this.secretVisited=false;this.returnPosition=null;this.near=null;this.projectiles=[];this.fireCooldown=0;this.defeatCount=0;
    this.memories=new Set();this.broken=new Set();this.doorTravel=null;this.doorCooldown=0;
  }
  snapshot(){return {v:3,character:this.character,checkpoint:this.checkpoint,collected:[...this.collected],opened:[...this.opened],defeated:[...this.defeated],kissed:[...this.kissed],memories:[...this.memories],broken:[...this.broken],lovePower:this.kiss?POWER_SECONDS:this.lovePower,secretVisited:this.secretVisited,elapsed:Math.floor(this.elapsed),finished:this.finished};}
  restore(save){
    if(!save||![1,2,3].includes(save.v)||!Number.isInteger(save.checkpoint)||save.checkpoint<0||save.checkpoint>11)return false;
    this.reset(save.character==='him'?'him':'her');this.checkpoint=save.checkpoint;
    const validHearts=new Set(this.level.hearts.map(h=>h.id)), validEnemies=new Set(this.level.enemies.map(e=>e.id));
    this.collected=new Set((Array.isArray(save.collected)?save.collected:[]).filter(x=>validHearts.has(x)));
    this.opened=new Set((Array.isArray(save.opened)?save.opened:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<12));
    if(save.v>=2){
      this.defeated=new Set((Array.isArray(save.defeated)?save.defeated:[]).filter(x=>validEnemies.has(x)));
      this.kissed=new Set((Array.isArray(save.kissed)?save.kissed:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<3));
      this.lovePower=Number.isFinite(save.lovePower)?Math.max(0,Math.min(POWER_SECONDS,save.lovePower)):0;
    }
    const validBricks=new Set(this.level.bricks.map(b=>b.id));
    this.broken=new Set((Array.isArray(save.broken)?save.broken:[]).filter(id=>validBricks.has(id)));
    // Old saves already crossed their flags; show their memories in the diary, once.
    this.memories=new Set(save.v===3&&Array.isArray(save.memories)?save.memories.filter(i=>Number.isInteger(i)&&i>=0&&i<=save.checkpoint):Array.from({length:save.checkpoint+1},(_,i)=>i));
    this.elapsed=Number.isFinite(save.elapsed)?Math.max(0,save.elapsed):0;this.secretVisited=save.secretVisited===true;this.defeatCount=this.defeated.size;
    this.player.x=this.level.checkpoints[this.checkpoint].x;return true;
  }
  enterSecret(){
    if(this.scene!=='world')return;
    this.returnPosition={x:this.player.x,y:Math.min(this.player.y,FLOOR-PLAYER_H)};this.projectiles=[];
    this.scene='secret';this.secretVisited=true;this.secretBlock=null;Object.assign(this.player,{x:100,y:FLOOR-PLAYER_H,vx:0,vy:0,grounded:true});this.near=null;this.onEvent({type:'secret-enter'});
  }
  exitSecret(){if(this.scene!=='secret')return;this.scene='world';Object.assign(this.player,this.returnPosition||{x:5150,y:FLOOR-PLAYER_H},{vx:0,vy:0,grounded:false});this.invincible=1.5;this.near=null;this.onEvent({type:'secret-exit'});}
  respawn(){Object.assign(this.player,{x:this.scene==='secret'?100:this.level.checkpoints[this.checkpoint].x,y:FLOOR-PLAYER_H,vx:0,vy:0,grounded:true,coyote:.14,buffer:0});this.invincible=2;this.projectiles=[];this.near=null;this.onEvent({type:'respawn'});}
  enterDoor(door,fromExit=false){
    if(this.doorCooldown>0||this.doorTravel||this.scene!=='world')return;
    this.doorTravel={time:0,destination:fromExit?door.from:door.to};this.projectiles=[];
    this.player.vx=0;this.player.vy=0;this.near=null;this.onEvent({type:'door-enter'});
  }
  beginFinish(){
    this.finishSequence={time:0,startY:Math.min(this.player.y,FLOOR-PLAYER_H)};
    this.projectiles=[];this.player.vx=0;this.player.vy=0;this.near=null;this.onEvent({type:'goal-start'});
  }
  fireHeart(){
    if(this.scene!=='world'||this.fireCooldown>0||this.kiss)return;
    const p=this.player;this.projectiles.push({kind:'heart',x:p.x+(p.face>0?p.w:-18),y:p.y+18,w:18,h:15,vx:p.face*540,vy:0,life:1.6});
    this.fireCooldown=.3;this.onEvent({type:'shoot'});
  }
  defeat(enemy){if(this.defeated.has(enemy.id))return;this.defeated.add(enemy.id);this.defeatCount++;this.onEvent({type:'defeat',x:enemy.x+14,y:enemy.y+20});}
  startKiss(partner){this.kissed.add(partner.id);this.kiss={partnerId:partner.id,x:partner.x,time:0,duration:2.5};this.player.vx=0;this.player.vy=0;this.player.face=1;this.player.x=partner.x-35;this.player.y=FLOOR-PLAYER_H;this.projectiles=[];this.onEvent({type:'kiss-start'});}
  update(dt,input={}){
    if(this.finished)return;dt=Math.max(0,Math.min(dt,1/30));
    if(this.finishSequence){
      const f=this.finishSequence;f.time+=dt;
      this.player.x=this.level.goal.x+10+Math.max(0,Math.min(1,(f.time-1.4)/1.8))*137;
      this.player.y=f.startY+(FLOOR-PLAYER_H-f.startY)*Math.min(1,f.time/1.25);
      this.player.face=1;this.player.grounded=f.time>=1.25;this.player.vx=f.time>1.4&&f.time<3.2?76:0;
      if(f.time>=4.8){this.finished=true;this.onEvent({type:'finish'});}return;
    }
    if(this.doorTravel){
      this.doorTravel.time+=dt;
      if(this.doorTravel.time>=.6){Object.assign(this.player,{x:this.doorTravel.destination,y:FLOOR-PLAYER_H,vx:0,vy:0,grounded:true,coyote:.14,buffer:0});this.doorTravel=null;this.doorCooldown=1;this.invincible=1.5;this.onEvent({type:'door-exit'});}return;
    }
    if(this.kiss){this.kiss.time+=dt;if(this.kiss.time>=this.kiss.duration){this.kiss=null;this.lovePower=POWER_SECONDS;this.onEvent({type:'power-start'});}return;}
    this.elapsed+=dt;this.invincible=Math.max(0,this.invincible-dt);this.fireCooldown=Math.max(0,this.fireCooldown-dt);
    this.doorCooldown=Math.max(0,this.doorCooldown-dt);
    // The romantic room and pause menus never consume the protection timer.
    if(this.scene==='world'&&this.lovePower>0){this.lovePower=Math.max(0,this.lovePower-dt);if(this.lovePower===0)this.onEvent({type:'power-end'});}
    const p=this.player;p.coyote=p.grounded?.14:Math.max(0,p.coyote-dt);p.buffer=input.jumpPressed?.16:Math.max(0,p.buffer-dt);
    const dir=(input.right?1:0)-(input.left?1:0);p.vx=approach(p.vx,dir*285,(dir?2500:3200)*dt);if(dir)p.face=dir;
    if(input.fire||input.firePressed)this.fireHeart();
    if(p.buffer>0&&p.coyote>0){p.vy=-635;p.grounded=false;p.coyote=0;p.buffer=0;this.onEvent({type:'jump'});}
    if(input.jumpReleased&&p.vy< -260)p.vy=-260;
    p.vy=Math.min(p.vy+1700*dt,1050);
    for(const b of this.level.platforms){if(b.moving){const prev=b.y;b.y=b.originY+Math.sin(this.elapsed*1.3+b.phase)*b.amplitude;if(p.grounded&&Math.abs(p.y+p.h-prev)<2&&p.x+p.w>b.x&&p.x<b.x+b.w)p.y+=b.y-prev;}}
    const solids=this.scene==='world'?[...this.level.grounds,...this.level.platforms,...this.level.gifts,...this.level.bricks.filter(b=>!this.broken.has(b.id))]:[{x:0,y:FLOOR,w:SECRET_WIDTH,h:150},...Array.from({length:10},(_,i)=>({x:180+i*130,y:350,w:42,h:42,id:i,secret:true}))];
    p.x+=p.vx*dt;
    for(const b of solids)if(overlap(p,b)){if(p.vx>0)p.x=b.x-p.w;else if(p.vx<0)p.x=b.x+b.w;p.vx=0;}
    p.x=Math.max(0,Math.min((this.scene==='world'?WORLD_WIDTH:SECRET_WIDTH)-p.w,p.x));
    const oldTop=p.y,oldBottom=p.y+p.h,falling=p.vy>=0;p.y+=p.vy*dt;p.grounded=false;
    for(const b of solids)if(overlap(p,b)){
      if(p.vy>=0&&oldBottom<=b.y+5){p.y=b.y-p.h;p.vy=0;p.grounded=true;if(b.id!==undefined&&b.kind!=='brick')this.hitGift(b);}
      else if(p.vy<0&&oldTop>=b.y+b.h-5){p.y=b.y+b.h;p.vy=25;if(b.kind==='brick'){this.broken.add(b.id);this.onEvent({type:'brick',x:b.x+20,y:b.y+20});}else if(b.id!==undefined)this.hitGift(b);}
    }
    if(p.y>650){this.respawn();return;}
    if(this.scene==='secret'){this.near=p.x>1450?'exit':null;if(input.interactPressed){if(this.near==='exit')this.exitSecret();else this.onEvent({type:'love-next'});}return;}
    for(const h of this.level.hearts)if(!this.collected.has(h.id)&&Math.abs(p.x+p.w/2-h.x)<27&&Math.abs(p.y+p.h/2-h.y)<35){this.collected.add(h.id);this.onEvent({type:'heart',x:h.x,y:h.y});}
    for(const c of this.level.checkpoints)if(!this.memories.has(c.index)&&p.x>=c.x){this.checkpoint=Math.max(this.checkpoint,c.index);this.memories.add(c.index);this.onEvent({type:'checkpoint',index:c.index});}
    for(const spring of this.level.springs){spring.pressed=Math.max(0,spring.pressed-dt);if(falling&&p.x+p.w>spring.x&&p.x<spring.x+spring.w&&oldBottom<=spring.y+14&&p.y+p.h>=spring.y){p.y=spring.y-p.h;p.vy=-790;p.grounded=false;p.coyote=0;spring.pressed=.35;this.onEvent({type:'spring',x:spring.x+19,y:spring.y});}}
    for(const partner of this.level.partners)if(!this.kissed.has(partner.id)&&Math.abs(p.x-partner.x)<48&&p.grounded&&p.y>FLOOR-65){this.startKiss(partner);return;}
    for(const trap of this.level.traps){
      if(trap.kind!=='spikes'){const phase=(this.elapsed+trap.chapter*.37)%trap.period;trap.active=phase>trap.period*.68;trap.warning=!trap.active&&phase>trap.period*.35;}
      if((trap.kind==='spikes'||trap.active)&&this.invincible===0&&overlap(p,trap)){this.respawn();return;}
    }
    for(const e of this.level.enemies){
      if(this.defeated.has(e.id))continue;e.x=e.origin+Math.sin(this.elapsed*(.8+e.chapter*.04)+e.phase)*e.range;e.y=(e.floorY??FLOOR)-e.h-(e.kind==='hopper'?Math.max(0,Math.sin(this.elapsed*2.1+e.phase))*48:0);e.face=p.x<e.x?-1:1;e.hitFlash=Math.max(0,e.hitFlash-dt);
      if(Math.abs(e.x-p.x)<620){e.shootTimer-=dt;if(e.shootTimer<=0){
        const vy=e.chapter>=5?Math.max(-70,Math.min(70,(p.y+25-(e.y+12))/Math.max(70,Math.abs(p.x-e.x))*e.shotSpeed)):0;
        this.projectiles.push({kind:'fireball',x:e.x+(e.face>0?e.w:-22),y:e.y+6,w:22,h:22,vx:e.face*e.shotSpeed,vy,life:4});e.shootTimer=e.shotInterval;this.onEvent({type:'fireball'});
      }}
      if(overlap(p,e)){
        if(this.lovePower>0)this.defeat(e);
        else if(falling&&oldBottom<=e.y+16){e.hp--;e.hitFlash=.22;p.y=e.y-p.h;p.vy=-450;p.grounded=false;p.coyote=0;if(e.hp<=0)this.defeat(e);this.onEvent({type:'stomp',x:e.x+14,y:e.y});}
        else if(this.invincible===0){this.respawn();return;}
      }
    }
    for(const bullet of this.projectiles){
      bullet.x+=bullet.vx*dt;bullet.y+=bullet.vy*dt;bullet.life-=dt;
      if(bullet.kind==='heart'){
        for(const e of this.level.enemies)if(!this.defeated.has(e.id)&&overlap(bullet,e)){e.hp--;e.hitFlash=.18;bullet.life=0;if(e.hp<=0)this.defeat(e);break;}
      }else if(overlap(bullet,p)){
        bullet.life=0;if(this.lovePower>0){this.onEvent({type:'block',x:bullet.x,y:bullet.y});}else if(this.invincible===0){this.respawn();return;}
      }
      if(bullet.life>0&&solids.some(b=>overlap(bullet,b)))bullet.life=0;
    }
    this.projectiles=this.projectiles.filter(b=>b.life>0);
    this.near=Math.abs(p.x+p.w/2-(this.level.tunnel.x+44))<92&&p.y+p.h>FLOOR-120?'tunnel':null;
    if(this.near&&input.interactPressed){this.enterSecret();return;}
    for(const door of this.level.doors){
      const fromExit=Math.abs(p.x+14-(door.to+24))<52;
      if(this.doorCooldown===0&&p.grounded&&(fromExit||Math.abs(p.x+14-(door.from+24))<52)){
        this.near='door';if(input.interactPressed)this.enterDoor(door,fromExit);break;
      }
    }
    if(p.x>this.level.goal.x-5)this.beginFinish();
  }
  hitGift(b){
    if(this.scene==='secret'){if(this.secretBlock!==b.id){this.secretBlock=b.id;this.onEvent({type:'love-page',index:b.id*10});}return;}
    if(!this.opened.has(b.id)){this.opened.add(b.id);this.onEvent({type:'gift',index:b.id,x:b.x,y:b.y});}
  }
}
