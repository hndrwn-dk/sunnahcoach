import { describe, expect, test } from "vitest";
import { timeOfDay } from "@/lib/now";

describe("timeOfDay", () => {
  test.each([
    [4, "wake"],
    [6, "wake"],
    [7, "morning"],
    [10, "morning"],
    [11, "work"],
    [15, "work"],
    [16, "home"],
    [17, "home"],
    [18, "evening"],
    [20, "evening"],
    [21, "sleep"],
    [23, "sleep"],
    [0, "sleep"],
    [3, "sleep"],
  ])("hour %i is %s", (hour, time) => {
    expect(timeOfDay(hour)).toBe(time);
  });
});
