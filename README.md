# PenaltyLegends

**One Shot. One Legend.**

PenaltyLegends is a premium, mobile-first 3D football set-piece and player-career game. Its core is a short, skill-based kick: read the situation, shape the shot with a touch gesture, choose power and technique, and live with the result.

This project is being developed toward a complete product, not a disposable demo. Features must be integrated, tested, accessible and backed by trustworthy data before they are presented as finished.

## Product pillars

- **Skill-first set pieces:** penalties, free kicks, corners and structured training.
- **Player career:** develop a player, earn selection, receive club offers, transfer between clubs and pursue national-team selection.
- **Football identity:** clubs, national teams, kits, stadium atmospheres and seasonal competitions. Unlicensed real-world marks and kits are not included.
- **Competitive integrity:** global, club, national-team, seasonal and event leaderboards backed by server-validated results.
- **Living match atmosphere:** clear, overcast, rain and snow conditions, wind, wet-pitch response, crowd ambience and lighting.
- **Quality across devices:** responsive touch-first controls, desktop input, performance budgets, accessibility, localization and offline-safe UI.

## Planned game modes

1. **Training Ground** — repeatable drills for aim, power, curve, placement, free kicks, penalties and corner delivery.
2. **Penalty Challenge** — pressure-based penalty sequences with goalkeeper mind games and skill scoring.
3. **Free-Kick Challenge** — varied distances, angles, walls, keeper positions and target challenges.
4. **Corner Delivery** — choose a delivery zone and ball flight; score delivery quality and chance creation.
5. **Career** — player growth, match-day set-piece opportunities, club progression, offers and transfers, and national-team call-ups.
6. **Events** — time-limited themed challenges with transparent rules and separate verified rankings.

## Technical direction to evaluate

- TypeScript + Vite for the application shell and build.
- Three.js for real-time 3D rendering.
- Rapier for fixed-step ball and collision simulation where appropriate.
- Supabase for authentication, persistence and server-side result validation.
- Server-owned progression, season points, rewards and leaderboard writes.
- Automated unit, integration, end-to-end, accessibility and visual regression checks.

Exact package versions and architecture are locked only after compatibility and maintenance checks. No client-only score or reward write path is trusted.

## Repository map

- `docs/PRODUCT_SPEC.md` — gameplay, career, competition and UX requirements.
- `docs/TECHNICAL_ARCHITECTURE.md` — system boundaries, simulation, security and quality gates.
- `docs/ASSET_POLICY.md` — open asset sources, licensing and attribution rules.

## Development principles

- Do not call a feature complete until its UI, persistence, validation, localization and tests are complete.
- Do not fabricate players, clubs, rankings, match results or live events.
- Keep licensed and original content clearly separated.
- Preserve a clean, modular architecture; avoid changes that break existing flows.
- Build for mobile first, then verify desktop and lower-powered devices.
- Every pull request must include relevant tests and evidence.

## Status

The repository's existing README was present when inspected. The product blueprint is tracked in [Issue #1](https://github.com/Nexora88/PenaltyLegends/issues/1). The implementation is not yet a playable release; the next step is to establish the production application foundation and CI checks before integrating gameplay systems.
