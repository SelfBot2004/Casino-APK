# Lucky Vault

An offline-first, single-player Android casino-style simulator, initially targeting the Samsung Galaxy A15.

**Virtual credits only.** There are no deposits, withdrawals, payments, cash prizes, real-money wagering, or external casino accounts.

## Current development build

- Native Kotlin Android shell with a local WebView interface and Room-backed virtual-credit wallet.
- 30-entry catalogue with 29 slot concepts and a separate European roulette hybrid. Catalogue entries are not all completed standalone games.
- Shared slot engine, theme-specific symbol sets and cabinet backdrops, moving reel strips and landing effects across all 29 slot entries.\n- Phase 2 mobile controls: auto-spin batches, turbo spin, quick bet presets, staggered reel stops, win-tier effects and optional haptics.
- Animated European roulette wheel with 37 numbered pockets and a result-aligned moving ball.
- Mystery Events with retryable virtual rewards and independent Bonus Lab previews.
- European single-zero roulette with Standard, La Partage and En Prison settlement.
- Local lifetime records, achievements, daily virtual-credit rewards and event history.
- Saved sound and accessibility preferences, release-gated developer controls, and dialog-aware Android Back navigation.
- Original CSS interface artwork, vector launcher icon and optional locally synthesized sound cues.
- No external runtime network dependency; web assets are bundled in the APK.

## Build and test

Run the automated JavaScript checks:

```sh
npm test
```

The GitHub Actions workflow builds a debug APK and an unsigned release APK, reports the actual APK sizes and SHA-256 checksums without imposing an arbitrary size ceiling, and uploads them as a temporary workflow artifact.

The unsigned release APK is not store-ready. A signed release requires a separate signing configuration and key management.

## Device validation still required

The Android build must complete successfully, then the APK needs to be installed and exercised on a physical Samsung Galaxy A15. The emulator/CI build does not establish real-device performance, battery use, animation smoothness or save recovery.

## Project principles

- Offline-first; game logic and assets are stored locally.
- Virtual credits only; no real-money functionality.
- Original artwork, names, sounds and animations.
- Third-party assets only when redistribution rights are clear.
- Debug controls are labelled and disabled in release builds.

The development roadmap and release gates are documented in [docs/ROADMAP.md](docs/ROADMAP.md).

## Asset and feature status

The reel and roulette motion is lightweight original CSS/DOM animation with theme-specific emoji symbol sets and CSS cabinet artwork, not bespoke frame-by-frame character animation for every slot. Bonus Lab systems are previews; individual bonus games, character animation scenes, unique slot backgrounds and full roulette presentation still need dedicated implementation. The asset/licence register is in [ASSET_CREDITS.md](ASSET_CREDITS.md).
