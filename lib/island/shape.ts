// The app's shapes (dynamic-island/src/lib/shape.ts), plus narrower ones for phones.

/** Logical size of the surface the island is cut out of. */
export const STAGE = { width: 540, height: 190 };

export type Mode = "compact" | "peek" | "expanded";

export interface Shape {
  /** Width below the ears. */
  width: number;
  height: number;
  /** Radius of the bottom corners. */
  radius: number;
  /** Size of the inverse corners that blend the notch into the top of the screen. */
  ear: number;
  /** Artwork edge length, offset from the notch's top-left corner, and corner radius. */
  art: { size: number; x: number; y: number; radius: number };
  /** Equalizer offset from the notch's top-right corner. */
  bars: { x: number; y: number };
}

export const OPEN_WIDTH = 450;

/** `open` is the width of the opened island: 450 as in the app, or less on a phone. */
export function shapesFor(open: number): Record<Mode, Shape> {
  const compact = open < OPEN_WIDTH ? 220 : 330;
  return {
    compact: {
      width: compact, height: 34, radius: 14, ear: 8,
      art: { size: 22, x: 6, y: 6, radius: 8 },
      bars: { x: 12, y: 10 },
    },
    peek: {
      width: compact + 30, height: 64, radius: 20, ear: 10,
      art: { size: 44, x: 10, y: 10, radius: 10 },
      bars: { x: 16, y: 10 },
    },
    expanded: {
      width: open, height: 150, radius: 34, ear: 12,
      art: { size: 60, x: 24, y: 42, radius: 14 },
      bars: { x: 24, y: 13 },
    },
  };
}
