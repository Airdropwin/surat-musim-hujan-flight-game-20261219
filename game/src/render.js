import { COLORS, FONT } from './config.js';
import { drawSeaplane } from './aircraft.js';
import { drawInstruments, drawTopHud } from './instruments.js';
import { drawDropReticle, drawWorld } from './world.js';
import { currentMission, missionProgress } from './missions.js';

export const SCREEN_TITLE='title', SCREEN_PLAY='play', SCREEN_PAUSED='paused', SCREEN_OVER='over';

export function createRenderer(canvas, random) {
  const ctx=canvas.getContext('2d');
  let scale=1,ox=0,oy=0;
  function resize(){const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);scale=Math.min(canvas.width/1600,canvas.height/900);ox=(canvas.width-1600*scale)/2;oy=(canvas.height-900*scale)/2;}
  function text(str,x,y,size,color,align='center',weight=700){ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(str,x,y);}
  function panel(x,y,w,h){ctx.fillStyle='rgba(4,25,36,.88)';ctx.beginPath();ctx.roundRect(x,y,w,h,18);ctx.fill();ctx.strokeStyle='rgba(255,211,125,.52)';ctx.lineWidth=1.5;ctx.stroke();}
  function drawTitle(state){
    const grad=ctx.createLinearGradient(0,155,0,510);grad.addColorStop(0,'rgba(4,33,43,.88)');grad.addColorStop(1,'rgba(4,33,43,.52)');ctx.fillStyle=grad;ctx.fillRect(260,154,1080,368);
    ctx.textAlign='center';ctx.shadowColor='rgba(3,29,39,.8)';ctx.shadowBlur=18;
    text('SURAT MUSIM HUJAN',800,229,51,'#fff0cc');text('RAINY-SEASON MAIL RUN',800,265,17,'#ffd479', 'center',700);ctx.shadowBlur=0;
    text('A small red seaplane. Four islands. Letters that must arrive before the monsoon.',800,305,19,'#d6e6d4','center',500);
    const cols=[['01  JAWA','Thread three golden thermal rings'],['02  BALI','Drop one letter into the scarlet post box'],['03  SULAWESI','Ride a thermal up to 800 metres'],['04  PAPUA','Set down on the lit lagoon runway']];
    cols.forEach((it,i)=>{let x=374+i*283;panel(x,340,260,85);text(it[0],x+130,371,14,'#ffd27a');text(it[1],x+130,399,12,'#cfdfd0','center',500);});
    text('UP/DOWN PITCH · LEFT/RIGHT BANK & TURN · SHIFT/W THROTTLE · CTRL/S EASE POWER · SPACE DROP',800,462,13,'#fff0cf');
    text('P PAUSE   ·   H FLIGHT NOTES   ·   M MUTE   ·   R RESTART',800,491,14,'#9fc9bc','center',600);
    panel(620,505,360,52);text('PRESS ENTER / CLICK TO FLY',800,538,17,'#ffe19b');
    ['SANTAI','NORMAL','BADAI'].forEach((d,i)=>{const x=630+i*118;ctx.fillStyle=(state.difficulty||'Normal')===capitalize(d)?'rgba(255,204,105,.25)':'rgba(7,40,48,.8)';ctx.beginPath();ctx.roundRect(x,568,108,35,10);ctx.fill();ctx.strokeStyle='#b99c64';ctx.stroke();text(d,x+54,591,11,'#f5e6c3');});
    text('AUTO-DEMO · RAIN CLOUDS WEIGH THE WINGS · THERMALS DRY AND LIFT',800,625,12,'#cae2d0','center',600);
  }
  function capitalize(s){return s.charAt(0)+s.slice(1).toLowerCase();}
  function drawOverlay(screen,state){
    if(screen==='title'){drawTitle(state);return;}
    if(screen==='paused'||state.help){panel(480,281,640,280);text(state.help?'FLIGHT NOTES':'PAUSED',800,343,28,'#ffe5a5');
      text('Shift / W add power · Ctrl / S ease the throttle',800,391,16,'#d4e6d6');text('Arrow keys control pitch and bank. Keep speed in the green.',800,425,16,'#d4e6d6');text('Rain makes the wings heavy; fly through a gold thermal to dry them.',800,459,16,'#d4e6d6');text('Space drops the Bali letter. Line up with the Papua strip to land.',800,493,16,'#d4e6d6');text('Press P to continue · H closes these notes',800,535,14,'#ffd47a');return;}
    if(screen==='over'){
      ctx.fillStyle='rgba(3,20,31,.52)';ctx.fillRect(0,0,1600,722);
      panel(440,145,720,390);
      const win=state.outcome==='win';
      text(win?'SEMUA SURAT TERKIRIM':state.outcome==='soaked'?'SAYAP TERLALU BASAH':state.outcome==='ditched'?'DARURAT · BENSIN HABIS':'PENDARATAN GAGAL',800,210,29,win?'#ffe29b':'#ffb28a');
      text(win?'Every island has its letters. The monsoon can wait.':state.outcome==='soaked'?'Rain took the lift from your wings.':'The sea has the mail plane. Your next sortie starts with the dawn.',800,252,15,'#cfe1d4','center',500);
      text(`RINGS  ${state.rings}     DELIVERIES  ${state.letters}     LANDING  ${state.landed?'GENTLE':'—'}`,800,306,17,'#f5e7c4');
      text(`TIME BONUS  ${Math.max(0,500-Math.round(state.elapsed*2))}     FUEL BONUS  ${Math.round(state.fuel*8)}`,800,345,16,'#b8d7c7');
      text(`FINAL SCORE   ${String(state.score).padStart(6,'0')}`,800,405,31,'#ffe39c');
      const grade=state.score>5000?'S':state.score>3500?'A':state.score>2200?'B':'C';text(`GRADE  ${grade}`,800,452,21,'#fff1cc');
      text('R RESTART  ·  ENTER / CLICK TO FLY AGAIN',800,503,16,'#ffd37c');
      return;
    }
    if(state.stamp>0){ctx.save();ctx.globalAlpha=Math.min(1,state.stamp);ctx.translate(1270,238);ctx.rotate(-.12);ctx.strokeStyle='#e75448';ctx.lineWidth=7;ctx.beginPath();ctx.roundRect(-128,-37,256,74,9);ctx.stroke();text('TERKIRIM!',0,9,26,'#ff7560');ctx.restore();}
  }
  function draw(state,screen='play',time=0,options={}){
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#071d2c';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(scale,0,0,scale,ox,oy);
    const shake=options.static?0:state.shake*7;ctx.save();ctx.translate((Math.sin(time*69)*shake),Math.cos(time*77)*shake);
    drawWorld(ctx,state,time,random,{showRing:options.showRing,showPostbox:options.showPostbox,closeIsland:options.closeIsland,postboxX:options.postboxX,ringX:options.ringX,ringY:options.ringY,ringScale:options.ringScale});
    if(screen===SCREEN_TITLE)drawTitle(state);
    drawSeaplane(ctx,state,time,{bank:options.planeBank,scale:options.planeScale,y:options.planeY});
    if(options.reticle)drawDropReticle(ctx,options.reticleX??800,options.reticleY??601);
    ctx.restore();
    drawTopHud(ctx,state,missionProgress(state),state.score,time,state.mission);
    drawInstruments(ctx,state);
    if(screen!==SCREEN_TITLE)drawOverlay(screen,state);
  }
  resize();window.addEventListener('resize',resize);
  return {draw};
}
