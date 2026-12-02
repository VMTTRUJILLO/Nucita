// Decorados originales de Nucita: recuerdos de Rivera, Huila.
// Coordenadas lógicas de 540 px de alto. El suelo y las colisiones pertenecen al juego.
const HEIGHT = 540;
const FLOOR = 446;
const rand = n => { const a = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return a - Math.floor(a); };
const px = (c, x, y, w, h, color) => {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
};

function gradient(c, w, colors) {
  const g = c.createLinearGradient(0, 0, 0, HEIGHT);
  colors.forEach(([at, color]) => g.addColorStop(at, color));
  c.fillStyle = g; c.fillRect(0, 0, w, HEIGHT);
}
function disk(c, x, y, rx, ry, color, step = 4) {
  for (let yy = -ry; yy < ry; yy += step) {
    const ww = Math.sqrt(Math.max(0, 1 - ((yy + step / 2) / ry) ** 2)) * rx;
    px(c, x - ww, y + yy, ww * 2, step, color);
  }
}
function glow(c, x, y, radius, color = '#ffc573') {
  c.save();
  for (let i = 3; i > 0; i--) {
    c.globalAlpha = .025 + (3 - i) * .015;
    disk(c, x, y, radius * i / 3, radius * i / 3, color, 6);
  }
  c.restore();
}
function cloud(c, x, y, s, color) {
  c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, s);
  px(c, 0, 9, 115, 17, color); px(c, 18, 0, 77, 34, color);
  px(c, 37, -8, 35, 45, color); px(c, -19, 18, 154, 8, color);
  c.restore();
}
function tiles(w, camera, rate, size, draw) {
  const first = Math.floor(camera * rate / size) - 1;
  const last = Math.ceil((camera * rate + w) / size) + 1;
  for (let i = first; i <= last; i++) draw(i * size - camera * rate, i);
}
function ridge(c, w, offset, base, height, color, seed) {
  for (let x = -8; x < w + 8; x += 8) {
    const n = x + offset;
    const wave = Math.sin(n * .005 + seed) * .46 + Math.sin(n * .011 + seed * .7) * .18 + Math.sin(n * .002) * .24;
    const y = Math.round((base - wave * height) / 6) * 6;
    px(c, x, y, 8, HEIGHT - y, color);
  }
}
function stars(c, w, camera, t, count = 45) {
  for (let i = 0; i < count; i++) {
    const x = ((rand(i + 8) * (w + 100) - camera * .018) % (w + 100) + w + 100) % (w + 100) - 50;
    const y = 25 + rand(i + 93) * 209;
    c.globalAlpha = .28 + .22 * (Math.sin(t * .7 + i) + 1) / 2;
    px(c, x, y, i % 9 === 0 ? 3 : 2, 2, '#fbe7c8');
    if (i % 13 === 0) { px(c, x - 2, y + 1, 6, 1, '#fbe7c8'); px(c, x + 1, y - 2, 1, 6, '#fbe7c8'); }
  }
  c.globalAlpha = 1;
}
function moon(c, x, y) {
  glow(c, x, y, 83, '#eacba2');
  disk(c, x, y, 29, 29, '#f2d6b1');
  px(c, x - 16, y - 12, 8, 5, '#dfc6a9'); px(c, x + 7, y + 8, 10, 6, '#dfc6a9');
  px(c, x + 12, y - 16, 4, 6, '#e7caa7');
}
function tree(c, x, base, h, palette, seed = 0) {
  const s = h / 150;
  c.save(); c.translate(Math.round(x), Math.round(base)); c.scale(s, s);
  px(c, -7, -116, 13, 116, palette[0]); px(c, -3, -84, 4, 84, palette[1]);
  px(c, -23, -103, 17, 7, palette[0]); px(c, -28, -119, 7, 21, palette[0]);
  px(c, 6, -82, 15, 8, palette[0]); px(c, 17, -109, 7, 30, palette[0]);
  const clumps = [[-42,-126,33,27],[-24,-151,45,42],[9,-139,42,31],[-12,-119,45,33],[-49,-108,37,22],[24,-113,31,24]];
  for (let i = 0; i < clumps.length; i++) {
    const [a,b,ww,hh] = clumps[i];
    px(c,a,b+4,ww,hh,palette[2]); px(c,a+4,b,ww-7,hh-4,palette[3]);
    px(c,a+8,b-4,ww-17,8,palette[4]);
    for (let k=0;k<4;k++) px(c,a+5+rand(seed+i*10+k)*(ww-10),b+5+rand(seed+i*7+k)*17,5,3,k%2?palette[3]:palette[4]);
  }
  px(c,-12,-4,26,4,palette[0]); c.restore();
}
function palm(c, x, base, h, dark, leaf) {
  for(let j=0;j<10;j++) px(c,x+j*1.2,base-j*h/12-10,7,Math.ceil(h/12),dark);
  const top=base-h*.79, root=x+12;
  for(let side of [-1,1]) for(let branch=0;branch<3;branch++) for(let k=0;k<7;k++) {
    const yy=top-20+branch*9+k*k*.8;
    px(c,root+side*k*9-(side<0?9:0),yy,12-k*.6,5,branch===1?leaf:dark);
  }
  for(let k=0;k<5;k++) px(c,root-k*2,top-10-k*7,5,9,leaf);
}
function fairyLights(c, x1, x2, y, sag, t = 0) {
  const n = Math.max(5,Math.round((x2-x1)/27));
  for(let j=0;j<n*3;j++) {
    const f=j/(n*3), yy=y+Math.sin(f*Math.PI)*sag;
    px(c,x1+f*(x2-x1),yy,(x2-x1)/(n*3)+1,2,'#4c4145');
  }
  for(let i=0;i<=n;i++) {
    const f=i/n, x=x1+f*(x2-x1), yy=y+Math.sin(f*Math.PI)*sag;
    px(c,x,yy,1,7,'#7e6850');
    glow(c,x+1,yy+9,16,'#ffbb69');
    px(c,x-2,yy+6,6,6,Math.sin(t*.7+i)>.75?'#fff0b4':'#ffd087');
    px(c,x-1,yy+7,3,2,'#fff3cd');
  }
}
function lantern(c,x,y) {
  glow(c,x,y+13,39,'#ffd17b');
  px(c,x-1,y-10,2,12,'#514352'); px(c,x-6,y,12,3,'#38314b');
  px(c,x-9,y+3,18,18,'#b87958'); px(c,x-6,y+4,12,17,'#ffc46d');
  px(c,x-3,y+5,5,14,'#ffdf97'); px(c,x-9,y+8,18,2,'#cb8e5f');
  px(c,x-9,y+16,18,2,'#cb8e5f'); px(c,x-6,y+21,12,3,'#59444e');
  px(c,x,y+24,1,9,'#dbb377');
}
function car(c,x,y,color='#565787',s=1) {
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
  px(c,0,-23,82,20,'#292c43');px(c,5,-26,72,22,color);
  px(c,21,-44,37,22,color);px(c,15,-37,49,16,color);
  px(c,23,-40,15,15,'#20364b');px(c,41,-40,14,15,'#263d53');
  px(c,24,-38,12,2,'#698b9c');px(c,9,-24,61,3,'#ffffff22');
  px(c,2,-17,6,5,'#f9d68f');px(c,74,-18,7,6,'#d27874');
  px(c,11,-9,15,13,'#1b2236');px(c,57,-9,15,13,'#1b2236');
  px(c,15,-6,7,7,'#83838a');px(c,61,-6,7,7,'#83838a');
  px(c,35,-6,13,5,'#c59554');px(c,0,-5,10,3,'#9d9c9f');c.restore();
}
function shop(c,x,y,width,height,color,seed) {
  px(c,x,y-height,width,height,color);px(c,x-5,y-height-7,width+10,8,'#392d47');
  px(c,x+6,y-height+8,width-12,4,'#ffffff17');
  const doors=Math.floor(width/43);
  for(let i=0;i<doors;i++) {
    const xx=x+12+i*(width-20)/doors;
    px(c,xx,y-78,30,78,'#293048');px(c,xx+3,y-74,24,71,'#1b3655');
    px(c,xx+3,y-74,24,6,seed%2?'#487ab5':'#d6b780');
    for(let k=0;k<5;k++) px(c,xx+3,y-62+k*10,24,2,seed%2?'#375c83':'#564c61');
    px(c,xx+6,y-69,3,51,seed%2?'#568bba66':'#947f6644');
  }
  px(c,x-3,y-92,width+6,13,seed%2?'#315485':'#95715b');
  px(c,x+1,y-89,width-2,3,seed%2?'#72beea':'#e6c193');
  if(seed%2) {glow(c,x+width/2,y-55,width*.65,'#5ab1f7');px(c,x,y-4,width,4,'#5b8fab');}
  px(c,x+12,y-height+20,width-24,19,'#2b3049');
  c.fillStyle=seed%2?'#bee3f2':'#f2d4a1';c.font='bold 10px monospace';c.textAlign='center';
  c.fillText(seed%3===0?'CAFÉ':seed%3===1?'HELADOS':'RIVERA',x+width/2,y-height+33,width-30);
}

function riveraStreet(c,w,camera,t) {
  gradient(c,w,[[0,'#141a31'],[.45,'#32364a'],[.79,'#65545c'],[1,'#43364c']]);
  stars(c,w,camera,t,53); moon(c,w*.72-camera*.012%85,122);
  for(let i=0;i<6;i++) {
    const span=w+380,x=((i*307-camera*.055+t*.8)%span+span)%span-190;
    cloud(c,x,91+rand(i+16)*97,.8+rand(i)*.75,i%2?'#98909a27':'#b8aca62a');
  }
  ridge(c,w,camera*.1,298,75,'#25323c',4);ridge(c,w,camera*.17,325,65,'#243034',13);
  tiles(w,camera,.26,104,(x,i)=>tree(c,x,385,97+rand(i+60)*58,['#263032','#263032','#243332','#2c3935','#344139'],i));
  tiles(w,camera,.42,720,(x,i)=>{
    shop(c,x+20,422,145,137,'#53566e',1);
    shop(c,x+176,422,124,116,'#81605e',2);
    shop(c,x+305,422,168,156,'#4a647e',4);
    shop(c,x+482,422,146,128,'#736575',3);
    px(c,x+326,249,7,40,'#473b51');px(c,x+458,249,7,40,'#473b51');
    px(c,x+319,248,153,5,'#624b60');px(c,x+326,256,139,3,'#624b60');
    for(let b=0;b<8;b++)px(c,x+326+b*19,252,3,30,'#55485b');
    px(c,x+309,240,171,8,'#77555f');px(c,x+329,232,132,8,'#77555f');
    // Blue shop windows are the visual anchor of the first photograph.
    px(c,x+322,336,135,5,'#90c8ef');glow(c,x+387,344,61,'#74bfff');
  });
  px(c,0,424,w,22,'#61606c');px(c,0,425,w,3,'#92909b');px(c,0,441,w,5,'#383b52');
  tiles(w,camera,.54,124,(x,i)=>{px(c,x,435,48,2,'#beb9a033');px(c,x+73,428,12,2,'#b5b1bb22');});
  tiles(w,camera,.56,850,(x,i)=>{
    car(c,x+90,440,i%2?'#5e6389':'#8a8c95',.92);
    car(c,x+546,438,'#344d79',.74);
    tree(c,x+330,443,221,['#3b3940','#66604f','#253c3a','#345048','#486052'],i+20);
    px(c,x+708,286,5,154,'#49434c');px(c,x+681,284,32,4,'#5f5660');
    px(c,x+681,286,16,5,'#dfcfad');glow(c,x+689,292,57,'#e8dfb7');
    px(c,x+685,290,8,4,'#fff0c5');
  });
  // A few fallen petals and warm reflections sit behind the playable edge.
  tiles(w,camera,.7,90,(x,i)=>{px(c,x+10,439,3,2,'#b78585');px(c,x+43,430,15,2,'#d2b79733');});
}

function cabin(c,x,base) {
  px(c,x,base-98,212,98,'#674e42');px(c,x+10,base-88,193,88,'#3c4240');
  for(let j=0;j<14;j++) {const yy=base-160+j*5,ww=34+j*17;px(c,x+106-ww/2,yy,ww,6,j%2?'#9b7050':'#795741');}
  px(c,x-28,base-93,267,7,'#c28d5a');px(c,x-16,base-86,246,4,'#4d3c35');
  for(let i=0;i<5;i++) {const xx=x+8+i*49;px(c,xx,base-88,6,88,'#ba8a5f');px(c,xx+2,base-83,2,78,'#d0a371');}
  px(c,x+78,base-64,50,51,'#785b41');px(c,x+82,base-59,42,44,'#d99853');
  px(c,x+99,base-59,5,44,'#684e38');px(c,x+82,base-38,42,4,'#684e38');
  for(let i=0;i<3;i++) {px(c,x+22+i*75,base-31,27,4,'#b28554');px(c,x+25+i*75,base-27,3,22,'#976e49');px(c,x+42+i*75,base-27,3,22,'#976e49');}
  fairyLights(c,x-8,x+223,base-83,13);lantern(c,x+105,base-94);
  px(c,x-15,base,245,7,'#baa58b');px(c,x-22,base+7,259,6,'#8f8a7a');
}
function stonePool(c,w,camera,t) {
  px(c,0,371,w,75,'#5f8284');px(c,0,377,w,69,'#32656d');
  px(c,0,385,w,61,'#32676f');px(c,0,421,w,25,'#356f77');
  tiles(w,camera,.46,680,(x,i)=>{
    // A staggered stone rim curves across the far side of each pool.
    for(let j=0;j<30;j++) {
      const xx=x+j*23,yy=369+Math.round(Math.sin(j*.15)*10/3)*3;
      px(c,xx,yy,22,9,j%3?'#9caca6':'#c2c7b7');px(c,xx+3,yy+2,13,2,'#d5d4be');
      px(c,xx,yy+9,22,3,'#4f6d6d');
    }
    // The near pool curves down at its sides; the level floor covers below 446.
    for(let j=0;j<6;j++) {
      const xx=x+27-j*9,yy=389+j*10;
      px(c,xx,yy,31,11,j%2?'#99aaa6':'#bac1b4');px(c,xx+5,yy+2,18,2,'#d0cfbd');
      px(c,x+620+j*8,yy,29,11,j%2?'#a8b6ad':'#819d9a');
    }
    for(let j=0;j<38;j++) {
      const xx=x+rand(j+33)*640, yy=385+rand(j+81)*58;
      const drift=Math.sin(t*1.1+j)*5, warm=j%4===0;
      px(c,xx+drift,yy,6+rand(j)*24,2,warm?'#efb56c99':'#9bcac16b');
      if(warm) px(c,xx+7-drift,yy+4,11,2,'#ffd28e55');
    }
    // Steam, rendered as sparse pale pixels, stays decorative.
    for(let j=0;j<8;j++) {
      const yy=370-((t*5+j*11)%39), xx=x+90+j*67+Math.sin(t*.6+j)*4;
      px(c,xx,yy,13,2,'#d1dfce19');px(c,xx+5,yy-5,6,2,'#d1dfce14');
    }
  });
}
function thermalPools(c,w,camera,t) {
  gradient(c,w,[[0,'#27557f'],[.43,'#6992a8'],[.7,'#d8b4a0'],[1,'#6c7777']]);
  for(let i=0;i<5;i++){const span=w+330,x=((i*313-camera*.06+t)%span+span)%span-150;cloud(c,x,83+rand(i+80)*114,.7+rand(i+13),'#d6c4c02b');}
  ridge(c,w,camera*.1,289,96,'#4d6b72',22);ridge(c,w,camera*.19,320,92,'#355d61',7);
  tiles(w,camera,.28,100,(x,i)=>tree(c,x,365,145+rand(i+17)*60,['#34534e','#3c6556','#2c5850','#376c59','#52816a'],i+33));
  tiles(w,camera,.38,960,(x,i)=>{
    palm(c,x+100,385,224,'#314f4c','#477260');palm(c,x+780,388,247,'#31564f','#507b61');
    cabin(c,x+406,367);
    tree(c,x+253,370,160,['#526043','#6a7051','#33644e','#477b59','#649062'],i+17);
    fairyLights(c,x+70,x+411,315,21,t);fairyLights(c,x+635,x+910,313,24,t);
    px(c,x+71,314,5,58,'#6d6853');px(c,x+909,313,5,60,'#6d6853');
    // A low stone wall and fern beds along the pool deck.
    for(let j=0;j<14;j++) {const xx=x+30+j*21;px(c,xx,360,20,11,j%2?'#9eaa98':'#b7bcaa');px(c,xx+3,362,12,2,'#d5d3bc');}
  });
  stonePool(c,w,camera,t);
  tiles(w,camera,.58,710,(x,i)=>{
    for(let j=0;j<4;j++) {const xx=x+690+j*6;px(c,xx,433-j*6,3,13+j*5,'#526f55');px(c,xx-5,433-j*6,11,3,'#6a8c66');}
    px(c,x+694,439,30,6,'#7d8970');
  });
}

function canopy(c,x,base,s=1) {
  c.save();c.translate(Math.round(x),Math.round(base));c.scale(s,s);
  px(c,-3,-84,5,84,'#9e8c6b');px(c,-98,-15,3,49,'#a3a08b');px(c,96,-15,3,49,'#a3a08b');
  for(let row=0;row<13;row++) {
    const yy=-84+row*5, half=6+row*8;
    px(c,-half,yy,half*2,6,'#f0dfcc');
    const stripe=half*.21;
    px(c,-stripe/2,yy,stripe,6,'#b65b52');
    px(c,-half*.72,yy,stripe,6,'#c66457');px(c,half*.51,yy,stripe,6,'#c66457');
  }
  px(c,-105,-19,210,5,'#efe4cc');
  for(let j=0;j<10;j++)px(c,-105+j*21,-14,21,7,j%2?'#bb6759':'#e4d7bd');
  px(c,-63,2,41,5,'#8a7556');px(c,24,2,41,5,'#8a7556');
  px(c,-58,7,3,18,'#75684d');px(c,-28,7,3,18,'#75684d');px(c,29,7,3,18,'#75684d');px(c,59,7,3,18,'#75684d');
  c.restore();
}
function fieldHouse(c,x,y,s=1) {
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
  px(c,0,-37,57,37,'#d3c9ad');px(c,-7,-42,71,8,'#9b8e79');px(c,0,-50,57,8,'#b4a391');px(c,9,-57,39,7,'#b4a391');
  px(c,9,-24,10,12,'#5a6e69');px(c,40,-24,10,12,'#5a6e69');px(c,25,-25,10,25,'#746b58');px(c,0,-2,57,3,'#9b9f78');c.restore();
}
function countryside(c,w,camera,t) {
  gradient(c,w,[[0,'#a1c6d7'],[.32,'#c9d6d4'],[.64,'#e6d5c1'],[1,'#93a57b']]);
  glow(c,w*.64-camera*.015%80,105,72,'#fff0cb');disk(c,w*.64-camera*.015%80,105,23,23,'#f3e7c5');
  for(let i=0;i<6;i++) {const span=w+400,x=((i*287-camera*.04+t*.7)%span+span)%span-180;cloud(c,x,82+rand(i+6)*100,1+rand(i+7)*.8,i%2?'#eeece166':'#c0d0d277');}
  ridge(c,w,camera*.08,278,97,'#91aaa2',12);ridge(c,w,camera*.16,312,116,'#718d79',20);
  ridge(c,w,camera*.24,355,136,'#5c7d60',2);
  // Patchwork pasture on the slopes behind the walking path.
  tiles(w,camera,.3,130,(x,i)=>{
    const yy=342+Math.sin(i*.45)*16;
    px(c,x,yy,113,12,'#7e996a');px(c,x+15,yy+12,119,8,'#88a275');
    for(let k=0;k<3;k++)px(c,x+rand(i+k)*93,yy+rand(i+k+4)*18,16,3,'#789363');
  });
  px(c,0,377,w,69,'#8a9f68');px(c,0,412,w,34,'#93a86f');
  tiles(w,camera,.36,840,(x,i)=>{
    fieldHouse(c,x+100,376,.9);fieldHouse(c,x+177,384,.55);fieldHouse(c,x+690,379,.7);
    canopy(c,x+478,386,.88);
    tree(c,x+24,386,88,['#697054','#8a8a61','#4d7557','#658e61','#8ca16c'],i);
    tree(c,x+257,394,74,['#63704e','#7b865c','#4c7453','#60875b','#7e9c68'],i+5);
    car(c,x+597,393,'#c5c4b2',.44);car(c,x+755,391,'#7d9195',.36);
    // Tiny fenced footpaths reflect the sloping pasture in the reference.
    for(let j=0;j<14;j++) {px(c,x+8+j*19,406+j*.45,3,19,'#b8a47b');px(c,x+7+j*19,409+j*.45,22,3,'#d4c39a');px(c,x+7+j*19,417+j*.45,22,2,'#c5b18a');}
  });
  tiles(w,camera,.54,64,(x,i)=>{
    px(c,x+8,432+rand(i)*10,2,8,'#667f51');px(c,x+5,431+rand(i)*10,3,2,'#d6cc85');
    px(c,x+37,435,7,2,'#a5b67f');px(c,x+48,423,3,2,i%3?'#c0c38a':'#e3b69d');
  });
  // Distant birds are just three tiny strokes, with no gameplay collision.
  for(let i=0;i<3;i++){const x=((w*.24+i*54+t*4-camera*.06)% (w+100)+w+100)%(w+100)-50,y=181+i*13;px(c,x,y,5,2,'#70868c');px(c,x+5,y+2,3,2,'#70868c');px(c,x+8,y,5,2,'#70868c');}
}

/** Three distinct memories: Rivera at night, the thermal pools, and the hills. */
export function drawEnvironment(c, { w, camera = 0, time = 0, zone = 0, reduced = false }) {
  c.save();c.imageSmoothingEnabled=false;
  const t = reduced ? 0 : time, scene=((Math.floor(zone)%3)+3)%3;
  if(scene===0)riveraStreet(c,w,camera,t);
  else if(scene===1)thermalPools(c,w,camera,t);
  else countryside(c,w,camera,t);
  c.restore();
}

function spectator(c,x,base,seed,t) {
  const skin=['#c68d68','#b57552','#d9a27e'][Math.abs(seed)%3];
  const shirt=['#b85b61','#c2a671','#5b7c9b','#778e68','#d2c1a5'][Math.abs(seed)%5];
  const bob=Math.sin(t*2+seed)>.5?1:0;
  px(c,x-3,base-24+bob,7,7,skin);px(c,x-4,base-25+bob,9,3,'#403443');
  px(c,x-5,base-17+bob,11,12,shirt);px(c,x-7,base-15+bob,2,8,skin);px(c,x+6,base-15+bob,2,8,skin);
  px(c,x-4,base-5,4,5,'#394052');px(c,x+2,base-5,4,5,'#394052');
}
function pennants(c,w,y,sag) {
  const colors=['#b45c61','#ead6ae','#cc9561','#7e9b9b'];
  const count=Math.ceil(w/38);
  for(let i=0;i<count;i++) {
    const x=i*38, yy=y+Math.sin(i/count*Math.PI)*sag;
    px(c,x,yy,39,2,'#726074');
    for(let j=0;j<4;j++)px(c,x+7+j*2,yy+3+j*3,17-j*4,3,colors[i%4]);
  }
}

/** Background for the August dance memory. Main characters are drawn by the renderer. */
export function drawFestival(c, { w, time = 0 }) {
  c.save();c.imageSmoothingEnabled=false;
  gradient(c,w,[[0,'#161d36'],[.52,'#43415b'],[.82,'#8c6570'],[1,'#634a5f']]);
  stars(c,w,0,time,61);moon(c,w*.84,106);
  ridge(c,w,0,321,75,'#323e4a',7);
  for(let i=-1;i<w/190+1;i++) {
    const x=i*190;
    shop(c,x+7,419,173,94+rand(i+71)*30,i%2?'#776272':'#6a6b7e',i+12);
  }
  tree(c,25,443,239,['#3e3e43','#60594a','#253d40','#344f4a','#48655a'],12);
  tree(c,w-22,443,226,['#3e3e43','#60594a','#253d40','#344f4a','#48655a'],5);
  pennants(c,w,53,39);fairyLights(c,0,w,85,42,time);
  // The stage is broad enough for the couple; the crowd stays to either side.
  const center=w/2, boardW=Math.min(670,w-48), bx=center-boardW/2;
  px(c,bx-11,151,7,272,'#81646b');px(c,bx+boardW+4,151,7,272,'#81646b');
  px(c,bx-16,148,boardW+32,8,'#b58a85');
  px(c,bx,158,boardW,64,'#513d58');px(c,bx+4,162,boardW-8,56,'#ead3ad');
  px(c,bx+8,166,boardW-16,3,'#bd8581');px(c,bx+8,211,boardW-16,3,'#bd8581');
  c.textAlign='center';c.fillStyle='#72424f';c.font='bold 16px monospace';
  c.fillText('RIVERA · FIESTAS DE AGOSTO',center,185,boardW-28);
  c.fillStyle='#6a5260';c.font='12px monospace';
  c.fillText('Festival Infantil del Sanjuanero Huilense',center,203,boardW-28);
  lantern(c,bx-7,225);lantern(c,bx+boardW+8,225);
  const stageW=Math.min(370,w*.72),left=center-stageW/2;
  px(c,left-13,424,stageW+26,22,'#86636a');px(c,left-10,424,stageW+20,5,'#d4ad91');
  for(let j=0;j<10;j++)px(c,left-8+j*(stageW+16)/10,430,(stageW+16)/10-2,16,j%2?'#9e7879':'#a7827b');
  px(c,0,FLOOR,w,94,'#564152');px(c,0,FLOOR,w,4,'#bd978a');
  for(let x=0;x<w;x+=48){px(c,x,FLOOR+18,46,2,'#775867');px(c,x+22,FLOOR+4,2,14,'#775867');}
  for(let i=0;i<Math.floor(w/22);i++) {
    const x=i*22+10;
    if(Math.abs(x-center)>stageW/2+20) spectator(c,x,432+(i%3)*4,i,time);
  }
  // Floral arrangements frame the dance without covering the performers.
  for(const x of [left-25,left+stageW+25]) {
    px(c,x-10,429,20,15,'#7b5b60');px(c,x-13,426,26,5,'#b6877a');
    for(let j=0;j<5;j++) {
      const xx=x-15+j*7, yy=410-(j%3)*5;
      px(c,xx,yy+4,2,19,'#58765a');px(c,xx-3,yy,8,4,j%2?'#f1c992':'#dc9b9e');px(c,xx-1,yy-2,4,8,j%2?'#f1c992':'#dc9b9e');px(c,xx,yy+1,2,2,'#fff1c4');
    }
  }
  c.restore();
}
