import { createRandom } from './random.js';
import { createFlightState, stepFlight, enterRain, collectRing } from './flight-model.js';
import { currentMission, triggerDelivery, checkMissionAction } from './missions.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createInput, ACTION_START, ACTION_PAUSE, ACTION_DROP, ACTION_RESTART, ACTION_HELP, ACTION_MUTE } from './input.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

const params=new URLSearchParams(location.search),shot=params.get('shot');
const seedValue=Number.parseInt(params.get('seed')||'1',10),seed=Number.isInteger(seedValue)?seedValue:1;
const canvas=document.getElementById('game'),status=document.getElementById('status');
const random=createRandom(seed),renderer=createRenderer(canvas,random),input=createInput(canvas),audio=createAudio();
let state=createFlightState(),screen=SCREEN_TITLE,time=0,last=performance.now(),accumulator=0,ringClock=0,rainClock=0,help=false;
function reset(){state=createFlightState();state.difficulty=input.difficulty;time=0;ringClock=0;rainClock=0;screen=SCREEN_PLAY;help=false;audio.unlock();status.textContent='Mail run started. Keep the wings dry.';}
function act(actions){
  if(actions&ACTION_MUTE)audio.toggle();
  if(actions&ACTION_HELP){help=!help;state.help=help;}
  if(actions&ACTION_RESTART){reset();return;}
  if(actions&ACTION_START){if(screen===SCREEN_TITLE||screen===SCREEN_OVER)reset();else if(screen===SCREEN_PAUSED){screen=SCREEN_PLAY;state.paused=false;}}
  if(actions&ACTION_PAUSE&&screen===SCREEN_PLAY){screen=SCREEN_PAUSED;state.paused=true;}
  else if(actions&ACTION_PAUSE&&screen===SCREEN_PAUSED){screen=SCREEN_PLAY;state.paused=false;}
  if(actions&ACTION_DROP&&screen===SCREEN_PLAY){if(triggerDelivery(state)){audio.event('delivery');status.textContent='Letter away. TERKIRIM!';checkMissionAction(state);}}
}
function advance(dt,controls){
  time+=dt;state.difficulty=input.difficulty||state.difficulty;
  const events=stepFlight(state,controls,dt);audio.setThrottle(state.throttle);
  if(state.mission===0){ringClock+=dt;if(ringClock>5.8){ringClock=0;if(Math.abs(state.bank)<.62&&state.speed>105){collectRing(state);audio.event('ring');checkMissionAction(state);}else {state.wet=Math.min(100,state.wet+3);status.textContent='Ring missed. Level the wings for the next one.';}}}
  if(state.mission===2&&state.altitude>=800){checkMissionAction(state);state.stamp=1.8;audio.event('ring');}
  rainClock+=dt;const rainSpan=state.difficulty==='Badai'?12:state.difficulty==='Santai'?24:17;
  if(rainClock>rainSpan){rainClock=0;enterRain(state,state.difficulty==='Badai'?2.7:1.5);audio.event('rain');}
  if(state.mission===3&&state.altitude<130&&state.altitude>0&&state.speed>=75&&state.speed<=145&&Math.abs(state.bank)<.25&&state.heading>250&&state.heading<325){state.altitude=0;}
  if(events.includes('stall'))audio.event('stall');
  if(state.outcome){screen=SCREEN_OVER;state.paused=false;if(state.outcome==='win')audio.event('win');status.textContent=state.outcome==='win'?'All letters delivered. Semuanya terkirim.':'Flight ended: '+state.outcome;}
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.25);last=now;act(input.takeActions());
  if(screen===SCREEN_TITLE){time+=dt;const demo={turn:Math.sin(time*.22)*.1,pitch:Math.sin(time*.3)*.04,throttle:0};state.bank=Math.sin(time*.22)*.12;state.heading=(72+time*1.2)%360;state.altitude=510+Math.sin(time*.18)*20;state.speed=182;}
  else if(screen===SCREEN_PLAY){accumulator+=dt;const controls=input.controls();while(accumulator>=1/60&&screen===SCREEN_PLAY){advance(1/60,controls);accumulator-=1/60;}}
  renderer.draw(state,screen,time,{showRing:screen===SCREEN_TITLE,showPostbox:state.mission===1,reticle:false});
}
if(shot){const staged=stageShot(shot);state=staged.state;screen=staged.screen;time=staged.state.elapsed;renderer.draw(state,screen,time,staged.options);window.__shotReady=true;}
else {status.textContent='Surat Musim Hujan. Press Enter to fly.';requestAnimationFrame(frame);}
