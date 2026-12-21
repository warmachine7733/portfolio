# Audio

## purr.wav
Real cat purr recording, trimmed to an ~8 s seamless loop (from 0:03), mono, 22.05 kHz, 16-bit WAV,
peak-normalised, 60 ms tail→head crossfade. Transcoded in a browser (decodeAudioData → OfflineAudioContext).

- Source: "Cat purring.ogg", Wikimedia Commons — https://commons.wikimedia.org/wiki/File:Cat_purring.ogg
- Author: Peter Hull
- Licence: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0/
- Changes: trimmed, downmixed to mono, resampled, normalised, crossfaded for looping.

Attribution line (site footer): Cat purr: "Cat purring" by Peter Hull, CC BY-SA 4.0, via Wikimedia Commons (trimmed).

Playback (src/scene/sound.ts): on by default; starts as a continuous loop on the first click/tap/key (browser rule), always on (no toggle); if this file fails to load the page stays silent (no synth fallback).

## meow.wav
Single cat meow, ~0.78 s, mono, 22.05 kHz, 16-bit WAV, silence-trimmed, low-passed and resampled, peak-normalised, 8 ms fades.

- Source: "Meow.ogg", Wikimedia Commons — https://commons.wikimedia.org/wiki/File:Meow.ogg
- Author: Dcrosby (original uploader, English Wikipedia)
- Licence: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0/
- Changes: trimmed, resampled, normalised, faded.

Played once when the cat is clicked awake and stretches (src/scene/sound.ts → playMeow). Credited in the site footer.
