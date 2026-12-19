import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

async function importSource(path, replacements = {}) {
  let source = await readFile(new URL(path, import.meta.url), 'utf8');
  for (const [before, after] of Object.entries(replacements)) source = source.replaceAll(before, after);
  return import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
}

const flight = await importSource('../game/src/flight-model.js');
const config = await importSource('../game/src/config.js');
const missions = await importSource('../game/src/missions.js', {
  "'./config.js'": `"data:text/javascript;base64,${Buffer.from(await readFile(new URL('../game/src/config.js', import.meta.url))).toString('base64')}"`,
  "'./flight-model.js'": `"data:text/javascript;base64,${Buffer.from(await readFile(new URL('../game/src/flight-model.js', import.meta.url))).toString('base64')}"`,
});

const plane = flight.createFlightState();
plane.throttle = 0.2;
for (let i = 0; i < 240; i++) flight.stepFlight(plane, { throttle: 1, turn: 0.5, pitch: 0.2 }, 1 / 60);
assert(plane.speed > 80 && plane.heading !== 82, 'throttle and turn inputs affect flight');
for (let i = 0; i < 5000; i++) flight.stepFlight(plane, { throttle: -1, pitch: -0.4 }, 1 / 60);
assert(plane.fuel < 100, 'fuel burns during flight');
assert(Number.isFinite(plane.altitude) && Number.isFinite(plane.speed), 'flight values stay finite');

const stall = flight.createFlightState();
stall.speed = 60; stall.throttle = 0;
let stallSeen = false;
for (let i = 0; i < 30; i++) stallSeen ||= flight.stepFlight(stall, { pitch: 1 }, 1 / 60).includes('stall');
assert(stallSeen, 'slow climb triggers stall warning');

const sortie = flight.createFlightState();
for (let i = 0; i < 3; i++) flight.collectRing(sortie);
assert.equal(sortie.rings, config.MISSIONS[0].goal);
assert(missions.checkMissionAction(sortie));
sortie.altitude = 200;
assert(missions.triggerDelivery(sortie));
assert(missions.checkMissionAction(sortie));
sortie.altitude = 800;
assert(missions.checkMissionAction(sortie));
sortie.mission = 3;
assert(missions.checkMissionAction(sortie, 'land'));
assert.equal(sortie.mission, 3, 'all four goals can be reached; Papua closes with landing handling');

const empty = flight.createFlightState();
empty.fuel = 0;
for (let i = 0; i < 180; i++) flight.stepFlight(empty, { throttle: 1 }, 1 / 60);
assert.equal(empty.throttle, 0.03, 'empty fuel leaves glide power only');
console.log('flight simulation ok: controls, stall, fuel, and mission goals');
