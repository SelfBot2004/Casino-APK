# Lucky Vault — master development roadmap

This file mirrors the 18-phase roadmap maintained in the project conversation. Status is conservative: a catalogue entry or shared engine is not the same as a finished, individually playable slot.

## Product requirements

- Android APK for the Samsung Galaxy A15 5G; portrait-first, touch-friendly.
- Fully offline after installation; all runtime assets bundled locally.
- No arbitrary APK or installed-size ceiling; keep the build lean, but never cut useful content or quality to meet a storage quota.
- 30 slot concepts, plus Roulette Room, Bonus Lab, Mystery Events and Backroom.
- Persistent local wallet and game records.
- Virtual GBP credits only. No deposits, withdrawals, purchases, cash prizes or real-money wagering.
- Original artwork/audio or assets with documented redistribution rights.

## 18-phase roadmap and current status

| Phase | Scope | Status |
|---|---|---|
| 1 | Android project foundation and offline architecture | Implemented; CI build verification ongoing |
| 2 | Installable Android APK | Debug and unsigned release builds configured; physical A15 install required |
| 3 | Main lobby, navigation and responsive interface | Implemented; physical-device layout check outstanding |
| 4 | Persistent virtual wallet and local records | Room-backed wallet implemented; restart/recovery test outstanding |
| 5 | Shared slot engine, reel evaluation and payout safeguards | Shared engine and regression tests implemented; advanced feature depth remains |
| 6 | Four flagship slot concepts | Catalogue themes exist; bespoke presentation and bonus rounds remain |
| 7 | Full 30-slot catalogue | 30 concepts listed; 29 slot entries share engine/animation; 30 distinct content-complete games are not finished |
| 8 | Roulette Room | European single-zero engine and table rules implemented; physical UX test outstanding |
| 9 | Mystery Events | Eight offline event types, progress and virtual rewards implemented |
| 10 | Bonus Lab | Preview systems implemented; full standalone bonus-game experiences remain |
| 11 | Backroom | Local developer/testing controls implemented; verify release gating on device |
| 12 | Records and progression | History, statistics, achievements and daily rewards implemented; persistence test outstanding |
| 13 | Original assets and audio | Vector icon, CSS artwork and procedural sound implemented; bespoke symbol art, characters and cutscenes remain |
| 14 | Roulette rules and table systems | European, La Partage and En Prison settlement plus table profiles implemented |
| 15 | Settings and accessibility | Sound, reduced motion, contrast, text size and compact layout settings implemented |
| 16 | Mobile performance and layout | Responsive layout and motion controls implemented; Galaxy A15 profiling remains |
| 17 | Quality assurance | JavaScript tests, asset parity checks and CI builds configured; physical-device QA remains |
| 18 | Release preparation and future updates | APK pipeline and size checks configured; signing, release packaging and device sign-off remain |

## Phase 2 mobile interaction and animation additions

- Auto-spin batches (10, 25 or 50) with automatic stop on insufficient credits, app backgrounding, game closure or failed round settlement.
- Turbo-spin option for shorter reel cycles.
- Five quick bet presets (10p, 50p, £1, £5 and £10).
- Staggered three-reel stopping, individual reel landing feedback, win-tier messaging and jackpot-style visual emphasis.
- Optional short win haptics on Android devices that support WebView vibration; optional sound remains separately controlled.
- System reduced-motion preference is respected in addition to the in-app setting.
- The APK size target is flexible: asset quality and completeness take priority, while memory, battery and frame pacing remain performance requirements.

## Release gates still open

1. Confirm the latest Android debug build workflow on main passes tests, asset parity, debug APK and unsigned release APK steps.
2. Install the debug APK on a physical Samsung Galaxy A15 5G.
3. Test first launch, airplane-mode play, wallet persistence after force-close/restart, slot payouts, Mystery Event states, roulette settlement, Android Back, accessibility settings, sound and screen scaling.
4. Profile memory, battery, thermal behaviour and animation smoothness on the target phone; optimise actual bottlenecks rather than enforcing a fixed install-size cap.
5. Fix device-specific defects and rerun CI.
6. Produce a signed release only after the owner creates/supplies a signing key and configures it securely. Never commit a keystore or passwords to the repository.

## Current implementation limits

- The catalogue is 30 entries: 29 slot concepts and a separate roulette-hybrid entry. Catalogue metadata does not imply 30 fully bespoke games.
- Reel motion is a shared lightweight CSS/DOM system with theme-specific symbol sets and cabinet styling. Individual illustrated symbols, bespoke character animation and unique bonus cutscenes remain outstanding.
- Bonus Lab contains previews of bonus mechanics; it is not yet a set of 30 complete bonus games.
- CI success does not prove real-device performance, save recovery, accessibility or correct rendering on the Galaxy A15.

## Acceptance checklist

- [ ] 30 slots are individually playable and their declared bonus mechanics work.
- [ ] Mystery Events start, progress, complete, expire and award virtual credits exactly once.
- [ ] Wallet and records survive app restarts and malformed/corrupt local state safely recovers.
- [ ] Roulette payouts are correct for every supported table rule.
- [ ] App runs in airplane mode with no external runtime requests.
- [ ] APK size, installed size, memory use and battery impact are measured and documented; no hard storage ceiling overrides content quality.
- [ ] Galaxy A15 physical-device test plan passes.
- [ ] Release signing and reproducible release notes are complete.

All outcomes and balances are simulated virtual credits with no monetary value.
