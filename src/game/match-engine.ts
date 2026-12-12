export type TeamId = 'home' | 'away';
export type PlayerRole = 'GK' | 'DEF' | 'MID' | 'FWD';
export type PassType = 'short' | 'through' | 'long';
export type Vec2 = { x: number; z: number };
export type MatchPlayer = {
  id: string; team: TeamId; role: PlayerRole; number: number;
  position: Vec2; velocity: Vec2; stamina: number;
};
export type MatchBall = { position: Vec2; velocity: Vec2; height: number; verticalVelocity: number; ownerId: string | null };
export type MatchInput = {
  moveX?: number; moveZ?: number; sprint?: boolean; pass?: PassType;
  shoot?: boolean; switchPlayer?: boolean; tackle?: boolean;
};
export type MatchState = {
  players: MatchPlayer[]; ball: MatchBall; activePlayerId: string;
  score: Record<TeamId, number>; elapsed: number; status: 'playing' | 'goal';
  lastGoal: TeamId | null; pitch: { halfWidth: number; halfLength: number };
};
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const length = (v: Vec2) => Math.hypot(v.x, v.z);
const normalize = (v: Vec2): Vec2 => { const m = length(v); return m > 1e-6 ? { x: v.x / m, z: v.z / m } : { x: 0, z: 0 }; };
const distance = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.z - b.z);
const direction = (team: TeamId) => team === 'home' ? -1 : 1;
const opponent = (team: TeamId): TeamId => team === 'home' ? 'away' : 'home';
const playerById = (s: MatchState, id: string | null) => s.players.find(p => p.id === id);

function makeTeam(team: TeamId, halfLength: number): MatchPlayer[] {
  const sign = team === 'home' ? 1 : -1;
  const rows: Array<[PlayerRole, number, number]> = [
    ['GK', 0, halfLength - 2], ['DEF', -7, halfLength * .48],
    ['DEF', 7, halfLength * .48], ['MID', -5, -halfLength * .08],
    ['FWD', 5, -halfLength * .42]
  ];
  return rows.map(([role, x, z], i) => ({
    id: team + '-' + (i + 1), team, role, number: i + 1,
    position: { x, z: z * sign }, velocity: { x: 0, z: 0 }, stamina: 100
  }));
}

/** Creates a deterministic, offline 5v5 match simulation. Home attacks toward -Z. */
export function createMatch(seed = 1): MatchState {
  void seed;
  const pitch = { halfWidth: 26, halfLength: 40 };
  const players = [...makeTeam('home', pitch.halfLength), ...makeTeam('away', pitch.halfLength)];
  const activePlayerId = 'home-4';
  return {
    players, ball: { position: { x: 0, z: 0 }, velocity: { x: 0, z: 0 }, height: 0, verticalVelocity: 0, ownerId: activePlayerId },
    activePlayerId, score: { home: 0, away: 0 }, elapsed: 0, status: 'playing', lastGoal: null, pitch
  };
}

function closestPlayer(state: MatchState, team: TeamId, point: Vec2, excludeKeeper = false): MatchPlayer {
  return state.players.filter(p => p.team === team && (!excludeKeeper || p.role !== 'GK'))
    .sort((a, b) => distance(a.position, point) - distance(b.position, point))[0];
}
function nearestTeammate(state: MatchState, owner: MatchPlayer, kind: PassType): MatchPlayer {
  const attack = direction(owner.team);
  return state.players.filter(p => p.team === owner.team && p.id !== owner.id && p.role !== 'GK')
    .map(p => ({ p, d: distance(owner.position, p.position) }))
    .sort((a, b) => {
      const score = (v: {p: MatchPlayer; d: number}) => {
        const forward = (owner.position.z - v.p.position.z) * attack;
        const penalty = kind === 'short' ? Math.abs(v.d - 9) : kind === 'through' ? (forward < 1 ? 16 : Math.abs(v.d - 15)) : Math.abs(v.d - 23);
        return penalty - forward * (kind === 'through' ? .8 : .16);
      };
      return score(a) - score(b);
    })[0].p;
}
function releaseBall(state: MatchState, owner: MatchPlayer, target: Vec2, speed: number, lift = 0.15) {
  const aim = normalize({ x: target.x - owner.position.x, z: target.z - owner.position.z });
  state.ball.ownerId = null;
  // Give the ball a small lead so the carrier cannot instantly reclaim their own pass.
  state.ball.position = { x: owner.position.x + aim.x * 1.15, z: owner.position.z + aim.z * 1.15 };
  state.ball.height = .35;
  state.ball.verticalVelocity = lift;
  state.ball.velocity = { x: aim.x * speed, z: aim.z * speed };
}
function scoreGoal(state: MatchState, team: TeamId) {
  state.score[team] += 1;
  state.status = 'goal';
  state.lastGoal = team;
  state.ball.ownerId = null;
  state.ball.velocity = { x: 0, z: 0 };
}
function resetAfterGoal(state: MatchState) {
  const kickoffTeam = state.lastGoal ? opponent(state.lastGoal) : 'home';
  state.ball.position = { x: 0, z: 0 };
  state.ball.velocity = { x: 0, z: 0 };
  state.ball.height = 0;
  state.ball.verticalVelocity = 0;
  state.ball.ownerId = kickoffTeam + '-3';
  state.activePlayerId = kickoffTeam === 'home' ? 'home-4' : 'away-4';
  state.status = 'playing';
}

/** Advances one bounded simulation step. Input controls the currently selected home player. */
export function stepMatch(state: MatchState, input: MatchInput = {}, deltaSeconds = 1 / 60): MatchState {
  if (state.status === 'goal') { resetAfterGoal(state); return state; }
  const dt = clamp(deltaSeconds, 0, 1 / 20);
  if (dt === 0) return state;
  state.elapsed += dt;
  if (input.switchPlayer) {
    const candidate = closestPlayer(state, 'home', state.ball.position, true);
    const alternatives = state.players.filter(p => p.team === 'home' && p.role !== 'GK' && p.id !== state.activePlayerId)
      .sort((a, b) => distance(a.position, state.ball.position) - distance(b.position, state.ball.position));
    state.activePlayerId = alternatives[0]?.id ?? candidate.id;
  }
  const selected = playerById(state, state.activePlayerId)!;
  const move = normalize({ x: clamp(input.moveX ?? 0, -1, 1), z: clamp(input.moveZ ?? 0, -1, 1) });
  const maxSpeed = input.sprint && selected.stamina > 0 ? 8.2 : 5.8;
  selected.velocity = { x: move.x * maxSpeed, z: move.z * maxSpeed };
  selected.position.x = clamp(selected.position.x + selected.velocity.x * dt, -state.pitch.halfWidth + 1, state.pitch.halfWidth - 1);
  selected.position.z = clamp(selected.position.z + selected.velocity.z * dt, -state.pitch.halfLength + 1, state.pitch.halfLength - 1);
  if (input.sprint && length(move) > 0) selected.stamina = Math.max(0, selected.stamina - dt * 7);
  else selected.stamina = Math.min(100, selected.stamina + dt * 2.2);

  const currentOwner = playerById(state, state.ball.ownerId);
  let releasedThisStep = false;
  if (currentOwner?.team === 'home' && currentOwner.id === selected.id) {
    if (input.pass) {
      const receiver = nearestTeammate(state, selected, input.pass);
      const target = input.pass === 'through'
        ? { x: receiver.position.x + receiver.velocity.x * 1.1, z: receiver.position.z + direction(selected.team) * 7 }
        : receiver.position;
      releaseBall(state, selected, target, input.pass === 'long' ? 22 : input.pass === 'through' ? 16 : 11, input.pass === 'long' ? 2.2 : .8);
      releasedThisStep = true;
    } else if (input.shoot) {
      releaseBall(state, selected, { x: 0, z: direction(selected.team) * state.pitch.halfLength }, 25, 3.1);
      releasedThisStep = true;
    } else {
      state.ball.position = { x: selected.position.x, z: selected.position.z + direction(selected.team) * .75 };
      state.ball.velocity = { x: selected.velocity.x * .9, z: selected.velocity.z * .9 };
      state.ball.height = .25;
    }
  }

  // Teammates create passing lanes and forward support without bunching around the ball.
  for (const p of state.players) {
    if (p.id === selected.id || p.id === state.ball.ownerId || p.role === 'GK') continue;
    const hasHomePossession = state.ball.ownerId?.startsWith('home-') ?? false;
    const target = hasHomePossession && p.team === 'home'
      ? { x: clamp(state.ball.position.x + (p.number % 2 ? -6 : 6), -18, 18), z: state.ball.position.z + direction(p.team) * (p.role === 'FWD' ? 9 : 3) }
      : state.ball.ownerId?.startsWith('away-') && p.team === 'home'
        ? state.ball.position
        : p.team === 'away' ? state.ball.position : p.position;
    const delta = normalize({ x: target.x - p.position.x, z: target.z - p.position.z });
    const speed = p.team === 'away' ? 4.2 : 3.2;
    p.velocity = { x: delta.x * speed, z: delta.z * speed };
    p.position.x = clamp(p.position.x + p.velocity.x * dt, -state.pitch.halfWidth + 1, state.pitch.halfWidth - 1);
    p.position.z = clamp(p.position.z + p.velocity.z * dt, -state.pitch.halfLength + 1, state.pitch.halfLength - 1);
  }

  // Opponent pressure and user-controlled defensive challenge.
  const awayOwner = playerById(state, state.ball.ownerId);
  if (awayOwner?.team === 'away') {
    const presser = closestPlayer(state, 'home', awayOwner.position, true);
    if (distance(presser.position, awayOwner.position) < 1.35 && input.tackle && Math.abs(presser.position.z - selected.position.z) < 4) {
      state.ball.ownerId = presser.id;
      state.activePlayerId = presser.id;
    }
  } else if (input.tackle && !state.ball.ownerId) {
    const looseChallenger = closestPlayer(state, 'home', state.ball.position, true);
    if (distance(looseChallenger.position, state.ball.position) < 1.4) state.ball.ownerId = looseChallenger.id;
  }

  if (!state.ball.ownerId && !releasedThisStep) {
    state.ball.position.x += state.ball.velocity.x * dt;
    state.ball.position.z += state.ball.velocity.z * dt;
    state.ball.velocity.x *= Math.pow(.985, dt * 60);
    state.ball.velocity.z *= Math.pow(.985, dt * 60);
    state.ball.height = Math.max(0, state.ball.height + state.ball.verticalVelocity * dt);
    state.ball.verticalVelocity = Math.max(-12, state.ball.verticalVelocity - 9.81 * dt);
    if (state.ball.height === 0) state.ball.verticalVelocity = 0;
    const receiver = closestPlayer(state, 'home', state.ball.position);
    const awayReceiver = closestPlayer(state, 'away', state.ball.position);
    const nearest = distance(receiver.position, state.ball.position) <= distance(awayReceiver.position, state.ball.position) ? receiver : awayReceiver;
    if (distance(nearest.position, state.ball.position) < .9 && state.ball.height < 1.1) {
      state.ball.ownerId = nearest.id;
      if (nearest.team === 'home') state.activePlayerId = nearest.id;
      state.ball.velocity = { x: 0, z: 0 };
    }
    if (Math.abs(state.ball.position.z) >= state.pitch.halfLength) {
      const scoringTeam: TeamId = state.ball.position.z < 0 ? 'home' : 'away';
      if (Math.abs(state.ball.position.x) < 3.7 && state.ball.height < 2.45) scoreGoal(state, scoringTeam);
      else { state.ball.position.z = Math.sign(state.ball.position.z) * state.pitch.halfLength; state.ball.velocity.z *= -.35; }
    }
  }
  return state;
}
