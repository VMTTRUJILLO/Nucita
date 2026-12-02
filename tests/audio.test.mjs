import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { AudioEngine } from '../web/src/audio.js';
import { STORY } from '../web/config.js';

// Media doubles exercise our playback lifecycle without pretending to test a browser decoder.
class Media {
  constructor(){this.paused=true;this.currentTime=0;this.playCalls=0;this.handlers={};}
  addEventListener(name,callback){this.handlers[name]=callback;}
  load(){}
  play(){this.paused=false;this.playCalls++;return Promise.resolve();}
  pause(){this.paused=true;}
  emit(name){this.handlers[name]?.();}
}
function engine(t){
  const originalAudio=globalThis.Audio,originalWindow=globalThis.window;
  globalThis.Audio=Media;globalThis.window={};
  t.after(()=>{globalThis.Audio=originalAudio;globalThis.window=originalWindow;});
  const sound=new AudioEngine();sound.setTrack('song.mp3','Nuestra canción');sound.enabled=true;return sound;
}
test('la canción oficial existe dentro de los recursos del juego',async()=>{
  assert.ok(STORY.music.file.endsWith('.mp3'));
  await access(new URL(`../web/${STORY.music.file}`,import.meta.url));
});
test('la canción comienza tras la interacción y conserva su posición entre gestos',async t=>{
  const sound=engine(t),track=sound.track;
  assert.equal(track.playCalls,0);
  await sound.unlock();assert.equal(track.playCalls,1);assert.equal(sound.enabled,true);
  track.currentTime=85;await sound.unlock();track.emit('canplay');
  assert.equal(track.playCalls,1);assert.equal(track.currentTime,85);assert.equal(sound.track,track);
});
test('la repetición permanece activa y vuelve al inicio al terminar',async t=>{
  const sound=engine(t),track=sound.track;await sound.unlock();
  assert.equal(track.loop,true);
  track.currentTime=233.4;track.paused=true;track.emit('ended');
  assert.equal(track.currentTime,0);assert.equal(track.paused,false);
});
test('silencio, volumen y segundo plano respetan la posición del audio',async t=>{
  const sound=engine(t),track=sound.track;await sound.unlock();track.currentTime=42;
  sound.enabled=false;assert.equal(track.paused,true);sound.enabled=true;assert.equal(track.paused,false);
  sound.paused=true;assert.equal(track.paused,true);sound.paused=false;assert.equal(track.paused,false);
  sound.setVolume(.3);assert.equal(track.volume,.195);assert.equal(track.currentTime,42);
  sound.enabled=false;track.emit('ended');assert.equal(track.paused,true);
});
