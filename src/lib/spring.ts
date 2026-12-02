/**
 * A spring on one number, for motion that can be re-aimed at any moment. `response` is roughly how
 * long it takes to arrive (seconds); `damping` 1 arrives without overshoot, below 1 bounces a little.
 * A new target always starts from where the value is now, at the speed it has now, so it never jumps.
 * Nothing here touches the page until `to` is called, so the maths can be tested in Node.
 */
export class Spring {
  value: number;
  target: number;
  velocity = 0;
  private k = 0;
  private c = 0;
  private frame = 0;

  constructor(
    value: number,
    private onUpdate: (value: number) => void,
    { response = 0.4, damping = 1 } = {},
  ) {
    this.value = value;
    this.target = value;
    this.tune(response, damping);
  }

  tune(response: number, damping: number): void {
    this.k = ((2 * Math.PI) / response) ** 2;
    this.c = (4 * Math.PI * damping) / response;
  }

  /** Move `seconds` forward in small steps; true once it rests on the target. */
  step(seconds: number): boolean {
    const n = Math.max(1, Math.ceil(seconds / 0.004));
    const h = seconds / n;
    for (let i = 0; i < n; i++) {
      this.velocity += (-this.k * (this.value - this.target) - this.c * this.velocity) * h;
      this.value += this.velocity * h;
    }
    if (Math.abs(this.velocity) < 0.02 && Math.abs(this.value - this.target) < 0.02) {
      this.value = this.target;
      this.velocity = 0;
      return true;
    }
    return false;
  }

  /** Aim at `target` and animate there, or jump when motion is reduced or unavailable. */
  to(target: number, { animate = true } = {}): void {
    this.target = target;
    if (!animate || typeof requestAnimationFrame !== "function") {
      this.jump(target);
      return;
    }
    if (this.frame) return;
    let last = performance.now();
    const tick = (now: number) => {
      const done = this.step(Math.min(0.064, (now - last) / 1000));
      last = now;
      this.onUpdate(this.value);
      this.frame = done ? 0 : requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  /** Put the value somewhere at once. */
  jump(value: number): void {
    this.stop();
    this.value = this.target = value;
    this.onUpdate(value);
  }

  stop(): void {
    if (this.frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.velocity = 0;
  }
}
