/** A duck that reached the finish line (position 1) during one animation step. */
export interface StepFinisher {
  prevPosition: number; // position before the step
  speed: number;        // position-units per ms during the step (> 0)
}

/** Ms into the step at which the duck reached the line (linear interpolation). */
export function crossingTime(f: StepFinisher): number {
  return (1 - f.prevPosition) / f.speed;
}

/**
 * Order ducks that finished in the same step by who reached the line first.
 * An exact tie goes to the duck moving faster in that step (the one further
 * past the line when the step ends). Lane is never consulted; ducks identical
 * in both position and speed keep their input order.
 */
export function orderFinishers<T extends StepFinisher>(finishers: T[]): T[] {
  return [...finishers].sort(
    (a, b) => crossingTime(a) - crossingTime(b) || b.speed - a.speed,
  );
}
