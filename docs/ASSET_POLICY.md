# PenaltyLegends Asset Sourcing and Licence Policy

## Non-negotiable rule

A public download does not automatically mean an asset is free to redistribute or bundle in a game. Verify the exact asset, creator, licence version and attribution requirements before adding any model, texture, animation, sound, font, logo or dataset.

Do not bundle ripped assets from commercial games, broadcasts, clubs, leagues or player likenesses. Do not use real club crests, national federation marks, player likenesses, official kits or competition branding without the appropriate rights.

## Candidate sources

These are starting points for evaluation, not blanket approval for every file on each site.

| Source | Candidate use | Licence approach |
| --- | --- | --- |
| Three.js | WebGL renderer and examples | MIT; retain required notices |
| Rapier | Physics simulation | Apache-2.0; retain notices and check dependencies |
| Poly Haven | PBR textures, HDRIs and models | Assets are offered as CC0; record the individual asset page |
| Kenney | UI and supporting game assets | Kenney assets are generally CC0; verify the selected pack |
| Quaternius | Characters and animation packs | Check the licence attached to the exact pack |
| ambientCG | Grass, fabric, concrete and other materials | CC0; record the individual material |
| Freesound | Crowd and football sound effects | Licence varies by recording; use only assets with compatible rights and attribution records |
| 3DAssets.dev football grounds pack | Stadium and training-ground props | The pack page reports CC0; verify each selected file and provenance before bundling |

## Asset register

Every bundled asset must have an entry with:
- asset ID and local path;
- source page and direct download page;
- creator/author;
- exact licence name and version;
- required attribution text;
- download date;
- modifications made;
- whether redistribution and commercial use are permitted;
- reviewer and approval status.

Keep the register in the repository and ship required third-party notices with release builds.

## Visual identity

Create original fictional club identities, national-team identities, badges, kits, sponsor marks and competition graphics. Real-world names and marks require a separate rights review. Avoid designs that imitate an existing club crest or kit too closely.

## Audio and fonts

Audio files need individual licence checks and attribution where required. Fonts must be checked for embedding and redistribution permissions. Do not assume that a free streaming preview grants permission to bundle the source file.

## Performance and technical quality

- Prefer glTF/GLB for 3D interchange.
- Use sensible texture resolutions and compressed formats.
- Generate LODs for complex stadium assets.
- Optimize meshes and avoid excessive draw calls.
- Keep source files and optimized runtime files organized separately.
- Record asset origin and licence before an asset is merged.

## Review checklist

- [ ] Exact asset page reviewed.
- [ ] Licence and version recorded.
- [ ] Commercial use and redistribution rights confirmed.
- [ ] Attribution text captured where required.
- [ ] No third-party marks or likenesses without permission.
- [ ] File optimized and tested on target devices.
- [ ] Asset register updated.
- [ ] Required notices included in the release.
