import { COLORS, TAU } from './config.js';

export function drawSeaplane(ctx, state, time, options = {}) {
  const cx = 800, cy = options.y ?? 663;
  const bank = options.bank ?? state.bank ?? 0;
  const scale = options.scale ?? 1;
  ctx.save(); ctx.translate(cx, cy + Math.sin(time * 2.4) * 4); ctx.rotate(-bank * .38); ctx.scale(scale, scale);
  // Shadow keeps the aircraft seated in the moving landscape.
  ctx.fillStyle = 'rgba(2,23,33,.36)'; ctx.beginPath(); ctx.ellipse(0, 78, 190, 22, 0, 0, TAU); ctx.fill();
  // Float struts, twin floats and the rear fuselage silhouette.
  ctx.strokeStyle = '#263f47'; ctx.lineWidth = 9; [-94,94].forEach(x => { ctx.beginPath(); ctx.moveTo(x,17); ctx.lineTo(x*1.17,69); ctx.stroke(); });
  ctx.fillStyle = '#e8e2ce'; ctx.beginPath(); ctx.ellipse(-110,74,72,14,-.03,0,TAU); ctx.ellipse(110,74,72,14,.03,0,TAU); ctx.fill();
  ctx.strokeStyle = '#aab7ac'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-110,74,72,14,-.03,0,TAU); ctx.ellipse(110,74,72,14,.03,0,TAU); ctx.stroke();
  // Tailplane and fin with a small envelope badge.
  ctx.fillStyle = '#c84c42'; ctx.beginPath(); ctx.moveTo(-123,14); ctx.lineTo(123,14); ctx.lineTo(93,38); ctx.lineTo(-93,38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff0ce'; ctx.fillRect(-82,22,164,6);
  ctx.fillStyle = '#b7443b'; ctx.beginPath(); ctx.moveTo(-30,17); ctx.lineTo(-17,-48); ctx.lineTo(18,-48); ctx.lineTo(32,17); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffeec9'; ctx.fillRect(-13,-35,26,17); ctx.strokeStyle = '#b7443b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-13,-35); ctx.lineTo(0,-24); ctx.lineTo(13,-35); ctx.stroke();
  // Wings, segmented cream bands, ailerons and visible wing thickness.
  ctx.fillStyle = '#8f3835'; ctx.beginPath(); ctx.moveTo(-240,-7); ctx.lineTo(-173,-33); ctx.lineTo(173,-33); ctx.lineTo(240,-7); ctx.lineTo(210,10); ctx.lineTo(-210,10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94d43'; ctx.beginPath(); ctx.moveTo(-235,-12); ctx.lineTo(-167,-40); ctx.lineTo(167,-40); ctx.lineTo(235,-12); ctx.lineTo(210,1); ctx.lineTo(-210,1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f8e8c4'; ctx.beginPath(); ctx.moveTo(-205,-19); ctx.lineTo(-163,-37); ctx.lineTo(-137,-37); ctx.lineTo(-179,-17); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(205,-19); ctx.lineTo(163,-37); ctx.lineTo(137,-37); ctx.lineTo(179,-17); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#782f32'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-203,-2); ctx.lineTo(203,-2); ctx.stroke();
  // Fuselage, cream top, red nose cap and panel seams.
  ctx.fillStyle = '#b6473e'; ctx.beginPath(); ctx.moveTo(-36,39); ctx.quadraticCurveTo(-29,-15,-13,-87); ctx.quadraticCurveTo(0,-113,13,-87); ctx.quadraticCurveTo(29,-15,36,39); ctx.quadraticCurveTo(0,55,-36,39); ctx.fill();
  ctx.fillStyle = '#f5e8c9'; ctx.beginPath(); ctx.moveTo(-24,34); ctx.quadraticCurveTo(-19,-20,-8,-78); ctx.quadraticCurveTo(0,-98,8,-78); ctx.quadraticCurveTo(19,-20,24,34); ctx.quadraticCurveTo(0,43,-24,34); ctx.fill();
  ctx.fillStyle = '#c64c41'; ctx.beginPath(); ctx.ellipse(0,-91,11,8,0,0,TAU); ctx.fill();
  ctx.fillStyle = '#264e59'; ctx.beginPath(); ctx.ellipse(0,-52,13,10,0,0,TAU); ctx.fill(); ctx.strokeStyle = '#fff0ce'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#c64c41'; ctx.fillRect(-4,-31,8,25);
  // Propeller blur and glint.
  const spin = time * 32;
  ctx.strokeStyle = 'rgba(250,247,224,.75)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0,-101,42,9,spin,0,TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0,-101,38,5,-spin*.8,0,TAU); ctx.stroke();
  // Navigation lamps and wet-wing spray.
  ctx.fillStyle = Math.sin(time*4)>0 ? '#ff504a' : '#a32b2c'; ctx.shadowColor = '#ff4b4b'; ctx.shadowBlur = 15; ctx.beginPath(); ctx.arc(-222,-7,7,0,TAU); ctx.fill();
  ctx.fillStyle = Math.sin(time*4)>0 ? '#72ffc3' : '#258c76'; ctx.shadowColor = '#68ffd0'; ctx.beginPath(); ctx.arc(222,-7,7,0,TAU); ctx.fill();
  ctx.shadowBlur = 8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0,38,5,0,TAU); ctx.fill(); ctx.shadowBlur=0;
  if (state.wet > 20) for(let n=0;n<8;n++) {const x=(n%2?1:-1)*(170+n*8);const y=5+(n*17+time*48)%76;ctx.fillStyle=`rgba(183,233,230,${.55-y/180})`;ctx.beginPath();ctx.arc(x,y,2+(n%3),0,TAU);ctx.fill();}
  ctx.restore();
}
