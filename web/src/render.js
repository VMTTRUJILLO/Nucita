import { drawEnvironment, drawFestival, drawProposalTerrace } from './scenery.js';
import { FLOOR, WORLD_WIDTH, SECRET_WIDTH, MONTHS, MONTHS_EN, sceneryForMonth, introStage } from './game.js';
const rand=n=>{const t=Math.sin(n*127.1+311.7)*43758.5453123;return t-Math.floor(t);};
const palettes=[['#29253f','#78617a','#e99b9b','#f5c1a5'],['#292744','#5d547d','#c18fbc','#eab5b9'],['#242743','#465378','#8b87b3','#d6abc9'],['#201f3d','#45466f','#8f70a3','#d69bbb']];
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
export function pixelHeart(c,x,y,size=3,color='#ff9caf'){
  c.fillStyle=color;
  ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>{[...row].forEach((v,i)=>{if(v==='1')c.fillRect(Math.round(x+i*size),Math.round(y+j*size),Math.ceil(size),Math.ceil(size));});});
}
export function drawCharacter(c,type,x,y,{scale=2.6,time=0,walk=false,face=1,wave=false,kiss=false,laugh=false,tilt=0,spin=1}={}){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(tilt);c.scale(face*scale*spin,scale);
  const r=(x,y,w,h,col)=>rect(c,x,y,w,h,col), skin=type==='her'?'#c88a60':'#deb18c', shade=type==='her'?'#a66649':'#bb866b';
  const step=walk?Math.sin(time*17)*2:0,bob=walk?Math.abs(Math.sin(time*17))*.65:Math.sin(time*2)*.25;
  c.translate(0,bob);r(-6,-1,12,1,'#261b35');
  if(type==='her'){
    // Rizos, vestido negro y zapatos negros inspirados en la foto.
    r(-6,-24,11,3,'#281e27');r(-8,-22,15,9,'#241c25');r(-8,-15,5,9,'#2e202b');r(4,-16,4,10,'#241c25');
    for(let i=0;i<8;i++){r(-9+(i%2),-23+i*2,3,3,i%3?'#35232e':'#4c3036');r(5+(i%2),-23+i*2,3,3,i%3?'#35232e':'#4c3036');}
    r(-4,-22,9,8,skin);r(-5,-20,1,5,shade);r(-4,-22,3,2,'#30202a');r(-1,-23,5,2,'#30202a');r(-3,-19,1,1,'#30222a');r(3,-19,1,1,'#30222a');r(1,-16,2,1,'#915145');r(-3,-17,2,1,'#d99877');
    r(-1,-14,3,2,skin);r(-5,-13,11,5,'#24232d');r(-5,-8,12,6,'#252431');r(-6,-4,13,2,'#20212c');r(-3,-12,2,9,'#39323f');r(4,-12,1,8,'#3d3440');
    r(-7,-12,2,7,skin);r(-7,-5,2,2,shade);
    if(wave){r(6,-13,2,4,skin);r(8,-16-(Math.floor(time*3)%2),2,5,skin);r(8,-18-(Math.floor(time*3)%2),2,2,skin);}else r(6,-12,2,8,skin);
    r(-4,-2+step,3,2,skin);r(3,-2-step,3,2,skin);r(-5,step,4,2,'#1e1c28');r(3,-step,4,2,'#1e1c28');
  }else{
    r(-5,-22,10,8,'#392d2c');r(-5,-21,10,7,skin);r(-6,-20,2,4,shade);r(4,-21,2,6,'#332d2a');r(-3,-18,1,1,'#342829');r(2,-18,1,1,'#342829');r(0,-15,2,1,'#a66f58');
    r(-5,-25,9,2,'#9e8564');r(-6,-23,11,3,'#b69a72');r(-7,-21,9,1,'#d1b787');r(-8,-22,4,1,'#e4d0a1');r(1,-24,1,3,'#8e775d');
    r(-1,-14,3,2,skin);r(-6,-13,12,9,'#2549b4');r(-7,-12,2,5,'#2c55c4');r(6,-12,2,5,'#2444a0');r(-4,-12,1,7,'#4265cb');r(1,-10,3,4,'#f0e6d4');r(2,-10,2,1,'#163675');r(2,-8,2,1,'#163675');r(-1,-12,2,1,'#e8c988');r(0,-11,1,2,'#e8c988');
    r(-7,-7,2,4,skin);r(-7,-4,2,1,'#e8bf66');
    if(wave){r(7,-13,2,4,skin);r(9,-17-(Math.floor(time*3)%2),2,5,skin);r(9,-19-(Math.floor(time*3)%2),2,2,skin);}else r(6,-7,2,5,skin);
    r(-5,-4,11,2,'#ded8cc');r(-5,-2+step,4,3,'#e6dfd0');r(2,-2-step,4,3,'#c7c3ba');r(-6,1+step,5,2,'#fbefe3');r(2,1-step,5,2,'#fbefe3');
  }
  if(kiss){
    // A small profile: closed eye, nose and lips facing the other character.
    r(-4,-20,9,5,skin);r(1,-19,3,1,'#513332');r(5,-18,2,2,skin);
    r(5,-16,2,1,'#b65f78');r(6,-12,5,2,skin);
  }
  if(laugh){r(-4,-20,9,6,skin);r(-3,-19,3,1,'#503336');r(2,-19,3,1,'#503336');r(-2,-17,5,2,'#8e4d53');r(-1,-17,3,1,'#fff0d3');r(-4,-17,2,1,'#e69d8a');}
  c.restore();
}
export function drawPortrait(canvas,type,time=0){
  const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
  const scale=canvas.height/35,x=canvas.width/2,y=canvas.height*.85;
  c.fillStyle='#e5aac414';c.beginPath();c.ellipse(x,y-45,canvas.width*.29,canvas.height*.35,0,0,Math.PI*2);c.fill();
  rect(c,x-29*scale/4,y+6,58*scale/4,5,'#1d152966');
  drawCharacter(c,type,x,y,{scale,time,wave:true});
  pixelHeart(c,x+canvas.width*.23,y-canvas.height*.6,canvas.height/100,'#eaa1b7');
}

function drawGossip(c,e,time){
  c.save();c.translate(Math.round(e.x+14),Math.round(e.y+e.h-2));c.scale(e.face*2.05,2.05);
  const r=(x,y,w,h,color)=>rect(c,x,y,w,h,color), shirt=['#887f9e','#9b6678','#758e9a','#978768'][e.id%4];
  r(-5,-21,10,9,'#bd987e');r(-6,-24,11,5,'#635967');r(-7,-21,3,6,'#635967');r(-4,-21,7,1,'#e5d3b8');r(2,-19,2,1,'#32273b');r(5,-18,2,3,'#d5ac89');
  r(3,-15,3,e.shootTimer<.5?3:1,'#463044');r(-5,-12,11,10,shirt);r(-7,-11,3,7,shirt);r(6,-11,3,6,shirt);r(6,-5,3,2,'#bd987e');
  r(-5,-2,4,3,'#433d55');r(2,-2,4,3,'#433d55');r(-6,1,5,2,'#30283e');r(2,1,5,2,'#30283e');
  if(e.kind==='guard'){r(-6,-24,12,3,'#55485e');r(-8,-22,16,2,'#d0aa76');r(-5,-20,10,2,'#322b41');r(-2,-12,4,9,'#e6b374');}
  if(e.kind==='hopper'){r(-8,-26,5,7,'#8c5c6d');r(-7,-24,13,2,'#e6a5ad');r(-5,0,5,3,'#facb89');r(2,0,5,3,'#facb89');}
  if(e.shootTimer<.65){r(8,-13,3,2,'#bd987e');r(9,-16,2,4,'#bd987e');r(5,-15,3,2,'#ff8c32');r(7,-16,2,2,'#ffe58c');}
  c.restore();
  if(e.shootTimer<.65){rect(c,e.x+11,e.y-17,6,8,'#ffa13b');rect(c,e.x+13,e.y-20,3,5,'#ffeab0');}
  if(e.hp>1){rect(c,e.x+2,e.y-12,24,7,'#332a31');rect(c,e.x+4,e.y-10,8,3,'#ffae61');rect(c,e.x+16,e.y-10,8,3,'#ffae61');}
}

export class Renderer {
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.camera=0;this.time=0;this.particles=[];this.resize();}
  resize(){const r=this.canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);this.canvas.width=Math.round(r.width*dpr);this.canvas.height=Math.round(r.height*dpr);this.h=540;this.w=540*r.width/r.height;this.scale=this.canvas.height/540;this.ctx.imageSmoothingEnabled=false;}
  burst(x,y,color='#ffd6a6'){for(let i=0;i<12;i++)this.particles.push({x,y,vx:(rand(i+x)-.5)*130,vy:-40-rand(i+y)*100,life:.8,color});}
  background(c,camera,zone=0,secret=false){
    const p=palettes[zone%4],w=this.w,g=c.createLinearGradient(0,0,0,490);
    g.addColorStop(0,secret?'#18162f':p[0]);g.addColorStop(.5,secret?'#453761':p[1]);g.addColorStop(.83,secret?'#79557e':p[2]);g.addColorStop(1,secret?'#c08aab':p[3]);c.fillStyle=g;c.fillRect(0,0,w,540);
    for(let i=0;i<70;i++){const x=(rand(i+5)*w-camera*.025%w+w)%w,y=rand(i+30)*260;const a=.3+Math.sin(this.time*.7+i)*.2;c.globalAlpha=a;rect(c,x,y,2,2,'#ffe8ce');if(i%12===0){rect(c,x-2,y+1,6,1,'#ffe8ce');rect(c,x+1,y-2,1,6,'#ffe8ce');}}
    c.globalAlpha=1;
    const mx=w*.77-camera*.015%120,my=124;
    c.fillStyle='#f8c9aa09';c.beginPath();c.arc(mx,my,90,0,Math.PI*2);c.fill();c.fillStyle='#f8d4b80a';c.beginPath();c.arc(mx,my,67,0,Math.PI*2);c.fill();
    const moon='#f7d9ba';rect(c,mx-22,my-29,44,58,moon);rect(c,mx-29,my-22,58,44,moon);rect(c,mx-17,my-34,34,68,moon);rect(c,mx-34,my-14,68,28,moon);rect(c,mx-15,my-17,8,5,'#efc7ac');rect(c,mx+9,my+13,10,6,'#efc7ac');
    for(let i=0;i<7;i++){const x=((i*231-camera*.08+this.time*1.5)%(w+330)+w+330)%(w+330)-180;this.cloud(c,x,95+rand(i+9)*130,.5+rand(i+8)*.65,i%2?'#d9abc13b':'#ead0cf44');}
    this.mountains(c,camera*.12,240,'#6e5b83',180,13);this.mountains(c,camera*.22,300,'#574769',120,29);this.mountains(c,camera*.35,365,'#403a58',100,45);
    for(let i=-1;i<w/120+2;i++){let x=i*120-(camera*.43%120);this.pine(c,x,420,50+rand(i+55)*80,'#35344e');}
    const glow=c.createLinearGradient(0,345,0,470);glow.addColorStop(0,'#eab0b800');glow.addColorStop(.5,'#dfa3b42a');glow.addColorStop(1,'#302b4c55');c.fillStyle=glow;c.fillRect(0,345,w,125);
  }
  cloud(c,x,y,s,col){c.save();c.translate(Math.floor(x),Math.floor(y));c.scale(s,s);rect(c,0,10,130,19,col);rect(c,16,0,87,36,col);rect(c,42,-10,35,50,col);rect(c,-17,19,163,8,col);c.restore();}
  mountains(c,offset,y,col,height,seed){c.fillStyle=col;c.beginPath();c.moveTo(0,540);for(let x=-30;x<=this.w+30;x+=12){const world=x+offset;const ridge=Math.sin(world*.007+seed)*.43+Math.sin(world*.018+seed)*.14+Math.sin(world*.003+seed)*.33;const yy=Math.round((y-ridge*height)/8)*8;c.lineTo(x,yy);c.lineTo(x+12,yy);}c.lineTo(this.w+30,540);c.fill();}
  pine(c,x,y,h,col){for(let j=0;j<5;j++){const yy=y-h+j*h*.16,ww=12+j*h*.14;rect(c,x-ww/2,yy,ww,9,col);rect(c,x-ww/2+4,yy-6,ww-8,6,col);}rect(c,x-2,y-h*.5,4,h*.5,col);}
  tree(c,x,y,s=1){c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);const trunk='#664057',dark='#513449';rect(c,-9,-138,17,138,trunk);rect(c,-14,-100,7,68,dark);rect(c,8,-92,9,17,trunk);rect(c,14,-110,8,24,trunk);rect(c,20,-124,8,20,trunk);rect(c,-25,-121,18,10,trunk);rect(c,-31,-137,10,20,trunk);rect(c,-5,-155,10,22,trunk);rect(c,-12,-8,31,8,dark);
    const clumps=[[-48,-153,50,37],[-67,-139,44,28],[-30,-180,58,44],[6,-163,56,37],[32,-148,47,32],[-44,-129,59,31],[-6,-137,68,34]];
    clumps.forEach(([a,b,w,h],i)=>{rect(c,a,b+7,w,h,'#9c547c');rect(c,a+4,b,w-8,h-2,i%2?'#db82a0':'#e49ab0');rect(c,a+10,b-5,w-21,10,i%2?'#f3b7bc':'#eba8b9');rect(c,a+w-14,b+19,10,12,'#bf6f91');rect(c,a+7,b+9,4,4,'#f4c1bf');});
    c.restore();}
  flower(c,x,y,seed=0){rect(c,x,y-7,2,7,'#7a8c81');rect(c,x-3,y-10,8,4,seed%2?'#f9cc9f':'#e8a5be');rect(c,x-1,y-12,4,8,seed%2?'#f9cc9f':'#e8a5be');rect(c,x,y-9,2,2,'#fff1c6');}
  ground(c,b){
    const soil=this.terrainZone===2?'#735f47':this.terrainZone===1?'#3d5554':this.terrainZone===0?'#42404c':'#46324d';const grass=this.terrainZone===2?'#91b26a':this.terrainZone===1?'#9caaa0':this.terrainZone===0?'#9c94a3':'#be8792';
    rect(c,b.x,b.y,b.w,b.h,soil);rect(c,b.x,b.y,b.w,10,grass);rect(c,b.x,b.y+2,b.w,5,this.terrainZone===1?'#d6ddcd':this.terrainZone===2?'#e3c08c':'#e5b3a3');rect(c,b.x,b.y+10,b.w,7,this.terrainZone===1?'#768d87':this.terrainZone===2?'#906648':'#8e617c');rect(c,b.x,b.y+17,b.w,5,'#342c45');
    const start=Math.max(b.x,Math.floor(this.camera/24)*24);
    for(let x=start;x<Math.min(b.x+b.w,this.camera+this.w+30);x+=24){let n=rand(x);rect(c,x,b.y+9,6,6,'#bf8c99');rect(c,x+10,b.y+29+n*35,6,4,'#67445f');rect(c,x+3,b.y+70+n*32,8,4,'#352b44');if(n>.66)this.flower(c,x+9,b.y-2,Math.round(x));}
  }
  platform(c,b){rect(c,b.x,b.y,b.w,b.h,'#603d59');for(let y=b.y;y<b.y+b.h;y+=20)for(let x=b.x;x<b.x+b.w;x+=22){rect(c,x+1,y+1,Math.min(20,b.x+b.w-x-1),Math.min(18,b.y+b.h-y-1),'#ac7587');rect(c,x+3,y+3,Math.min(16,b.x+b.w-x-3),3,'#dfb0aa');}rect(c,b.x,b.y,b.w,4,'#ffd7b5');if(b.moving){rect(c,b.x+7,b.y+7,b.w-14,2,'#ffeab9');pixelHeart(c,b.x+b.w/2-7,b.y+8,2,'#ffd6bd');}}
  brick(c,b){rect(c,b.x,b.y,b.w,b.h,'#55354f');for(let row=0;row<2;row++)for(let col=0;col<2;col++){rect(c,b.x+2+col*19,b.y+2+row*19,17,17,'#b67b8b');rect(c,b.x+4+col*19,b.y+4+row*19,13,3,'#e8b4b1');}}
  gift(c,b,opened=false){const bob=0;rect(c,b.x,b.y+bob,b.w,b.h,opened?'#856279':'#e4a66f');rect(c,b.x+3,b.y+3,b.w-6,b.h-6,opened?'#a57c91':'#f8cba0');rect(c,b.x+5,b.y+5,b.w-10,3,opened?'#ba91a3':'#ffe3b7');rect(c,b.x+17,b.y+3,6,b.h-6,opened?'#b48b9e':'#cd758e');rect(c,b.x+3,b.y+16,b.w-6,6,opened?'#b48b9e':'#cd758e');if(!opened)pixelHeart(c,b.x+13,b.y+12,2,'#ac547a');}
  flag(c,flag,active,lang){const x=flag.x;rect(c,x,FLOOR-97,4,97,'#e8b6a7');rect(c,x-4,FLOOR-102,12,8,'#f9d09e');rect(c,x+4,FLOOR-92,41,29,active?'#e492ab':'#89728f');rect(c,x+35,FLOOR-86,15,17,active?'#df81a3':'#796180');pixelHeart(c,x+15,FLOOR-87,2,active?'#ffe1c0':'#c0aac4');rect(c,x-11,FLOOR-4,27,5,'#d3a3a4');c.fillStyle='#fce5d8';c.font='9px monospace';c.textAlign='center';c.fillText((lang==='en'?MONTHS_EN:MONTHS)[flag.index].toUpperCase(),x+20,FLOOR-116);}
  tunnel(c,x,y,lang){
    rect(c,x-12,y-87,112,87,'#684a71');rect(c,x-4,y-107,96,27,'#ad789b');rect(c,x+8,y-121,72,25,'#c993ae');rect(c,x+21,y-128,46,17,'#e8afbd');rect(c,x+9,y-87,71,87,'#291e3f');rect(c,x+19,y-101,51,27,'#291e3f');rect(c,x+25,y-92,39,92,'#332246');rect(c,x+32,y-73,25,73,'#4c2d5a');rect(c,x-13,y-84,17,8,'#e5b1bd');rect(c,x+84,y-84,17,8,'#e5b1bd');rect(c,x-13,y-47,17,8,'#9e6c94');rect(c,x+84,y-47,17,8,'#9e6c94');pixelHeart(c,x+32,y-124,3,'#ffe2ba');
    rect(c,x-95,y-138,4,138,'#7c536d');rect(c,x-128,y-162,111,43,'#f5cfaf');rect(c,x-124,y-158,103,35,'#d494a0');c.fillStyle='#5a3352';c.textAlign='center';c.font='bold 12px monospace';c.fillText(lang==='en'?'I LOVE YOU':'TE AMO',x-72,y-144);c.font='8px monospace';c.fillText(lang==='en'?'100 LANGUAGES':'100 IDIOMAS',x-72,y-131);
    c.fillStyle='#ffdfb2';c.font='20px monospace';c.fillText('▼',x+44,y-148+Math.sin(this.time*3)*3);
    for(let i=0;i<6;i++){const a=this.time*.8+i*1.05;pixelHeart(c,x+40+Math.sin(a)*57,y-55+Math.cos(a)*58,1,'#efb5c7');}
  }
  goal(c,x,y,sequence){
    // A heart flagpole and our own little rose castle, drawn from original shapes.
    this.tree(c,x+286,y,.7);rect(c,x,y-211,5,211,'#f5d3a8');pixelHeart(c,x-8,y-224,3,'#ffc9d7');
    const flagY=y-199+(sequence?Math.min(1,sequence.time/1.25)*135:0);
    rect(c,x+5,flagY,48,32,'#e788aa');rect(c,x+7,flagY+3,42,26,'#f2a8c0');pixelHeart(c,x+20,flagY+8,2.5,'#fff1c7');
    rect(c,x-10,y-8,25,8,'#ca959f');
    const castle=x+86;this.platform(c,{x:castle,y:y-108,w:160,h:108});
    for(const tx of [castle-13,castle+134]){
      rect(c,tx,y-161,40,161,'#be8f9b');rect(c,tx+4,y-158,32,158,'#e8b9b6');
      for(let j=0;j<8;j++)rect(c,tx+16-j*3,y-184+j*3,8+j*6,4,'#ad648b');
      rect(c,tx+12,y-133,16,24,'#795475');rect(c,tx+15,y-130,10,17,'#ffdca2');
    }
    for(let i=0;i<5;i++)rect(c,castle+17+i*27,y-121,16,16,'#e5b0b3');
    rect(c,castle+56,y-72,52,72,'#493251');rect(c,castle+64,y-81,36,12,'#493251');
    pixelHeart(c,castle+69,y-102,4,'#fff0c9');
    rect(c,castle+21,y-151,119,25,'#ffe7c2');c.fillStyle='#5f3d53';c.font='bold 10px monospace';c.textAlign='center';c.fillText('09 · 12 · 2026',castle+81,y-135);
    if(sequence)for(let i=0;i<25;i++){const yy=y-210+((sequence.time*50+i*23)%195);pixelHeart(c,x-30+i*13,yy,1.5,['#ffd7af','#ffc1db','#f8eed0'][i%3]);}
  }
  door(c,x,y,exit,lang){
    rect(c,x-5,y-76,58,76,'#6b485f');rect(c,x,y-83,48,83,'#edb8bc');rect(c,x+6,y-73,36,73,'#543452');
    rect(c,x+10,y-68,28,68,'#a77696');rect(c,x+31,y-32,4,4,'#ffe7a3');pixelHeart(c,x+13,y-62,3,'#ffe5c1');
    rect(c,x-12,y-106,72,18,'#352c42');c.fillStyle='#ffe2b9';c.font='bold 10px monospace';c.textAlign='center';c.fillText(lang==='en'?(exit?'RETURN':'SHORTCUT'):(exit?'REGRESO':'ATAJO'),x+24,y-93);
    rect(c,x-3,y-4,54,4,'#ffe0bd');
  }
  spring(c,b){
    const compressed=b.pressed>0,top=compressed?b.y+8:b.y;rect(c,b.x,top,b.w,6,'#f3a9bc');rect(c,b.x+3,top+1,b.w-6,2,'#fff1c9');
    for(let i=0;i<3;i++)rect(c,b.x+6+(i%2)*3,top+7+i*3,b.w-12,2,'#d9d9ca');rect(c,b.x,FLOOR-3,b.w,4,'#61435f');
    pixelHeart(c,b.x+12,b.y-23+Math.sin(this.time*2)*2,2,'#ffe4bb');
  }
  home(c){
    this.background(c,0,0);
    // Arroyo lejano, cabaña y puente del pequeño valle.
    rect(c,this.w*.48,407,this.w*.52,55,'#a484a3');for(let i=0;i<23;i++)rect(c,this.w*.48+rand(i)*this.w*.5,415+rand(i+32)*40,12+rand(i+12)*32,2,'#e5b2bd55');
    const hx=this.w*.58;rect(c,hx,331,55,48,'#80617c');rect(c,hx-8,325,72,12,'#594662');rect(c,hx,314,56,11,'#594662');rect(c,hx+10,304,36,10,'#594662');rect(c,hx+34,351,12,15,'#f8d3a0');rect(c,hx+10,347,13,32,'#4b3a55');rect(c,hx+49,302,8,19,'#7a5771');
    const gx=this.w*.59;this.ground(c,{x:gx,y:438,w:this.w*.5,h:110});this.ground(c,{x:-10,y:478,w:this.w*.45,h:80});
    for(let i=0;i<10;i++){rect(c,gx-60+i*11,430+Math.sin(i*.3)*5,10,6,'#c79295');rect(c,gx-60+i*11,421+Math.sin(i*.3)*5,3,20,'#765069');}
    this.tree(c,this.w*.87,438,1.12);this.tree(c,this.w*.97,463,.7);
    this.pine(c,this.w*.59,438,70,'#63516d');
    for(let i=0;i<20;i++)this.flower(c,gx+20+rand(i)*this.w*.34,438, i);
    const cx=this.w*.74;drawCharacter(c,'him',cx-33,431,{time:this.time,scale:2.6,wave:true});drawCharacter(c,'her',cx+30,431,{time:this.time,scale:2.6,face:-1});
    pixelHeart(c,cx-8,338+Math.sin(this.time*2)*4,3,'#ffa9bc');
    for(let i=0;i<18;i++){const x=this.w*.59+rand(i+300)*this.w*.4+Math.sin(this.time*.3+i)*15,y=215+((rand(i+50)*220+this.time*6)%220);rect(c,x,y,3,2,i%3?'#f9c0bf':'#ffe0b0');}
    // Premier plan pour donner de la profondeur au décor.
    for(let i=0;i<12;i++)this.pine(c,i*this.w/10,560,35+rand(i)*35,'#292338');
  }
  secret(c,game){
    this.background(c,this.camera,3,true);c.save();c.translate(-Math.floor(this.camera),0);
    for(let x=80;x<SECRET_WIDTH;x+=160){rect(c,x,180,15,266,'#715779');rect(c,x-8,176,31,12,'#b484a3');rect(c,x-8,436,31,10,'#b484a3');}
    c.fillStyle='#eab0c017';c.beginPath();c.arc(820,330,185,Math.PI,0);c.lineTo(1005,446);c.lineTo(635,446);c.fill();
    this.ground(c,{x:0,y:FLOOR,w:SECRET_WIDTH,h:150});
    for(let i=0;i<10;i++){const b={x:180+i*130,y:350,w:42,h:42};this.gift(c,b,game.secretBlock===i);c.fillStyle='#f8d9bd';c.font='10px monospace';c.textAlign='center';c.fillText(`${i*10+1}–${i*10+10}`,b.x+21,b.y-14);}
    drawCharacter(c,'him',820,FLOOR-3,{time:this.time,scale:3.3,wave:true});pixelHeart(c,807,322+Math.sin(this.time*2)*5,4);
    c.fillStyle='#ffe0c4';c.font='14px Georgia';c.textAlign='center';c.fillText('♡',820,280);
    rect(c,1510,FLOOR-95,50,95,'#a477a1');rect(c,1520,FLOOR-85,30,85,'#2f2341');c.fillStyle='#fdd1b5';c.font='11px monospace';c.fillText('EXIT',1535,FLOOR-108);
    this.drawPlayer(c,game);c.restore();
  }
  intro(c,elapsed,reduced,lang){
    const center=this.w*.5,stage=introStage(elapsed),terrace=['months','proposal','remember','done'].includes(stage);
    if(terrace)drawProposalTerrace(c,{w:this.w,time:reduced?0:elapsed});else drawFestival(c,{w:this.w,time:reduced?0:elapsed});
    const dance=stage==='dance',laugh=stage==='laugh',twirl=stage==='twirl';
    let spread=stage==='meeting'?120-Math.min(elapsed/4,1)*60:60;
    if(twirl)spread=60-Math.max(0,elapsed-11.5)*28;
    if(laugh)spread=18+Math.min(1,(elapsed-13)*2)*35;
    if(stage==='kiss')spread=53-Math.min((elapsed-22)/2,1)*34;
    if(terrace)spread=stage==='remember'?19:48;
    const sway=dance?Math.sin((elapsed-4)*3)*15:0,bounce=dance?Math.abs(Math.sin(elapsed*5))*4:laugh&&!reduced?Math.abs(Math.sin(elapsed*10))*3:0;
    const kiss=(stage==='kiss'&&elapsed>23.8)||stage==='remember';
    const base=terrace?429:FLOOR-7,scale=3.5,lean=laugh?Math.sin(elapsed*6)*.045:0;
    drawCharacter(c,'him',center-spread+sway,base-bounce,{scale,time:elapsed,walk:dance,face:1,wave:stage==='meeting'||twirl,kiss,laugh,tilt:lean});
    drawCharacter(c,'her',center+spread+sway,base-bounce,{scale,time:elapsed+.2,walk:dance,face:-1,wave:dance||twirl,kiss,laugh,tilt:-lean,spin:twirl?Math.max(.3,Math.abs(Math.cos((elapsed-9)*Math.PI))):1});
    if(twirl){c.strokeStyle='#ffddb785';c.lineWidth=2;c.beginPath();c.ellipse(center+spread,base-49,36,15,0,0,Math.PI*1.7);c.stroke();}
    if(laugh){
      const impact=elapsed<14;
      c.font=impact?'bold 22px monospace':'bold 18px monospace';c.textAlign='center';c.fillStyle='#ffe9ba';
      c.fillText(impact?'¡ups!':lang==='en'?'ha, ha!':'¡ja, ja!',center,base-115);
      if(impact)for(let i=0;i<4;i++)rect(c,center-23+i*15,base-91-(i%2)*14,4,8,'#ffdab0');
    }
    if(stage==='proposal'){
      const by=base-43;
      rect(c,center-18,by,8,29,'#6f9866');
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;rect(c,center-19+Math.cos(a)*8,by-5+Math.sin(a)*8,9,9,'#f2cf5f');}
      rect(c,center-17,by-2,6,7,'#755145');
      rect(c,center-99,base-157,198,29,'#fff0d4');c.fillStyle='#70415a';c.font='bold 13px monospace';c.textAlign='center';c.fillText(lang==='en'?'May I be your boyfriend?':'¿Puedo ser tu novio?',center,base-138);
    }
    if(kiss){
      pixelHeart(c,center-14,base-122+Math.sin(elapsed*2)*3,4,'#ffc3cf');
      for(let i=0;i<8;i++){const a=i*Math.PI/4+elapsed*.5;pixelHeart(c,center+Math.cos(a)*80,base-60+Math.sin(a)*55,1.5,'#f9b4ca');}
    }
    if(dance&&!reduced)for(let i=0;i<12;i++)rect(c,center-150+(i*47)%300,235+(elapsed*18+i*29)%110,3,5,['#ffe0a4','#f5a9bf','#a4cfb0'][i%3]);
    // A brief, gentle dissolve signals the time jump from August to December.
    if(elapsed>=27&&elapsed<28){c.fillStyle=`rgba(255,235,206,${1-(elapsed-27)})`;c.fillRect(0,0,this.w,540);}
  }
  drawPlayer(c,game){
    const p=game.player,cx=p.x+p.w/2,cy=p.y+p.h/2;
    if(game.lovePower>0){
      c.fillStyle='#ffb4d429';c.beginPath();c.ellipse(cx,cy,38,45,0,0,Math.PI*2);c.fill();c.strokeStyle='#ffc4dbb0';c.lineWidth=1.5;c.stroke();
      for(let i=0;i<5;i++){const a=this.time*2+i*Math.PI*2/5;pixelHeart(c,cx+Math.cos(a)*32-4,cy+Math.sin(a)*37-4,1.5,'#ffd2e3');}
    }
    if(game.invincible>0&&Math.floor(game.elapsed*12)%2===0)c.globalAlpha=.4;
    const celebrating=game.finishSequence?.time>3.2,lean=game.kiss?Math.min(game.kiss.time,1)*4:0;
    drawCharacter(c,game.character,cx+lean,p.y+p.h-5,{scale:2.3,time:this.time,walk:Math.abs(p.vx)>10&&p.grounded,face:p.face,kiss:!!game.kiss||celebrating});c.globalAlpha=1;
  }
  warningSign(c,x,y,active=false){
    rect(c,x-2,y+9,5,FLOOR-y-9,'#182331');
    rect(c,x-2,y-16,5,32,'#162230');rect(c,x-8,y-11,17,22,'#162230');rect(c,x-13,y-5,27,11,'#162230');
    const yellow=active?'#ffac45':'#ffe16b';
    rect(c,x-1,y-12,3,24,yellow);rect(c,x-6,y-8,13,16,yellow);rect(c,x-10,y-3,21,6,yellow);
    rect(c,x-1,y-7,3,8,'#32262b');rect(c,x-1,y+4,3,3,'#32262b');
  }
  dangerBase(c,x,y,w){
    rect(c,x-3,y-2,w+6,10,'#17212c');rect(c,x,y,w,6,'#ffd65c');
    for(let xx=x+3;xx<x+w;xx+=12)rect(c,xx,y,Math.min(6,x+w-xx),6,'#362d25');
  }
  pit(c,b){
    rect(c,b.x,FLOOR,b.w,94,'#142332');
    for(let i=0;i<3;i++)rect(c,b.x+8+i*7,FLOOR+23+i*18,b.w-16-i*14,2,'#376778');
    this.dangerBase(c,b.x-16,FLOOR-3,16);this.dangerBase(c,b.x+b.w,FLOOR-3,16);
    // The dark opening and striped edges distinguish a hole from pool scenery.
    rect(c,b.x,FLOOR,3,42,'#e6b663');rect(c,b.x+b.w-3,FLOOR,3,42,'#e6b663');
  }
  trap(c,b){
    this.warningSign(c,b.x-22,FLOOR-56,b.active);
    if(b.kind==='spikes'){
      this.dangerBase(c,b.x,FLOOR-5,b.w);
      const count=Math.ceil(b.w/14),step=b.w/count;
      for(let i=0;i<count;i++){
        const center=b.x+(i+.5)*step;
        for(let row=0;row<b.h-5;row+=3){
          const width=Math.min(step,2+row/(b.h-8)*(step-1));
          rect(c,center-width/2,b.y+row,width,3,'#142231');
          if(row>2){rect(c,center-width/2+1,b.y+row,Math.max(1,width-2),3,'#f5fcff');rect(c,center,b.y+row,Math.max(1,width/2-1),3,'#83bfda');}
        }
        rect(c,center-1,b.y,2,3,'#fff9cd');
      }
    }else{
      this.dangerBase(c,b.x-3,FLOOR-6,b.w+6);
      for(let i=0;i<3;i++)rect(c,b.x+3+i*9,FLOOR-8,5,3,'#111c2b');
      if(b.warning){
        c.globalAlpha=.25+Math.sin(this.time*4)*.08;rect(c,b.x-3,b.y-3,b.w+6,b.h+3,'#ffdc67');c.globalAlpha=1;
        for(let yy=FLOOR-22;yy>b.y;yy-=18){rect(c,b.x+2,yy,b.w-4,3,'#ffdf72');rect(c,b.x+b.w/2-2,yy-4,4,4,'#fff0aa');}
      }
      if(b.active){
        rect(c,b.x-2,b.y,b.w+4,b.h-6,'#142a35');
        for(let i=0;i<10;i++){
          const yy=FLOOR-8-i*7,offset=Math.sin(this.time*5+i)*3;
          rect(c,b.x+1,yy,b.w-2,7,b.kind==='steam'?'#83cddc':'#ddb47b');
          rect(c,b.x+6+offset,yy,Math.max(4,b.w-13),6,b.kind==='steam'?'#f0fbff':'#fff1c6');
        }
        rect(c,b.x+3,b.y-3,b.w-6,4,'#fff2ba');
      }
    }
  }
  fireball(c,b){
    const dir=b.vx>=0?1:-1;c.save();c.translate(Math.round(b.x+b.w/2),Math.round(b.y+b.h/2));c.scale(dir,1);
    rect(c,-19,-17,36,34,'#ff9b3225');
    for(let i=0;i<4;i++){
      const yy=Math.sin(this.time*13+i)*4;
      rect(c,-16-i*6,yy-4,10,8-i,'#d95225');rect(c,-13-i*6,yy-2,7,4,'#ffb53f');
    }
    rect(c,-10,-9,20,18,'#4b2330');rect(c,-7,-12,14,24,'#4b2330');rect(c,-13,-5,26,10,'#4b2330');
    rect(c,-9,-7,18,14,'#f97827');rect(c,-6,-10,12,20,'#f97827');rect(c,-11,-4,22,8,'#ff9939');
    rect(c,-5,-7,12,14,'#ffce55');rect(c,-7,-3,16,6,'#ffce55');rect(c,0,-5,6,10,'#fff8d7');
    rect(c,-31,-6-Math.sin(this.time*9)*3,3,3,'#ffe0a0');c.restore();
  }
  partner(c,partner,game){
    const other=game.character==='her'?'him':'her',kissing=game.kiss?.partnerId===partner.id;
    drawCharacter(c,other,partner.x+14-(kissing?Math.min(game.kiss.time,1)*4:0),FLOOR-5,{scale:2.3,time:this.time,face:-1,wave:!kissing,kiss:kissing});
    if(!game.kissed.has(partner.id)||kissing){pixelHeart(c,partner.x+4,FLOOR-86+Math.sin(this.time*2)*3,3);c.fillStyle='#ffe4d0';c.font='11px monospace';c.textAlign='center';c.fillText('♡',partner.x+14,FLOOR-105);}
    if(kissing){for(let i=0;i<7;i++){const a=i*Math.PI*2/7+this.time;pixelHeart(c,partner.x+Math.cos(a)*47-7,FLOOR-45+Math.sin(a)*40,2,'#ffc2d3');}}
  }
  draw(game,screen,dt=0,lang='es',reduced=false,introElapsed=0){
    const c=this.ctx;c.setTransform(this.scale,0,0,this.scale,0,0);this.time+=reduced?0:dt;
    if(screen==='intro'){this.camera=0;this.intro(c,introElapsed,reduced,lang);return;}
    if(screen==='home'||screen==='characters'){this.camera=0;this.terrainZone=null;this.home(c);return;}
    const target=Math.max(0,Math.min((game.scene==='secret'?SECRET_WIDTH:WORLD_WIDTH)-this.w,game.player.x-this.w*.36));
    if(Math.abs(this.camera-target)>this.w*1.1)this.camera=target;else this.camera+=(target-this.camera)*Math.min(1,dt*9);
    if(game.scene==='secret'){this.secret(c,game);return;}
    this.terrainZone=sceneryForMonth(game.checkpoint);drawEnvironment(c,{w:this.w,camera:this.camera,time:this.time,zone:this.terrainZone,reduced});
    c.save();c.translate(-Math.floor(this.camera),0);
    const visible=b=>b.x+(b.w||150)>this.camera-200&&b.x<this.camera+this.w+200;
    for(const b of game.level.grounds)if(visible(b))this.ground(c,b);
    for(const b of game.level.gaps)if(visible(b))this.pit(c,b);
    for(const b of game.level.traps)if(visible(b))this.trap(c,b);
    for(const b of game.level.platforms)if(visible(b))this.platform(c,b);
    for(const b of game.level.bricks)if(visible(b)&&!game.broken.has(b.id))this.brick(c,b);
    for(const b of game.level.springs)if(visible(b))this.spring(c,b);
    for(const b of game.level.gifts)if(visible(b))this.gift(c,b,game.opened.has(b.id));
    for(const f of game.level.checkpoints)if(visible(f))this.flag(c,f,game.memories.has(f.index),lang);
    for(const h of game.level.hearts)if(visible(h)&&!game.collected.has(h.id)){
      const yy=h.y+Math.sin(this.time*3+h.x)*3;c.globalAlpha=.1;pixelHeart(c,h.x-14,yy-13,4,'#ff9cb3');c.globalAlpha=1;pixelHeart(c,h.x-10,yy-8,3,'#ffacc2');rect(c,h.x-5,yy-6,3,3,'#ffe1ce');
    }
    for(const e of game.level.enemies)if(visible(e)&&!game.defeated.has(e.id)){c.globalAlpha=e.hitFlash>0?.5:1;drawGossip(c,e,this.time);c.globalAlpha=1;}
    for(const partner of game.level.partners)if(visible(partner))this.partner(c,partner,game);
    for(const b of game.projectiles)if(visible(b)){
      if(b.kind==='heart')pixelHeart(c,b.x,b.y,2.6,'#ffc0cf');
      else this.fireball(c,b);
    }
    if(visible(game.level.tunnel))this.tunnel(c,game.level.tunnel.x,FLOOR,lang);
    for(const door of game.level.doors)for(const exit of [false,true]){const x=exit?door.to:door.from;if(visible({x}))this.door(c,x,FLOOR,exit,lang);}
    if(visible(game.level.goal)){this.goal(c,game.level.goal.x,FLOOR,game.finishSequence);drawCharacter(c,game.character==='her'?'him':'her',game.level.goal.x+186,FLOOR-5,{scale:2.3,time:this.time,wave:!game.finishSequence,face:-1,kiss:game.finishSequence?.time>3.2});}
    this.drawPlayer(c,game);
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=200*dt;p.life-=dt;c.globalAlpha=Math.max(0,p.life);rect(c,p.x,p.y,3,3,p.color);}this.particles=this.particles.filter(p=>p.life>0);c.globalAlpha=1;c.restore();
    if(game.doorTravel){c.fillStyle=`rgba(48,27,52,${Math.sin(game.doorTravel.time/.6*Math.PI)*.8})`;c.fillRect(0,0,this.w,540);pixelHeart(c,this.w/2-21,240,6,'#ffd2e3');}
  }
}
