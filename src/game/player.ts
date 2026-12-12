export type PlayerProfile = { displayName: string; shirtNumber: number };

export const DEFAULT_PLAYER_PROFILE: PlayerProfile = {
  displayName: 'Rookie',
  shirtNumber: 10
};

export function normalizePlayerProfile(input: Partial<PlayerProfile> | null | undefined): PlayerProfile {
  const rawName = typeof input?.displayName === 'string' ? input.displayName : DEFAULT_PLAYER_PROFILE.displayName;
  const displayName = rawName.replace(/[<>\u0000-\u001f]/g, '').trim().replace(/\s+/g, ' ').slice(0, 18) || DEFAULT_PLAYER_PROFILE.displayName;
  const rawNumber = Number(input?.shirtNumber);
  const shirtNumber = Number.isFinite(rawNumber) ? Math.min(99, Math.max(1, Math.round(rawNumber))) : DEFAULT_PLAYER_PROFILE.shirtNumber;
  return { displayName, shirtNumber };
}

export function loadPlayerProfile(storageValue: string | null): PlayerProfile {
  if (!storageValue) return { ...DEFAULT_PLAYER_PROFILE };
  try {
    return normalizePlayerProfile(JSON.parse(storageValue) as Partial<PlayerProfile>);
  } catch {
    return { ...DEFAULT_PLAYER_PROFILE };
  }
}
