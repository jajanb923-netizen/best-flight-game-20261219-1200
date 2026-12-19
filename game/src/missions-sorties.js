// Eight sorties, three airframes, refits and medals: the career that turns
// free flight into decisions — fuel, damage, weather and graded landings.
export const AIRFRAMES = [
  { name: 'Tern-2 Mailplane', vmax: 118, stall: 34, agility: 1.0, tank: 100, colour: '#e4572e', accent: '#f7c548' },
  { name: 'Gannet Amphibian', vmax: 104, stall: 30, agility: 0.86, tank: 130, colour: '#177e89', accent: '#f2e8cf' },
  { name: 'Vermilion Racer', vmax: 148, stall: 44, agility: 1.22, tank: 82, colour: '#8c2f39', accent: '#ffd166' },
];
export const SORTIES = [
  { name: '1 · Dawn Mail Run', brief: 'Thread 8 rings to Lantern Isle, land on RWY 36.', rings: 8, parcels: 0, wind: 4, storm: 0, tod: 0.32, par: 240 },
  { name: '2 · Harbour Parcels', brief: 'Drop 3 parcels on the harbour beacons (SPACE), then land.', rings: 5, parcels: 3, wind: 7, storm: 0, tod: 0.45, par: 300 },
  { name: '3 · Saltspire Slalom', brief: 'Tight rings around the spire. Watch the crosswind.', rings: 8, parcels: 0, wind: 13, storm: 0, tod: 0.55, par: 230 },
  { name: '4 · Storm Front', brief: 'Squall line over Gannet Rock. Divert or push — your call.', rings: 7, parcels: 1, wind: 22, storm: 1, tod: 0.68, par: 280 },
  { name: '5 · Night Lanterns', brief: 'Fly the beacon chain by lamplight. PAPI is your friend.', rings: 8, parcels: 0, wind: 6, storm: 0, tod: 0.92, par: 260 },
  { name: '6 · Low Fuel Ferry', brief: 'Half tanks. Throttle discipline or a swim home.', rings: 6, parcels: 2, wind: 9, storm: 0, tod: 0.5, par: 250, fuel: 46 },
  { name: '7 · Cinder Rescue', brief: 'Rough air off the peak; drop the rescue kit on the flare.', rings: 7, parcels: 1, wind: 17, storm: 1, tod: 0.6, par: 270 },
  { name: '8 · Ember Grand Tour', brief: 'Every island, every ring, one graded landing. For the cup.', rings: 8, parcels: 3, wind: 11, storm: 0, tod: 0.38, par: 340 },
];
export const REFITS = ['Long-range tanks', 'Storm shutters', 'Feathering prop', 'Cargo rails', 'Reinforced floats', 'Glass MFD'];
export function gradeLanding(vsi, centreline, speed) {
  const sink = Math.abs(vsi);
  if (sink < 140 && centreline < 7 && speed < 62) return { grade: 'GREASED', points: 600 };
  if (sink < 260 && centreline < 13 && speed < 78) return { grade: 'FIRM', points: 380 };
  if (sink < 430 && centreline < 22) return { grade: 'HEAVY', points: 180 };
  return { grade: 'CRASH', points: 0 };
}
export function medalFor(score, par, seconds) {
  if (score >= 4200 && seconds <= par) return '★ GOLD POSTMASTER';
  if (score >= 3000) return '★ SILVER COURIER';
  if (score >= 1800) return '★ BRONZE FLYER';
  return 'SORTIE LOGGED';
}
export function loadCareer() {
  try { return JSON.parse(localStorage.getItem('ember-tide-career') || '{"done":[],"best":0,"refits":[]}'); }
  catch { return { done: [], best: 0, refits: [] }; }
}
export function saveCareer(career, sortie, score) {
  if (!career.done.includes(sortie)) career.done.push(sortie);
  career.best = Math.max(career.best, score);
  career.refits = REFITS.slice(0, Math.min(REFITS.length, career.done.length));
  try { localStorage.setItem('ember-tide-career', JSON.stringify(career)); } catch { /* private mode */ }
  return career;
}
