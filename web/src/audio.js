// One bundled soundtrack for every screen; synthesized effects remain independent.
export class AudioEngine {
  constructor(){this._enabled=false;this.volume=.5;this.context=null;this._paused=false;this.track=null;this.trackName='';this.started=false;this.trackState='loading';this.onTrackState=()=>{};}
  get enabled(){return this._enabled;}
  set enabled(value){this._enabled=!!value;this.syncTrack();}
  get paused(){return this._paused;}
  set paused(value){this._paused=!!value;this.syncTrack();}
  syncTrack(){
    if(!this.track)return;
    this.track.volume=this.volume*.65;
    if(this.enabled&&!this.paused&&this.started){if(this.track.paused)this.track.play().catch(()=>{});}
    else this.track.pause();
  }
  setTrack(source,name){
    if(this.track){this.track.pause();this.track.src='';}
    const track=new Audio();this.track=track;this.trackName=name;this.trackState='loading';
    track.preload='auto';track.loop=true;
    track.addEventListener('canplay',()=>{if(this.track!==track)return;this.trackState='ready';this.onTrackState();this.syncTrack();});
    track.addEventListener('error',()=>{if(this.track!==track)return;this.trackState='error';this.onTrackState();});
    // loop is native; this also covers WebViews which emit ended at the boundary.
    track.addEventListener('ended',()=>{if(this.track!==track)return;track.currentTime=0;this.syncTrack();});
    track.src=source;track.load();this.syncTrack();
  }
  async unlock(){
    // play() is invoked during the user's gesture, before any asynchronous work.
    this.started=true;this.syncTrack();
    try{
      if(!this.context){this.context=new(window.AudioContext||window.webkitAudioContext)();this.gain=this.context.createGain();this.gain.connect(this.context.destination);this.gain.gain.value=this.volume*.24;}
      if(this.context.state==='suspended')await this.context.resume();
    }catch{/* The MP3 can still play when synthesized effects are unavailable. */}
  }
  setVolume(value){this.volume=Math.max(0,Math.min(1,value));if(this.gain)this.gain.gain.setTargetAtTime(this.volume*.24,this.context.currentTime,.08);if(this.track)this.track.volume=this.volume*.65;}
  tone(hz,duration=.15,type='sine',amplitude=.25,delay=0){if(!this.enabled||!this.context||this.paused)return;const c=this.context,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(amplitude,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.gain);o.start(t);o.stop(t+duration+.04);o.onended=()=>{o.disconnect();g.disconnect();};}
  effect(name){if(name==='heart'){this.tone(880,.1,'sine',.3);this.tone(1174.66,.2,'sine',.2,.07);}else if(name==='jump')this.tone(390,.12,'triangle',.13);else if(name==='respawn'){this.tone(220,.22,'sine',.18);this.tone(164.81,.3,'sine',.14,.12);}else if(name==='gift'||name==='checkpoint'||name==='finish'){[523.25,659.25,783.99,1046.5].forEach((f,i)=>this.tone(f,.4,'sine',.22,i*.12));}else this.tone(660,.15,'sine',.15);}
}
