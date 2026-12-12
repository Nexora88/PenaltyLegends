# PenaltyLegends Product Specification

## Product promise

A polished football skill game built around the decisive moment of a set piece. A session should be quick to enter and satisfying to master, while career progression, club identity, national-team ambitions, events and statistics create reasons to return.

This specification defines the target experience. A feature is not shipped merely because a screen or animation exists; it must work end to end.

## 1. Primary navigation

- Home / Continue Career
- Play
- Training Ground
- Career Hub
- Club & National Team
- Statistics
- Events
- Leaderboards
- Player Profile / Settings

Keep the navigation compact on mobile. Deep systems belong in contextual sub-pages rather than a crowded home screen.

## 2. Gesture-based kick system

### Main gesture

The default interaction is a single touch-and-release gesture over the kick area:
1. Touch begins: establish the initial contact point and show a subtle aiming guide.
2. Drag: the path selects aim and lateral shape; drag distance maps to requested power within a safe, learnable range.
3. Release: lock the input and begin the kick animation and ball simulation.
4. Result: show trajectory replay, target deviation, power, technique and outcome.

Do not make the entire mechanic depend on a tiny button. Use a forgiving touch region and prevent browser page scrolling while the player is actively performing a kick. Provide haptic feedback only when supported and permitted by device settings.

### Input model

Normalize gesture coordinates into a device-independent input vector. Clamp invalid values. Keep the input model separate from rendering so the same inputs can be tested without a browser.

Inputs include:
- target direction and elevation;
- requested power;
- lateral curve;
- technique selection;
- optional run-up/timing modifier;
- weak-foot preference and player attributes.

A clear control overlay must explain how the gesture maps to the shot. Add adjustable sensitivity and an alternative tap-to-aim / power control for accessibility.

### Shot techniques

- Placed: controlled accuracy, lower power ceiling.
- Driven: fast, flatter trajectory.
- Curled: increased lateral bend with a power trade-off.
- Chipped: lofted trajectory for selected situations.
- Knuckle-style: advanced, less predictable flight; only if simulation and animation can support it fairly.

Technique choice must be explicit and understandable, not a hidden random bonus.

## 3. Modes

### Training Ground

Training is the safe place to learn and improve without ranking pressure. It should include:
- target-zone accuracy drills;
- power calibration;
- curve and bend drills;
- penalty placement routines;
- free-kick wall and keeper challenges;
- corner delivery to marked zones;
- repeatable personal-best challenges;
- optional coaching overlays and replay comparison.

Training rewards should be cosmetic or progression-oriented and must not inflate competitive leaderboards.

### Penalty Challenge

Support a complete penalty sequence with:
- configurable shot placement and power;
- goalkeeper stance and anticipation;
- fair, bounded keeper behavior;
- clear round and tie-break rules;
- result summary and replay;
- difficulty progression.

The player should be able to understand why a shot scored, missed or was saved.

### Free-Kick Challenge

Vary distance, angle, wall height/position, keeper placement and target zones. Include direct free-kick scenarios and practice variants. Scoring should account for placement, difficulty and outcome, with a published formula.

### Corner Delivery

Corner play is a delivery challenge, not a full 11-v-11 match. Let the player select an intended zone and delivery type, then execute a touch gesture for trajectory and power. Evaluate accuracy, height, bend and landing-zone quality. Later versions may add a small set of animated attacking/defending targets, but do not imply full match simulation.

## 4. Career

### Player identity

Create an original player identity with display name, country/eligibility choice, preferred foot, role and visual customization. Avoid collecting unnecessary personal information.

### Development

Attributes may include:
- shot power;
- placement accuracy;
- curve;
- technique;
- composure;
- weak foot;
- stamina;
- development potential.

Attribute growth comes from verified training and career activity. Use caps, diminishing returns and clear upgrade costs to avoid runaway stats.

### Club journey and transfers

Use fictional clubs initially. A career can include:
- initial club/pathway;
- role and set-piece responsibility;
- performance objectives;
- club reputation and squad role;
- offers with transparent requirements;
- transfer decisions and a transfer history;
- season summaries.

Transfers should be based on server-owned career state and published rules. Do not let the client directly set a club, contract, reputation or eligibility.

### National team

National-team selection is a career milestone based on declared in-game eligibility and performance. Use fictional national-team branding until official rights are secured. Show selection criteria and call-up history transparently.

## 5. Statistics

Personal statistics should include:
- attempts, goals, saves and misses;
- conversion rate by mode;
- accuracy by target zone;
- average and distribution of power;
- success by distance and angle;
- technique usage and outcomes;
- weak-foot performance;
- corner delivery zone accuracy;
- weather and stadium context;
- training progress and personal records.

Show sample size alongside percentages. Do not present tiny samples as meaningful rankings. Distinguish training data, career data and ranked competitive data.

## 6. Leaderboards and events

Leaderboards:
- global player ranking;
- club contribution ranking;
- national-team contribution ranking;
- seasonal divisions;
- event-specific rankings.

Rules:
- only validated ranked attempts count;
- training attempts do not affect ranked points;
- ranking formulas and reset dates are visible;
- ties use documented tie-break rules;
- no fake seed players, fabricated activity or placeholder rankings in production;
- suspicious results are quarantined pending review rather than silently published.

Events:
- scheduled start/end and timezone;
- published eligibility, scoring and rewards;
- event-specific stadium/weather theme;
- server-controlled configuration;
- event result audit trail;
- localized announcements and clear status states.

## 7. Weather and stadium atmosphere

Weather presets:
- clear;
- overcast;
- rain;
- snow.

Environmental parameters may include wind direction/speed, surface wetness, visibility and temperature presentation. The game must communicate when weather affects ball behavior. Do not apply hidden or inconsistent modifiers.

Visual/audio systems:
- day, dusk and night lighting;
- stadium-specific crowd loops;
- crowd intensity based on context;
- kick, net, post and save audio;
- camera shake and impact effects with reduced-motion settings;
- wet turf, snow accumulation or surface response only where performance permits.

## 8. UX and accessibility

- Mobile-first layout and large touch targets.
- No hover-only information or controls.
- Respect reduced motion and sound preferences.
- Captions or visual cues for important audio feedback.
- Adjustable camera shake, effects, haptics and control sensitivity.
- Keyboard and gamepad support where practical.
- Clear loading, offline, reconnecting, error and empty states.
- Avoid flashing effects and provide a reduced-effects mode.

## 9. Localization

All user-facing strings must come from a localization system. No hardcoded UI text in components. Include pluralization, number formatting, date/time zones and fallback behavior. Keep team names, event names and generated content in the same translation pipeline.

## 10. Release acceptance

A mode is complete only when:
- tutorial and controls work on supported touch devices;
- gameplay outcomes are reproducible in automated scenarios;
- animation, camera and audio communicate the same outcome;
- stats persist correctly;
- network loss and retry behavior are handled;
- accessibility and localization are complete;
- performance targets are met on the agreed device matrix;
- no unvalidated score or reward can enter competitive systems.
