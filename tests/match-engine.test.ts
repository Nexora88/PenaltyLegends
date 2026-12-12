import { describe, expect, it } from 'vitest';
import { createMatch, stepMatch } from '../src/game/match-engine';

describe('team match simulation', () => {
  it('starts with two complete small-sided teams and a controlled player', () => {
    const match = createMatch();
    expect(match.players).toHaveLength(10);
    expect(match.players.filter(p => p.team === 'home')).toHaveLength(5);
    expect(match.players.filter(p => p.team === 'away')).toHaveLength(5);
    expect(match.ball.ownerId).toBe(match.activePlayerId);
  });

  it('moves the selected player and keeps them inside pitch bounds', () => {
    const match = createMatch();
    const initialX = match.players.find(p => p.id === match.activePlayerId)!.position.x;
    for (let frame = 0; frame < 20; frame += 1) {
      stepMatch(match, { moveX: 1, moveZ: -1, sprint: true }, 1 / 60);
    }
    const player = match.players.find(p => p.id === match.activePlayerId)!;
    expect(player.position.x).toBeGreaterThan(initialX);
    expect(player.position.x).toBeLessThanOrEqual(match.pitch.halfWidth - 1);
    expect(player.stamina).toBeLessThan(100);
  });

  it('switches the controlled player manually', () => {
    const match = createMatch();
    const original = match.activePlayerId;
    stepMatch(match, { switchPlayer: true });
    expect(match.activePlayerId).not.toBe(original);
  });

  it('releases a short pass toward a teammate', () => {
    const match = createMatch();
    stepMatch(match, { pass: 'short' });
    expect(match.ball.ownerId).toBeNull();
    expect(Math.hypot(match.ball.velocity.x, match.ball.velocity.z)).toBeCloseTo(11, 4);
  });

  it('supports through balls and long passes with different speeds', () => {
    const through = createMatch();
    const long = createMatch();
    stepMatch(through, { pass: 'through' });
    stepMatch(long, { pass: 'long' });
    expect(Math.hypot(through.ball.velocity.x, through.ball.velocity.z)).toBeCloseTo(16, 4);
    expect(Math.hypot(long.ball.velocity.x, long.ball.velocity.z)).toBeCloseTo(22, 4);
  });

  it('turns a shot into a fast goal-bound ball', () => {
    const match = createMatch();
    stepMatch(match, { shoot: true });
    expect(match.ball.ownerId).toBeNull();
    expect(match.ball.velocity.z).toBeLessThan(0);
    expect(Math.abs(match.ball.velocity.z)).toBeGreaterThan(20);
  });

  it('advances loose-ball movement and applies friction', () => {
    const match = createMatch();
    stepMatch(match, { pass: 'long' });
    const initialSpeed = Math.hypot(match.ball.velocity.x, match.ball.velocity.z);
    stepMatch(match);
    expect(Math.hypot(match.ball.velocity.x, match.ball.velocity.z)).toBeLessThan(initialSpeed);
  });

  it('awards a goal and restarts play after a goal state', () => {
    const match = createMatch();
    match.ball.ownerId = null;
    match.ball.position = { x: 0, z: -match.pitch.halfLength };
    match.ball.height = .5;
    stepMatch(match);
    expect(match.score.home).toBe(1);
    expect(match.status).toBe('goal');
    stepMatch(match);
    expect(match.status).toBe('playing');
    expect(match.ball.ownerId).toBe('away-3');
  });
});
