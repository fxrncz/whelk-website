/*
 * For devices that cannot keep up. `data-lite` on <html> turns off what costs the most: blurring
 * what is behind the glass, and scrolling by script. The shell also lowers its own resolution.
 */
interface Hints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

export const isLite = () => "lite" in document.documentElement.dataset;

export function setLite() {
  if (isLite()) return;
  document.documentElement.dataset.lite = "";
  dispatchEvent(new Event("lite"));
}

/** What the browser says about the device. Many say nothing; the shell finds out by measuring. */
export function looksSlow() {
  const { deviceMemory = 8, connection } = navigator as Navigator & Hints;
  return deviceMemory <= 2 || (navigator.hardwareConcurrency || 8) <= 2 || !!connection?.saveData;
}

/** No graphics chip, or one that is not used: every pixel is up to the processor. */
export function drawsInSoftware(gl: WebGLRenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return /swiftshader|llvmpipe|softpipe|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}

/** A longer gap between frames means that the tab was away, not that the device is slow. */
export const AWAY_MS = 1500;
const SLOW_FRAME_MS = 50;
const SLOW_FRAMES = 4;

/** Watches how smoothly the page scrolls, and goes lite when it stutters repeatedly. */
export function watchScrolling() {
  let frame = 0;
  let last = 0;
  let scrolled = 0;
  let slow = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    removeEventListener("scroll", onScroll);
  };
  const tick = (time: number) => {
    const gap = last ? time - last : 0;
    if (gap > SLOW_FRAME_MS && gap < AWAY_MS) slow += 1;
    // A second of smooth scrolling makes up for one stutter.
    else slow = Math.max(0, slow - 1 / 60);
    if (slow >= SLOW_FRAMES - 0.5) {
      stop();
      setLite();
      return;
    }
    last = time;
    frame = time - scrolled < 200 ? requestAnimationFrame(tick) : 0;
    if (!frame) last = 0;
  };
  const onScroll = () => {
    scrolled = performance.now();
    if (!frame) frame = requestAnimationFrame(tick);
  };
  addEventListener("scroll", onScroll, { passive: true });
  return stop;
}
