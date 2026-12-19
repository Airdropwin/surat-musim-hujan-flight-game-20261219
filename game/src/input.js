export const ACTION_START=1, ACTION_PAUSE=2, ACTION_DROP=4, ACTION_RESTART=8, ACTION_HELP=16, ACTION_MUTE=32;
export function createInput(canvas) {
  const held=new Set();let actions=0,dragY=null,difficulty='Normal';
  const prevent=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space']);
  window.addEventListener('keydown',e=>{if(prevent.has(e.code))e.preventDefault();if(!e.repeat){if(e.code==='Enter')actions|=ACTION_START;else if(e.code==='KeyP'||e.code==='Escape')actions|=ACTION_PAUSE;else if(e.code==='Space')actions|=ACTION_DROP;else if(e.code==='KeyR')actions|=ACTION_RESTART;else if(e.code==='KeyH')actions|=ACTION_HELP;else if(e.code==='KeyM')actions|=ACTION_MUTE;}held.add(e.code);});
  window.addEventListener('keyup',e=>held.delete(e.code));window.addEventListener('blur',()=>{held.clear();dragY=null;});
  canvas.addEventListener('pointerdown',e=>{const rect=canvas.getBoundingClientRect();const logicalScale=Math.min(rect.width/1600,rect.height/900);const x=(e.clientX-rect.left-(rect.width-1600*logicalScale)/2)/logicalScale,y=(e.clientY-rect.top-(rect.height-900*logicalScale)/2)/logicalScale;
    if(y>560&&y<610&&x>620&&x<980){difficulty=x<738?'Santai':x<856?'Normal':'Badai';return;}
    actions|=ACTION_START;dragY=e.clientY;canvas.setPointerCapture?.(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(dragY!==null)dragY=e.clientY;});canvas.addEventListener('pointerup',()=>{dragY=null;});canvas.addEventListener('pointercancel',()=>{dragY=null;});
  return {takeActions(){const a=actions;actions=0;return a;},get difficulty(){return difficulty;},controls(){return {turn:(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0),pitch:(held.has('ArrowUp')?1:0)-(held.has('ArrowDown')?1:0),throttle:(held.has('ShiftLeft')||held.has('ShiftRight')||held.has('KeyW')?1:0)-(held.has('ControlLeft')||held.has('ControlRight')||held.has('KeyS')?1:0)};}};
}
