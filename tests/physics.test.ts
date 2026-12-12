import { describe, expect, it } from 'vitest';
import { goalLineOutcome, integrateBall, isOutOfPlay, keeperSavesBall } from '../src/game/physics';

describe('ball physics', () => {
  it('uses full gravity and advances position deterministically', () => {
    const result = integrateBall({ x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: -10 }, 1 / 60);
    expect(result.position.z).toBeCloseTo(-1 / 6, 4);
    expect(result.velocity.y).toBeCloseTo(-9.81 / 60, 4);
  });

  it('caps oversized frame steps to avoid tunnelling after tab stalls', () => {
    const result = integrateBall({ x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: -10 }, 0.5);
    expect(result.position.z).toBeCloseTo(-10 / 30, 4);
  });

  it('bounces on the turf and keeps the ball above ground', () => {
    const result = integrateBall({ x: 0, y: 0.35, z: 0 }, { x: 0, y: -4, z: -8 }, 1 / 60);
    expect(result.position.y).toBe(0.34);
    expect(result.velocity.y).toBeGreaterThan(0);
  });
});

describe('goal and goalkeeper collision bounds', () => {
  it('distinguishes a valid goal from frame, wide and over outcomes', () => {
    expect(goalLineOutcome({ x: 0, y: 1.2, z: -25 })).toBe('goal');
    expect(goalLineOutcome({ x: 0, y: 2.4, z: -25 })).toBe('frame');
    expect(goalLineOutcome({ x: 4.2, y: 1.2, z: -25 })).toBe('wide');
    expect(goalLineOutcome({ x: 0, y: 3.2, z: -25 })).toBe('over');
  });

  it('requires the ball to enter the keeper reach volume', () => {
    expect(keeperSavesBall({ x: 0.2, y: 1.3, z: -23.9 }, { x: 0, y: 0, z: -23.9 })).toBe(true);
    expect(keeperSavesBall({ x: 2.4, y: 1.3, z: -23.9 }, { x: 0, y: 0, z: -23.9 })).toBe(false);
  });

  it('detects out-of-play trajectories', () => {
    expect(isOutOfPlay({ x: 28, y: 1, z: -10 })).toBe(true);
    expect(isOutOfPlay({ x: 0, y: 1, z: -10 })).toBe(false);
  });
});
