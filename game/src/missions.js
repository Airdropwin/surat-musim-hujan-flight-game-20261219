import { MISSIONS } from './config.js';
import { advanceMission, collectRing, dropLetter } from './flight-model.js';

export function missionProgress(state) {
  if (state.mission === 0) return `${Math.min(state.rings, 3)} / 3 RINGS`;
  if (state.mission === 1) return state.delivered ? 'LETTER DELIVERED' : 'SPACE TO DROP';
  if (state.mission === 2) return `${Math.min(800, Math.round(state.altitude))} / 800 m`;
  return state.landed ? 'LANDED' : 'RUNWAY AHEAD';
}

export function currentMission(state) { return MISSIONS[state.mission] ?? MISSIONS[3]; }

export function checkMissionAction(state, action) {
  if (state.mission === 0 && state.rings >= 3) return advanceMission(state);
  if (state.mission === 1 && state.delivered) return advanceMission(state);
  if (state.mission === 2 && state.altitude >= 800) return advanceMission(state);
  if (state.mission === 3 && action === 'land') {
    state.landed = true;
    state.outcome = 'win';
    state.score += 1000;
    return true;
  }
  return false;
}

export function triggerDelivery(state) { return dropLetter(state); }
export function triggerRing(state) { collectRing(state); return checkMissionAction(state); }

