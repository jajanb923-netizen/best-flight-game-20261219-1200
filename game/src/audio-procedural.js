// Procedural sound: radial engine, wind rush, ring chime, parcel thump,
// stall horn and a soft marimba motif. WebAudio only, starts on first input.
let ctx = null, engineOsc = null, engineGain = null, windGain = null, muted = false;
export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth';
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    engineOsc.connect(filt).connect(engineGain).connect(ctx.destination); engineOsc.start();
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    noise.connect(nf).connect(windGain).connect(ctx.destination); noise.start();
  } catch { ctx = null; }
}
export function updateAudio(throttle, speed, buffet) {
  if (!ctx || muted) return;
  engineOsc.frequency.value = 52 + throttle * 88;
  engineGain.gain.value = 0.028 + throttle * 0.05;
  windGain.gain.value = Math.min(0.09, speed / 1600) + buffet * 0.05;
}
export function chime(freq = 880, dur = 0.35, type = 'sine', vol = 0.12) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export function toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = 0; return muted; }
