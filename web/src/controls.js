// Track each finger/key separately, so releasing one does not cancel another.
export class Controls {
  constructor(){this.held=new Map();this.state={};this.clear();}
  has(action){return [...this.held.values()].includes(action);}
  press(id,action){
    if(this.held.get(id)===action)return;
    this.release(id);
    const alreadyHeld=this.has(action);this.held.set(id,action);
    if(!alreadyHeld){if(action==='jump')this.state.jumpPressed=true;if(action==='fire')this.state.firePressed=true;if(action==='interact')this.state.interactPressed=true;}
    this.sync();
  }
  release(id){
    const action=this.held.get(id);this.held.delete(id);
    if(action==='jump'&&!this.has('jump'))this.state.jumpReleased=true;
    this.sync();
  }
  sync(){for(const action of ['left','right','fire'])this.state[action]=this.has(action);}
  consume(){this.state.jumpPressed=false;this.state.jumpReleased=false;this.state.firePressed=false;this.state.interactPressed=false;}
  clear(){this.held.clear();Object.assign(this.state,{left:false,right:false,fire:false,jumpPressed:false,jumpReleased:false,firePressed:false,interactPressed:false});}
}
