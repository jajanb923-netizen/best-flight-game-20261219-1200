// Painter's-algorithm 3D on Canvas2D: golden-hour sky, sun glitter ocean,
// height-shaded volcanic islands, harbours, boats, palms, lighthouses with
// sweeping beams, clouds, birds, rain and the glowing ring course.
import { terrainHeight, RUNWAYS, CLOUDS, BIRDS, ISLANDS } from './world-archipelago.js';
export function makeCamera(f, mode) {
  const back = mode === 'cockpit' ? 2 : 34, up = mode === 'cockpit' ? 2.2 : 11;
  return {
    x: f.x - Math.sin(f.heading) * back, y: f.y + up, z: f.z - Math.cos(f.heading) * back,
    heading: f.heading, pitch: f.pitch * 0.55 - 0.045, roll: f.roll * 0.42,
  };
}
export function project(cam, W, H, x, y, z) {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const sh = Math.sin(cam.heading), ch = Math.cos(cam.heading);
  let rx = dx * ch - dz * sh, rz = dx * sh + dz * ch;
  const sp = Math.sin(-cam.pitch), cp = Math.cos(-cam.pitch);
  let ry = dy * cp - rz * sp; rz = dy * sp + rz * cp;
  if (rz < 2) return null;
  const focal = H * 1.12;
  let sx = W / 2 + (rx / rz) * focal, sy = H / 2 - (ry / rz) * focal;
  const cr = Math.cos(cam.roll), sr = Math.sin(cam.roll);
  const ox = sx - W / 2, oy = sy - H / 2;
  return { x: W / 2 + ox * cr - oy * sr, y: H / 2 + ox * sr + oy * cr, d: rz, s: focal / rz };
}
function skyPalette(tod, storm) {
  if (storm) return ['#2c3e50', '#5d6d7e', '#a8b6bf', '#f5d6a0'];
  if (tod > 0.85) return ['#060b26', '#12224d', '#27406e', '#8fb7ff'];       // night
  if (tod > 0.62) return ['#2b2a5e', '#7a3b69', '#e06c4f', '#ffd9a0'];       // dusk
  if (tod < 0.4) return ['#274b8f', '#5d8fc9', '#f2a65a', '#ffe3ae'];        // dawn gold
  return ['#1d5fae', '#4f9fd8', '#a8d8ea', '#fff3c4'];                       // day
}
export function drawSky(ctx, W, H, tod, storm, t, heading) {
  const [top, mid, low, glow] = skyPalette(tod, storm);
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.72);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sunA = (tod * 2.4 - 0.5) - heading;
  const sx = W / 2 + Math.sin(sunA) * W * 0.42, sy = H * (0.16 + tod * 0.34);
  const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, H * 0.55);
  sg.addColorStop(0, glow + 'ee'); sg.addColorStop(0.12, glow + '88'); sg.addColorStop(1, glow + '00');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = tod > 0.85 ? '#eef3ff' : '#fff7dd';
  ctx.beginPath(); ctx.arc(sx, sy, tod > 0.85 ? 17 : 30, 0, 7); ctx.fill();
  if (tod > 0.85) { // stars + aurora ribbons
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 130; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % (H * 0.45);
      ctx.globalAlpha = 0.35 + ((i * 37) % 10) / 16; ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    for (let band = 0; band < 3; band++) {
      ctx.strokeStyle = ['rgba(64,255,170,.34)', 'rgba(80,200,255,.26)', 'rgba(190,120,255,.2)'][band];
      ctx.lineWidth = 16 - band * 4; ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const y = H * 0.1 + band * 26 + Math.sin(x * 0.008 + t * 0.4 + band) * 22;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  return { sunX: sx, sunY: sy };
}
function terrainColour(h, slope, tod, storm) {
  const dark = storm ? 0.72 : tod > 0.85 ? 0.34 : tod > 0.62 ? 0.78 : 1;
  let rgb;
  if (h < 0.6) rgb = [38, 110, 140];
  else if (h < 3.4) rgb = [232, 201, 138];
  else if (h < 15) rgb = [86, 158, 74];
  else if (h < 34) rgb = [46, 112, 58];
  else if (h < 58) rgb = [104, 92, 78];
  else if (h < 82) rgb = [128, 112, 104];
  else rgb = [238, 240, 244];
  const shade = Math.max(0.55, Math.min(1.22, 1 - slope * 0.55)) * dark;
  const warm = tod < 0.45 || tod > 0.6 ? 14 : 0;
  return `rgb(${Math.min(255, rgb[0] * shade + warm)},${rgb[1] * shade},${rgb[2] * shade})`;
}
export function drawTerrain(ctx, W, H, cam, tod, storm, t) {
  const rows = [];
  for (let i = 0; i < 54; i++) rows.push(6 + Math.pow(i / 53, 1.8) * 2500);
  const cols = 49, span = 2700;
  const sh = Math.sin(cam.heading), ch = Math.cos(cam.heading);
  const grid = rows.map(fwd => {
    const row = [];
    for (let j = 0; j < cols; j++) {
      const lat = (j / (cols - 1) - 0.5) * span * (0.3 + fwd / 750);
      const x = cam.x + sh * fwd + ch * lat, z = cam.z + ch * fwd - sh * lat;
      const h = terrainHeight(x, z);
      row.push({ x, z, h, p: project(cam, W, H, x, Math.max(h, 0), z) });
    }
    return row;
  });
  for (let i = rows.length - 2; i >= 0; i--) {
    for (let j = 0; j < cols - 1; j++) {
      const a = grid[i][j], b = grid[i][j + 1], c = grid[i + 1][j + 1], d = grid[i + 1][j];
      if (!a.p || !b.p || !c.p || !d.p) continue;
      const h = (a.h + b.h + c.h + d.h) / 4;
      const slope = Math.abs(c.h - a.h) / Math.max(8, rows[i + 1] - rows[i]);
      ctx.fillStyle = terrainColour(h, slope, tod, storm);
      ctx.beginPath();
      ctx.moveTo(a.p.x, a.p.y); ctx.lineTo(b.p.x, b.p.y); ctx.lineTo(c.p.x, c.p.y); ctx.lineTo(d.p.x, d.p.y);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.6; ctx.stroke();
      if (h < 0.6 && ((i * 7 + j * 13) % 5 === 0)) { // sun glitter on the sea
        ctx.strokeStyle = tod > 0.85 ? 'rgba(160,200,255,.5)' : 'rgba(255,214,140,.55)';
        ctx.lineWidth = Math.max(1, a.p.s * 0.5);
        const gx = (a.p.x + c.p.x) / 2, gy = (a.p.y + c.p.y) / 2, gw = Math.abs(b.p.x - a.p.x) * 0.4;
        ctx.beginPath(); ctx.moveTo(gx - gw, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
      }
    }
  }
}
export function drawRunways(ctx, W, H, cam, tod) {
  for (const rw of RUNWAYS) {
    const hw = rw.width / 2, hl = rw.length / 2;
    const corners = [[-hw, -hl], [hw, -hl], [hw, hl], [-hw, hl]]
      .map(([dx, dz]) => project(cam, W, H, rw.x + dx, rw.elev + 0.4, rw.z + dz));
    if (corners.some(c => !c)) continue;
    ctx.fillStyle = '#33383f'; poly(ctx, corners);
    ctx.strokeStyle = '#f5f5f0'; ctx.lineWidth = Math.max(1, corners[0].s * 0.7); polyStroke(ctx, corners);
    for (let i = -5; i <= 5; i++) { // centreline dashes + threshold bars
      const a = project(cam, W, H, rw.x, rw.elev + 0.6, rw.z + i * hl / 5.6);
      const b = project(cam, W, H, rw.x, rw.elev + 0.6, rw.z + i * hl / 5.6 + 9);
      if (a && b) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, a.s * 1.1); line(ctx, a, b); }
    }
    for (let i = 0; i < 8; i++) { // edge + PAPI lights
      const z = rw.z - hl + i * (rw.length / 7);
      for (const side of [-1, 1]) {
        const p = project(cam, W, H, rw.x + side * (hw + 3), rw.elev + 1.4, z);
        if (p) glowDot(ctx, p, tod > 0.6 ? '#ffd166' : '#fff2b0', Math.max(1.6, p.s * 1.5));
      }
    }
    for (let i = 0; i < 4; i++) {
      const p = project(cam, W, H, rw.x - hw - 9 - i * 5, rw.elev + 1.6, rw.z - hl + 34);
      if (p) glowDot(ctx, p, i < 2 ? '#ff4040' : '#ffffff', Math.max(2, p.s * 1.9));
    }
    const label = project(cam, W, H, rw.x, rw.elev + 16, rw.z - hl);
    if (label && label.d < 900) {
      ctx.font = `bold ${Math.max(11, Math.min(22, label.s * 7))}px system-ui`;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 3;
      ctx.textAlign = 'center'; ctx.strokeText(rw.name, label.x, label.y); ctx.fillText(rw.name, label.x, label.y);
    }
  }
}
export function drawRings(ctx, W, H, cam, rings, nextIndex, t) {
  rings.forEach((ring, i) => {
    const c = project(cam, W, H, ring.x, ring.y, ring.z);
    if (!c || c.d > 1700) return;
    const done = i < nextIndex, next = i === nextIndex;
    if (done && (i < nextIndex - 1 || nextIndex >= rings.length || c.d < 190)) return;
    const r = ring.r * c.s;
    if (next) { // beacon pillar so the goal reads at thumbnail size
      const top = project(cam, W, H, ring.x, ring.y + 150, ring.z);
      const bot = project(cam, W, H, ring.x, 0, ring.z);
      if (top && bot) {
        const g = ctx.createLinearGradient(0, top.y, 0, bot.y);
        g.addColorStop(0, 'rgba(255,209,102,0)'); g.addColorStop(0.5, 'rgba(255,209,102,.34)'); g.addColorStop(1, 'rgba(255,209,102,0)');
        ctx.fillStyle = g; ctx.fillRect(c.x - Math.max(3, r * 0.16), top.y, Math.max(6, r * 0.32), bot.y - top.y);
      }
    }
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, 0.94);
    ctx.lineWidth = Math.max(2.5, r * 0.13);
    ctx.strokeStyle = done ? 'rgba(120,255,170,.5)' : next ? '#ffd166' : 'rgba(140,220,255,.75)';
    ctx.shadowColor = next ? '#ffb703' : '#4cc9f0'; ctx.shadowBlur = next ? 26 : 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0; ctx.lineWidth = Math.max(1, r * 0.045); ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, 7); ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2 + t * (next ? 1.4 : 0.3);
      glowDot(ctx, { x: Math.cos(a) * r, y: Math.sin(a) * r }, next ? '#fff3b0' : '#bde0fe', Math.max(1.6, r * 0.07));
    }
    ctx.restore();
    if (next) {
      ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 4;
      const label = `RING ${ring.id} · ${Math.round(c.d)}m`;
      ctx.strokeText(label, c.x, c.y - r - 12); ctx.fillText(label, c.x, c.y - r - 12);
    }
  });
}
export function drawProps(ctx, W, H, cam, props, tod, t) {
  const visible = [];
  for (const p of props) {
    const pr = project(cam, W, H, p.x, p.h, p.z);
    if (pr && pr.d < 1250 && pr.x > -80 && pr.x < W + 80) visible.push({ p, pr });
  }
  visible.sort((a, b) => b.pr.d - a.pr.d);
  for (const { p, pr } of visible) {
    const s = pr.s * p.s;
    if (s < 0.35) continue;
    if (p.kind === 'palm' || p.kind === 'pine') {
      ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = Math.max(1, s * 0.55);
      line(ctx, pr, { x: pr.x, y: pr.y - s * 6 });
      ctx.fillStyle = p.kind === 'palm' ? '#2e9e5b' : '#1f6b3a';
      if (p.kind === 'palm') {
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * 6.28 + p.tone * 3;
          ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = Math.max(1, s * 0.5);
          ctx.beginPath(); ctx.moveTo(pr.x, pr.y - s * 6);
          ctx.quadraticCurveTo(pr.x + Math.cos(a) * s * 4, pr.y - s * 8.4, pr.x + Math.cos(a) * s * 5.6, pr.y - s * 5.6);
          ctx.stroke();
        }
      } else {
        for (let k = 0; k < 3; k++) {
          const wdt = s * (4.4 - k * 1.1), y0 = pr.y - s * (3.4 + k * 2.4);
          ctx.beginPath(); ctx.moveTo(pr.x - wdt, y0); ctx.lineTo(pr.x + wdt, y0); ctx.lineTo(pr.x, y0 - s * 3.6); ctx.closePath(); ctx.fill();
        }
      }
    } else if (p.kind === 'house') {
      const wdt = s * 7, hgt = s * 4.6;
      ctx.fillStyle = ['#f2e8cf', '#e8b4a0', '#a8dadc', '#f4d58d'][Math.floor(p.tone * 4) % 4];
      ctx.fillRect(pr.x - wdt / 2, pr.y - hgt, wdt, hgt);
      ctx.fillStyle = '#9d3b2e';
      ctx.beginPath(); ctx.moveTo(pr.x - wdt * 0.62, pr.y - hgt); ctx.lineTo(pr.x + wdt * 0.62, pr.y - hgt);
      ctx.lineTo(pr.x, pr.y - hgt - s * 3); ctx.closePath(); ctx.fill();
      if (tod > 0.55) glowDot(ctx, { x: pr.x, y: pr.y - hgt * 0.5 }, '#ffd166', Math.max(1.4, s * 0.9));
    } else if (p.kind === 'lighthouse') {
      const hgt = s * 17;
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = k % 2 ? '#e63946' : '#f8f9fa';
        ctx.fillRect(pr.x - s * 1.7 + k * s * 0.12, pr.y - hgt * (k + 1) / 5, s * (3.4 - k * 0.24), hgt / 5);
      }
      glowDot(ctx, { x: pr.x, y: pr.y - hgt - s }, '#ffe66d', Math.max(2.4, s * 1.8));
      if (tod > 0.5) {
        const a = t * 0.7 + p.tone * 9;
        ctx.fillStyle = 'rgba(255,230,140,.16)';
        ctx.beginPath(); ctx.moveTo(pr.x, pr.y - hgt - s);
        ctx.lineTo(pr.x + Math.cos(a) * s * 46, pr.y - hgt + Math.sin(a) * s * 9);
        ctx.lineTo(pr.x + Math.cos(a + 0.14) * s * 46, pr.y - hgt + Math.sin(a + 0.14) * s * 9);
        ctx.closePath(); ctx.fill();
      }
    } else if (p.kind === 'boat') {
      const wdt = s * 8;
      ctx.fillStyle = '#7a4a2b';
      ctx.beginPath(); ctx.moveTo(pr.x - wdt / 2, pr.y); ctx.lineTo(pr.x + wdt / 2, pr.y);
      ctx.lineTo(pr.x + wdt * 0.34, pr.y + s * 1.7); ctx.lineTo(pr.x - wdt * 0.34, pr.y + s * 1.7); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = Math.max(1, s * 0.4);
      line(ctx, pr, { x: pr.x, y: pr.y - s * 7.5 });
      ctx.fillStyle = 'rgba(248,249,250,.94)';
      ctx.beginPath(); ctx.moveTo(pr.x, pr.y - s * 7.5); ctx.lineTo(pr.x + s * 4.4, pr.y - s * 0.6);
      ctx.lineTo(pr.x, pr.y - s * 0.6); ctx.closePath(); ctx.fill();
    }
  }
}
export function drawCloudsAndBirds(ctx, W, H, cam, tod, storm, t) {
  const sorted = CLOUDS.map(c => ({ c, p: project(cam, W, H, c.x, c.y, c.z) }))
    .filter(o => o.p && o.p.d > 300 && o.p.d < 2400).sort((a, b) => b.p.d - a.p.d);
  for (const { c, p } of sorted) {
    const s = c.s * p.s * 0.3;
    if (s < 6) continue;
    const base = storm ? 'rgba(70,82,96,' : tod > 0.85 ? 'rgba(40,55,95,' : tod > 0.6 ? 'rgba(255,170,140,' : 'rgba(255,250,240,';
    for (let k = 0; k < 5; k++) {
      const ox = (k - 2) * s * 0.52, oy = Math.sin(k * 2.1 + c.tone * 7) * s * 0.13;
      const g = ctx.createRadialGradient(p.x + ox, p.y + oy - s * 0.1, 2, p.x + ox, p.y + oy, s * 0.62);
      g.addColorStop(0, base + '0.78)'); g.addColorStop(0.7, base + '0.42)'); g.addColorStop(1, base + '0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(p.x + ox, p.y + oy, s * 0.62, s * 0.3, 0, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = tod > 0.85 ? 'rgba(200,220,255,.8)' : 'rgba(30,40,60,.75)';
  ctx.lineWidth = 2;
  for (const b of BIRDS) {
    const bx = b.x + Math.sin(t * 0.24 + b.phase) * 46, bz = b.z + Math.cos(t * 0.19 + b.phase) * 46;
    const p = project(cam, W, H, bx, b.y + Math.sin(t + b.phase) * 3, bz);
    if (!p || p.d > 700) continue;
    const flap = Math.sin(t * 7 + b.phase * 5) * 5 * b.s, wdt = Math.max(4, p.s * 3.4 * b.s);
    ctx.beginPath();
    ctx.moveTo(p.x - wdt, p.y + flap); ctx.quadraticCurveTo(p.x, p.y - 3, p.x, p.y);
    ctx.quadraticCurveTo(p.x, p.y - 3, p.x + wdt, p.y + flap); ctx.stroke();
  }
  if (storm) { // rain streaks + occasional lightning wash
    ctx.strokeStyle = 'rgba(190,215,240,.4)'; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let i = 0; i < 150; i++) {
      const x = (i * 137.5 + t * 640) % W, y = (i * 89.3 + t * 980) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
    if (Math.sin(t * 0.9) > 0.985) { ctx.fillStyle = 'rgba(220,235,255,.28)'; ctx.fillRect(0, 0, W, H); }
  }
}
export function drawParcels(ctx, W, H, cam, parcels) {
  for (const p of parcels) {
    const target = project(cam, W, H, p.tx, 4, p.tz);
    if (target && !p.landed) {
      glowDot(ctx, target, '#ff70a6', Math.max(3, target.s * 3));
      ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#ff70a6';
      ctx.fillText('▼ DROP', target.x, target.y - 16);
    }
    if (p.falling) {
      const pr = project(cam, W, H, p.x, p.y, p.z);
      if (pr) {
        const s = Math.max(3, pr.s * 3.4);
        ctx.fillStyle = '#c98a4b'; ctx.fillRect(pr.x - s / 2, pr.y, s, s * 0.8);
        ctx.fillStyle = 'rgba(255,112,166,.92)';
        ctx.beginPath(); ctx.arc(pr.x, pr.y, s * 1.15, Math.PI, 0); ctx.fill();
      }
    }
  }
}
export function islandLabels(ctx, W, H, cam) {
  ctx.font = '600 12px system-ui'; ctx.textAlign = 'center';
  for (const isl of ISLANDS) {
    const p = project(cam, W, H, isl.x, isl.h + 26, isl.z);
    if (p && p.d > 260 && p.d < 1500) {
      ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3;
      ctx.strokeText(isl.name.toUpperCase(), p.x, p.y); ctx.fillText(isl.name.toUpperCase(), p.x, p.y);
    }
  }
}
function poly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); }
function polyStroke(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke(); }
function line(ctx, a, b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
export function glowDot(ctx, p, colour, r) {
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.2);
  g.addColorStop(0, colour); g.addColorStop(0.35, colour + 'cc'); g.addColorStop(1, colour + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, r * 0.42), 0, 7); ctx.fill();
}
