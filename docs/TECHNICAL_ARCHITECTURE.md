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


## Full-team match architecture

The product direction is a team-controlled 3D football simulation. Preserve the existing Three.js set-piece scene and physics as a working mode; do not replace it with an untested rewrite. Build the match engine as a separate, renderer-independent domain module and connect it to Three.js through a thin adapter.

### Simulation layers
- **Match state:** period/clock, score, restart state, possession, active phase and result.
- **Entities:** stable player IDs, team IDs, role/position, attributes, stamina, current action and world transform.
- **Input intent:** normalized movement vector, sprint, pass type, shoot, tackle/press and player-switch request. Input adapters translate touch, keyboard and gamepad into the same schema.
- **Ball state:** owner/last touch, position, velocity, flight/ground state and contact events.
- **Team AI:** formation anchors, support runs, passing-lane selection, marking, pressure, defensive shape and goalkeeper positioning.
- **Rules:** goals, out-of-play, throw-ins, corners, goal kicks, fouls and free-kick/penalty restarts as explicit state transitions.
- **Presentation adapter:** interpolates simulation snapshots into Three.js transforms, animation parameters, camera targets, audio and HUD events. Rendering must not decide match outcomes.

### Safe scaling strategy
- Start with a tested 3v3/5v5 prototype to validate possession, player switching, passing, shooting, teammate support and opponent pressure.
- Keep player count, pitch dimensions and formation data configurable so the same systems can scale toward 11v11.
- Use fixed-step simulation with bounded frame catch-up; interpolate visuals between simulation ticks.
- Use stable IDs and deterministic tie-breaking for AI decisions. Test reproducibility within a documented tolerance; do not claim cross-browser lockstep without evidence.
- Pool repeated meshes/effects, instance crowd/stadium elements, use LOD and adaptive render resolution. Profile on actual Android hardware before increasing active player counts or animation complexity.

### Input and camera contracts
- One normalized input contract must serve touch, keyboard and gamepad.
- Player switching must be context-aware but never trap the user on one player; provide a manual switch action and a visible selected-player indicator.
- Touch controls must be configurable, reachable in landscape orientation and safe from browser gestures.
- Camera behavior is presentation-only and must not change simulation or ball outcomes.

### Test gates
- Unit tests: movement bounds, possession ownership, pass target selection, ball contact, shot resolution, player switching and match-state transitions.
- Scenario tests: kickoff, completed pass, intercepted pass, shot/save/goal, ball out, throw-in, corner, free kick and halftime/fulltime.
- AI tests: support-run selection, defensive marking, pressure limits and no overlapping/teleporting player corrections.
- Integration tests: simulation snapshots render consistently in Three.js; pause/resume and tab stalls do not skip match state.
- Device tests: touch layout and stable frame pacing on a representative Android phone plus desktop browser. Record device/browser and measured results; do not claim physical-device testing unless it happened.

### Existing boundaries
The current client-side career and ranking functions are local domain previews, not a trusted online authority. Keep career saves offline/local for the first playable career milestone. Do not add or modify Supabase, cloud accounts, online transfers or public rankings as part of the initial full-team gameplay work. Online competitive results require a separate server-authoritative design and explicit approval.
