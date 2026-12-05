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
function poolBasin(c,cx,cy,rx,ry,t,seed=0) {
  // Nested stepped ellipses make the pools read as stone basins, not a river.
  disk(c,cx,cy+4,rx+9,ry+7,'#26474c',4);
  disk(c,cx,cy,rx,ry,'#aabaaa',4);
  disk(c,cx,cy-2,rx-12,ry-10,'#398d92',3);
  disk(c,cx,cy+10,rx-28,Math.max(8,ry-27),'#26737f',3);
  for(let j=0;j<46;j++) {
    const yy=cy-ry+16+rand(j+seed)*Math.max(8,ry*2-30);
    const span=Math.sqrt(Math.max(0,1-((yy-cy)/ry)**2))*(rx-30);
    const xx=cx+(rand(j+seed+96)*2-1)*span;
    px(c,xx+Math.sin(t+j)*3,yy,6+rand(j+18)*19,2,j%5?'#8bd7cf66':'#edc07699');
  }
  // Individual cobbles follow the curved edge, with dark mortar and pale caps.
  const stones=Math.max(28,Math.round(rx/6));
  for(let j=0;j<stones;j++) {
    const angle=j*Math.PI*2/stones,xx=cx+Math.cos(angle)*(rx-3),yy=cy+Math.sin(angle)*(ry-4);
    const size=8+rand(j+seed)*6;
    px(c,xx-size/2,yy-5,size,10,'#416568');
    px(c,xx-size/2+1,yy-5,size-2,7,j%3?'#bac9bd':'#e0dcc6');
    px(c,xx-size/2+2,yy-4,size-4,2,'#e4e4d1');
  }
  // Soft wisps in the background; dangerous jets have striped bases in render.js.
  for(let j=0;j<6;j++) {
    const rise=(t*7+j*13)%65,xx=cx-rx*.63+j*rx*.25+Math.sin(t*.8+j)*7;
    c.save();c.globalAlpha=(1-rise/80)*.34;
    disk(c,xx,cy-ry*.25-rise,15+rise*.15,5,'#e2f0df',3);
    disk(c,xx+7,cy-ry*.25-rise-8,10,4,'#e2f0df',3);c.restore();
  }
}
function swimmer(c,x,y,t,seed) {
  const bob=Math.sin(t+seed)*1.3;
  disk(c,x,y+7,15,3,'#a6d5c277',2);
  px(c,x-6,y+1+bob,13,5,seed%2?'#ba8866':'#d2a47e');
  px(c,x-3,y-8+bob,7,8,seed%2?'#ca9771':'#e0b48d');px(c,x-3,y-10+bob,7,4,'#413b36');
  px(c,x-12,y+8,25,2,'#afdacf88');
}
function thermalPools(c,w,camera,t) {
  gradient(c,w,[[0,'#175980'],[.38,'#3b7b91'],[.67,'#779e9e'],[1,'#244e58']]);
  for(let i=0;i<5;i++){const span=w+330,x=((i*313-camera*.06+t)%span+span)%span-150;cloud(c,x,83+rand(i+80)*89,.7+rand(i+13),'#c7e2dc24');}
  ridge(c,w,camera*.1,269,96,'#34656c',22);ridge(c,w,camera*.19,301,92,'#264e50',7);
  tiles(w,camera,.27,110,(x,i)=>tree(c,x,331,170+rand(i+17)*70,['#304a3f','#3b604a','#244b3f','#32634c','#4f7c56'],i+33));
  tiles(w,camera,.38,1000,(x,i)=>{
    palm(c,x+77,344,269,'#203e3d','#3a6551');palm(c,x+917,348,280,'#23463e','#477b57');
    tree(c,x+382,315,146,['#445c42','#596b4e','#2c593f','#417550','#669463'],i+7);
    cabin(c,x+555,307);
    fairyLights(c,x+65,x+552,253,35,t);fairyLights(c,x+785,x+958,250,25,t);
    px(c,x+68,254,5,77,'#836b4e');px(c,x+955,250,5,85,'#836b4e');
    px(c,x+34,298,5,43,'#654e3b');px(c,x+12,280,88,25,'#422f32');px(c,x+15,283,82,19,'#c59d69');
    c.fillStyle='#293e3b';c.font='bold 12px monospace';c.textAlign='center';c.fillText('TERMALES',x+56,297,75);
    px(c,x,337,1000,109,'#637e6d');
    poolBasin(c,x+202,338,185,39,t,i*59);
    swimmer(c,x+120,336,t,i);swimmer(c,x+250,348,t,i+1);
    // A second, broad natural pool fills the foreground below the warm cabin.
    poolBasin(c,x+615,419,360,82,t,i*71+15);
    poolBasin(c,x+85,464,183,60,t,i+31);
    // Small stone cascades connect the higher basin and the large lower one.
    px(c,x+346,349,28,28,'#8caaa0');px(c,x+350,350,19,29,'#8dc8bd');
    for(let k=0;k<3;k++)px(c,x+352+k*5,350,2,27,'#d2e9d766');
    disk(c,x+359,379,27,5,'#b6e7d777',3);
    // Reflections of the lanterns stretch across the water, away from the path.
    for(let j=0;j<8;j++)for(let k=0;k<6;k++) {
      const xx=x+557+j*25+Math.sin(t*1.2+j+k)*5,yy=365+k*9;
      px(c,xx,yy,9+Math.sin(j+k)*4,2,k%2?'#eab06a99':'#f2cc8299');
    }
    for(let j=0;j<4;j++){const xx=x+985+j*5;px(c,xx,428-j*6,3,18+j*5,'#355943');px(c,xx-5,426-j*6,12,3,'#6a9264');}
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
function telescope(c,x,y) {
  // A fixed viewing telescope above the valley makes the lookout unmistakable.
  px(c,x-4,y-36,7,36,'#4d5960');
  for(let i=0;i<8;i++){px(c,x-4-i*2,y-23+i*3,4,4,'#6b7980');px(c,x+3+i*2,y-23+i*3,4,4,'#6b7980');}
  px(c,x-9,y-41,17,8,'#738e97');
  for(let i=0;i<7;i++){px(c,x-23+i*5,y-54+i*2,7,13,'#334e5a');px(c,x-23+i*5,y-53+i*2,7,5,'#b7d1d0');}
  px(c,x-27,y-57,6,18,'#33404e');px(c,x-28,y-54,2,12,'#8ed9dc');px(c,x+11,y-41,8,6,'#273b4a');
}
function viewpoint(c,x,base,t) {
  // The wooden terrace is high above the fields; rails remain behind the player.
  px(c,x,base-15,462,15,'#907453');
  for(let i=0;i<29;i++)px(c,x+i*16,base-14,14,13,i%2?'#a58c63':'#baa175');
  for(let j=0;j<10;j++) {
    const xx=x+j*49;
    px(c,xx,base-66,7,53,'#4d5143');px(c,xx+1,base-66,3,51,'#d2b18b');
    px(c,xx-2,base-70,11,5,'#eed1a0');
  }
  px(c,x,base-58,448,5,'#d4b28a');px(c,x,base-35,448,4,'#ac936f');
  telescope(c,x+278,base-15);
  px(c,x+49,base-137,5,122,'#655740');px(c,x+160,base-137,5,122,'#655740');
  px(c,x+34,base-148,146,34,'#493e35');px(c,x+38,base-144,138,26,'#bd9262');
  px(c,x+41,base-142,132,2,'#e5c795');
  c.fillStyle='#302e30';c.font='bold 17px monospace';c.textAlign='center';c.fillText('MIRADOR',x+106,base-123,125);
  // A bench looks out over the landscape, beside the telescope.
  px(c,x+343,base-39,66,6,'#705337');px(c,x+343,base-24,66,5,'#a17d50');
  px(c,x+348,base-18,5,15,'#574b37');px(c,x+400,base-18,5,15,'#574b37');
  for(let j=0;j<3;j++)px(c,x+350+j*24,base-38,3,19,'#544b3a');
}
function countryside(c,w,camera,t) {
  gradient(c,w,[[0,'#87bdcf'],[.3,'#c4d8d8'],[.58,'#e7dcc4'],[1,'#b3bea0']]);
  glow(c,w*.64-camera*.015%80,96,72,'#fff0cb');disk(c,w*.64-camera*.015%80,96,23,23,'#f7eac7');
  for(let i=0;i<6;i++){const span=w+400,x=((i*287-camera*.04+t*.7)%span+span)%span-180;cloud(c,x,65+rand(i+6)*77,1+rand(i+7)*.8,i%2?'#f6f2e466':'#b9d3d577');}
  // Four distant ridgelines frame an open valley far below the terrace.
  ridge(c,w,camera*.045,238,47,'#a8bdba',12);
  ridge(c,w,camera*.08,268,71,'#87a7a0',20);
  ridge(c,w,camera*.13,304,78,'#6e9481',9);
  tiles(w,camera,.17,820,(x,i)=>{
    for(let j=0;j<10;j++){
      const xx=x+j*86,yy=289+Math.sin(j*.7+i)*18;
      px(c,xx,yy,78,21,j%2?'#8ca779':'#b2bc89');px(c,xx+12,yy+22,67,12,'#9caf7f');
      fieldHouse(c,xx+12,yy+7,.19);
    }
    // A winding road and river are small enough to convey the height of the view.
    for(let k=0;k<36;k++){
      const yy=285+k*2,xx=x+443+Math.sin(k*.12)*96;
      px(c,xx,yy,12+k*.15,3,'#d3c4a0');px(c,xx+100+Math.sin(k*.15)*23,yy+5,7,3,'#a6c9c2');
    }
  });
  ridge(c,w,camera*.23,375,96,'#5c815b',2);
  tiles(w,camera,.28,1050,(x,i)=>{
    // A steep green side slope, like the mountain beside the reference viewpoint.
    for(let j=0;j<1050;j+=8){
      const u=j/1050,height=182*Math.exp(-(((j-790)/245)**2))*Math.sin(Math.PI*u)**.55;
      const yy=Math.round((391-height)/4)*4;
      px(c,x+j,yy,8,418-yy,'#61835c');
      px(c,x+j,yy+3,8,4,'#729363');
      if(j%40===0)px(c,x+j,yy+24+rand(j+i)*35,6,3,'#7d9b68');
    }
    tree(c,x+800,393,101,['#66704d','#7d8257','#446e4b','#5c8755','#819c68'],i);
  });
  px(c,0,407,w,39,'#809864');px(c,0,433,w,13,'#9bad75');
  tiles(w,camera,.49,940,(x,i)=>{
    canopy(c,x+692,385,.68);
    px(c,x+597,407,184,25,'#9eac79');
    tree(c,x+865,432,105,['#6f714e','#8a8860','#4d7554','#668b5d','#8ca16b'],i+5);
    viewpoint(c,x+34,FLOOR,t);
    // Steps up to the lookout terrace, on the grassy side.
    for(let j=0;j<4;j++)px(c,x+498+j*15,FLOOR-13+j*3,18,5,'#c0b18b');
    for(let j=0;j<12;j++){const xx=x+578+j*23;px(c,xx,436,2,7,'#5a784b');px(c,xx-2,433,5,3,'#d6d097');}
  });
  for(let i=0;i<3;i++){const x=((w*.24+i*54+t*4-camera*.06)%(w+100)+w+100)%(w+100)-50,y=175+i*13;px(c,x,y,5,2,'#63848b');px(c,x+5,y+2,3,2,'#63848b');px(c,x+8,y,5,2,'#63848b');}
}

/** Three distinct memories: Rivera at night, the thermal pools, and the scenic overlook. */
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

/** The proposal terrace: painted roof, bulbs, woven chairs and the sunflower table. */
export function drawProposalTerrace(c,{w,time=0}) {
  c.save();c.imageSmoothingEnabled=false;
  gradient(c,w,[[0,'#91becb'],[.45,'#d9e2d7'],[.8,'#f6dfbb'],[1,'#bda78c']]);
  for(let i=0;i<7;i++)cloud(c,i*w/5-70,140+(i%3)*37,1.6,'#fff4dfb0');
  ridge(c,w,0,303,84,'#8caba7',7);ridge(c,w,0,332,77,'#6a9290',13);
  for(let x=20;x<w;x+=130)tree(c,x,374,90+rand(x)*45,['#6f7950','#91a05b','#607c49','#87a154','#a3b566'],x);
  fieldHouse(c,w*.2,368,.8);px(c,w*.24,322,93,42,'#c76363');px(c,w*.235,318,102,7,'#a44f56');
  // A roof slopes away to the valley, with repeating white corrugations.
  c.fillStyle='#c4c4a4';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,110);c.lineTo(0,205);c.fill();
  for(let i=-2;i<w/26+4;i++){
    c.strokeStyle=i%2?'#eeecd1':'#b6b89d';c.lineWidth=4;
    c.beginPath();c.moveTo(i*26,0);c.lineTo(i*26-98,206-(i*26/w)*96);c.stroke();
  }
  c.strokeStyle='#f6f0d4';c.lineWidth=13;c.beginPath();c.moveTo(0,204);c.lineTo(w,109);c.stroke();
  for(const x of [w*.19,w*.83]){px(c,x,141-(x/w)*67,10,282,'#f3ebd0');px(c,x+8,140-(x/w)*67,4,285,'#c3bfa3');}
  for(const [x,top,drop] of [[w*.36,17,70],[w*.68,4,112],[w*.13,100,61]]){
    px(c,x,top,3,drop,'#514a45');px(c,x-4,top+drop,11,8,'#625746');
    glow(c,x+1,top+drop+18,38,'#ffe1a0');disk(c,x+1,top+drop+17,8,12,'#e4b767');
    px(c,x,top+drop+11,3,12,'#fff3ba');
  }
  px(c,0,400,w,140,'#b4a68e');
  for(let x=-200;x<w+200;x+=90){c.strokeStyle='#dbcfb5';c.lineWidth=2;c.beginPath();c.moveTo(x,540);c.lineTo(w/2+(x-w/2)*.4,400);c.stroke();}
  px(c,0,431,w,2,'#cec2ac');px(c,0,482,w,2,'#cec2ac');
  // White balcony rail against the mountains.
  px(c,0,353,w,8,'#f9efd4');px(c,0,397,w,10,'#ebe2c4');
  for(let x=5;x<w;x+=19){px(c,x,361,5,36,'#ebe8cd');px(c,x+4,361,2,36,'#acb19a');}
  for(const x of [w*.12,w*.27]){
    px(c,x-25,364,49,54,'#307c79');px(c,x-21,368,41,45,'#9dbfaf');
    for(let y=371;y<413;y+=6)px(c,x-22,y,44,2,'#398f89');
    for(let k=-18;k<22;k+=9)px(c,x+k,369,2,43,'#3d9e92');
    px(c,x-27,416,54,8,'#368e87');px(c,x-24,424,3,38,'#466a67');px(c,x+22,424,3,38,'#466a67');
  }
  // The photographed table is kept in the foreground, below their faces.
  const left=w*.12,right=w*.9,tableY=448;
  px(c,left,tableY,right-left,69,'#786c62');px(c,left-8,tableY-6,right-left+16,15,'#eee1ca');
  px(c,left+17,tableY+9,8,83,'#5c5750');px(c,right-28,tableY+9,8,83,'#5c5750');
  const drink=(x,y,color)=>{px(c,x-13,y-42,27,43,'#eee6cd');px(c,x-11,y-35,23,34,color);px(c,x-9,y-37,19,4,'#f7dba7');px(c,x+1,y-64,4,45,'#d9c5b3');px(c,x+2,y-64,3,7,'#c88387');};
  drink(w*.34,tableY-5,'#db923b');drink(w*.65,tableY-5,'#d76077');
  px(c,w*.46,tableY-27,25,22,'#e2c899');px(c,w*.47,tableY-31,18,8,'#f4e4bf');
  // Paint pots, brushes and two small canvases, as in the reference.
  for(let i=0;i<6;i++){const x=w*.36+i*19;px(c,x,tableY+17,12,13,['#db665c','#e7c86b','#f3e6d0','#443e49','#6391bc','#fbefd8'][i]);px(c,x-1,tableY+15,14,4,'#e0d6c5');}
  for(const [x,color] of [[w*.3,'#c75b72'],[w*.58,'#e6c954']]){
    px(c,x,tableY+38,87,51,'#f9ecd7');px(c,x+3,tableY+41,81,44,'#e5dbc6');
    disk(c,x+47,tableY+62,14,12,'#473e47',2);disk(c,x+33,tableY+53,10,10,color,2);disk(c,x+60,tableY+52,10,10,color,2);
    px(c,x+43,tableY+62,5,5,'#fff1d5');px(c,x+54,tableY+62,5,5,'#fff1d5');
  }
  px(c,w*.54,tableY+34,55,3,'#a77b50');px(c,w*.54+50,tableY+34,8,3,'#c7697e');
  // The small yellow crochet doll.
  const dx=w*.19;px(c,dx-13,tableY+13,26,24,'#674c48');disk(c,dx,tableY+21,12,13,'#cfaa7d',2);
  px(c,dx-7,tableY+19,3,4,'#493a3c');px(c,dx+5,tableY+19,3,4,'#493a3c');px(c,dx-13,tableY+35,27,24,'#e4be55');px(c,dx-10,tableY+59,8,17,'#6c5145');px(c,dx+4,tableY+59,8,17,'#6c5145');
  for(let i=0;i<12;i++)px(c,dx-10+(i%4)*6,tableY+38+Math.floor(i/4)*6,2,2,'#f7d977');
  // Kraft wrapping and large sunflowers on the right of the table.
  const fx=w*.81;px(c,fx-23,tableY-10,47,25,'#dac5ac');
  for(let row=0;row<15;row++)px(c,fx-49+row*2,tableY-82+row*5,99-row*4,6,row%2?'#cfb29d':'#d7bda6');
  for(let i=0;i<7;i++){
    const x=fx-31+(i%3)*29,y=tableY-90+Math.floor(i/3)*22;
    px(c,x,y,3,43,'#536f56');
    for(let k=0;k<8;k++){const a=k*Math.PI/4;disk(c,x+Math.cos(a)*11,y+Math.sin(a)*11,6,6,'#f2ca4b',2);}
    disk(c,x,y,8,8,'#614c42',2);px(c,x-3,y-3,3,3,'#91724a');
  }
  px(c,fx-7,tableY-126,84,36,'#f9dccf');px(c,fx-4,tableY-123,78,30,'#eab9c4');
  c.textAlign='center';c.fillStyle='#674453';c.font='bold 9px monospace';c.fillText('¿Puedo ser',fx+35,tableY-111);c.fillText('tu novio?',fx+35,tableY-99);
  c.restore();
}
