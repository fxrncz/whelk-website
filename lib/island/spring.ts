// Copied from the app (dynamic-island/src/lib/spring.ts).
/** How a spring moves: `response` is roughly how long it takes (s); `damping` below 1 overshoots. */
export interface Feel {
  response: number;
  damping: number;
}

/**
 * A damped spring. Changing `target` mid-flight keeps the current speed, which is what makes
 * interrupted motion flow on instead of restarting.
 */
export class Spring {
  velocity = 0;
  target: number;

  constructor(
    public value: number,
    public feel: Feel,
    /** Distance from the target at which movement can no longer be seen. */
    private readonly epsilon = 0.05,
  ) {
    this.target = value;
  }

  snap() {
    this.value = this.target;
    this.velocity = 0;
  }

  /**
   * Advances by `dt` seconds and reports whether it is still moving. Uses the exact solution of the
   * spring equation, so the motion is the same at 30, 60 or 144 Hz and cannot blow up on slow frames.
   */
  step(dt: number): boolean {
    const omega = (2 * Math.PI) / this.feel.response;
    // The formula below divides by sqrt(1 - z²); 0.999 is indistinguishable from critical damping.
    const z = Math.min(this.feel.damping, 0.999);
    const damped = omega * Math.sqrt(1 - z * z);
    const decay = Math.exp(-z * omega * dt);
    const cos = Math.cos(damped * dt);
    const sin = Math.sin(damped * dt) / damped;

    const d = this.value - this.target;
    const v = this.velocity;
    this.value = this.target + decay * (d * cos + (v + z * omega * d) * sin);
    this.velocity = decay * (v * cos - (z * omega * v + omega * omega * d) * sin);

    const moving =
      Math.abs(this.value - this.target) > this.epsilon ||
      Math.abs(this.velocity) > this.epsilon * omega;
    if (!moving) this.snap();
    return moving;
  }
}
