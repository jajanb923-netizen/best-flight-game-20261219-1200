// The Ember Tide archipelago: seven volcanic islands, two runways, harbours,
// lighthouses and the ring course, all placed by a seeded generator so every
// pilot flies the same world. Heights are analytic — no assets, no network.
export const ISLANDS = [
  { name: 'Ember Cay', x: 0, z: 0, r: 150, h: 46, hue: 0 },
  { name: 'Tern Island', x: 340, z: 420, r: 120, h: 34, hue: 1 },
  { name: 'Saltspire', x: -420, z: 560, r: 105, h: 78, hue: 2 },
  { name: 'Gannet Rock', x: 180, z: 980, r: 130, h: 52, hue: 1 },
  { name: 'Vermilion Atoll', x: -260, z: 1320, r: 165, h: 26, hue: 3 },
  { name: 'Cinder Peak', x: 520, z: 1500, r: 150, h: 96, hue: 2 },
  { name: 'Lantern Isle', x: -80, z: 1900, r: 140, h: 44, hue: 0 },
  { name: 'Far Shoal', x: 760, z: 820, r: 90, h: 22, hue: 3 },
  { name: 'West Reef', x: -780, z: 1080, r: 100, h: 30, hue: 1 },
];
export const RUNWAYS = [
  { name: 'Ember Cay RWY 18', x: 0, z: -40, heading: 0, length: 260, width: 26, elev: 6 },
  { name: 'Lantern Isle RWY 36', x: -80, z: 1860, heading: 0, length: 240, width: 24, elev: 6 },
];
export const HARBOURS = [
  { name: 'Ember Harbour', x: 95, z: 70 }, { name: 'Tern Quay', x: 300, z: 360 },
  { name: 'Lantern Port', x: -20, z: 1960 }, { name: 'Gannet Anchorage', x: 250, z: 930 },
];
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function terrainHeight(x, z) {
  let h = -7;
  for (const isl of ISLANDS) {
    const dx = x - isl.x, dz = z - isl.z;
    const d2 = (dx * dx + dz * dz) / (isl.r * isl.r);
    if (d2 < 4) {
      const cone = Math.exp(-d2 * 1.55);
      const ridge = 1 + 0.22 * Math.sin(Math.atan2(dz, dx) * 5 + isl.hue * 2.1) * Math.exp(-d2);
      h += isl.h * cone * ridge;
      h += 3.2 * Math.sin(x * 0.045 + isl.hue) * Math.cos(z * 0.05) * cone;
    }
  }
  for (const rw of RUNWAYS) { // flatten the strip and its apron
    const dx = Math.abs(x - rw.x), dz = Math.abs(z - rw.z);
    if (dx < 70 && dz < rw.length * 0.72) {
      const t = Math.max(0, 1 - Math.max(dx / 70, dz / (rw.length * 0.72)));
      h = h * (1 - t * t) + rw.elev * t * t;
    }
  }
  return h;
}
export function ringCourse(sortie) {
  const base = [
    [60, 92, 260], [210, 118, 470], [40, 138, 700], [-210, 122, 900],
    [-120, 104, 1160], [130, 128, 1380], [330, 150, 1600], [60, 112, 1760],
  ];
  return base.map(([x, y, z], i) => ({
    x: x + Math.sin(sortie * 2.3 + i) * 26, y: y + (sortie % 3) * 9, z,
    r: 30 - Math.min(10, sortie), id: i + 1,
  }));
}
export function scatterProps() {
  const rnd = seededRandom(20261219);
  const props = [];
  for (const isl of ISLANDS) {
    for (let i = 0; i < 150; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * isl.r * 1.05;
      const x = isl.x + Math.cos(a) * d, z = isl.z + Math.sin(a) * d;
      const h = terrainHeight(x, z);
      if (h < 2.5) continue;
      const nearRunway = RUNWAYS.some(rw => Math.abs(x - rw.x) < 42 && Math.abs(z - rw.z) < rw.length * 0.62);
      if (nearRunway) continue;
      const kind = h > isl.h * 0.62 ? 'pine' : (rnd() < 0.16 ? 'house' : (rnd() < 0.5 ? 'palm' : 'pine'));
      props.push({ kind, x, z, h, s: 0.7 + rnd() * 0.9, tone: rnd() });
    }
    props.push({ kind: 'lighthouse', x: isl.x + isl.r * 0.72, z: isl.z - isl.r * 0.35,
      h: Math.max(3, terrainHeight(isl.x + isl.r * 0.72, isl.z - isl.r * 0.35)), s: 1.5, tone: isl.hue / 4 });
  }
  for (const hb of HARBOURS) for (let i = 0; i < 9; i++) {
    props.push({ kind: 'boat', x: hb.x + (rnd() - 0.5) * 130, z: hb.z + (rnd() - 0.5) * 130,
      h: 0, s: 0.8 + rnd(), tone: rnd(), rot: rnd() * 6.28 });
  }
  return props;
}
export const CLOUDS = (() => {
  const rnd = seededRandom(777); const out = [];
  for (let i = 0; i < 90; i++) out.push({
    x: (rnd() - 0.5) * 2600, y: 190 + rnd() * 150, z: rnd() * 2600 - 300,
    s: 60 + rnd() * 150, tone: rnd(),
  });
  return out;
})();
export const BIRDS = (() => {
  const rnd = seededRandom(4242); const out = [];
  for (let i = 0; i < 42; i++) out.push({
    x: (rnd() - 0.5) * 900, y: 70 + rnd() * 90, z: rnd() * 2000,
    phase: rnd() * 6.28, s: 0.7 + rnd() * 0.8,
  });
  return out;
})();
