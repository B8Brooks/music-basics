# 🎵 Music Basics

An interactive web app for learning music from absolute scratch: what a beat
is, how to count it, and how to tell melody from harmony — with sound demos
your browser plays live.

**Live site:** https://b8brooks.github.io/music-basics/

## Activities

- 🚀 **Start Here** — a guided lesson (the default view): the beat & tempo,
  rhythm (six pickable patterns), melody (nine tunes), harmony (a
  tap-to-hear chord palette), then how the parts stack into a song
- 🎹 **Keyboard** — a playable piano (touch or computer keys). Free play, or
  pick a tune and follow the lit key to play it note by note
- 🎼 **Tune Library** — nine public-domain songs with an auto-generated
  backing band, a mixer (volume / mute / solo per layer), tempo control, and
  three play modes: once through, loop, or a 2-bar practice loop. 3/4 songs,
  count-ins and pickup notes are handled, including when looping
- 🎧 **Listening Room** — guided listening notes around official YouTube
  embeds of well-known hits. The app hosts no copyrighted audio
- 🎛️ **Song Builder** — an original 8-bar pop arrangement (C–G–Am–F) with
  the same mixer, tempo control, and full / 2-bar loops
- 🥁 **Tap the Beat** — tap along with the drums for timing feedback.
  Bluetooth audio delay skews the scores; use wired audio or the speaker
- 🧠 **Ear Quiz** — five-question rounds by topic (Beat & Rhythm, Melody &
  Harmony, Mixed) drawn from seven question types

All audio is synthesized in the browser with the Web Audio API. Melodies are
public-domain compositions; there are no audio files.

## Tech

- React 18 + Vite; no backend, no accounts, no state library
- `src/lib/engine.js` — synth, sequencer, mixer, mobile audio unlock
- `src/lib/songs.js` — song data, rhythm patterns, arrangement generators
- Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push
  to `main`

`index.html` at the repo root is the Vite entry file. Do not replace it with
a built file: the deploy workflow builds the site from `src/`.

## Development

```bash
npm install
npm run dev            # local dev server
npm run validate       # check song data, rhythm patterns and arrangements
npm run build          # production build into dist/
npm run preview        # serve the production build locally
npm run build:single   # everything inlined into dist-single/index.html
```
