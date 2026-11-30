# Lucky Vault

An offline, single-player casino-style simulator for Android, initially targeting the Samsung Galaxy A15.

**This is a virtual-credit game only.** There are no deposits, withdrawals, payments, cash prizes, real-money wagering, or external casino accounts.

## Current status

The first commit establishes a mobile-first, offline-friendly web prototype that can later be packaged inside a native Android WebView shell.

- Lobby and game catalogue
- Local virtual-credit balance
- Basic slot-machine demo with simulated outcomes
- Local save using browser storage
- Responsive portrait layout
- No external assets, fonts, analytics, or network calls

## Run

Open `index.html` in a browser. The prototype is designed to work without an internet connection once the files are present locally.

## Planned Android packaging

The next phase is a Kotlin Android application with a local WebView runtime, Room-backed persistence, and a GitHub Actions APK build. The APK will be tested on a Samsung Galaxy A15 before performance claims are made.

## Project principles

- Offline-first; all game logic and assets stored locally
- Virtual credits only; no real-money functionality
- Original artwork, names, sounds, and animations
- Third-party assets included only when their licences permit redistribution
- Debug controls clearly labelled and kept separate from normal play

See [ROADMAP.md](docs/ROADMAP.md) and [ASSET_CREDITS.md](ASSET_CREDITS.md).


## Current development systems

- Offline Android WebView shell with a Room-backed virtual-credit wallet.
- 30-entry game catalogue, shared slot/roulette engines, Mystery Events, and Bonus Lab previews.
- Local lifetime statistics, claim-once achievements, daily virtual-credit rewards, and saved accessibility preferences.
- Optional synthesized UI tones; no external audio assets or network dependency.
- Debug and release APK build checks in GitHub Actions, including offline asset mirror verification and a 50 MB per-APK size ceiling.

All balances and rewards are simulated credits with no cash value. Several catalogue entries remain metadata/feature concepts rather than finished standalone games; this build is a development simulator, not a completed 30-game commercial product.
