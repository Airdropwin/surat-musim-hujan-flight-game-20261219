import { createFlightState } from './flight-model.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name){
  const state=createFlightState();state.difficulty='Normal';state.elapsed=184;state.score=3275;
  const options={static:true,planeScale:1.08,planeY:663,showRing:true,ringX:800,ringY:407,ringScale:1};
  if(name==='start') {state.altitude=510;state.speed=186;state.heading=74;state.throttle=.72;state.wet=19;options.planeScale=.72;options.planeY=710;return {state,screen:SCREEN_TITLE,options};}
  if(name==='deliver') {state.mission=1;state.altitude=225;state.speed=126;state.heading=102;state.throttle=.5;state.fuel=77;state.wet=31;state.delivered=false;state.letterDrop=.6;state.deliveryX=890;options.closeIsland=1;options.showPostbox=true;options.postboxX=890;options.showRing=false;options.reticle=true;options.reticleX=890;options.reticleY=597;options.planeY=666;return {state,screen:SCREEN_PLAY,options};}
  if(name==='end') {state.mission=3;state.altitude=82;state.speed=105;state.heading=286;state.throttle=.18;state.fuel=41;state.wet=8;state.rings=3;state.letters=1;state.landed=true;state.outcome='win';state.score=6240;options.closeIsland=3;options.runway=true;options.showRing=true;options.ringX=800;options.ringY=398;return {state,screen:SCREEN_OVER,options};}
  state.mission=0;state.altitude=648;state.speed=204;state.heading=91;state.throttle=.76;state.fuel=83;state.wet=27;state.bank=.32;state.rings=1;state.verticalSpeed=34;options.planeBank=.32;options.showRing=true;options.ringX=808;options.ringY=406;options.ringScale=1.06;
  return {state,screen:SCREEN_PLAY,options};
}
