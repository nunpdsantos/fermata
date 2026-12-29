# Fermatina

Interactive music theory, from the instrument out. A virtual piano or guitar fretboard is always in reach; theory — scales, chords, intervals, keys, the circle of fifths — is explored on it directly. Alongside the explorer sits a structured 9-level curriculum (118 modules, 870 exercises) with spaced-repetition review.

**Live:** https://fermatina.com/ (called Fermata until 14 November 2026; the old address, https://fermata-music.vercel.app/, keeps working and tells learners how to bring their progress along: a browser keeps progress per address, so it moves by Export there and Import here).

- English, Portuguese, and Spanish
- Offline-capable PWA (installable, Workbox precaching)
- Single-user and local-first: progress lives in your browser, no accounts
- Every lesson and the glossary also as plain pages that read without JavaScript, in all three languages (https://fermatina.com/en/, generated at build time from the app's own data: `src/site/`, `scripts/pages/`)

**Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Zustand, with VexFlow for staff notation and the Web Audio API for sound.

## Development

```sh
npm install
npm run dev      # dev server at localhost:5173
npm test         # unit tests (Vitest)
npm run build    # production build to dist/
```

## Repository notes

`docs/superpowers/` contains AI-assisted engineering plans and audits kept for the record.

## Credits

Piano sound: [Salamander Grand Piano V3](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) by Alexander Holm ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), changed: cut, tuned, levelled, its tone evened out and packed as MP3 (`public/samples/piano2/LICENSE.txt`). The metronome's click is two of its notes.

Accidental signs (♭ ♮ ♯ 𝄪 𝄫): a subset of [Bravura Text](https://github.com/steinbergmedia/bravura) by Steinberg Media Technologies (SIL Open Font License 1.1), renamed "Fermata Accidentals" as the licence requires for a modified version; licence and provenance in `public/fonts/`.

Guitar sound: guitar Raimundo 118 played by Brian Penkrot, from the [Musical Instrument Samples](https://theremin.music.uiowa.edu/MIS.html) of the University of Iowa Electronic Music Studios ("may be downloaded and used for any projects, without restrictions"), changed in the same way (`public/samples/guitar2/LICENSE.txt`, and `guitar-warm` with a softer pluck).

The piano's sound "Upright" and the guitar's "Deep": [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound) by Meta ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)), changed in the same way (`public/samples/piano-upright/LICENSE.txt`, `public/samples/guitar-deep/LICENSE.txt`).

The hall both are heard in: the Brahmssaal, from the [Open Database of Spatial Room Impulse Responses at Detmold University of Music](https://zenodo.org/records/4007388) by S. V. Amengual Gari, B. Sahin, D. Eddy and M. Kob ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), changed: the direct sound taken out, shortened, packed as MP3.
