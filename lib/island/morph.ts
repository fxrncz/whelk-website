// Copied from the app (dynamic-island/src/lib/morph.ts). Only `outline` is newly exported.
import { STAGE, type Shape } from "./shape";
import { Spring, type Feel } from "./spring";

/** Long enough for every spring below to come to rest. */
export const SETTLE_MS = 800;

/** Everything needed to draw one frame, in px from the surface's top-left corner. */
export interface Frame {
  clipPath: string;
  width: number;
  art: { x: number; y: number; size: number; radius: number };
  bars: { x: number; y: number };
}

// Each axis has its own spring, so the shape flows instead of scaling as a block. Growing, the width
// leads and the height pours after it; shrinking, the height goes first. Damping close to 1 keeps it
// smooth: something hanging from the edge of the screen should glide, not bounce.
const GROW = {
  width: { response: 0.4, damping: 0.86 },
  height: { response: 0.46, damping: 0.88 },
  corner: { response: 0.44, damping: 1 },
  content: { response: 0.44, damping: 0.9 },
};
const SHRINK: typeof GROW = {
  width: { response: 0.4, damping: 1 },
  height: { response: 0.34, damping: 1 },
  corner: { response: 0.36, damping: 1 },
  content: { response: 0.36, damping: 1 },
};
const SWELL: Feel = { response: 0.3, damping: 0.8 };
/**
 * How far the notch reaches towards the cursor before it opens, in px. The artwork moves in and the
 * corner widens by half the extra height, which keeps the gap around the artwork even.
 */
const REACH = { width: 12, height: 4, inset: 2 };

/** Longest time one frame may advance, so motion resumes rather than jumps after a stall. */
const MAX_STEP = 0.05;

/** Animates the pill between shapes. Costs nothing once it has come to rest. */
export class Morph {
  #width: Spring;
  #height: Spring;
  #radius: Spring;
  #ear: Spring;
  #artX: Spring;
  #artY: Spring;
  #artSize: Spring;
  #artRadius: Spring;
  #barsX: Spring;
  #barsY: Spring;
  #reach = new Spring(0, SWELL, 0.005);
  #springs: Spring[];
  #raf = 0;
  #last = 0;
  #still = matchMedia("(prefers-reduced-motion: reduce)");

  constructor(
    start: Shape,
    private readonly draw: (frame: Frame) => void,
  ) {
    this.#width = new Spring(start.width, GROW.width);
    this.#height = new Spring(start.height, GROW.height);
    this.#radius = new Spring(start.radius, GROW.corner);
    this.#ear = new Spring(start.ear, GROW.corner);
    this.#artX = new Spring(start.art.x, GROW.content);
    this.#artY = new Spring(start.art.y, GROW.content);
    this.#artSize = new Spring(start.art.size, GROW.content);
    this.#artRadius = new Spring(start.art.radius, GROW.corner);
    this.#barsX = new Spring(start.bars.x, GROW.content);
    this.#barsY = new Spring(start.bars.y, GROW.content);
    this.#springs = [
      this.#width, this.#height, this.#radius, this.#ear,
      this.#artX, this.#artY, this.#artSize, this.#artRadius,
      this.#barsX, this.#barsY, this.#reach,
    ];
  }

  /** Flows to a new shape from wherever it is now, keeping its momentum. */
  to(shape: Shape) {
    const feel = shape.width * shape.height > this.#width.target * this.#height.target ? GROW : SHRINK;
    const aim = (spring: Spring, target: number, f: Feel) => {
      spring.target = target;
      spring.feel = f;
    };
    aim(this.#width, shape.width, feel.width);
    aim(this.#height, shape.height, feel.height);
    aim(this.#radius, shape.radius, feel.corner);
    aim(this.#ear, shape.ear, feel.corner);
    aim(this.#artX, shape.art.x, feel.content);
    aim(this.#artY, shape.art.y, feel.content);
    aim(this.#artSize, shape.art.size, feel.content);
    aim(this.#artRadius, shape.art.radius, feel.corner);
    aim(this.#barsX, shape.bars.x, feel.content);
    aim(this.#barsY, shape.bars.y, feel.content);
    this.#run();
  }

  /** Leans towards the cursor, or back. */
  reach(out: boolean) {
    this.#reach.target = out && !this.#still.matches ? 1 : 0;
    this.#run();
  }

  /** The artwork gives a little, to acknowledge a track change. */
  bump() {
    if (this.#still.matches) return;
    this.#artSize.velocity -= 110;
    this.#run();
  }

  stop() {
    cancelAnimationFrame(this.#raf);
    this.#raf = 0;
  }

  #run() {
    if (this.#still.matches) {
      for (const spring of this.#springs) spring.snap();
      this.#paint();
    } else if (!this.#raf) {
      this.#last = 0;
      this.#raf = requestAnimationFrame(this.#tick);
    }
  }

  #tick = (now: number) => {
    const dt = this.#last ? Math.min((now - this.#last) / 1000, MAX_STEP) : 1 / 60;
    this.#last = now;
    let moving = false;
    for (const spring of this.#springs) moving = spring.step(dt) || moving;
    this.#paint();
    this.#raf = moving ? requestAnimationFrame(this.#tick) : 0;
  };

  #paint() {
    // Nothing to reach out with while retracted.
    const reach = this.#height.target ? this.#reach.value : 0;
    const inset = reach * REACH.inset;
    const width = this.#width.value + reach * REACH.width;
    const height = Math.max(0, this.#height.value + reach * REACH.height);
    const left = (STAGE.width - width) / 2;
    // Artwork and equalizer hang off the notch's live edges, so they can never leave it.
    this.draw({
      clipPath: outline(left, width, height, this.#radius.value + inset, this.#ear.value),
      width,
      art: {
        x: left + this.#artX.value + inset,
        y: this.#artY.value + inset,
        size: this.#artSize.value,
        radius: this.#artRadius.value,
      },
      bars: { x: left + width - this.#barsX.value - inset, y: this.#barsY.value + inset },
    });
  }
}

/**
 * The notch: flush with the top edge, flaring out to meet it, with rounded bottom corners. The
 * surface fills the stage and this cuts the shape out of it: no layout, no pixel snapping.
 */
export function outline(left: number, width: number, height: number, radius: number, ear: number): string {
  // Corners start 1.2 radii out and curve gently, like the continuous corners of Apple hardware.
  const c = Math.min(radius * 1.2, height * 0.6, width / 2);
  const e = Math.max(0, Math.min(ear, height - c));
  const right = left + width;
  const k = 0.3;
  const n = (value: number) => value.toFixed(2);
  const p = (x: number, y: number) => `${n(x)} ${n(y)}`;
  return `path("M${p(left - e, 0)}Q${p(left, 0)} ${p(left, e)}L${p(left, height - c)}C${p(left, height - c * k)} ${p(left + c * k, height)} ${p(left + c, height)}L${p(right - c, height)}C${p(right - c * k, height)} ${p(right, height - c * k)} ${p(right, height - c)}L${p(right, e)}Q${p(right, 0)} ${p(right + e, 0)}Z")`;
}
