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
- The models are compressed with [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT): 16 MB went down to 5.6 MB. The two dancers load first and the neighbours arrive after the menu (`src/trae.js`, `tools/comprime.mjs`).
- Beat tracking (`src/ritmo-auto.js`) looks for the tempo whose eight-beat cycle best explains the rhythm. Steady songs get an exact grid; uneven ones are followed beat by beat with dynamic programming, after Ellis (2007). The bass pattern, chord changes and section changes vote on where the 1 falls.
- The places, the floors and the letterpress-style posters are drawn in code (`src/calle.js`, `src/lugares.js`, `src/cartel.js`).
- The linocut portraits are the game's own characters, converted by `tools/grabado.py`.
- *Salsa on the block* is original, written and synthesised in Python (`tools/cancion.py`). For the other three songs, the tempo and the first 1 were measured offline and stored in `src/audio.js`.

The scripts in `tools/` are the ones used to make the assets. They expect a local Blender setup and are here for reference.

Not tested yet on real phones, with beginners or with a caleño dancer. The beat finder was checked against 21 test files with known beats: the four included songs, sped up, slowed down, cut and filtered, plus one with an uneven tempo. It found the tempo and the beat in all 21. It put the 1 in the right place in 15. In the other six, all made from *Salsa on the block*, it chose the 5, which one tap corrects. It was tuned on these same songs, so other recordings may do worse. One commercial recording with a live band was also tried locally: the count slipped at the band's stops, so the finder now looks for the 1 again after each stop and the game asks for no steps there.

## Credits

**Real dancers.** Lessons 3, 4 and 5 open with a class by Salsa Viva y Tango Vivo, a dance school in Cali, [published by El País Cali](https://www.youtube.com/watch?v=c0aBLZNistk). It plays in YouTube's own player; no video file is stored here.

**Music.** *No Frills Salsa* and *No Frills Salsa - Alternate* by Kevin MacLeod ([incompetech.com](https://incompetech.com)), and *Hot Salsa* by Jason Shaw ([music by audionautix.com](https://audionautix.com)), all licensed under [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/). Volume raised and re-encoded; nothing else was changed. *Salsa on the block* by Juan José Holguín.

Base bodies and clothes from [MakeHuman](http://www.makehumancommunity.org) (CC0). three.js (MIT). Type: Truculenta and Overpass (OFL). The posters and record covers are original, inspired by Cali's letterpress workshops, with no link to any of them. The places and their people are invented.

About the 4 and the 8: [El País, Cali](https://www.elpais.com.co/cali/cuales-son-las-caracteristicas-del-estilo-caleno-para-bailar-la-salsa.html).

By Juan José Holguín. Made with the help of AI tools.
