# Sabrosura

[Play it in the browser](https://sabrosura-game.vercel.app) · [Read the case](https://www.behance.net/gallery/260749275/Sabrosura-a-salsa-game-for-people-who-cant-dance)

![The start screen, with a couple dancing in the salsa club](docs/cover.jpg)

A browser rhythm game for people who can't dance. It teaches the basic step of salsa caleña, count by count, and then lets you dance it to one of four songs, or to your own. English and Spanish.

Most salsa rests on the 4 and the 8. In Cali those counts get a small kick, the *patadita*, and the whole game is built around it.

| The block | The salsa club | The street fair |
|---|---|---|
| ![](docs/1.jpg) | ![](docs/2.jpg) | ![](docs/3.jpg) |

## Play

`npm install`, then `npm run dev`.

Tiles fall towards the floor: F for the left foot, J for the right, Space for the kick, R to start again. On a phone, tap the three lanes.

- Six lessons come first. Each one has three parts: watch it, dance it, tap it.
- Four songs, from 145 to 240 beats per minute. The best score for each one is saved in the browser.
- Lead or follow, five outfits for each dancer, three places to dance.
- Without 3D the same game runs as footprints seen from above. The settings include latency calibration, a mode where you can't lose, and less motion.

## Dance to your song

- **Your files.** The game finds the beat in the browser. Nothing is uploaded. If the 1 lands in the wrong place, you correct it with one tap.
- **YouTube.** Paste a video or a playlist. It plays in YouTube's own player, always in view, and you tap 16 beats once per song.
- **Playing somewhere else.** Start the song on any app or speaker, tap 16 beats, and the game follows your timing.

Spotify and Apple Music are not connected: Spotify's rules leave games out, and Apple's kit needs a paid membership.

## How it is made

- three.js and Vite, no engine. Everything follows the audio clock, not the frame rate.
- The dance is written as counts and places on the floor (`src/pasos.js`). Legs, hips, chest and hands are solved from there on every frame, so planted feet stay planted.
- Beat tracking is spectral flux plus dynamic programming, after Ellis (2007), and the bass pattern suggests where the 1 falls (`src/ritmo-auto.js`).
- The places, the floors and the letterpress-style posters are drawn in code (`src/calle.js`, `src/lugares.js`, `src/cartel.js`).
- The linocut portraits are the game's own characters, converted by `tools/grabado.py`.
- *Salsa on the block* is original, written and synthesised in Python (`tools/cancion.py`). For the other three songs, the tempo and the first 1 were measured offline and stored in `src/audio.js`.

The scripts in `tools/` are the ones used to make the assets. They expect a local Blender setup and are here for reference.

Not tested yet on real phones, with beginners or with a caleño dancer. The automatic beat finder works well on the game's own song, also slowed down and with an uneven tempo. On two of the other three songs it did not: it landed half a beat off in *No Frills Salsa* and lost the tempo in *Hot Salsa*. That is why the included songs use measured beats, and why your own songs may need a tap on the 1.

## Credits

**Music.** *No Frills Salsa* and *No Frills Salsa - Alternate* by Kevin MacLeod ([incompetech.com](https://incompetech.com)), and *Hot Salsa* by Jason Shaw ([music by audionautix.com](https://audionautix.com)), all licensed under [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/). Volume raised and re-encoded; nothing else was changed. *Salsa on the block* by Juan José Holguín.

Base bodies and clothes from [MakeHuman](http://www.makehumancommunity.org) (CC0). three.js (MIT). Type: Truculenta and Overpass (OFL). The posters and record covers are original, inspired by Cali's letterpress workshops, with no link to any of them. The places and their people are invented.

About the 4 and the 8: [El País, Cali](https://www.elpais.com.co/cali/cuales-son-las-caracteristicas-del-estilo-caleno-para-bailar-la-salsa.html).

By Juan José Holguín. Made with the help of AI tools.
