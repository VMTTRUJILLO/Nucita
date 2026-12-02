// Música original y efectos sintetizados; admite un audio elegido en el dispositivo.
export class AudioEngine {
  constructor(){this._enabled=false;this.volume=.5;this.context=null;this.tick=0;this.timer=null;this._paused=false;this.track=null;this.trackUrl=null;this.trackName='';this.started=false;}
  get enabled(){return this._enabled;}
  set enabled(value){this._enabled=!!value;this.syncTrack();}
  get paused(){return this._paused;}
  set paused(value){this._paused=!!value;this.syncTrack();}
  syncTrack(){if(!this.track)return;this.track.volume=this.volume*.65;if(this.enabled&&!this.paused&&this.started)this.track.play().catch(()=>{});else this.track.pause();}
  async setTrack(source,name='Por el Resto de Mi Vida · Andrés Cepeda'){
    const objectUrl=source instanceof Blob, url=objectUrl?URL.createObjectURL(source):source;
    const candidate=new Audio(url);candidate.preload='metadata';candidate.loop=true;
    try{await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('audio-timeout')),10000);candidate.onloadedmetadata=()=>{clearTimeout(timer);resolve();};candidate.onerror=()=>{clearTimeout(timer);reject(Error('audio-format'));};});}
    catch(error){candidate.src='';if(objectUrl)URL.revokeObjectURL(url);throw error;}
    this.clearTrack();this.track=candidate;this.trackUrl=objectUrl?url:null;this.trackName=name;this.syncTrack();
  }
  clearTrack(){if(this.track){this.track.pause();this.track.src='';}if(this.trackUrl)URL.revokeObjectURL(this.trackUrl);this.track=null;this.trackUrl=null;this.trackName='';}
  async unlock(){this.started=true;this.syncTrack();try{if(!this.context){this.context=new(window.AudioContext||window.webkitAudioContext)();this.gain=this.context.createGain();this.gain.connect(this.context.destination);this.gain.gain.value=this.volume*.24;}if(this.context.state==='suspended')await this.context.resume();if(!this.timer)this.timer=setInterval(()=>this.music(),320);}catch{this.enabled=false;}}
  setVolume(value){this.volume=Math.max(0,Math.min(1,value));if(this.gain)this.gain.gain.setTargetAtTime(value*.24,this.context.currentTime,.08);if(this.track)this.track.volume=this.volume*.65;}
  tone(hz,duration=.15,type='sine',amplitude=.25,delay=0){if(!this.enabled||!this.context||this.paused)return;const c=this.context,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(amplitude,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.gain);o.start(t);o.stop(t+duration+.04);o.onended=()=>{o.disconnect();g.disconnect();};}
  music(){if(!this.enabled||this.paused||this.track)return;const melody=[523.25,659.25,783.99,659.25,587.33,659.25,523.25,0,440,523.25,659.25,523.25,392,440,523.25,0,349.23,440,523.25,659.25,587.33,523.25,440,0,392,493.88,587.33,783.99,659.25,587.33,523.25,0];const n=this.tick++%melody.length;if(melody[n])this.tone(melody[n],.55,'sine',.18);if(n%4===0)this.tone([130.81,110,87.31,98][Math.floor(n/8)],1.1,'triangle',.15);}
  effect(name){if(name==='heart'){this.tone(880,.1,'sine',.3);this.tone(1174.66,.2,'sine',.2,.07);}else if(name==='jump')this.tone(390,.12,'triangle',.13);else if(name==='respawn'){this.tone(220,.22,'sine',.18);this.tone(164.81,.3,'sine',.14,.12);}else if(name==='gift'||name==='checkpoint'||name==='finish'){[523.25,659.25,783.99,1046.5].forEach((f,i)=>this.tone(f,.4,'sine',.22,i*.12));}else this.tone(660,.15,'sine',.15);}
}
