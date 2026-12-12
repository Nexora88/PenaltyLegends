export type Vec3 = { x: number; y: number; z: number };
export type GoalLineOutcome = 'goal' | 'frame' | 'wide' | 'over' | 'under' | 'continue';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** One fixed-size-friendly integration step in metres/seconds. */
export function integrateBall(
  position: Vec3,
  velocity: Vec3,
  dt: number,
  curveAcceleration = 0,
  wind = 0
): { position: Vec3; velocity: Vec3 } {
  const step = clamp(dt, 0, 1 / 30);
  const nextVelocity = {
    x: velocity.x + (curveAcceleration + wind * 0.018) * step,
    y: velocity.y - 9.81 * step,
    z: velocity.z
  };
  const nextPosition = {
    x: position.x + nextVelocity.x * step,
    y: position.y + nextVelocity.y * step,
    z: position.z + nextVelocity.z * step
  };

  // Turf contact: preserve a real bounce, then settle into a rolling shot.
  const radius = 0.34;
  if (nextPosition.y < radius) {
    nextPosition.y = radius;
    if (Math.abs(nextVelocity.y) > 1.25) {
      nextVelocity.y = Math.abs(nextVelocity.y) * 0.42;
    } else {
      nextVelocity.y = 0;
      nextVelocity.x *= 0.985;
      nextVelocity.z *= 0.992;
    }
  }
  return { position: nextPosition, velocity: nextVelocity };
}

/** Goal mouth dimensions include the ball radius, not just the frame centreline. */
export function goalLineOutcome(position: Vec3): GoalLineOutcome {
  if (position.z > -24.85) return 'continue';
  const insidePosts = Math.abs(position.x) < 3.32;
  if (!insidePosts) {
    if (Math.abs(position.x) < 3.9 && position.y < 2.8) return 'frame';
    return 'wide';
  }
  if (position.y < 0.34) return 'under';
  if (position.y > 2.08 && position.y < 2.82) return 'frame';
  if (position.y >= 2.82) return 'over';
  return 'goal';
}

/** Approximate keeper reach volume; the animated keeper must actually intersect the shot. */
export function keeperSavesBall(ball: Vec3, keeper: Vec3): boolean {
  const depth = Math.abs(ball.z - (-23.9 + keeper.z));
  const dx = Math.abs(ball.x - keeper.x);
  const dy = Math.abs(ball.y - (1.18 + keeper.y));
  return depth < 0.58 && dx < 0.94 && dy < 0.98;
}

export function isOutOfPlay(position: Vec3): boolean {
  return Math.abs(position.x) > 27 || position.z < -31 || position.z > 12 || position.y > 13;
}
