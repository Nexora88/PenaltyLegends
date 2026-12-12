# PenaltyLegends

**One Shot. One Legend.**

PenaltyLegends is a mobile-first 3D football set-piece game built with TypeScript, Vite and Three.js. This repository is being developed as a complete product; the current branch introduces the first playable 3D foundation, not a claim that every planned online career feature is finished.

## Current playable foundation

- Real-time 3D pitch, goal frame/net, goalkeeper, ball and stadium lighting.
- Four original fictional clubs with distinct color identities and procedurally generated supporter sections; crowd motion reacts to shots.
- Touch/mouse drag to shape a shot; keyboard-accessible sliders for power and curve.
- Placed, driven, curled and chipped shot profiles with wind influence.
- Separate domain rule definitions for training, penalties, free kicks and corner deliveries.
- Structured drill catalogue and XP-gated skill-tree foundations.
- Clear/rain/snow visual weather and day/night lighting.
- Local device statistics and a basic local career progression panel.
- Turkish, English, German and Spanish UI foundations.

## Run locally

Requirements: Node.js 20+.

```bash
npm install
npm run dev
npm test
npm run build
```

## GitHub Pages

The Vite build is configured for the repository Pages path and the deployment workflow runs on pushes to `main`. Before the first deployment, a repository administrator must enable Pages once in **Settings → Pages → Build and deployment → Source: GitHub Actions**. After that, successful pushes to `main` deploy to:

https://nexora88.github.io/PenaltyLegends/

## Important implementation boundaries

The current foundation is offline/local. Club selection, supporter visuals, drill definitions and skill unlocks are local prototypes; they are not connected to a server or shared career database. It does **not** yet provide authenticated cloud accounts, real transfers, licensed clubs/national teams, live events, server-validated global rankings, or a complete animation/audio production layer. These must be implemented and tested before being advertised as live features. Do not seed fake leaderboard entries or trust client-submitted scores.

## Project documentation

- [Product specification](docs/PRODUCT_SPEC.md)
- [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Asset and licensing policy](docs/ASSET_POLICY.md)
- [Implementation tracker](https://github.com/Nexora88/PenaltyLegends/issues/1)
# PenaltyLegends

**One Shot. One Legend.**

PenaltyLegends is evolving from a 3D set-piece game into an original, mobile-first, full-team 3D football game inspired by the depth of modern football simulations. The target experience is team control: movement, player switching, passing, dribbling, shooting, defending, teammate AI, full matches and career progression. The current build remains an early set-piece foundation; the full-team experience is a staged development target, not a shipped feature.

## Current playable foundation

- Real-time 3D pitch, goal frame/net, goalkeeper, ball and stadium lighting.
- Four original fictional clubs with distinct color identities and procedurally generated supporter sections; crowd motion reacts to shots.
- Touch/mouse drag to shape a shot; keyboard-accessible sliders for power and curve.
- Placed, driven, curled and chipped shot profiles with wind influence.
- Separate domain rule definitions for training, penalties, free kicks and corner deliveries.
- Structured drill catalogue and XP-gated skill-tree foundations.
- Clear/rain/snow visual weather and day/night lighting.
- Local device statistics and a basic local career progression panel.
- Turkish, English, German and Spanish UI foundations.

## Full-team development direction

The roadmap is to establish local career progression, build a renderer-independent match simulation, prove team control in a small-sided 3D match, then scale toward 11v11 and integrate set pieces as match situations. See [Full-team match architecture](docs/TECHNICAL_ARCHITECTURE.md#full-team-match-architecture) and [Product specification](docs/PRODUCT_SPEC.md#11-product-direction-full-team-football).

## Run locally

Requirements: Node.js 20+.

```bash
npm install
npm run dev
npm test
npm run build
```

## GitHub Pages

The Vite build is configured for the repository Pages path and the deployment workflow runs on pushes to `main`. Before the first deployment, a repository administrator must enable Pages once in **Settings → Pages → Build and deployment → Source: GitHub Actions**. After that, successful pushes to `main` deploy to:

https://nexora88.github.io/PenaltyLegends/

## Important implementation boundaries

The current foundation is offline/local. Club selection, supporter visuals, drill definitions and skill unlocks are local prototypes; they are not connected to a server or shared career database. It does **not** yet provide a complete team-controlled match, full 11v11 AI, authenticated cloud accounts, real transfers, licensed clubs/national teams, live events, server-validated global rankings, or a complete animation/audio production layer. These must be implemented and tested before being advertised as live features. Do not seed fake leaderboard entries or trust client-submitted scores. The initial full-team gameplay work should remain offline/local; do not modify Supabase without explicit approval.

## Project documentation

- [Product specification](docs/PRODUCT_SPEC.md)
- [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Asset and licensing policy](docs/ASSET_POLICY.md)
- [Implementation tracker](https://github.com/Nexora88/PenaltyLegends/issues/1)
