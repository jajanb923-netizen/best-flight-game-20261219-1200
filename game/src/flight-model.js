// Arcade-but-honest flight model: throttle discipline, stall buffet, wind
// drift, fuel burn, per-part damage and a landing judge. Pure step function.
import { terrainHeight, RUNWAYS } from './world-archipelago.js';
import { gradeLanding } from './missions-sorties.js';
export function newFlight(airframe, sortie) {
  return {
    x: 0, y: 96, z: -230, heading: 0, pitch: 0.02, roll: 0,
    speed: 74, throttle: 0.72, vsi: 0, flaps: 0, gear: true,
    fuel: sortie.fuel ?? airframe.tank, damage: { engine: 0, wing: 0, floats: 0, tail: 0 },
    ringsHit: 0, parcelsDropped: 0, score: 0, seconds: 0, state: 'flying',
    message: '', messageT: 0, gust: 0, buffet: 0,
  };
}
export function stepFlight(f, input, airframe, sortie, dt, rings, parcels) {
  if (f.state !== 'flying') return f;
  f.seconds += dt; f.messageT = Math.max(0, f.messageT - dt);
  const ag = airframe.agility * (1 - f.damage.wing * 0.004);
  f.throttle = clamp(f.throttle + input.throttle * dt * 0.55, 0, 1);
  const targetRoll = input.bank * 0.95;
  f.roll += (targetRoll - f.roll) * Math.min(1, dt * 3.2 * ag);
  f.pitch = clamp(f.pitch + input.pitch * dt * 0.55 * ag - f.pitch * dt * 0.35, -0.52, 0.46);
  const stallSpeed = airframe.stall - f.flaps * 6;
  f.buffet = f.speed < stallSpeed + 9 ? (stallSpeed + 9 - f.speed) / 9 : 0;
  const thrust = f.throttle * (airframe.vmax + (input.boost ? 26 : 0)) * (1 - f.damage.engine * 0.005);
  const drag = 26 + Math.abs(f.roll) * 16 + f.flaps * 9 + (f.gear ? 5 : 0) + Math.max(0, f.pitch) * 58;
  f.speed += ((thrust - drag) * 0.42 - Math.sin(f.pitch) * 34) * dt;
  f.speed = clamp(f.speed, 12, airframe.vmax + 42);
  if (f.speed < stallSpeed) f.pitch -= dt * 0.5; // nose drops in the stall
  const turn = Math.sin(f.roll) * (46 / Math.max(38, f.speed)) * ag;
  f.heading += turn * dt;
  f.gust = sortie.wind * Math.sin(f.seconds * 0.7 + f.z * 0.004) + sortie.storm * 9 * Math.sin(f.seconds * 2.3);
  const vx = Math.sin(f.heading) * f.speed + f.gust * 0.55;
  const vz = Math.cos(f.heading) * f.speed;
  f.vsi = Math.sin(f.pitch) * f.speed * 2.1 - f.buffet * 260;
  f.x += vx * dt * 0.45; f.z += vz * dt * 0.45; f.y += f.vsi * dt * 0.016;
  f.y = Math.min(f.y, 460);
  f.fuel = Math.max(0, f.fuel - dt * (0.12 + f.throttle * 0.34));
  if (f.fuel <= 0) { f.throttle = 0; say(f, 'FUEL EXHAUSTED — GLIDE!'); }
  const ring = rings[f.ringsHit];
  if (ring && dist3(f, ring) < ring.r + 7) {
    f.ringsHit++; f.score += 320 + Math.round(Math.max(0, 120 - dist3(f, ring)));
    say(f, `RING ${f.ringsHit}/${rings.length}  +${320}`);
  }
  for (const p of parcels) {
    if (p.falling) {
      p.y -= dt * 46; p.x += vx * dt * 0.3; p.z += vz * dt * 0.3;
      if (p.y <= Math.max(2, terrainHeight(p.x, p.z))) {
        p.falling = false; p.landed = true;
        const d = Math.hypot(p.x - p.tx, p.z - p.tz);
        const pts = d < 45 ? 450 : d < 110 ? 220 : 60;
        f.score += pts; say(f, d < 45 ? `PARCEL ON THE BEACON +${pts}` : `PARCEL DOWN +${pts}`);
      }
    }
  }
  const ground = Math.max(0, terrainHeight(f.x, f.z));
  if (f.y <= ground + 3.2) {
    const rw = RUNWAYS.find(r => Math.abs(f.x - r.x) < r.width && Math.abs(f.z - r.z) < r.length / 2);
    const centreline = rw ? Math.abs(f.x - rw.x) : 999;
    const verdict = rw ? gradeLanding(f.vsi, centreline, f.speed) : { grade: ground < 1 ? 'DITCHED' : 'CRASH', points: ground < 1 ? 90 : 0 };
    f.score += verdict.points;
    if (verdict.grade === 'CRASH') { f.damage.floats = 100; f.damage.wing = 80; }
    if (verdict.grade === 'HEAVY') { f.damage.floats += 34; f.damage.tail += 18; }
    f.state = 'landed'; f.landing = verdict; f.y = ground + 3.2;
    if (f.ringsHit >= Math.min(sortie.rings, rings.length)) f.score += 500;
  }
  return f;
}
export function dropParcel(f, parcels) {
  const p = parcels.find(q => !q.falling && !q.landed);
  if (!p) return false;
  p.falling = true; p.x = f.x; p.y = f.y - 4; p.z = f.z; f.parcelsDropped++;
  return true;
}
function say(f, msg) { if (f.message !== msg) { f.message = msg; f.messageT = 2.6; } }
function dist3(f, r) { return Math.hypot(f.x - r.x, (f.y - r.y) * 1.4, f.z - r.z); }
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function headingDeg(f) { return ((f.heading * 180 / Math.PI) % 360 + 360) % 360; }
