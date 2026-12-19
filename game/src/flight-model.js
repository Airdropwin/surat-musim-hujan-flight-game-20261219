export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function createFlightState() {
  return {
    altitude: 420, speed: 172, heading: 82, throttle: 0.68, fuel: 100, wet: 12,
    damage: 0, verticalSpeed: 0, bank: 0, pitch: 0, elapsed: 0, score: 0,
    rings: 0, letters: 0, mission: 0, delivered: false, landed: false,
    crashed: false, outcome: '', difficulty: 'Normal', shake: 0, letterDrop: 0,
    thermalTime: 0, flash: 0, stamp: 0, wind: 0,
  };
}

export function stepFlight(state, controls = {}, dt = 1 / 60) {
  if (state.outcome || state.paused) return [];
  const events = [];
  const wasStalling = state.stalling;
  const wasBuffeting = state.buffeting;
  const throttle = controls.throttle ?? 0;
  const turn = controls.turn ?? 0;
  const pitch = controls.pitch ?? 0;
  const targetThrottle = clamp(state.throttle + throttle * dt * 0.5, 0, 1);
  state.throttle = targetThrottle;
  state.bank += (clamp(turn, -1, 1) * 0.72 - state.bank) * Math.min(1, dt * 2.8);
  state.heading = (state.heading + state.bank * dt * (0.18 + state.speed / 420) * 57.3 + 360) % 360;
  state.pitch += (clamp(pitch, -1, 1) * 0.55 - state.pitch) * Math.min(1, dt * 3.2);
  const targetSpeed = 75 + state.throttle * 235 - state.wet * 0.28 - state.damage * 0.5;
  state.speed += (targetSpeed - state.speed) * dt * 0.42;
  state.speed -= state.pitch * 27 * dt;
  state.speed = clamp(state.speed, 0, 360);
  state.verticalSpeed = state.pitch * 230 + (state.speed - 125) * 0.09 - state.wet * 0.18;
  if (state.speed < 82 && state.pitch > 0.12) {
    state.verticalSpeed -= 170 * dt;
    state.shake = Math.max(state.shake, 0.4);
    state.stalling = true;
    if (!wasStalling) events.push('stall');
  } else {
    state.stalling = false;
  }
  if (state.speed > 285) { state.shake = Math.max(state.shake, 0.12); state.buffeting = true; if (!wasBuffeting) events.push('buffet'); }
  else state.buffeting = false;
  if (state.fuel > 0) {
    state.fuel = Math.max(0, state.fuel - dt * (0.18 + state.throttle * 0.65) * (state.difficulty === 'Badai' ? 1.25 : 1));
  } else {
    state.throttle = Math.min(state.throttle, 0.03);
    state.verticalSpeed -= 8 * dt;
  }
  state.altitude += state.verticalSpeed * dt;
  state.altitude = Math.max(-10, state.altitude);
  state.elapsed += dt;
  state.wet = Math.max(0, state.wet - dt * 0.45);
  state.thermalTime = Math.max(0, state.thermalTime - dt);
  state.shake = Math.max(0, state.shake - dt * 0.8);
  state.flash = Math.max(0, state.flash - dt);
  state.stamp = Math.max(0, state.stamp - dt);
  state.letterDrop = Math.max(0, state.letterDrop - dt);
  if (state.wet >= 100) { state.outcome = 'soaked'; events.push('over'); }
  if (state.altitude <= 0) {
    if (state.mission === 3 && state.speed >= 75 && state.speed <= 145 && Math.abs(state.bank) < 0.25 && state.heading > 250 && state.heading < 325) {
      state.landed = true; state.outcome = 'win'; state.score += Math.max(200, 1000 - Math.round(state.speed * 4)); events.push('landed', 'win');
    } else { state.crashed = true; state.outcome = state.fuel <= 0 ? 'ditched' : 'crash'; events.push('crash', 'over'); }
  }
  if (state.fuel <= 0 && state.altitude < 80) { state.outcome = 'ditched'; events.push('over'); }
  return events;
}

export function enterRain(state, seconds = 1) {
  state.wet = clamp(state.wet + seconds * 5.5, 0, 100);
  state.damage = clamp(state.damage + seconds * 0.35, 0, 80);
  state.verticalSpeed -= seconds * (state.wet / 18);
  if (state.wet >= 100) state.outcome = 'soaked';
}

export function collectRing(state) {
  state.rings += 1;
  state.wet = Math.max(0, state.wet - 24);
  state.altitude += 115;
  state.verticalSpeed += 80;
  state.thermalTime = 4;
  state.score += 250;
  state.stamp = 1.6;
}

export function dropLetter(state) {
  if (state.mission !== 1 || state.delivered || state.altitude < 85 || state.altitude > 460) return false;
  state.delivered = true;
  state.letters += 1;
  state.score += 700;
  state.letterDrop = 2.4;
  state.stamp = 1.6;
  return true;
}

export function advanceMission(state) {
  if (state.mission < 3) {
    state.mission += 1;
    state.stamp = 1.8;
    state.score += 500;
    return true;
  }
  return false;
}
