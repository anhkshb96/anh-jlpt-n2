/**
 * Creates an absolute-time-based countdown timer using requestAnimationFrame.
 * Uses Date.now() so it stays accurate even when the tab is hidden/switched.
 *
 * @returns A cleanup function that cancels the animation frame.
 */
export function createTimer(
  durationSec: number,
  onTick: (remaining: number) => void,
  onExpire: () => void,
): () => void {
  const endTime = Date.now() + durationSec * 1000;
  let animFrameId: number;
  let expired = false;

  function tick() {
    const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    onTick(remaining);
    if (remaining <= 0 && !expired) {
      expired = true;
      onExpire();
      return;
    }
    if (!expired) {
      animFrameId = requestAnimationFrame(tick);
    }
  }

  animFrameId = requestAnimationFrame(tick);

  return () => cancelAnimationFrame(animFrameId);
}

/**
 * Formats seconds into MM:SS string.
 */
export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
