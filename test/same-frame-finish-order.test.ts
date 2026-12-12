import { test, expect, describe } from "bun:test";
import { crossingTime, orderFinishers } from "../src/utils/finishOrder";

// One 16 ms step at the race's baseline speed (1 / 12500 position-units per ms)
// moves a duck 0.00128, so both ducks below cross the line in the same step.
const SPEED = 1 / 12500;

describe("same-frame finish order", () => {
  test("a higher lane that crossed earlier is ranked ahead of a lower lane", () => {
    const lane0 = { lane: 0, prevPosition: 0.9990, speed: SPEED }; // 12.5 ms from the line
    const lane1 = { lane: 1, prevPosition: 0.9995, speed: SPEED }; // 6.25 ms from the line

    expect(crossingTime(lane1)).toBeLessThan(crossingTime(lane0));
    expect(orderFinishers([lane0, lane1]).map(f => f.lane)).toEqual([1, 0]);
  });

  test("the order does not depend on how the lanes are listed", () => {
    const lanes = [
      { lane: 0, prevPosition: 0.9992, speed: SPEED },
      { lane: 1, prevPosition: 0.9999, speed: SPEED },
      { lane: 2, prevPosition: 0.9988, speed: SPEED },
      { lane: 3, prevPosition: 0.9995, speed: SPEED },
    ];
    const expected = [1, 3, 0, 2];

    expect(orderFinishers(lanes).map(f => f.lane)).toEqual(expected);
    expect(orderFinishers([...lanes].reverse()).map(f => f.lane)).toEqual(expected);
  });

  test("a slower duck that was closer can cross before a faster one", () => {
    const fast = { lane: 0, prevPosition: 0.998, speed: 2 * SPEED }; // 12.5 ms
    const slow = { lane: 1, prevPosition: 0.9995, speed: SPEED };    // 6.25 ms

    expect(orderFinishers([fast, slow]).map(f => f.lane)).toEqual([1, 0]);
  });

  test("an exact tie goes to the faster duck, whichever lane it is in", () => {
    // Both reach the line exactly 8 ms into the step.
    const slow = { prevPosition: 0.75, speed: 0.03125 };
    const fast = { prevPosition: 0.5, speed: 0.0625 };
    expect(crossingTime(slow)).toBe(8);
    expect(crossingTime(fast)).toBe(8);

    const lowLaneFast = orderFinishers([{ lane: 0, ...fast }, { lane: 1, ...slow }]);
    const highLaneFast = orderFinishers([{ lane: 0, ...slow }, { lane: 1, ...fast }]);
    expect(lowLaneFast.map(f => f.lane)).toEqual([0, 1]);
    expect(highLaneFast.map(f => f.lane)).toEqual([1, 0]);
  });
});
