/** Calls `step` for every picture with the seconds since the last one, as long as it returns true. Returns how to stop it. */
export function animate(step: (seconds: number) => boolean) {
  let previous = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const goesOn = step((now - previous) / 1000);
    previous = now;
    if (goesOn) frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}
