/** Ponto de um caminho: quando a câmera passa por ele e os valores que ela tem ali. */
export interface PathPoint<Values extends readonly number[]> {
  time: number;
  values: Values;
}

function getSlope(points: readonly PathPoint<readonly number[]>[], index: number, axis: number) {
  if (index === 0 || index === points.length - 1) return 0;
  const [previous, current, next] = [points[index - 1], points[index], points[index + 1]];
  const before = (current.values[axis] - previous.values[axis]) / (current.time - previous.time);
  const after = (next.values[axis] - current.values[axis]) / (next.time - current.time);
  return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
}

/** Passa por todos os pontos sem tranco e sem ir além deles (Hermite com média harmônica). */
export function followSmoothPath<Values extends readonly number[]>(
  points: readonly PathPoint<Values>[],
  time: number,
): number[] {
  const last = points.length - 2;
  const found = points.findIndex((_, index) => index === last || time <= points[index + 1].time);
  const start = points[found];
  const end = points[found + 1];
  const span = end.time - start.time;
  const t = Math.min(1, Math.max(0, (time - start.time) / span));
  const [t2, t3] = [t * t, t * t * t];
  return start.values.map(
    (value, axis) =>
      (2 * t3 - 3 * t2 + 1) * value +
      (t3 - 2 * t2 + t) * span * getSlope(points, found, axis) +
      (3 * t2 - 2 * t3) * end.values[axis] +
      (t3 - t2) * span * getSlope(points, found + 1, axis),
  );
}
