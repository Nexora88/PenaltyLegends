# PenaltyLegends Technical Architecture

## Goals

- Make the kick mechanic responsive and consistent across mobile and desktop.
- Keep simulation rules independent from rendering and UI.
- Make competitive results server-validated.
- Scale content without coupling career, events, rendering and persistence.
- Make failures observable and recoverable without inventing successful results.

## Proposed application layers

### Client application

- **App shell:** navigation, routing, loading and error boundaries.
- **Presentation:** responsive menus, HUD, accessibility and localization.
- **Input:** touch, pointer, keyboard and optional gamepad adapters.
- **Simulation adapter:** converts normalized kick intent into simulation commands and renders simulation state.
- **3D renderer:** Three.js scene, cameras, lighting, animation, particles, stadium and weather.
- **Domain client:** typed requests and read models for career, profile, stats, events and rankings.
- **Local cache:** non-authoritative preferences and safe offline UI state only.

### Domain modules

Keep domain logic in independently testable modules:
- player identity and attributes;
- kick intent and technique;
- penalty rules;
- free-kick rules;
- corner-delivery evaluation;
- training drills;
- career progression;
- club and transfer rules;
- national-team eligibility;
- event configuration;
- statistic aggregation;
- ranking calculation.

### Server boundary

The server owns:
- account/profile authorization;
- career progression and attribute changes;
- club membership and transfer history;
- national-team eligibility and call-up state;
- attempt creation and completion;
- ranked result validation;
- rewards and event points;
- leaderboard aggregation and season state.

The client may submit an input record and simulation evidence, but it must never submit a trusted final score, reward amount, career level or ranking total.

## Rendering and performance

Three.js is the rendering candidate. Use:
- glTF/GLB assets with optimized meshes and texture sizes;
- level-of-detail and distance-based effects;
- instancing for repeated stadium objects;
- compressed textures where supported;
- pooled particles and audio sources;
- adaptive pixel ratio and quality settings;
- lazy loading of nonessential content;
- graceful fallback when WebGL or a device capability is unavailable.

Define measurable performance budgets after a representative target-device matrix is agreed. Profile actual devices; do not rely only on desktop development results.

## Ball simulation

Rapier is the candidate physics engine. The simulation should use a fixed timestep and a bounded, normalized kick-intent schema. Keep simulation versioned.

Test scenarios should cover:
- stationary ball initialization;
- ground contact and bounce;
- goal frame and net collision;
- goalkeeper collision;
- wall collision;
- spin/curve response;
- rain/wet-surface modifier;
- wind modifier;
- extreme and malformed input clamping;
- deterministic replay within the defined tolerance.

Do not claim deterministic lockstep across browsers until it has been proven. For ranked play, the server must validate the input envelope, physics version, scenario configuration and outcome against trusted rules. Consider server-side re-simulation for ranked attempts. Store enough evidence to audit disputed results.

## Data and API design

Candidate persistence: Supabase Auth + Postgres + Edge Functions. This is a design candidate, not a deployed or configured backend.

Suggested entities:
- profiles;
- player_careers;
- player_attributes;
- clubs;
- club_memberships;
- transfers;
- national_teams;
- national_team_selections;
- attempts;
- validated_results;
- training_records;
- events;
- event_entries;
- seasons;
- leaderboard_snapshots;
- asset_licences.

Use stable IDs, timestamps, explicit state transitions and append-only audit records for competitive results. Avoid storing derived totals as client-writable values.

## Security model

- Enable row-level security on user-owned records.
- Use least-privilege service roles only in trusted server environments.
- Never expose service-role secrets in browser bundles.
- Validate every mutation on the server.
- Bind attempts to authenticated player, mode, session and scenario.
- Use one-time attempt IDs and idempotency keys.
- Enforce rate limits and reject replayed or expired attempts.
- Validate all numeric ranges and enum values.
- Keep a versioned scoring/ruleset for every season and event.
- Quarantine suspicious attempts for review.
- Do not enable public ranked leaderboards before abuse testing passes.

## Quality gates

Required CI stages:
1. dependency and lockfile validation;
2. formatting and lint;
3. TypeScript typecheck;
4. unit tests for domain rules;
5. physics scenario tests;
6. API/security tests;
7. browser end-to-end flows;
8. mobile viewport and touch input checks;
9. accessibility checks;
10. production build and artifact smoke test.

Pull requests should include a concise test report and screenshots/video for visual changes. No direct-to-main changes for substantial gameplay work; use reviewed branches and PRs.

## Observability

Capture privacy-conscious error events for:
- asset load failures;
- WebGL context loss;
- simulation initialization and invalid inputs;
- API failures and retry outcomes;
- failed persistence;
- result validation rejection;
- performance regressions.

Never log secrets, authentication tokens or unnecessary personal data.

## Open decisions before implementation

- Exact supported browsers and minimum device performance tier.
- Whether the first release is browser-only or includes native wrappers.
- Exact physics engine version and simulation validation strategy.
- Supabase project/environment and migration ownership.
- Initial fictional club and national-team data model.
- Supported localization languages.
- Performance budgets based on representative physical devices.
