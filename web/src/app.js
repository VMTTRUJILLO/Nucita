import { STORY } from '../config.js';
import { Game, CHAPTERS, CHAPTERS_EN, GIFT_TEXTS, GIFT_TEXTS_EN, WORLD_WIDTH, POWER_SECONDS, INTRO_SECONDS, introStage, sceneryForMonth } from './game.js';
import { Renderer, drawPortrait } from './render.js';
import { AudioEngine } from './audio.js';
import { Controls } from './controls.js';
import { createPhotoStore, preparePhoto } from './anniversary-photo.js';
import { renderRomanticLetter } from './letter.js';
import { memoryContent, memoryDate, memoryLabel, validMemories, isDiaryPageUnlocked, letterSignature, letterContent, FLAG_MEMORY_COUNT, ANNIVERSARY_PAGE, LETTER_PAGE, DIARY_PAGE_COUNT } from './memories.js';
import { EN, ES_EXTRA } from './i18n.js';
const $=id=>document.getElementById(id);
const storage={read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}},write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}};
const SAVE_KEY='nucita-progress-v1',SETTINGS_KEY='nucita-settings-v1',LOVE_KEY='nucita-love-v1';
const storedSettings=storage.read(SETTINGS_KEY,{});
const settings={language:storedSettings?.language==='en'?'en':'es',volume:Number.isFinite(storedSettings?.volume)?Math.max(0,Math.min(100,storedSettings.volume)):50,audio:storedSettings?.musicRevision===STORY.music.revision?storedSettings.audio!==false:true,musicRevision:STORY.music.revision,reduced:storedSettings?.reduced===true||matchMedia('(prefers-reduced-motion: reduce)').matches};
const spanish={...ES_EXTRA};document.querySelectorAll('[data-i18n]').forEach(el=>spanish[el.dataset.i18n]=el.innerHTML.includes('<br>')?el.innerText:el.textContent);
const t=key=>(settings.language==='en'?EN[key]:spanish[key])||spanish[key]||key;
let phrases=[];try{const response=await fetch(new URL('../assets/love-phrases.json',import.meta.url));if(!response.ok)throw Error('phrases');phrases=await response.json();}catch{document.body.textContent='No se pudo cargar la aventura. Vuelve a abrir la página con conexión o reinicia la aplicación.';throw Error('Nucita: love phrases unavailable');}
let screen='home',selected='her',toastTimer=null,autoTimer=null,lastSave=0,accumulator=0,introElapsed=0,lastIntroStage='';
const loveSave=storage.read(LOVE_KEY,{}),seen=new Set((Array.isArray(loveSave?.seen)?loveSave.seen:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<100));
let loveIndex=Number.isInteger(loveSave?.index)?Math.max(0,Math.min(99,loveSave.index)):0;
const canvas=$('world'),renderer=new Renderer(canvas),sound=new AudioEngine();sound.setTrack(new URL(STORY.music.file,new URL('../',import.meta.url)).href+'?v='+encodeURIComponent(STORY.version),`${STORY.music.title} · ${STORY.music.artist}`);sound.enabled=settings.audio;sound.setVolume(settings.volume/100);sound.onTrackState=updateMusicStatus;
const controls=new Controls(),input=controls.state;
const albumSaved=storage.read('nucita-diary-v1',{});
const album={unlocked:new Set(validMemories(albumSaved?.unlocked)),complete:albumSaved?.complete===true};
let diaryPage=0,memoryIndex=0;const memoryQueue=[];
const photoStore=createPhotoStore();
let anniversaryPhotoURL='',photoBusy=false,photoStatus='',photoReady;
const dialogs=[...document.querySelectorAll('dialog')];
const game=new Game(event=>{
  sound.effect(event.type);
  if(event.x!==undefined)renderer.burst(event.x,event.y);
  if(event.type==='checkpoint'){album.unlocked.add(event.index);saveAlbum();saveProgress();memoryQueue.push(event.index);showNextMemory();}
  if(event.type==='gift'){toast((settings.language==='en'?GIFT_TEXTS_EN:GIFT_TEXTS)[event.index]);saveProgress();}
  if(event.type==='respawn')toast(t('respawn'));
  if(event.type==='door-enter'||event.type==='goal-start')clearInput();
  if(event.type==='door-exit'){renderer.camera=Math.max(0,game.player.x-renderer.w*.36);toast(t('shortcutTaken'));}
  if(event.type==='goal-start')toast(t('goalToast'));
  if(event.type==='kiss-start'){clearInput();toast(t('kissToast'));}
  if(event.type==='power-start'){toast(t('powerToast'));saveProgress();}
  if(event.type==='power-end')toast(t('powerEnd'));

  if(event.type==='secret-enter'){setScreen('secret');renderer.camera=0;showLove(loveIndex);toast(t('secretWelcome'));saveProgress();}
  if(event.type==='secret-exit'){stopAuto();setScreen('playing');saveProgress();}
  if(event.type==='love-next')showLove(loveIndex+1);
  if(event.type==='love-page')showLove(event.index);
  if(event.type==='finish'){stopAuto();album.complete=true;for(let i=0;i<FLAG_MEMORY_COUNT;i++)album.unlocked.add(i);saveAlbum();saveProgress();showEnding();openDiary(ANNIVERSARY_PAGE);}
});
function active(){return screen==='playing'||screen==='secret';}
function inSession(){return active()||screen==='intro';}
function paused(){return dialogs.some(d=>d.open)||document.hidden;}
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4400);}
function saveProgress(){if(!storage.write(SAVE_KEY,game.snapshot()))toast(t('savedUnavailable'));}
function saveSettings(){storage.write(SETTINGS_KEY,settings);}
function clearInput(){controls.clear();document.querySelectorAll('[data-touch]').forEach(b=>b.classList.remove('pressed'));}
function setScreen(next){
  screen=next;$('app').dataset.screen=next;clearInput();
  for(const id of ['home','characters','ending','intro'])$(id).hidden=id!==next;
  $('hud').hidden=!active();$('pause-open').hidden=!inSession();$('desktop-help').hidden=!active();$('touch-controls').hidden=!active();$('love-panel').hidden=next!=='secret';$('interaction').hidden=true;
  if(next==='home'){$('continue').hidden=!validSave();$('toast').hidden=true;}
  if(next==='characters'){drawPortraits();document.querySelector(`[data-character=${selected}]`).focus();}
  renderer.resize();if(inSession())canvas.focus({preventScroll:true});
}
function validSave(){const s=storage.read(SAVE_KEY,null);return [1,2,3].includes(s?.v)&&Number.isInteger(s.checkpoint)&&s.checkpoint>=0&&s.checkpoint<=11&&!s.finished;}
function openDialog(dialog){clearInput();stopAuto();if(!dialog.open)dialog.showModal();}
for(const d of dialogs){d.addEventListener('close',()=>{clearInput();sound.paused=document.hidden;if(inSession()&&!paused())canvas.focus({preventScroll:true});});}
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
  canvas.setAttribute('aria-label',t('worldLabel'));updateMusicStatus();lastIntroStage='';updateAudio();updateHud();renderLove();if(screen==='ending')renderLetter();if($('memory-dialog').open)renderMemory();if($('diary-dialog').open)renderDiary();renderPhraseList();
}
$('play').onclick=()=>{sound.unlock();setScreen('characters');};
$('character-back').onclick=()=>setScreen('home');
document.querySelectorAll('[data-character]').forEach(button=>button.onclick=()=>{selected=button.dataset.character;document.querySelectorAll('[data-character]').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',b===button?'true':'false');});sound.effect('heart');});
$('start').onclick=()=>{sound.unlock();game.reset(selected);memoryQueue.length=0;renderer.camera=0;renderer.particles=[];stopAuto();introElapsed=0;lastIntroStage='';setScreen('intro');updateIntro();};
function beginAdventure(){if(screen!=='intro')return;setScreen('playing');lastSave=0;saveProgress();toast(t('welcomeCombat'));}
function updateIntro(){const stage=introStage(introElapsed);if(stage!==lastIntroStage){$('intro-subtitle').textContent=t('intro_'+stage);$('intro-location-label').textContent=t(['months','proposal','remember','done'].includes(stage)?'proposalLocation':'introLocation');lastIntroStage=stage;}$('intro-progress-fill').style.width=`${Math.min(100,introElapsed/INTRO_SECONDS*100)}%`;}
$('intro-skip').onclick=beginAdventure;
$('intro-next').onclick=()=>{introElapsed=[4,9,13,22,27,37,49,58].find(time=>time>introElapsed+.1)??INTRO_SECONDS;updateIntro();if(introElapsed>=INTRO_SECONDS)beginAdventure();};
$('continue').onclick=()=>{sound.unlock();if(game.restore(storage.read(SAVE_KEY,null))){selected=game.character;for(const i of game.memories)album.unlocked.add(i);saveAlbum();setScreen('playing');renderer.camera=game.player.x-renderer.w*.36;}else{setScreen('characters');}};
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
  const near=active()&&game.near&&!paused();$('app').dataset.near=near?game.near:'';$('interaction').hidden=!near;
  if(near){$('interaction-text').textContent=t(game.near==='exit'?'exitPrompt':game.near==='door'?'doorPrompt':'tunnelPrompt');$('interact-button').textContent=t(game.near==='exit'?'exitTunnel':'enter');}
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
function renderLetter(){const message=letterContent(STORY,settings.language);renderRomanticLetter($('final-letter'),message,t('letterDate'));$('final-letter').hidden=!message;$('letter-signature').textContent=`${letterSignature(STORY,settings.language)} ♡`;$('ending-hearts').textContent=`${game.collected.size} / ${game.level.hearts.length} ${t('endStats')}`;$('ending-languages').textContent=seen.size;}
function showEnding(){setScreen('ending');renderLetter();$('ending').scrollTop=0;}
$('replay').onclick=()=>setScreen('characters');$('ending-home').onclick=()=>setScreen('home');
function saveAlbum(){storage.write('nucita-diary-v1',{unlocked:[...album.unlocked],complete:album.complete});}
function photoView(container,entry,locked=false){
  container.replaceChildren();container.classList.toggle('is-pending',!entry.photo||locked);
  const placeholder=()=>{const icon=document.createElement('span'),label=document.createElement('p');icon.className='photo-placeholder-icon';icon.textContent=locked?'♡':'▧';icon.setAttribute('aria-hidden','true');label.textContent=t(locked?'lockedPhoto':entry.index===ANNIVERSARY_PAGE?'anniversaryPhotoEmpty':'photoUnavailable');container.replaceChildren(icon,label);};
  if(!entry.photo||locked){placeholder();return;}
  const image=document.createElement('img');image.alt=entry.alt||`${t('memoryOf')} ${entry.date}`;image.decoding='async';image.onload=()=>{if(container.contains(image))container.classList.remove('is-pending');};image.onerror=()=>{if(!container.contains(image))return;placeholder();container.classList.add('is-pending');container.querySelector('p').textContent=t('photoUnavailable');};image.src=new URL(entry.photo,new URL('../',import.meta.url)).href;container.append(image);
}
function showNextMemory(){if($('memory-dialog').open||!memoryQueue.length)return;memoryIndex=memoryQueue.shift();renderMemory();openDialog($('memory-dialog'));}
function renderMemory(){const entry=memoryContent(STORY,memoryIndex,settings.language);$('memory-title').textContent=memoryIndex===0?'Nucita':(settings.language==='en'?CHAPTERS_EN:CHAPTERS)[memoryIndex];$('memory-number').textContent=memoryLabel(memoryIndex,settings.language);$('memory-date').textContent=entry.date;$('memory-caption').textContent=entry.caption;$('memory-caption').hidden=!entry.caption;photoView($('memory-photo'),entry);}
$('memory-continue').onclick=()=>$('memory-dialog').close();
$('memory-dialog').addEventListener('close',()=>{if(memoryQueue.length)showNextMemory();});
function openDiary(index){diaryPage=Number.isInteger(index)?Math.max(0,Math.min(LETTER_PAGE,index)):album.complete?ANNIVERSARY_PAGE:Math.min(FLAG_MEMORY_COUNT-1,Math.max(0,...album.unlocked));renderDiary();openDialog($('diary-dialog'));}
for(const id of ['home-diary','pause-diary','ending-diary'])$(id).onclick=()=>openDiary();
$('memory-diary').onclick=()=>openDiary(memoryIndex);
function renderDiary(){
  const letter=diaryPage===LETTER_PAGE,anniversary=diaryPage===ANNIVERSARY_PAGE,unlocked=isDiaryPageUnlocked(album,diaryPage),entry=memoryContent(STORY,diaryPage,settings.language);
  if(anniversary&&anniversaryPhotoURL)entry.photo=anniversaryPhotoURL;
  const memoryCount=album.complete?FLAG_MEMORY_COUNT+(anniversaryPhotoURL?1:0):album.unlocked.size;
  $('diary-count').textContent=`${memoryCount} / ${FLAG_MEMORY_COUNT+1} · ${t('memoriesSaved')}`;$('diary-month').textContent=letter?t('letter'):memoryLabel(diaryPage,settings.language);
  $('diary-date').textContent=letter?memoryDate(ANNIVERSARY_PAGE,settings.language):entry.date;
  $('diary-chapter').textContent=letter?t('finalLetter'):anniversary?t('ourFirstYear'):diaryPage===0?'Nucita':(settings.language==='en'?CHAPTERS_EN:CHAPTERS)[diaryPage];
  const message=!unlocked?t(letter?'letterLocked':anniversary?'anniversaryLocked':'memoryLocked'):letter?letterContent(STORY,settings.language):entry.caption;
  if(letter&&unlocked)renderRomanticLetter($('diary-caption'),message,t('letterDate'));
  else{$('diary-caption').classList.remove('romantic-letter-body');$('diary-caption').textContent=message;}
  $('diary-caption').hidden=!message;
  $('diary-caption').classList.toggle('pending-caption',!unlocked);
  $('diary-signature').textContent=letter&&unlocked?`${letterSignature(STORY,settings.language)} ♡`:'';
  $('diary-book').classList.toggle('letter-page',letter);
  $('anniversary-tools').hidden=!anniversary||!unlocked;
  $('anniversary-gallery').textContent=t(anniversaryPhotoURL?'replacePhoto':'choosePhoto');
  $('anniversary-camera').disabled=$('anniversary-gallery').disabled=photoBusy;
  $('anniversary-photo-status').textContent=photoBusy?t('photoSaving'):photoStatus?t(photoStatus):t('photoLocalNote');
  if(letter){const seal=document.createElement('span'),label=document.createElement('p');seal.className='diary-seal';seal.textContent='♥';label.textContent=t('ourFirstYear');$('diary-photo').replaceChildren(seal,label);$('diary-photo').classList.remove('is-pending');}else photoView($('diary-photo'),entry,!unlocked);
  $('diary-page-number').textContent=`${diaryPage+1} / ${DIARY_PAGE_COUNT}`;$('diary-position').textContent=`${diaryPage+1} / ${DIARY_PAGE_COUNT}`;$('diary-prev').disabled=diaryPage===0;$('diary-next').disabled=diaryPage===LETTER_PAGE;
  $('diary-tabs').replaceChildren();for(let i=0;i<DIARY_PAGE_COUNT;i++){const b=document.createElement('button');b.textContent=i===LETTER_PAGE?t('letter'):i===0?'Nucita':String(i).padStart(2,'0');b.className=i===diaryPage?'current':'';b.setAttribute('aria-label',i===LETTER_PAGE?t('finalLetter'):`${memoryLabel(i,settings.language)} · ${memoryDate(i,settings.language)}${i===ANNIVERSARY_PAGE?' · '+t('anniversaryPage'):''}`);if(i===diaryPage)b.setAttribute('aria-current','page');b.classList.toggle('unlocked',isDiaryPageUnlocked(album,i));b.onclick=()=>{diaryPage=i;renderDiary();};$('diary-tabs').append(b);}
}
$('diary-prev').onclick=()=>{diaryPage=Math.max(0,diaryPage-1);renderDiary();};$('diary-next').onclick=()=>{diaryPage=Math.min(LETTER_PAGE,diaryPage+1);renderDiary();};
$('anniversary-gallery').onclick=()=>$('anniversary-file').click();
$('anniversary-camera').onclick=()=>$('anniversary-capture').click();
for(const id of ['anniversary-file','anniversary-capture'])$(id).onchange=async event=>{
  const file=event.target.files?.[0];event.target.value='';
  if(!file||photoBusy||!album.complete)return;
  photoBusy=true;photoStatus='';renderDiary();
  try{
    await photoReady;
    const blob=await preparePhoto(file);
    await photoStore.save(blob);
    const previous=anniversaryPhotoURL;anniversaryPhotoURL=URL.createObjectURL(blob);
    if(previous)URL.revokeObjectURL(previous);
    photoStatus='photoSaved';
  }catch(error){photoStatus=['photoInvalid','photoTooLarge','photoStorageError'].includes(error.message)?error.message:'photoStorageError';}
  finally{photoBusy=false;if($('diary-dialog').open)renderDiary();}
};
// Restore already reached memories when opening a diary before resuming an old save.
const priorProgress=storage.read(SAVE_KEY,null);
if([1,2,3].includes(priorProgress?.v)&&Number.isInteger(priorProgress.checkpoint)&&priorProgress.checkpoint>=0&&priorProgress.checkpoint<12){const reached=priorProgress.v===3?validMemories(priorProgress.memories).filter(i=>i<=priorProgress.checkpoint):Array.from({length:priorProgress.checkpoint+1},(_,i)=>i);for(const i of reached)album.unlocked.add(i);if(priorProgress.finished)album.complete=true;saveAlbum();}

const keyActions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyF:'fire',KeyJ:'fire',KeyE:'interact',ArrowDown:'interact',KeyS:'interact'};
document.addEventListener('keydown',event=>{
  if(event.code==='Escape'&&inSession()&&!paused()){event.preventDefault();pauseGame();return;}
  if(!active()||paused()||event.ctrlKey||event.metaKey||/INPUT|SELECT|TEXTAREA/.test(event.target.tagName))return;
  const action=keyActions[event.code];if(action){event.preventDefault();sound.unlock();controls.press('key-'+event.code,action);}
});
document.addEventListener('keyup',event=>controls.release('key-'+event.code));
const touchButtons=[...document.querySelectorAll('[data-touch]')];
function touchFeedback(){for(const b of touchButtons)b.classList.toggle('pressed',controls.has(b.dataset.touch));}
for(const button of touchButtons){
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();if(!active()||paused()||game.kiss||game.doorTravel||game.finishSequence)return;
    button.setPointerCapture(event.pointerId);controls.press('touch-'+event.pointerId,button.dataset.touch);touchFeedback();sound.unlock();
  });
  // A thumb may slide between directions without lifting, including off the pad.
  button.addEventListener('pointermove',event=>{
    const id='touch-'+event.pointerId,action=controls.held.get(id);
    if(!['left','right','move-idle'].includes(action))return;
    const target=touchButtons.find(b=>['left','right'].includes(b.dataset.touch)&&(()=>{const r=b.getBoundingClientRect();return event.clientX>=r.left-5&&event.clientX<=r.right+5&&event.clientY>=r.top-12&&event.clientY<=r.bottom+12;})());
    controls.press(id,target?.dataset.touch||'move-idle');touchFeedback();
  });
  const release=event=>{controls.release('touch-'+event.pointerId);touchFeedback();};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,release);
  button.addEventListener('contextmenu',event=>event.preventDefault());
}
document.addEventListener('visibilitychange',()=>{clearInput();if(document.hidden){stopAuto();if(inSession()){if(active())saveProgress();if(!dialogs.some(d=>d.open))openDialog($('pause-dialog'));}sound.paused=true;}else sound.paused=document.hidden;});
window.addEventListener('blur',()=>{clearInput();pauseGame();});window.addEventListener('pagehide',()=>{if(active())saveProgress();});
window.addEventListener('resize',()=>{clearInput();renderer.resize();});
// Android invokes this on Back; it opens the same pause menu as Escape.
window.nucitaBack=()=>{if($('diary-dialog').open)$('diary-dialog').close();else if($('memory-dialog').open)$('memory-dialog').close();else if($('settings-dialog').open)$('settings-dialog').close();else if($('help-dialog').open)$('help-dialog').close();else if($('phrases-dialog').open)$('phrases-dialog').close();else if($('pause-dialog').open)$('pause-dialog').close();else if(inSession())pauseGame();else if(screen!=='home')setScreen('home');else return false;return true;};
window.nucitaPause=()=>{pauseGame();sound.paused=true;};
window.nucitaResume=()=>{sound.paused=document.hidden;};

function updateMusicStatus(){
  $('music-status').textContent=t(sound.trackState==='error'?'musicUnavailable':sound.trackState==='ready'?'musicIncluded':'musicLoading');
}
// Browser audio begins on the first trusted click or key, including the home menu.
document.addEventListener('click',()=>sound.unlock(),{once:true});
document.addEventListener('keydown',()=>sound.unlock(),{once:true});

let previous=performance.now(),hudTick=0;
function frame(now){
  const dt=Math.max(0,Math.min((now-previous)/1000,.05));previous=now;
  if(screen==='intro'&&!paused()){introElapsed+=dt;updateIntro();if(introElapsed>=INTRO_SECONDS)beginAdventure();}
  if(active()&&!paused()){
    accumulator+=dt;
    while(accumulator>=1/60){game.update(1/60,input);controls.consume();accumulator-=1/60;if(!active()||paused()){accumulator=0;break;}}
    lastSave+=dt;if(lastSave>5){saveProgress();lastSave=0;}
  }else accumulator=0;
  renderer.draw(game,screen,paused()?0:dt,settings.language,settings.reduced,introElapsed);
  if(screen==='secret'&&!paused())drawPortrait($('love-portrait'),'him',renderer.time);
  hudTick+=dt;if(hudTick>.12){if(active())updateHud();hudTick=0;}
  requestAnimationFrame(frame);
}
photoReady=photoStore.load().then(blob=>{if(blob)anniversaryPhotoURL=URL.createObjectURL(blob);}).catch(()=>{photoStatus='photoStorageError';}).finally(()=>{if($('diary-dialog').open)renderDiary();});
translate();drawPortraits();setScreen('home');requestAnimationFrame(frame);
