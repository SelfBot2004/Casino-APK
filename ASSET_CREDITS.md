# Asset credits and licence register

No third-party art, music, sound effects, fonts, or game files are bundled in the initial prototype.

Every external asset added later must have a record containing:

| Field | Required information |
|---|---|
| Asset / pack | Exact filename and pack name |
| Creator | Artist or publisher |
| Source | Original download page |
| Licence | Exact licence name and version |
| Redistribution | Confirmation that APK redistribution is permitted |
| Changes | Whether edits/conversions are permitted and what was changed |
| Attribution | Required credit wording |

Free access or free download does not automatically grant redistribution rights. Do not copy commercial casino game logos, symbols, characters, animations, music, sound effects, or extracted game files. Prefer original commissioned/generated assets or packs with clear redistribution permissions.

## Original Lucky Vault interface assets

The current interface artwork is authored in CSS/HTML. Reel symbols use original inline SVG shapes and gradients authored in the project; lobby cards still use catalogue glyphs. The SVG reel artwork is a temporary original vector set, not licensed third-party art. The launcher icon is an original Android vector drawing; optional UI tones are generated locally at runtime with Web Audio. No third-party art, music, or sound files are included. The asset mirror check in CI ensures the offline Android bundle matches the root web prototype. Any future external packs must be recorded above before being bundled.
