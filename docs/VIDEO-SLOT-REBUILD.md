# Video-slot rebuild standard

## Non-negotiable presentation rules

- No emoji or platform-font pictograms in reels, paytables, bonus boards or in-game feature scenes.
- Use original illustrated assets or assets with explicit redistribution rights. Record source, creator, licence and modification permissions before bundling.
- The target is a premium modern video-slot presentation: dedicated theme art, dimensional symbols, layered backgrounds, lighting, reel anticipation, staggered stops, winning-symbol treatment, transitions and feature-specific scenes.
- The game must remain fully offline after installation. No runtime calls to casino providers, remote game servers or asset CDNs.
- All balances and awards remain virtual credits with no cash value.

## Current corrective change

The first rebuild PR replaces reel emoji with authored inline SVG symbols and per-theme colour palettes. This provides consistent rendering across Android fonts and removes emoji from the reel windows. It is an interim vector pass only; it does not meet the final illustrated-art acceptance standard.

## Flagship-first delivery order

1. **Rendering foundation:** move from the current three-reel, one-row presentation to a responsive five-reel, three-row cabinet with a deterministic local outcome model, per-reel anticipation and stop timing, paylines and a paytable.
2. **Flagship game — Olympus Storm:** original mythic temple environment, bespoke symbol set, animated wild/scatter symbols, cascading wins, expanding multipliers, free spins and a dedicated bonus presentation.
3. **Feature presentation:** authored transitions, win-line paths, symbol highlights, coin/particle effects, feature intro/outro scenes, skip controls and reduced-motion equivalents.
4. **Audio:** original/licensed looping ambience and event cues, all bundled locally with independent music/effects controls.
5. **Quality gate:** outcome tests, replayable seeds, wallet settlement tests, offline request audit, asset licence audit, Android build and physical-device profiling.
6. **Reusable studio framework:** only after the flagship passes the visual and gameplay gate, migrate the rendering and feature modules to other slot themes. Catalogue count must never be represented as completed-game count.

## Acceptance gate for a finished slot

- Five reels and three visible rows in portrait and landscape layouts.
- Every symbol is bespoke illustrated artwork; no emoji, generic text glyphs or placeholder circles.
- Dedicated title/lobby art, cabinet background, symbol set, paytable and bonus art.
- Reel motion has acceleration, sustained spin, anticipation and independently staggered stops.
- Wins visibly identify the winning symbols and paylines or cluster.
- Every advertised feature is playable, not a static preview or fabricated result.
- All displayed awards reconcile exactly with the local game engine and wallet in integer pence.
- Feature and round progress survive interruption safely.
- Full offline operation and documented redistribution rights for every bundled asset.
- Verified on the target Android handset; CI success alone is not device sign-off.

## Architecture decision

The Parol Nights Phaser project is a useful technical reference for a five-reel renderer, state machine and feature playback, but its repository-wide asset redistribution rights are not established. Do not copy its assets or source into Lucky Vault without permission and a clear licence. Implement an original local renderer and outcome engine instead; keep the UI presentation separate from the wallet settlement boundary.

## Status

- [x] Remove emoji from reel symbols.
- [x] Add theme-sensitive original vector symbol rendering.
- [ ] Replace interim vectors with bespoke illustrated symbol artwork.
- [ ] Replace three-by-one reel layout with five-by-three reels.
- [ ] Implement and validate the Olympus Storm flagship feature set.
- [ ] Expand the flagship framework to the remaining catalogue.
- [ ] Complete physical Android QA and release sign-off.
