import { COLORS, TAU } from './config.js';

function rounded(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

export function drawWorld(ctx, state, time, random, options = {}) {
  const w = 1600, h = 900, horizon = 376;
  const bank = state.bank || 0;
  const drift = (state.heading - 90) * 2.8 + Math.sin(time * .16) * 20;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 160);
  sky.addColorStop(0, '#126f79'); sky.addColorStop(.57, '#58aaa0'); sky.addColorStop(1, '#ffc379');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(1130, 340, 10, 1130, 340, 370);
  glow.addColorStop(0, 'rgba(255,223,157,.68)'); glow.addColorStop(1, 'rgba(255,205,137,0)');
  ctx.fillStyle = glow; ctx.fillRect(700, 0, 900, 620);
  ctx.save(); ctx.translate(-drift * .13, 0);
  ctx.fillStyle = '#476d6b';
  ctx.beginPath(); ctx.moveTo(0, horizon + 2); ctx.lineTo(540, horizon - 3); ctx.lineTo(690, 321); ctx.lineTo(784, 374); ctx.lineTo(936, 292); ctx.lineTo(1100, 377); ctx.lineTo(1280, 338); ctx.lineTo(1600, 373); ctx.lineTo(1600, 440); ctx.lineTo(0, 440); ctx.fill();
  ctx.fillStyle = '#375f5e';
  ctx.beginPath(); ctx.moveTo(760, 380); ctx.lineTo(853, 206); ctx.lineTo(950, 380); ctx.fill();
  ctx.fillStyle = 'rgba(234,202,157,.56)'; ctx.beginPath(); ctx.moveTo(853,206); ctx.lineTo(875,247); ctx.lineTo(855,240); ctx.lineTo(837,254); ctx.fill();
  ctx.restore();
  const sea = ctx.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, '#226e75'); sea.addColorStop(.48, '#135d69'); sea.addColorStop(1, '#082e42');
  ctx.fillStyle = sea; ctx.fillRect(0, horizon, w, h - horizon);
  ctx.save(); ctx.translate(-drift * .48, 0);
  // Island chain with shore rims, jungle crowns and villages.
  const islands = [
    { x: -120, y: 506, rx: 370, ry: 74, name: 'JAWA', color: '#4a885f' },
    { x: 420, y: 458, rx: 154, ry: 55, name: 'BALI', color: '#4d9160' },
    { x: 900, y: 535, rx: 300, ry: 82, name: 'SULAWESI', color: '#3f8058' },
    { x: 1450, y: 478, rx: 300, ry: 64, name: 'PAPUA', color: '#477d59' },
  ];
  islands.forEach((isle, i) => {
    const scale = options.closeIsland === i ? 1.34 : 1;
    const islandX = options.closeIsland === i ? 800 : isle.x;
    const y = isle.y + (options.closeIsland === i ? 95 : 0);
    ctx.fillStyle = '#c8b27a'; ctx.beginPath(); ctx.ellipse(islandX, y + 10, isle.rx * scale, isle.ry * scale, -.06, 0, TAU); ctx.fill();
    ctx.fillStyle = isle.color; ctx.beginPath(); ctx.ellipse(islandX, y, isle.rx * scale, isle.ry * scale, -.06, 0, TAU); ctx.fill();
    ctx.fillStyle = '#285d50'; ctx.beginPath(); ctx.ellipse(islandX + 20, y - 9, isle.rx * scale * .67, isle.ry * scale * .62, .1, Math.PI, TAU); ctx.fill();
    for (let t = 0; t < 13; t++) {
      const px = islandX - isle.rx * .76 + t * isle.rx * .12;
      const py = y - 8 + Math.sin(t * 2.4 + i) * isle.ry * .35;
      if (Math.abs(px - islandX) > isle.rx * .7) continue;
      ctx.strokeStyle = '#163f40'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py + 20); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = '#1e584c'; ctx.beginPath(); ctx.ellipse(px, py - 4, 17, 5, -.4, 0, TAU); ctx.ellipse(px + 4, py - 7, 13, 4, .4, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,231,181,.76)';
    for (let v = 0; v < 7; v++) {
      const bx = islandX + (v - 3) * 25, by = y + 6 + (v % 2) * 9;
      ctx.fillStyle = '#d4c7a3'; ctx.fillRect(bx, by, 16, 11);
      ctx.fillStyle = '#a54a3e'; ctx.beginPath(); ctx.moveTo(bx - 3, by); ctx.lineTo(bx + 8, by - 8); ctx.lineTo(bx + 19, by); ctx.fill();
    }
    ctx.fillStyle = 'rgba(240,248,221,.82)'; ctx.font = '700 17px system-ui'; ctx.textAlign = 'center'; ctx.fillText(isle.name, islandX, y + isle.ry * scale + 32);
  });
  // Papua runway, lit and aligned toward the inbound approach.
  ctx.save(); ctx.translate(1415, 502); ctx.rotate(-.14);
  ctx.fillStyle = '#d8d0aa'; ctx.fillRect(-95, -10, 190, 20); ctx.fillStyle = '#526567'; ctx.fillRect(-87, -6, 174, 12);
  for (let p = -78; p < 82; p += 27) { ctx.fillStyle = '#f5d175'; ctx.fillRect(p, -2, 12, 4); }
  ctx.fillStyle = '#ffe59a'; [-90, 90].forEach(x => { ctx.beginPath(); ctx.arc(x,0,4,0,TAU); ctx.fill(); }); ctx.restore();
  // Bali's scarlet post box with a flag and target marker.
  if (options.showPostbox || state.mission === 1) {
    const bx = options.closeIsland === 1 ? (options.postboxX ?? 890) : 478, by = options.closeIsland === 1 ? 580 : 482;
    ctx.fillStyle = '#f0d8a3'; ctx.fillRect(bx - 3, by + 23, 6, 28);
    rounded(ctx, bx - 28, by - 5, 56, 43, 9, '#bd453d');
    ctx.fillStyle = '#edb66a'; ctx.fillRect(bx - 20, by + 3, 40, 5);
    ctx.strokeStyle = '#ffe5a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx+22,by+2); ctx.lineTo(bx+33,by-8); ctx.lineTo(bx+46,by-7); ctx.stroke();
    ctx.fillStyle = '#fff4cf'; ctx.fillRect(bx - 11, by + 13, 22, 15);
    ctx.strokeStyle = '#ba4c42'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - 11, by + 13); ctx.lineTo(bx, by + 23); ctx.lineTo(bx + 11, by + 13); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,218,125,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, by+13, 38+Math.sin(time*3)*3, 0, TAU); ctx.stroke();
  }
  ctx.restore();
  // Moving wave glints and rain lines.
  for (let i = 0; i < 88; i++) {
    const x = (i * 193 + time * (35 + (i % 5) * 12) + drift * .8) % 1700 - 50;
    const y = 437 + (i * 67 % 430);
    ctx.globalAlpha = .2 + .35 * ((i % 4) / 4); ctx.strokeStyle = i % 4 ? '#75c9ba' : '#f4d79d'; ctx.lineWidth = i % 4 ? 1.4 : 2.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 17 + (i % 8), y + 1); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Rain clouds drift at different depths.
  for (let c = 0; c < (state.difficulty === 'Santai' ? 1 : 3); c++) {
    const x = (270 + c * 510 + time * (c % 2 ? -12 : 9)) % 1800 - 100;
    const y = 165 + c * 58;
    ctx.fillStyle = c === 1 ? 'rgba(28,65,73,.74)' : 'rgba(35,84,88,.43)';
    [0,1,2,3,4].forEach(k => { ctx.beginPath(); ctx.ellipse(x + k * 34, y + (k % 2) * 7, 47, 24, 0, 0, TAU); ctx.fill(); });
    if (c === 1) for (let r = 0; r < 11; r++) { const rx = x + r * 14; ctx.strokeStyle = 'rgba(197,229,216,.36)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx,y+28); ctx.lineTo(rx-8,y+60+(r%3)*9); ctx.stroke(); }
  }
  if (state.mission === 0 || options.showRing) drawTargetRing(ctx, time, options.ringX ?? 800, options.ringY ?? 407, options.ringScale ?? 1);
  if (state.letterDrop > 0) drawLetter(ctx, time, state.letterDrop, state.deliveryX ?? 800);
}

export function drawDropReticle(ctx, x = 800, y = 601) {
  ctx.strokeStyle = '#fff2b5'; ctx.lineWidth = 3; ctx.setLineDash([7, 7]); ctx.beginPath(); ctx.arc(x, y, 30, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#fff1b8'; ctx.font = '700 15px system-ui'; ctx.textAlign = 'center'; ctx.fillText('DROP ZONE', x, y + 46);
}

export function drawTargetRing(ctx, time, x = 800, y = 406, scale = 1) {
  const pulse = 1 + Math.sin(time * 2.8) * .035;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * pulse, scale * pulse);
  ctx.shadowColor = '#ffd467'; ctx.shadowBlur = 30;
  ctx.strokeStyle = '#ffdc7d'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(0,0,82,61,0,0,TAU); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#fff1b0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0,0,72,52,0,0,TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,208,105,.18)'; ctx.beginPath(); ctx.ellipse(0,0,75,55,0,0,TAU); ctx.fill();
  ctx.restore();
  for(let i=0;i<7;i++){const sy=(time*42+i*22)%90;ctx.fillStyle=`rgba(255,220,125,${1-sy/100})`;ctx.beginPath();ctx.arc(x-48+i*16+Math.sin(time+i)*4,y+45-sy,2.5,0,TAU);ctx.fill();}
}

function drawLetter(ctx, time, remaining, targetX = 800) {
  const y = 400 + (2.4 - remaining) * 84;
  ctx.save(); ctx.translate(800 + (targetX - 800) * .55 + Math.sin(time * 5) * 5, y); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-4,-5); ctx.lineTo(-4,-30); ctx.lineTo(-31,-43); ctx.moveTo(-4,-30); ctx.lineTo(22,-43); ctx.stroke();
  ctx.fillStyle = '#faf0d2'; ctx.beginPath(); ctx.moveTo(-36,-43); ctx.quadraticCurveTo(-5,-63,27,-43); ctx.quadraticCurveTo(-4,-30,-36,-43); ctx.fill(); ctx.fillStyle = '#c95045'; ctx.fillRect(-8,-9,17,20); ctx.restore();
}
