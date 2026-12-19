import { COLORS, FONT } from './config.js';

function label(ctx, text, x, y, size, color = COLORS.white, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(text, x, y);
}
function dial(ctx, x, y, r, title, value, max, unit, color, angleOffset = -Math.PI * .78) {
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle = '#0b2831'; ctx.beginPath(); ctx.arc(0,0,r+10,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = '#41747a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,r+6,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<=10;i++){const a=angleOffset+i/10*Math.PI*1.56;ctx.strokeStyle=i%2===0?'#d7d4b3':'#65918c';ctx.lineWidth=i%2===0?2:1;ctx.beginPath();ctx.moveTo(Math.cos(a)*(r-1),Math.sin(a)*(r-1));ctx.lineTo(Math.cos(a)*(r-(i%2===0?9:5)),Math.sin(a)*(r-(i%2===0?9:5)));ctx.stroke();}
  label(ctx,title,0,-r+17,11,'#9ec1b7','center',700);
  const fraction=Math.max(0,Math.min(1,value/max)); const angle=angleOffset+fraction*Math.PI*1.56;
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.shadowColor=color;ctx.shadowBlur=7;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(angle)*(r-13),Math.sin(angle)*(r-13));ctx.stroke();ctx.shadowBlur=0;
  ctx.fillStyle='#ffe5a1';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();
  label(ctx,`${Math.round(value)}${unit}`,0,7,17,'#fff2ce','center',800);
  ctx.restore();
}

export function drawInstruments(ctx, state) {
  const top=722;
  ctx.fillStyle='rgba(4,24,34,.96)';ctx.fillRect(0,top,1600,178);
  ctx.fillStyle='#31535a';ctx.fillRect(0,top,1600,2);
  // Instrument panel silhouette and warm edge lighting.
  ctx.fillStyle='rgba(14,46,53,.8)';ctx.beginPath();ctx.moveTo(0,top+14);ctx.lineTo(1600,top+14);ctx.lineTo(1600,900);ctx.lineTo(0,900);ctx.fill();
  dial(ctx,70,814,40,'ALT',state.altitude,1600,'m','#ffd06b');
  dial(ctx,285,814,40,'SPD',state.speed,320,'km/h','#73e1bd',-Math.PI*.8);
  // Digital numbers repeat the dial readings at screenshot scale.
  label(ctx,'ALTITUDE',122,776,11,'#a6c5bb','left');label(ctx,`${Math.round(state.altitude)} m`,122,805,22,'#fff0c5','left',800);
  label(ctx,'SPEED',338,776,11,'#a6c5bb','left');label(ctx,`${Math.round(state.speed)} km/h`,338,805,22,'#fff0c5','left',800);
  // Heading tape with cardinal ticks centered on the nose.
  const base=Math.round(state.heading);ctx.fillStyle='#0a2932';ctx.fillRect(525,750,550,71);ctx.strokeStyle='#5e8985';ctx.strokeRect(525,750,550,71);
  for(let i=-5;i<=5;i++){let deg=(base+i*10+360)%360;let x=800+i*48;ctx.strokeStyle=i===0?'#ffd46e':'#7fa59d';ctx.lineWidth=i===0?3:1;ctx.beginPath();ctx.moveTo(x,758);ctx.lineTo(x,i%2===0?779:772);ctx.stroke();if(i%2===0)label(ctx,`${deg}°`,x,800,13,i===0?'#ffe5a1':'#c2d8ca','center');}
  label(ctx,'N',800+((0-base+540)%360-180)*4.8,770,12,'#f6d17c','center');label(ctx,'E',800+((90-base+540)%360-180)*4.8,770,12,'#f6d17c','center');
  ctx.fillStyle='#ffcf66';ctx.beginPath();ctx.moveTo(790,748);ctx.lineTo(810,748);ctx.lineTo(800,761);ctx.fill();
  label(ctx,'HEADING',800,842,12,'#9ebfb5','center');label(ctx,`${String(base).padStart(3,'0')}°`,800,873,25,'#fff0c5','center',800);
  // Vertical speed and throttle controls.
  label(ctx,'CLIMB',1117,762,11,'#a6c5bb');label(ctx,`${state.verticalSpeed>=0?'+':''}${Math.round(state.verticalSpeed)} m/s`,1117,788,20,state.verticalSpeed<0?'#ffb46d':'#8be5bb');
  label(ctx,'THROTTLE',1117,815,11,'#a6c5bb');label(ctx,`${Math.round(state.throttle*100)}%`,1260,815,12,'#f5dfad','right');ctx.fillStyle='#193c42';ctx.fillRect(1117,827,146,13);ctx.fillStyle='#dfa94e';ctx.fillRect(1117,827,146*state.throttle,13);ctx.strokeStyle='#f3d990';ctx.strokeRect(1117,827,146,13);
  // Fuel and wet-wing meters glow more urgently as they approach danger.
  label(ctx,'FUEL',1310,763,12,'#b8d1c4');ctx.fillStyle='#143c43';ctx.fillRect(1310,776,240,17);ctx.fillStyle=state.fuel<20?'#e77b53':'#71d8a5';ctx.fillRect(1312,778,236*state.fuel/100,13);ctx.strokeStyle='#81a79b';ctx.strokeRect(1310,776,240,17);label(ctx,`${Math.round(state.fuel)}%`,1542,791,14,'#f6edc9','right');
  label(ctx,'WET WINGS',1310,817,12,'#b8d1c4');ctx.fillStyle='#143c43';ctx.fillRect(1310,830,240,17);ctx.fillStyle=state.wet>65?'#ec684e':state.wet>38?'#e8bd58':'#63cdb4';ctx.fillRect(1312,832,236*state.wet/100,13);ctx.strokeStyle='#81a79b';ctx.strokeRect(1310,830,240,17);label(ctx,`${Math.round(state.wet)}%`,1542,846,14,state.wet>65?'#ff987b':'#f6edc9','right');
  // Warning lamps are physical, bright, and keyed to flight condition.
  const stall=state.speed<92&&state.pitch>.05, fast=state.speed>285;
  lamp(ctx,70,864,'STALL',stall,'#ff574f');lamp(ctx,210,864,'OVERSPEED',fast,'#ffc154');
}
function lamp(ctx,x,y,text,on,color){ctx.fillStyle='#09252e';ctx.beginPath();ctx.roundRect(x-47,y-17,94,29,8);ctx.fill();ctx.fillStyle=on?color:'#31504f';ctx.shadowColor=on?color:'transparent';ctx.shadowBlur=on?13:0;ctx.beginPath();ctx.arc(x-31,y-3,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;label(ctx,text,x-20,y+2,10,on?'#fff0ce':'#76918a');}

export function drawTopHud(ctx,state,missionText,score,time,miniIndex=0) {
  ctx.fillStyle='rgba(4,27,37,.88)';ctx.beginPath();ctx.roundRect(32,28,417,135,18);ctx.fill();ctx.strokeStyle='rgba(255,213,126,.45)';ctx.strokeRect(32,28,417,135);
  label(ctx,'SURAT MUSIM HUJAN',55,59,14,'#ffd278');label(ctx,`SORTIE 0${state.mission+1}`,425,59,12,'#8ad9ba','right');
  label(ctx,state.mission===0?'JAWA':state.mission===1?'BALI':state.mission===2?'SULAWESI':'PAPUA',55,93,23,'#fff2cf');
  label(ctx,missionText,55,124,15,'#bdd8c7');
  ctx.fillStyle='rgba(4,27,37,.86)';ctx.beginPath();ctx.roundRect(1352,28,216,100,16);ctx.fill();
  label(ctx,'SCORE',1376,56,12,'#9fc5b6');label(ctx,String(score).padStart(6,'0'),1544,91,27,'#ffe19a','right',800);
  // Minimap as a compact necklace of islands and current route marker.
  ctx.fillStyle='rgba(4,27,37,.78)';ctx.beginPath();ctx.roundRect(555,30,490,56,13);ctx.fill();
  ctx.strokeStyle='rgba(125,191,169,.55)';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(585,59);ctx.lineTo(1010,59);ctx.stroke();ctx.setLineDash([]);
  const points=[605,727,848,970];points.forEach((x,i)=>{ctx.fillStyle=i===miniIndex?'#ffe093':'#6d9c8d';ctx.beginPath();ctx.ellipse(x,59,i===miniIndex?12:8,5,0,0,Math.PI*2);ctx.fill();});
  ctx.fillStyle='#fff1ad';ctx.beginPath();ctx.moveTo(points[miniIndex],43);ctx.lineTo(points[miniIndex]-7,55);ctx.lineTo(points[miniIndex]+7,55);ctx.fill();
  label(ctx,'JAWA',605,79,9,'#b6d3c3','center');label(ctx,'BALI',727,79,9,'#b6d3c3','center');label(ctx,'SULAWESI',848,79,9,'#b6d3c3','center');label(ctx,'PAPUA',970,79,9,'#b6d3c3','center');
  label(ctx,`${Math.floor(time/60).toString().padStart(2,'0')}:${Math.floor(time%60).toString().padStart(2,'0')}`,1546,155,14,'#b2c9bb','right');
}
