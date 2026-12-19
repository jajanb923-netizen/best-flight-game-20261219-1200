// The aircraft itself: a built-looking mail seaplane in chase view (spinning
// prop, rivets, floats, nav lights, registration, parcel crate) and the lit
// six-gauge cockpit with yoke, MFD map and warning lamps in cockpit view.
export function drawAircraft(ctx, W, H, f, airframe, t, mode) {
  const cx = W / 2, cy = mode === 'cockpit' ? H * 0.64 : H * 0.6;
  const S = (mode === 'cockpit' ? H * 0.56 : H * 0.42) * (1 + Math.sin(t * 9) * 0.004 + f.buffet * Math.sin(t * 31) * 0.01);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-f.roll * 0.88);
  ctx.scale(1, 1 - Math.abs(f.pitch) * 0.35);
  const u = S / 100;
  // soft shadow-glow + speed streaks
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1, yy = (i - 3) * 9 * u, len = (26 + f.speed * 0.35) * u;
    ctx.beginPath(); ctx.moveTo(side * 58 * u, yy); ctx.lineTo(side * (58 * u + len), yy + 4 * u); ctx.stroke();
  }
  // main wing (high-wing mailplane) with dihedral, stripes, ailerons
  const wing = ctx.createLinearGradient(0, -16 * u, 0, 8 * u);
  wing.addColorStop(0, airframe.accent); wing.addColorStop(0.45, airframe.colour); wing.addColorStop(1, shade(airframe.colour, 0.62));
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-72 * u, -13 * u); ctx.quadraticCurveTo(-40 * u, -19 * u, 0, -17 * u);
  ctx.quadraticCurveTo(40 * u, -19 * u, 72 * u, -13 * u);
  ctx.lineTo(66 * u, -2 * u); ctx.quadraticCurveTo(0, -8 * u, -66 * u, -2 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1.4 * u; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.fillRect(-70 * u, -12.4 * u, 15 * u, 3.4 * u); ctx.fillRect(55 * u, -12.4 * u, 15 * u, 3.4 * u);
  // tailplane + fin with roundel
  ctx.fillStyle = shade(airframe.colour, 0.8);
  ctx.beginPath(); ctx.moveTo(-30 * u, 30 * u); ctx.lineTo(30 * u, 30 * u); ctx.lineTo(24 * u, 38 * u); ctx.lineTo(-24 * u, 38 * u); ctx.closePath(); ctx.fill();
  ctx.fillStyle = airframe.colour;
  ctx.beginPath(); ctx.moveTo(-4 * u, 34 * u); ctx.quadraticCurveTo(0, 8 * u, 5 * u, 6 * u);
  ctx.quadraticCurveTo(9 * u, 20 * u, 7 * u, 36 * u); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(1.5 * u, 20 * u, 4.6 * u, 0, 7); ctx.fill();
  ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(1.5 * u, 20 * u, 2.7 * u, 0, 7); ctx.fill();
  // fuselage, spine, canopy glass with pilot silhouette
  const body = ctx.createLinearGradient(-14 * u, 0, 14 * u, 0);
  body.addColorStop(0, shade(airframe.colour, 0.55)); body.addColorStop(0.38, airframe.colour);
  body.addColorStop(0.55, lighten(airframe.colour, 1.35)); body.addColorStop(1, shade(airframe.colour, 0.6));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -34 * u);
  ctx.bezierCurveTo(13 * u, -30 * u, 15 * u, -8 * u, 11 * u, 14 * u);
  ctx.bezierCurveTo(8 * u, 30 * u, 4 * u, 38 * u, 0, 40 * u);
  ctx.bezierCurveTo(-4 * u, 38 * u, -8 * u, 30 * u, -11 * u, 14 * u);
  ctx.bezierCurveTo(-15 * u, -8 * u, -13 * u, -30 * u, 0, -34 * u);
  ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.stroke();
  ctx.fillStyle = airframe.accent; ctx.fillRect(-11.5 * u, 8 * u, 23 * u, 4.6 * u);
  const glass = ctx.createLinearGradient(0, -28 * u, 0, -6 * u);
  glass.addColorStop(0, '#cfeeff'); glass.addColorStop(0.5, '#5aa7c7'); glass.addColorStop(1, '#1d4e63');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -17 * u, 8.6 * u, 12.5 * u, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22303a'; ctx.lineWidth = 1.6 * u; ctx.stroke();
  ctx.fillStyle = 'rgba(20,26,34,.85)';
  ctx.beginPath(); ctx.arc(0, -15 * u, 4.4 * u, 0, 7); ctx.fill();           // pilot head
  ctx.fillRect(-5.4 * u, -11 * u, 10.8 * u, 6 * u);                            // shoulders
  ctx.fillStyle = '#f7c548'; ctx.fillRect(-4.6 * u, -20.5 * u, 9.2 * u, 3 * u); // helmet band
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath(); ctx.ellipse(-3.4 * u, -21 * u, 2.2 * u, 5.5 * u, 0.4, 0, 7); ctx.fill();
  // engine cowling + spinning prop disc
  ctx.fillStyle = '#2b2f36';
  ctx.beginPath(); ctx.ellipse(0, -33 * u, 8.5 * u, 5.5 * u, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(0, -36 * u);
  ctx.fillStyle = `rgba(220,230,240,${0.1 + f.throttle * 0.13})`;
  ctx.beginPath(); ctx.ellipse(0, 0, 25 * u, 5.5 * u, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(240,248,255,.5)'; ctx.lineWidth = 1.6 * u;
  ctx.beginPath(); ctx.ellipse(0, 0, 25 * u, 5.5 * u, 0, 0, 7); ctx.stroke();
  const pa = t * (14 + f.throttle * 46);
  ctx.fillStyle = 'rgba(35,30,26,.88)';
  for (const off of [0, Math.PI]) {
    ctx.save(); ctx.rotate(Math.sin(pa + off) * 0.22); ctx.scale(Math.cos(pa + off), 1);
    ctx.beginPath(); ctx.ellipse(17 * u, 0, 17 * u, 2.6 * u, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#f7c548'; ctx.beginPath(); ctx.arc(0, 0, 3.4 * u, 0, 7); ctx.fill();
  ctx.restore();
  // floats, struts, parcel crate, registration, rivets
  ctx.strokeStyle = '#3a4149'; ctx.lineWidth = 2.2 * u;
  for (const side of [-1, 1]) {
    line(ctx, side * 7 * u, 12 * u, side * 17 * u, 30 * u);
    line(ctx, side * 7 * u, -4 * u, side * 17 * u, 26 * u);
    const fl = ctx.createLinearGradient(0, 28 * u, 0, 40 * u);
    fl.addColorStop(0, lighten(airframe.colour, 1.2)); fl.addColorStop(1, shade(airframe.colour, 0.5));
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.moveTo(side * 10 * u, 33 * u); ctx.quadraticCurveTo(side * 17 * u, 27 * u, side * 24 * u, 33 * u);
    ctx.quadraticCurveTo(side * 24 * u, 40 * u, side * 17 * u, 41 * u);
    ctx.quadraticCurveTo(side * 10 * u, 40 * u, side * 10 * u, 33 * u); ctx.fill();
    ctx.fillStyle = airframe.accent; ctx.fillRect(side * 11 * u, 34.6 * u, side * 12 * u, 2 * u);
  }
  ctx.fillStyle = '#c98a4b'; ctx.fillRect(-6 * u, 15 * u, 12 * u, 8 * u);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.2 * u; ctx.strokeRect(-6 * u, 15 * u, 12 * u, 8 * u);
  ctx.fillStyle = '#ffffff'; ctx.font = `bold ${5.2 * u}px system-ui`; ctx.textAlign = 'center';
  ctx.fillText('EMBER POST', 0, 20.6 * u);
  ctx.font = `bold ${4.6 * u}px system-ui`; ctx.fillText('PK-ETP', 0, 30 * u);
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-9.5 * u, (-4 + i * 4.4) * u, 0.55 * u, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(9.5 * u, (-4 + i * 4.4) * u, 0.55 * u, 0, 7); ctx.fill(); }
  // nav + strobe lights
  glow(ctx, -71 * u, -9 * u, '#ff4040', 3.4 * u);
  glow(ctx, 71 * u, -9 * u, '#40ff70', 3.4 * u);
  if (Math.sin(t * 6) > 0.86) glow(ctx, 0, 40 * u, '#ffffff', 5 * u);
  if (f.damage.engine > 25) { // smoke trail when hurt
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = `rgba(60,60,66,${0.3 - i * 0.04})`;
      ctx.beginPath(); ctx.arc(Math.sin(t * 3 + i) * 4 * u, (-38 - i * 9) * u, (4 + i * 2.4) * u, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
export function drawCockpitPanel(ctx, W, H, f, airframe, heading, t) {
  const ph = H * 0.205, py = H - ph;
  const panel = ctx.createLinearGradient(0, py, 0, H);
  panel.addColorStop(0, '#232a33'); panel.addColorStop(0.12, '#161c23'); panel.addColorStop(1, '#0b0f14');
  ctx.fillStyle = panel;
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, py + 26);
  ctx.quadraticCurveTo(W / 2, py - 30, W, py + 26); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, py + 26); ctx.quadraticCurveTo(W / 2, py - 30, W, py + 26); ctx.stroke();
  const gauges = [
    ['SPD kt', f.speed, 0, 160, '#4cc9f0'], ['ALT ft', f.y * 11, 0, 5000, '#ffd166'],
    ['HDG °', heading, 0, 360, '#80ed99'], ['VSI', f.vsi, -900, 900, '#f4a261'],
    ['FUEL', f.fuel, 0, airframe.tank, f.fuel < 18 ? '#ff4040' : '#e9c46a'],
    ['RPM', f.throttle * 24, 0, 26, '#ff70a6'],
  ];
  const gw = Math.min(118, W / 9.4), startX = W / 2 - gw * 3.55;
  gauges.forEach(([label, value, lo, hi, colour], i) => {
    const gx = startX + i * gw * 1.06 + gw / 2, gy = py + ph * 0.52, r = gw * 0.42;
    ctx.fillStyle = '#0d141b'; ctx.beginPath(); ctx.arc(gx, gy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3d4a58'; ctx.lineWidth = 3; ctx.stroke();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI * 0.75 + k / 10 * Math.PI * 1.5;
      ctx.strokeStyle = k % 5 === 0 ? '#ffffff' : 'rgba(255,255,255,.45)'; ctx.lineWidth = k % 5 === 0 ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * r * 0.78, gy + Math.sin(a) * r * 0.78);
      ctx.lineTo(gx + Math.cos(a) * r * 0.92, gy + Math.sin(a) * r * 0.92); ctx.stroke();
    }
    const frac = Math.max(0, Math.min(1, (value - lo) / (hi - lo)));
    const a = Math.PI * 0.75 + frac * Math.PI * 1.5;
    ctx.strokeStyle = colour; ctx.lineWidth = 3.4; ctx.shadowColor = colour; ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(a) * r * 0.8, gy + Math.sin(a) * r * 0.8); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(gx, gy, 4, 0, 7); ctx.fill();
    ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#cfe3f5';
    ctx.fillText(label, gx, gy + r * 0.62);
    ctx.font = 'bold 14px system-ui'; ctx.fillStyle = colour;
    ctx.fillText(String(Math.round(value)), gx, gy + r * 0.34);
  });
  // MFD moving map (left) + warning lamps + yoke (centre-low)
  const mx = W * 0.035, my = py + ph * 0.16, mw = W * 0.105, mh = ph * 0.68;
  ctx.fillStyle = '#06222e'; roundRect(ctx, mx, my, mw, mh, 8); ctx.fill();
  ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 2; roundRect(ctx, mx, my, mw, mh, 8); ctx.stroke();
  ctx.fillStyle = '#2a9d8f'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('MFD · ARCHIPELAGO', mx + 7, my + 14);
  for (let i = 0; i < 7; i++) {
    const ix = mx + mw * (0.18 + (i * 37 % 70) / 100), iy = my + mh * (0.85 - i * 0.11);
    ctx.fillStyle = '#57cc99'; ctx.beginPath(); ctx.ellipse(ix, iy, 9, 5.5, i, 0, 7); ctx.fill();
  }
  const px = mx + mw / 2, pyy = my + mh * 0.55;
  ctx.save(); ctx.translate(px, pyy); ctx.rotate(f.heading);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  const lamps = [['STALL', f.buffet > 0.25, '#ff4040'], ['FUEL', f.fuel < 18, '#ffb703'],
    ['GEAR', f.gear, '#40ff70'], ['FLAP', f.flaps > 0, '#4cc9f0']];
  lamps.forEach(([label, on, colour], i) => {
    const lx = W * 0.895 + (i % 2) * 62, ly = py + ph * 0.3 + Math.floor(i / 2) * 34;
    ctx.fillStyle = on ? colour : '#26313d'; roundRect(ctx, lx, ly, 54, 24, 5); ctx.fill();
    ctx.fillStyle = on ? '#10151c' : '#5b6b7a'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(label, lx + 27, ly + 16);
  });
  ctx.save(); ctx.translate(W / 2, H - 8); ctx.rotate(-f.roll * 0.7);
  ctx.strokeStyle = '#0a0d11'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(0, 26, 54, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = '#39434f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 26, 54, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.fillStyle = '#1b222c'; roundRect(ctx, -17, -34, 34, 22, 6); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('ETP', 0, -19);
  ctx.restore();
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function glow(ctx, x, y, colour, r) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, colour); g.addColorStop(1, colour + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function shade(hex, f) { return mix(hex, f); }
function lighten(hex, f) { return mix(hex, f); }
function mix(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
