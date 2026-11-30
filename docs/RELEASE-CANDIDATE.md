# Lucky Vault — Release Candidate Record

## Latest CI candidate

- Branch: `main`
- Commit: `eb8e3b1815fa4c1c9f44c2b21568af95ae8f0e48`
- Workflow run: [Android debug build #318](https://github.com/SelfBot2004/Casino-APK/actions/runs/46411076694)
- Result: **Success**
- Checks passed: game-engine tests, offline asset mirror parity, Android debug build, Android release build, APK size limits, artifact upload.
- Artifact: `lucky-vault-apks` (GitHub Actions artifact ID `15374385998`; retention expires 14 days after creation).

## Produced APKs

| Output | Size | Status |
|---|---:|---|
| `debug/app-debug.apk` | 1,959,205 bytes | Debug-signed APK; candidate for device testing |
| `release/app-release-unsigned.apk` | 112,488 bytes | Unsigned release output; not a final installable release |

The previous build outputs were measured and both happened to be below 50 MB. The current Phase 2 policy reports actual sizes without a hard ceiling; storage efficiency must not limit the completeness or quality of the app. The release APK is intentionally unsigned; do not distribute it as the final app.

## Remaining release gates

1. Install and test the debug APK on a physical Samsung Galaxy A15 5G.
2. Verify first launch, airplane mode, wallet persistence, game/bonus flows, roulette, Mystery Events, Backroom release gating, navigation, sound, accessibility, and screen scaling.
3. Confirm installed size, memory use, battery impact, and stability on the target device.
4. Complete the unfinished content requirement: 30 individually complete slot experiences with working declared bonus mechanics. Current catalogue metadata/shared engine does not prove 30 bespoke finished games.
5. Obtain the owner's release signing key and configure signing secrets securely outside the repository. Never commit a keystore or passwords.
6. Build, verify the signature, and install the signed release APK; then publish release notes and the final artifact.

## Release decision

**Status: Release candidate build produced; final release NOT approved.**

CI success proves that the configured automated checks and APK packaging completed. It does not prove physical-device QA, complete game content, or release signing.
