import { readMusic, writeMusic } from './music-store.js';
import { STORY } from '../config.js';
import { Game, CHAPTERS, CHAPTERS_EN, GIFT_TEXTS, GIFT_TEXTS_EN, WORLD_WIDTH, POWER_SECONDS, INTRO_SECONDS, introStage, sceneryForMonth } from './game.js';
import { Renderer, drawPortrait } from './render.js';
import { AudioEngine } from './audio.js';
import { EN, ES_EXTRA } from './i18n.js';
const $=id=>document.getElementById(id);
const storage={read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}},write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}};
const SAVE_KEY='nucita-progress-v1',SETTINGS_KEY='nucita-settings-v1',LOVE_KEY='nucita-love-v1';
const storedSettings=storage.read(SETTINGS_KEY,{});
const settings={language:storedSettings?.language==='en'?'en':'es',volume:Number.isFinite(storedSettings?.volume)?Math.max(0,Math.min(100,storedSettings.volume)):50,audio:storedSettings?.audio===true,reduced:storedSettings?.reduced===true||matchMedia('(prefers-reduced-motion: reduce)').matches};
const spanish={...ES_EXTRA};document.querySelectorAll('[data-i18n]').forEach(el=>spanish[el.dataset.i18n]=el.innerHTML.includes('<br>')?el.innerText:el.textContent);
const t=key=>(settings.language==='en'?EN[key]:spanish[key])||spanish[key]||key;
let phrases=[];try{const response=await fetch(new URL('../assets/love-phrases.json',import.meta.url));if(!response.ok)throw Error('phrases');phrases=await response.json();}catch{document.body.textContent='No se pudo cargar la aventura. Vuelve a abrir la página con conexión o reinicia la aplicación.';throw Error('Nucita: love phrases unavailable');}
let screen='home',selected='her',toastTimer=null,autoTimer=null,lastSave=0,accumulator=0,introElapsed=0,lastIntroStage='',musicChosen=false;
const loveSave=storage.read(LOVE_KEY,{}),seen=new Set((Array.isArray(loveSave?.seen)?loveSave.seen:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<100));
let loveIndex=Number.isInteger(loveSave?.index)?Math.max(0,Math.min(99,loveSave.index)):0;
const canvas=$('world'),renderer=new Renderer(canvas),sound=new AudioEngine();sound.enabled=settings.audio;sound.setVolume(settings.volume/100);
const input={left:false,right:false,fire:false,firePressed:false,jumpPressed:false,jumpReleased:false,interactPressed:false};
const heldKeys=new Set(),touchActions=new Map();
const dialogs=[...document.querySelectorAll('dialog')];
const game=new Game(event=>{
  sound.effect(event.type);
  if(event.x!==undefined)renderer.burst(event.x,event.y);
  if(event.type==='checkpoint'){toast(`${t('checkpoint')} · ${event.index+1}/12 ♡`);saveProgress();}
  if(event.type==='gift'){toast((settings.language==='en'?GIFT_TEXTS_EN:GIFT_TEXTS)[event.index]);saveProgress();}
  if(event.type==='respawn')toast(t('respawn'));
  if(event.type==='kiss-start'){clearInput();toast(t('kissToast'));}
  if(event.type==='power-start'){toast(t('powerToast'));saveProgress();}
  if(event.type==='power-end')toast(t('powerEnd'));

  if(event.type==='secret-enter'){setScreen('secret');renderer.camera=0;showLove(loveIndex);toast(t('secretWelcome'));saveProgress();}
  if(event.type==='secret-exit'){stopAuto();setScreen('playing');saveProgress();}
  if(event.type==='love-next')showLove(loveIndex+1);
  if(event.type==='love-page')showLove(event.index);
  if(event.type==='finish'){stopAuto();saveProgress();showEnding();}
});
function active(){return screen==='playing'||screen==='secret';}
function inSession(){return active()||screen==='intro';}
function paused(){return dialogs.some(d=>d.open)||document.hidden;}
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4400);}
function saveProgress(){if(!storage.write(SAVE_KEY,game.snapshot()))toast(t('savedUnavailable'));}
function saveSettings(){storage.write(SETTINGS_KEY,settings);}
function clearInput(){heldKeys.clear();touchActions.clear();Object.assign(input,{left:false,right:false,fire:false,firePressed:false,jumpPressed:false,jumpReleased:false,interactPressed:false});}
function setScreen(next){
  screen=next;$('app').dataset.screen=next;clearInput();
  for(const id of ['home','characters','ending','intro'])$(id).hidden=id!==next;
  $('hud').hidden=!active();$('pause-open').hidden=!inSession();$('desktop-help').hidden=!active();$('touch-controls').hidden=!active();$('love-panel').hidden=next!=='secret';$('interaction').hidden=true;
  if(next==='home'){$('continue').hidden=!validSave();$('toast').hidden=true;}
  if(next==='characters'){drawPortraits();document.querySelector(`[data-character=${selected}]`).focus();}
  if(inSession())canvas.focus({preventScroll:true});
}
function validSave(){const s=storage.read(SAVE_KEY,null);return [1,2].includes(s?.v)&&Number.isInteger(s.checkpoint)&&s.checkpoint>=0&&s.checkpoint<=11&&!s.finished;}
function openDialog(dialog){clearInput();stopAuto();dialog.showModal();sound.paused=inSession();}
for(const d of dialogs){d.addEventListener('close',()=>{clearInput();sound.paused=inSession()&&paused();if(inSession()&&!paused())canvas.focus({preventScroll:true});});}
function pauseGame(){if(inSession()&&!paused()){if(active())saveProgress();openDialog($('pause-dialog'));}}
function drawPortraits(){document.querySelectorAll('[data-portrait]').forEach(c=>drawPortrait(c,c.dataset.portrait));drawPortrait($('love-portrait'),'him');}
function updateAudio(){const on=settings.audio;$('audio-enabled').checked=on;sound.enabled=on;sound.setVolume(settings.volume/100);$('sound-toggle').setAttribute('aria-label',t(on?'soundOn':'soundOff'));$('sound-toggle').title=t(on?'soundOn':'soundOff');$('sound-toggle').innerHTML=on?'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5Zm4 3c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/></svg>':'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5ZM16 9l5 6m0-6-5 6"/></svg>';saveSettings();}
function translate(){
  document.documentElement.lang=settings.language;document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
  $('song-title').textContent=`${STORY.music.title} · ${STORY.music.artist}`;$('her-name').textContent=STORY.herName;$('his-name').textContent=STORY.hisName;$('language').value=settings.language;
  $('phrase-search').placeholder=t('search');$('phrase-search').setAttribute('aria-label',t('search'));
  $('settings-open').setAttribute('aria-label',t('settings'));$('pause-open').setAttribute('aria-label',t('pauseLabel'));
  document.querySelectorAll('.close-button').forEach(b=>b.setAttribute('aria-label',t('close')));
  for(const a of ['left','right','jump','interact','fire'])document.querySelector(`[data-touch=${a}]`).setAttribute('aria-label',t(a==='jump'?'jumpLabel':a==='interact'?'interactLabel':a==='fire'?'fireLabel':a));
  canvas.setAttribute('aria-label',t('worldLabel'));updateMusicStatus();lastIntroStage='';updateAudio();updateHud();renderLove();if(screen==='ending')renderLetter();renderPhraseList();
}
$('play').onclick=()=>{sound.unlock();setScreen('characters');};
$('character-back').onclick=()=>setScreen('home');
document.querySelectorAll('[data-character]').forEach(button=>button.onclick=()=>{selected=button.dataset.character;document.querySelectorAll('[data-character]').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',b===button?'true':'false');});sound.effect('heart');});
$('start').onclick=()=>{sound.unlock();game.reset(selected);renderer.camera=0;stopAuto();introElapsed=0;lastIntroStage='';setScreen('intro');updateIntro();};
function beginAdventure(){if(screen!=='intro')return;setScreen('playing');lastSave=0;saveProgress();toast(t('welcomeCombat'));}
function updateIntro(){const stage=introStage(introElapsed);if(stage!==lastIntroStage){$('intro-subtitle').textContent=t('intro_'+stage);lastIntroStage=stage;}$('intro-progress-fill').style.width=`${Math.min(100,introElapsed/INTRO_SECONDS*100)}%`;}
$('intro-skip').onclick=beginAdventure;
$('continue').onclick=()=>{sound.unlock();if(game.restore(storage.read(SAVE_KEY,null))){selected=game.character;setScreen('playing');renderer.camera=game.player.x-renderer.w*.36;}else{setScreen('characters');}};
$('help-open').onclick=()=>openDialog($('help-dialog'));
$('settings-open').onclick=()=>{sound.unlock();openDialog($('settings-dialog'));};
$('pause-open').onclick=pauseGame;
$('brand').onclick=()=>{if(inSession())pauseGame();else{stopAuto();setScreen('home');}};
$('resume').onclick=()=>{$('pause-dialog').close();sound.unlock();};
$('pause-settings').onclick=()=>openDialog($('settings-dialog'));
$('go-home').onclick=()=>{if(active())saveProgress();$('pause-dialog').close();setScreen('home');sound.paused=false;};
$('sound-toggle').onclick=()=>{settings.audio=!settings.audio;sound.unlock();updateAudio();};
$('audio-enabled').onchange=e=>{settings.audio=e.target.checked;sound.unlock();updateAudio();};
$('volume').value=settings.volume;$('volume-output').textContent=`${settings.volume}%`;
$('volume').oninput=e=>{settings.volume=Number(e.target.value);$('volume-output').textContent=`${settings.volume}%`;sound.setVolume(settings.volume/100);saveSettings();};
$('language').onchange=e=>{settings.language=e.target.value;translate();saveSettings();};
$('reduced-motion').checked=settings.reduced;$('reduced-motion').onchange=e=>{settings.reduced=e.target.checked;saveSettings();};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast(t('fullscreenFail'));}catch{toast(t('fullscreenFail'));}};
function updateHud(){
  $('scenery-name').textContent=t('scene'+sceneryForMonth(game.checkpoint));
  $('power-status').hidden=!(active()&&game.lovePower>0);$('power-time').textContent=`${Math.ceil(game.lovePower)} s`;$('power-fill').style.width=`${game.lovePower/POWER_SECONDS*100}%`;
  $('heart-count').textContent=game.collected.size;$('heart-total').textContent=`/ ${game.level.hearts.length}`;
  $('chapter-name').textContent=(settings.language==='en'?CHAPTERS_EN:CHAPTERS)[game.checkpoint];$('month-count').textContent=`${game.checkpoint+1} / 12`;
  $('progress-fill').style.width=`${Math.min(100,game.player.x/WORLD_WIDTH*100)}%`;
  const near=active()&&game.near&&!paused();$('interaction').hidden=!near;
  if(near){$('interaction-text').textContent=t(game.near==='exit'?'exitPrompt':'tunnelPrompt');$('interact-button').textContent=t(game.near==='exit'?'exitTunnel':'enter');}
}
$('interact-button').onclick=()=>{input.interactPressed=true;sound.unlock();};
function renderLove(){
  const row=phrases[loveIndex];if(!row)return;$('love-language').textContent=settings.language==='en'?row.languageEn:row.language;
  $('love-phrase').textContent=row.text;$('love-romanization').textContent=row.romanization||'';$('love-index').textContent=`${String(loveIndex+1).padStart(2,'0')} / 100`;
  $('love-progress-fill').style.width=`${seen.size}%`;$('love-prev').disabled=loveIndex===0;$('love-next').disabled=loveIndex===99;$('love-auto').textContent=t(autoTimer?'autoStop':'auto');
}
function showLove(index){loveIndex=Math.max(0,Math.min(99,index));seen.add(loveIndex);storage.write(LOVE_KEY,{index:loveIndex,seen:[...seen]});renderLove();if(loveIndex===99){stopAuto();toast(t('loveLast'));}}
function stopAuto(){if(autoTimer)clearInterval(autoTimer);autoTimer=null;$('love-auto').textContent=t('auto');}
$('love-prev').onclick=()=>{stopAuto();showLove(loveIndex-1);};$('love-next').onclick=()=>{stopAuto();showLove(loveIndex+1);sound.effect('heart');};
$('love-auto').onclick=()=>{if(autoTimer){stopAuto();return;}if(loveIndex===99)showLove(0);autoTimer=setInterval(()=>{if(screen==='secret'&&!paused())showLove(loveIndex+1);},3800);renderLove();};
$('secret-exit').onclick=()=>game.exitSecret();
$('love-all').onclick=()=>{renderPhraseList();openDialog($('phrases-dialog'));};
function renderPhraseList(){
  const query=$('phrase-search').value.trim().toLocaleLowerCase();const list=$('phrases-list');list.replaceChildren();
  phrases.forEach((phrase,i)=>{if(query&&!`${phrase.language} ${phrase.languageEn} ${phrase.text}`.toLocaleLowerCase().includes(query))return;const b=document.createElement('button');b.className='phrase-row';const number=document.createElement('span'),language=document.createElement('span'),text=document.createElement('span');number.textContent=String(i+1).padStart(2,'0');language.textContent=settings.language==='en'?phrase.languageEn:phrase.language;text.textContent=phrase.text;text.dir='auto';b.append(number,language,text);b.onclick=()=>{showLove(i);$('phrases-dialog').close();};list.append(b);});
  if(!list.children.length){const p=document.createElement('p');p.textContent=t('noResults');list.append(p);}
}
$('phrase-search').oninput=renderPhraseList;
function renderLetter(){const message=STORY.finalMessage[settings.language]||STORY.finalMessage.es;$('final-letter').textContent=message.trim()||t('placeholder');$('final-letter').classList.toggle('placeholder-letter',!message.trim());$('letter-signature').textContent=`${settings.language==='en'?'With love':'Con amor'}, ${STORY.hisName} ♡`;$('ending-hearts').textContent=`${game.collected.size} / ${game.level.hearts.length} ${t('endStats')}`;$('ending-languages').textContent=seen.size;}
function showEnding(){setScreen('ending');renderLetter();$('ending').scrollTop=0;}
$('replay').onclick=()=>setScreen('characters');$('ending-home').onclick=()=>setScreen('home');
function syncMovement(){input.left=heldKeys.has('ArrowLeft')||heldKeys.has('KeyA')||[...touchActions.values()].includes('left');input.right=heldKeys.has('ArrowRight')||heldKeys.has('KeyD')||[...touchActions.values()].includes('right');input.fire=heldKeys.has('KeyF')||heldKeys.has('KeyJ')||[...touchActions.values()].includes('fire');}
const jumpKeys=new Set(['Space','KeyW','ArrowUp']),interactKeys=new Set(['KeyE','ArrowDown','KeyS']);
document.addEventListener('keydown',event=>{
  if(event.code==='Escape'&&inSession()&&!paused()){event.preventDefault();pauseGame();return;}
  if(!active()||paused()||event.ctrlKey||event.metaKey||/INPUT|SELECT|TEXTAREA/.test(event.target.tagName))return;
  if(['ArrowLeft','ArrowRight','KeyA','KeyD','KeyF','KeyJ',...jumpKeys,...interactKeys].includes(event.code)){
    event.preventDefault();sound.unlock();if(!heldKeys.has(event.code)){if(jumpKeys.has(event.code))input.jumpPressed=true;if(event.code==='KeyF'||event.code==='KeyJ')input.firePressed=true;if(interactKeys.has(event.code))input.interactPressed=true;}heldKeys.add(event.code);syncMovement();
  }
});
document.addEventListener('keyup',event=>{heldKeys.delete(event.code);if(jumpKeys.has(event.code))input.jumpReleased=true;syncMovement();});
document.querySelectorAll('[data-touch]').forEach(button=>{
  button.addEventListener('pointerdown',event=>{event.preventDefault();if(!active()||paused())return;button.setPointerCapture(event.pointerId);const action=button.dataset.touch;touchActions.set(event.pointerId,action);if(action==='jump')input.jumpPressed=true;if(action==='fire')input.firePressed=true;if(action==='interact')input.interactPressed=true;syncMovement();sound.unlock();});
  const release=event=>{if(touchActions.get(event.pointerId)==='jump')input.jumpReleased=true;touchActions.delete(event.pointerId);syncMovement();};
  button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);button.addEventListener('contextmenu',e=>e.preventDefault());
});
document.addEventListener('visibilitychange',()=>{clearInput();if(document.hidden){stopAuto();if(inSession()){if(active())saveProgress();if(!dialogs.some(d=>d.open))openDialog($('pause-dialog'));}sound.paused=true;}else sound.paused=inSession()&&paused();});
window.addEventListener('blur',()=>{clearInput();pauseGame();});window.addEventListener('pagehide',()=>{if(active())saveProgress();});
window.addEventListener('resize',()=>renderer.resize());
// Android invokes this on Back; it opens the same pause menu as Escape.
window.nucitaBack=()=>{if($('settings-dialog').open)$('settings-dialog').close();else if($('help-dialog').open)$('help-dialog').close();else if($('phrases-dialog').open)$('phrases-dialog').close();else if($('pause-dialog').open)$('pause-dialog').close();else if(inSession())pauseGame();else if(screen!=='home')setScreen('home');else return false;return true;};
window.nucitaPause=()=>{pauseGame();sound.paused=true;};

function updateMusicStatus(){
  $('music-status').textContent=sound.track?(t('musicReady')+' '+sound.trackName):t('musicPending');
  $('music-reset').hidden=!sound.track;
}
$('music-file').addEventListener('change',async event=>{
  const file=event.target.files?.[0];if(!file)return;musicChosen=true;
  if(file.size>50*1024*1024){toast(t('musicTooLarge'));event.target.value='';return;}
  $('music-status').textContent=t('musicLoading');
  try{
    await sound.setTrack(file,file.name);settings.audio=true;sound.unlock();updateAudio();
    try{await writeMusic({blob:file,name:file.name});}catch{toast(t('musicSessionOnly'));}
  }catch{toast(t('musicInvalid'));}
  updateMusicStatus();event.target.value='';
});
$('music-reset').onclick=async()=>{musicChosen=true;sound.clearTrack();try{await writeMusic(null);}catch{}updateMusicStatus();};
async function restoreMusic(){
  try{const saved=await readMusic();if(musicChosen)return;if(saved?.blob)await sound.setTrack(saved.blob,saved.name);else if(STORY.music?.file)await sound.setTrack(new URL(STORY.music.file,new URL('../',import.meta.url)).href,`${STORY.music.title} · ${STORY.music.artist}`);}catch{}
  updateMusicStatus();
}

let previous=performance.now(),hudTick=0;
function frame(now){
  const dt=Math.max(0,Math.min((now-previous)/1000,.05));previous=now;
  if(screen==='intro'&&!paused()){introElapsed+=dt;updateIntro();if(introElapsed>=INTRO_SECONDS)beginAdventure();}
  if(active()&&!paused()){
    accumulator+=dt;
    while(accumulator>=1/60){game.update(1/60,input);input.jumpPressed=false;input.firePressed=false;input.jumpReleased=false;input.interactPressed=false;accumulator-=1/60;if(!active())break;}
    lastSave+=dt;if(lastSave>5){saveProgress();lastSave=0;}
  }else accumulator=0;
  renderer.draw(game,screen,paused()?0:dt,settings.language,settings.reduced,introElapsed);
  if(screen==='secret'&&!paused())drawPortrait($('love-portrait'),'him',renderer.time);
  hudTick+=dt;if(hudTick>.12){if(active())updateHud();hudTick=0;}
  requestAnimationFrame(frame);
}
translate();drawPortraits();setScreen('home');restoreMusic();requestAnimationFrame(frame);
