// EMBER TIDE POST — golden-hour archipelago airmail flight game.
// 8 sorties, 3 airframes, ring gates, parcel drops, storm fronts, fuel and
// damage decisions, PAPI graded landings, lit six-gauge cockpit, career log.
import { scatterProps, ringCourse, HARBOURS } from './world-archipelago.js';
import { AIRFRAMES, SORTIES, medalFor, loadCareer, saveCareer } from './missions-sorties.js';
import { newFlight, stepFlight, dropParcel, headingDeg } from './flight-model.js';
import { makeCamera, drawSky, drawTerrain, drawRunways, drawRings, drawProps,
  drawCloudsAndBirds, drawParcels, islandLabels } from './render-sky-terrain.js';
import { drawAircraft, drawCockpitPanel } from './render-aircraft-cockpit.js';
import { drawHud, drawMenu, drawEndCard } from './hud-instruments.js';
import { createInput } from './input-controls.js';
import { startAudio, updateAudio, chime, toggleMute } from './audio-procedural.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const props = scatterProps();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let W = 1280, H = 720;
function resize() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  canvas.width = 1280; canvas.height = 720;
  canvas.style.width = `${1280 * scale}px`; canvas.style.height = `${720 * scale}px`;
}
addEventListener('resize', resize); resize();

let screen = 'menu', sortieIndex = 0, frameIndex = 0, cameraMode = 'chase';
let career = loadCareer(), paused = false, t = 0, last = performance.now();
let flight, rings, parcels;
function setupSortie(i) {
  sortieIndex = i;
  const sortie = SORTIES[i];
  flight = newFlight(AIRFRAMES[frameIndex], sortie);
  rings = ringCourse(i).slice(0, sortie.rings);
  parcels = HARBOURS.slice(0, sortie.parcels).map(h => ({
    tx: h.x, tz: h.z, x: 0, y: -99, z: 0, falling: false, landed: false,
  }));
  flight.message = sortie.brief; flight.messageT = 4;
}
setupSortie(0);

// Deterministic screenshot scenes (?shot=cover|storm|landing|night): the real
// game render at a composed moment, used for the entry's screenshots.
const SHOTS = {
  cover:   { sortie: 0, frame: 0, cam: 'chase',   pos: [-24, 100, 418], heading: 0.3,  roll: -0.3,  pitch: 0.05, speed: 92,  ringsHit: 2, score: 1480, fuel: 88, t: 12.4, vsi: 320 },
  storm:   { sortie: 3, frame: 1, cam: 'cockpit', pos: [-84, 124, 668], heading: -0.34, roll: 0.38, pitch: 0.1,  speed: 104, ringsHit: 3, score: 1480, fuel: 57, t: 31.7, vsi: -180 },
  landing: { sortie: 0, frame: 0, cam: 'chase',   pos: [-80, 34, 1466], heading: 0.0,  roll: 0.06, pitch: -0.13, speed: 58, ringsHit: 8, score: 3960, fuel: 34, t: 8.2, vsi: -420 },
  night:   { sortie: 4, frame: 2, cam: 'chase',   pos: [28, 122, 1108], heading: 0.28, roll: -0.26, pitch: 0.04, speed: 121, ringsHit: 5, score: 2440, fuel: 63, t: 47.9, vsi: 210 },
};
if (shot && SHOTS[shot]) {
  const s = SHOTS[shot];
  frameIndex = s.frame; setupSortie(s.sortie); cameraMode = s.cam;
  [flight.x, flight.y, flight.z] = s.pos;
  flight.heading = s.heading; flight.roll = s.roll; flight.pitch = s.pitch;
  flight.speed = s.speed; flight.ringsHit = s.ringsHit; flight.score = s.score;
  flight.fuel = s.fuel; flight.vsi = s.vsi; flight.seconds = 96; flight.throttle = 0.78;
  flight.message = shot === 'cover' ? 'RING 3 AHEAD — THREAD THE GOLD GATE' :
    shot === 'storm' ? 'SQUALL LINE — CROSSWIND 22 KT' :
    shot === 'landing' ? 'FINAL RWY 36 — PAPI TWO RED, TWO WHITE' : 'BEACON CHAIN LIT — FOLLOW THE LANTERNS';
  flight.messageT = 99; t = s.t; screen = 'flying';
  if (shot === 'night') parcels = [{ tx: -20, tz: 1960, x: flight.x, y: flight.y - 26, z: flight.z + 40, falling: true, landed: false }];
}

const input = createInput(canvas, { onKey(code) {
  startAudio();
  if (screen === 'menu') {
    if (code === 'ArrowDown' || code === 'KeyS') sortieIndex = (sortieIndex + 1) % SORTIES.length;
    if (code === 'ArrowUp' || code === 'KeyW') sortieIndex = (sortieIndex + SORTIES.length - 1) % SORTIES.length;
    if (['Digit1', 'Digit2', 'Digit3'].includes(code)) frameIndex = Number(code.slice(-1)) - 1;
    if (code === 'Enter' || code === 'MouseDown') { setupSortie(sortieIndex); screen = 'flying'; chime(660); }
    return;
  }
  if (code === 'Escape') { screen = 'menu'; return; }
  if (code === 'KeyP') paused = !paused;
  if (code === 'KeyM') toggleMute();
  if (code === 'KeyC') cameraMode = cameraMode === 'chase' ? 'cockpit' : 'chase';
  if (code === 'KeyF') flight.flaps = (flight.flaps + 1) % 3;
  if (code === 'KeyG') flight.gear = !flight.gear;
  if (code === 'KeyR') { setupSortie(sortieIndex); screen = 'flying'; }
  if (code === 'Space' && flight.state === 'flying' && dropParcel(flight, parcels)) chime(440, 0.25, 'triangle');
  if (code === 'Enter' && flight.state === 'landed') {
    setupSortie((sortieIndex + 1) % SORTIES.length); screen = 'flying';
  }
} });

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const sortie = SORTIES[sortieIndex], airframe = AIRFRAMES[frameIndex];
  if (!shot) t += dt;
  if (screen === 'flying' && !paused && !shot) {
    const before = flight.ringsHit;
    stepFlight(flight, input.read(), airframe, sortie, dt, rings, parcels);
    if (flight.ringsHit > before) { chime(880); setTimeout(() => chime(1318), 90); }
    if (flight.state === 'landed' && !flight.logged) {
      flight.logged = true;
      career = saveCareer(career, sortieIndex, flight.score);
      chime(flight.landing.grade === 'CRASH' ? 160 : 784, 0.6, 'triangle');
    }
    updateAudio(flight.throttle, flight.speed, flight.buffet);
  }
  const cam = makeCamera(flight, cameraMode);
  drawSky(ctx, W, H, sortie.tod, sortie.storm, t, flight.heading);
  drawTerrain(ctx, W, H, cam, sortie.tod, sortie.storm, t);
  drawRunways(ctx, W, H, cam, sortie.tod);
  drawProps(ctx, W, H, cam, props, sortie.tod, t);
  drawParcels(ctx, W, H, cam, parcels);
  drawRings(ctx, W, H, cam, rings, flight.ringsHit, t);
  islandLabels(ctx, W, H, cam);
  drawCloudsAndBirds(ctx, W, H, cam, sortie.tod, sortie.storm, t);
  drawAircraft(ctx, W, H, flight, airframe, t, cameraMode);
  drawCockpitPanel(ctx, W, H, flight, airframe, headingDeg(flight), t);
  if (screen === 'menu') drawMenu(ctx, W, H, SORTIES, sortieIndex, AIRFRAMES, frameIndex, career);
  else {
    drawHud(ctx, W, H, flight, sortie, headingDeg(flight), rings.length, parcels.length);
    if (flight.state === 'landed') {
      drawEndCard(ctx, W, H, flight, sortie, medalFor(flight.score, sortie.par, flight.seconds));
    }
    if (paused) {
      ctx.fillStyle = 'rgba(5,12,24,.5)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 44px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('PAUSED — P to resume', W / 2, H / 2);
    }
  }
}
requestAnimationFrame(frame);
