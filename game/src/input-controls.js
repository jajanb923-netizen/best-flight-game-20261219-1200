// Keyboard + mouse controls: W/S throttle, A/D or arrows bank & pitch,
// mouse steers toward the cursor, SPACE drops a parcel, F/G/C/P/R/M toggles.
export function createInput(canvas, hooks) {
  const keys = new Set(); let mouseX = 0, mouseY = 0, mouseActive = false;
  addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) hooks.onKey(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    mouseActive = true;
  });
  canvas.addEventListener('mousedown', () => hooks.onKey('MouseDown'));
  return {
    read() {
      let bank = 0, pitch = 0, throttle = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) bank -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) bank += 1;
      if (keys.has('ArrowUp')) pitch -= 1;
      if (keys.has('ArrowDown')) pitch += 1;
      if (keys.has('KeyW')) throttle += 1;
      if (keys.has('KeyS')) throttle -= 1;
      if (mouseActive && bank === 0 && Math.abs(mouseX) > 0.14) bank = Math.max(-1, Math.min(1, mouseX * 1.5));
      if (mouseActive && pitch === 0 && Math.abs(mouseY) > 0.18) pitch = Math.max(-1, Math.min(1, mouseY * 1.3));
      return { bank, pitch, throttle, boost: keys.has('ShiftLeft') || keys.has('ShiftRight') };
    },
  };
}
