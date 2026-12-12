import { describe, expect, it } from 'vitest';
import { createMatch, stepMatch } from '../src/game/match-engine';

describe('team match engine', () => {
  it('creates two teams with a controllable outfield player', () => {
    const state=createMatch(3);
    expect(state.players).toHaveLength(6);
    expect(state.players.filter(p=>p.team==='home')).toHaveLength(3);
    expect(state.players.find(p=>p.id===state.activePlayerId)?.role).not.toBe('goalkeeper');
  });

  it('moves the controlled player while respecting pitch bounds', () => {
    let state=createMatch(3);
    for(let i=0;i<240;i++)state=stepMatch(state,{move:{x:1,y:0},sprint:true},1/60);
    const player=state.players.find(p=>p.id===state.activePlayerId)!;
    expect(player.position.x).toBeLessThanOrEqual(19.2);
    expect(player.position.x).toBeGreaterThan(0);
  });

  it('keeps the ball close to the carrier during dribbling', () => {
    const state=stepMatch(createMatch(3),{move:{x:0,y:-1},sprint:true},1/60);
    const carrier=state.players.find(p=>p.id===state.ball.ownerId)!;
    expect(Math.hypot(state.ball.position.x-carrier.position.x,state.ball.position.y-carrier.position.y)).toBeLessThan(1.2);
  });

  it('switches the selected player manually', () => {
    const initial=createMatch(3);
    const next=stepMatch(initial,{switchPlayer:true},1/60);
    expect(next.activePlayerId).not.toBe(initial.activePlayerId);
    expect(next.players.filter(p=>p.active)).toHaveLength(1);
  });

  it('releases the ball for a short pass', () => {
    const next=stepMatch(createMatch(3),{pass:'short'},1/60);
    expect(next.ball.ownerId).toBeNull();
    expect(Math.hypot(next.ball.velocity.x,next.ball.velocity.y)).toBeGreaterThan(0);
    expect(next.events.some(e=>e.type==='pass')).toBe(true);
  });

  it('shoots toward the opponent goal', () => {
    const next=stepMatch(createMatch(3),{shoot:true},1/60);
    expect(next.ball.ownerId).toBeNull();
    expect(next.ball.velocity.y).toBeLessThan(0);
    expect(next.events.some(e=>e.type==='shot')).toBe(true);
  });

  it('does not advance a goal state until a restart is added', () => {
    const state=createMatch(3);
    const goal={...state,phase:'goal' as const,score:{home:1,away:0}};
    expect(stepMatch(goal,{move:{x:1,y:0}},1/60).clock).toBe(goal.clock);
  });
});
