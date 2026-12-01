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

export function createLevel() {
  const grounds=[], platforms=[], hearts=[], gifts=[], enemies=[], checkpoints=[], gaps=[];
  let edge=0;
  for(let chapter=0;chapter<12;chapter++) {
    const base=chapter*1680;
    checkpoints.push({x:base+160,y:FLOOR,index:chapter});
    const gap={x:base+1190,w:120+(chapter%3)*12};
    gaps.push(gap); grounds.push({x:edge,y:FLOOR,w:gap.x-edge,h:150});edge=gap.x+gap.w;
    platforms.push({x:base+400,y:354,w:140,h:22},{x:base+590,y:292,w:120,h:22},{x:base+810,y:350,w:140,h:22});
    gifts.push({id:chapter,x:base+840,y:308,w:40,h:40});
    for(let n=0;n<5;n++) hearts.push({id:`${chapter}-low-${n}`,x:base+285+n*160,y:FLOOR-35});
    hearts.push({id:`${chapter}-a`,x:base+450,y:319},{id:`${chapter}-b`,x:base+635,y:255},{id:`${chapter}-c`,x:base+910,y:315});
    hearts.push({id:`${chapter}-gap`,x:gap.x+gap.w/2,y:345});
    hearts.push({id:`${chapter}-end`,x:base+1500,y:407});
    if(chapter>0) enemies.push({id:chapter,x:base+1000,y:FLOOR-24,w:30,h:24,origin:base+1000,range:65,phase:chapter});
  }
  grounds.push({x:edge,y:FLOOR,w:WORLD_WIDTH-edge,h:150});
  return {grounds,platforms,hearts,gifts,enemies,checkpoints,gaps,tunnel:{x:5150,y:FLOOR,w:88,h:110},goal:{x:20150,y:FLOOR,w:130,h:150}};
}
export const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const approach=(value,target,step)=>value<target?Math.min(target,value+step):Math.max(target,value-step);
export class Game {
  constructor(onEvent=()=>{}){this.level=createLevel();this.onEvent=onEvent;this.reset();}
  reset(character='her'){
    this.character=character;this.scene='world';this.player={x:160,y:FLOOR-PLAYER_H,vx:0,vy:0,w:PLAYER_W,h:PLAYER_H,grounded:true,face:1,coyote:0.12,buffer:0};
    this.collected=new Set();this.opened=new Set();this.defeated=new Set();this.checkpoint=0;this.elapsed=0;this.invincible=0;this.finished=false;this.secretVisited=false;this.returnPosition=null;this.near=null;
  }
  snapshot(){return {v:1,character:this.character,checkpoint:this.checkpoint,collected:[...this.collected],opened:[...this.opened],secretVisited:this.secretVisited,elapsed:Math.floor(this.elapsed),finished:this.finished};}
  restore(save){
    if(!save||save.v!==1||!Number.isInteger(save.checkpoint)||save.checkpoint<0||save.checkpoint>11)return false;
    this.reset(save.character==='him'?'him':'her');this.checkpoint=save.checkpoint;
    const validHearts=new Set(this.level.hearts.map(h=>h.id));
    this.collected=new Set((Array.isArray(save.collected)?save.collected:[]).filter(x=>validHearts.has(x)));
    this.opened=new Set((Array.isArray(save.opened)?save.opened:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<12));
    this.elapsed=Number.isFinite(save.elapsed)?Math.max(0,save.elapsed):0;this.secretVisited=save.secretVisited===true;
    this.player.x=this.level.checkpoints[this.checkpoint].x;return true;
  }
  enterSecret(){
    if(this.scene!=='world')return;
    this.returnPosition={x:this.player.x,y:Math.min(this.player.y,FLOOR-PLAYER_H)};
    this.scene='secret';this.secretVisited=true;this.secretBlock=null;Object.assign(this.player,{x:100,y:FLOOR-PLAYER_H,vx:0,vy:0,grounded:true});this.near=null;this.onEvent({type:'secret-enter'});
  }
  exitSecret(){
    if(this.scene!=='secret')return;
    this.scene='world';Object.assign(this.player,this.returnPosition||{x:5150,y:FLOOR-PLAYER_H},{vx:0,vy:0,grounded:false});this.near=null;this.onEvent({type:'secret-exit'});
  }
  respawn(){
    this.player.x=this.scene==='secret'?100:this.level.checkpoints[this.checkpoint].x;
    this.player.y=FLOOR-PLAYER_H;this.player.vx=0;this.player.vy=0;this.invincible=1.6;this.onEvent({type:'respawn'});
  }
  update(dt,input={}){
    if(this.finished)return;
    dt=Math.min(dt,1/30);this.elapsed+=dt;this.invincible=Math.max(0,this.invincible-dt);
    const p=this.player;p.coyote=p.grounded?.12:Math.max(0,p.coyote-dt);p.buffer=input.jumpPressed?.13:Math.max(0,p.buffer-dt);
    const dir=(input.right?1:0)-(input.left?1:0);p.vx=approach(p.vx,dir*285,(dir?2300:2700)*dt);if(dir)p.face=dir;
    if(p.buffer>0&&p.coyote>0){p.vy=-635;p.grounded=false;p.coyote=0;p.buffer=0;this.onEvent({type:'jump'});}
    if(input.jumpReleased&&p.vy< -260)p.vy=-260;
    p.vy=Math.min(p.vy+1700*dt,1050);
    const solids=this.scene==='world'?[...this.level.grounds,...this.level.platforms,...this.level.gifts]:[{x:0,y:FLOOR,w:SECRET_WIDTH,h:150},...Array.from({length:10},(_,i)=>({x:180+i*130,y:350,w:42,h:42,id:i,secret:true}))];
    p.x+=p.vx*dt;
    for(const b of solids){if(overlap(p,b)){if(p.vx>0)p.x=b.x-p.w;else if(p.vx<0)p.x=b.x+b.w;p.vx=0;}}
    p.x=Math.max(0,Math.min((this.scene==='world'?WORLD_WIDTH:SECRET_WIDTH)-p.w,p.x));
    const oldBottom=p.y+p.h;p.y+=p.vy*dt;p.grounded=false;
    for(const b of solids){if(overlap(p,b)){
      if(p.vy>=0&&oldBottom<=b.y+5){p.y=b.y-p.h;p.vy=0;p.grounded=true;if(b.id!==undefined)this.hitGift(b);}
      else if(p.vy<0){p.y=b.y+b.h;p.vy=25;if(b.id!==undefined)this.hitGift(b);}
    }}
    if(p.y>650){this.respawn();return;}
    if(this.scene==='world'){
      for(const h of this.level.hearts){if(!this.collected.has(h.id)&&Math.abs(p.x+p.w/2-h.x)<27&&Math.abs(p.y+p.h/2-h.y)<35){this.collected.add(h.id);this.onEvent({type:'heart',x:h.x,y:h.y});}}
      for(const c of this.level.checkpoints){if(c.index>this.checkpoint&&p.x>=c.x){this.checkpoint=c.index;this.onEvent({type:'checkpoint',index:c.index});}}
      for(const e of this.level.enemies){
        if(this.defeated.has(e.id))continue;
        e.x=e.origin+Math.sin(this.elapsed*1.25+e.phase)*e.range;
        if(overlap(p,e)&&this.invincible===0){if(p.vy>0&&oldBottom<e.y+14){this.defeated.add(e.id);p.vy=-380;this.onEvent({type:'stomp',x:e.x,y:e.y});}else{this.respawn();return;}}
      }
      this.near=Math.abs(p.x+p.w/2-(this.level.tunnel.x+44))<92&&p.y+p.h>FLOOR-120?'tunnel':null;
      if(this.near&&input.interactPressed){this.enterSecret();return;}
      if(p.x>this.level.goal.x+25){this.finished=true;this.onEvent({type:'finish'});}
    }else{
      this.near=p.x>1450?'exit':null;
      if(input.interactPressed){if(this.near==='exit')this.exitSecret();else this.onEvent({type:'love-next'});}
    }
  }
  hitGift(b){
    if(this.scene==='secret'){
      if(this.secretBlock!==b.id){this.secretBlock=b.id;this.onEvent({type:'love-page',index:b.id*10});}
      return;
    }
    if(!this.opened.has(b.id)){this.opened.add(b.id);this.onEvent({type:'gift',index:b.id,x:b.x,y:b.y});}
  }
}
