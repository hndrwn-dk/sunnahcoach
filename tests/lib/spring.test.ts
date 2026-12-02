import { expect, test } from "vitest";
import { Spring } from "@/lib/spring";

test("a critically damped spring reaches its target without overshooting", () => {
  const seen: number[] = [];
  const s = new Spring(0, (v) => seen.push(v), { response: 0.4, damping: 1 });
  s.target = 100;
  let max = 0;
  let done = false;
  for (let i = 0; i < 200 && !done; i++) {
    done = s.step(1 / 60);
    max = Math.max(max, s.value);
  }
  expect(done).toBe(true);
  expect(s.value).toBe(100);
  expect(max).toBeLessThanOrEqual(100);
});

test("re-aiming mid-flight keeps the current value and speed", () => {
  const s = new Spring(0, () => {}, { response: 0.4, damping: 1 });
  s.target = 100;
  for (let i = 0; i < 6; i++) s.step(1 / 60);
  const { value, velocity } = s;
  expect(value).toBeGreaterThan(0);
  s.target = -50;
  expect(s.value).toBe(value);
  expect(s.velocity).toBe(velocity);
});

test("jump puts the value in place at once and reports it", () => {
  const seen: number[] = [];
  const s = new Spring(0, (v) => seen.push(v));
  s.jump(42);
  expect(s.value).toBe(42);
  expect(s.target).toBe(42);
  expect(seen).toEqual([42]);
});

test("to() without animation jumps straight to the target", () => {
  const seen: number[] = [];
  const s = new Spring(0, (v) => seen.push(v));
  s.to(10, { animate: false });
  expect(s.value).toBe(10);
  expect(seen.at(-1)).toBe(10);
});
