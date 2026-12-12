import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAYER_PROFILE, loadPlayerProfile, normalizePlayerProfile } from '../src/game/player';

describe('editable player identity', () => {
  it('provides a safe default profile', () => {
    expect(loadPlayerProfile(null)).toEqual(DEFAULT_PLAYER_PROFILE);
  });
  it('normalizes the name and clamps the shirt number', () => {
    expect(normalizePlayerProfile({ displayName: '  Alex <script>  Smith ', shirtNumber: 150 }))
      .toEqual({ displayName: 'Alex script Smith', shirtNumber: 99 });
  });
  it('recovers from malformed saved data', () => {
    expect(loadPlayerProfile('{broken')).toEqual(DEFAULT_PLAYER_PROFILE);
  });
  it('rejects invalid numbers and empty names', () => {
    expect(normalizePlayerProfile({ displayName: '  ', shirtNumber: Number.NaN }))
      .toEqual(DEFAULT_PLAYER_PROFILE);
  });
});
