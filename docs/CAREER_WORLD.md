# Career World and Competitive Progression

PenaltyLegends is built around a skill-first loop: play a set piece, review the outcome, train a weakness, improve the player, earn club interest, progress through a contract and season, and pursue national-team selection and verified events.

## Career economy
- Credits are earned through verified career milestones and training objectives.
- Attribute upgrades have increasing costs and a hard cap; upgrades never directly write competitive rank.
- Legacy points are a separate progression currency for non-statistical unlocks and cosmetics.
- No paid random reward crates and no pay-to-win attribute bundles.
- All balances, costs, upgrade outcomes and rewards must be revalidated by the server before persistence.

## Transfer and contracts
- Offers identify the originating and destination club, transfer fee, weekly wage, signing bonus, release clause, contract term, minimum reputation/overall and expiry.
- Accepting an offer is an atomic server transaction that closes the old contract, records immutable transfer history, creates the new contract and applies the signing bonus exactly once.
- The client may preview an offer but cannot set its club, wage, transfer fee or contract state.

## National team pathway
- The player declares an in-game nationality/eligibility choice.
- Eligibility uses an explicit senior-cap lock and the game's published rules.
- Call-up criteria are visible and include minimum overall, reputation and season progression.
- Call-up history is append-only; selection is server-owned.

## Seasons, events and rankings
- Seasons define dates, ruleset version, divisions and reset policy.
- Event rewards require a verified attempt ID, event window, qualifying score and an idempotent claim.
- Global, club and national leaderboards aggregate validated results only; training attempts never enter ranked totals.
- Tie-breaking is deterministic and documented. Suspicious submissions are quarantined.

## Mode-specific gameplay
- Penalties: five-attempt sequence, keeper response and placement/pressure scoring.
- Free kicks: distance/angle variation, wall geometry and wall collision before keeper/goal evaluation.
- Corners: corner-arc start and landing-zone delivery scoring; a corner is not incorrectly scored as a direct goal.
- Training: repeatable drills and personal records, excluded from ranked points.

## Authority boundary
The TypeScript rules in the client are deterministic previews and test fixtures, not a security boundary. Supabase Auth, RLS-protected player data and trusted server functions must own career writes, contracts, eligibility, result validation, event claims, currency and ranking aggregation. Do not publish live leaderboards until server-side replay/idempotency and abuse tests pass.

## 3D quality guardrails
The career hub is a separate presentation layer. It must not reduce the Three.js scene's model quality, animation fidelity, lighting, shadows, materials or frame-time budget. Character/keeper animation integration requires a validated rig, animation retargeting, contact timing and target-device profiling before release.
