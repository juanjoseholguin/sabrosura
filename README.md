# Sabrosura

[Play it in the browser](https://sabrosura-game.vercel.app)

![Cover](docs/cover.jpg)

A browser rhythm game for people who can't dance. It walks you through the basic step of salsa caleña on a made-up street in Cali, somewhere between Barrio Obrero and San Antonio. The game is in Spanish.

Most salsa rests on the 4 and the 8. In Cali those counts get a small kick, the *patadita*, and the whole game is built around it.

| | | |
|---|---|---|
| ![](docs/1.jpg) | ![](docs/2.jpg) | ![](docs/3.jpg) |

## Play

`npm install`, then `npm run dev`.

F for the left foot, J for the right, Space for the kick, R to start again. On a phone, each half of the screen is a foot. Five short lessons come before the song. Without 3D the same game runs as footprints seen from above, and the settings include latency calibration.

## How it is made

- three.js and Vite, no engine. Everything follows the Web Audio clock, not the frame rate.
- The dance is written as counts and places on the floor (`src/pasos.js`). Legs, hips, chest and hands are solved from there on every frame, so planted feet stay planted.
- The street, the tile floor and ten letterpress-style posters are drawn in code (`src/calle.js`, `src/cartel.js`).
- The linocut portraits are the game's own characters, converted by `tools/grabado.py`.
- The song is original, written and synthesised in Python (`tools/cancion.py`).

The scripts in `tools/` are the ones used to make the assets. They expect a local Blender setup and are here for reference.

Not tested yet with real phones, beginners or a caleño dancer.

## Credits

Base bodies and clothes from [MakeHuman](http://www.makehumancommunity.org) (CC0). three.js (MIT). Type: Truculenta and Overpass (OFL). The posters are original, inspired by Cali's letterpress workshops, with no link to any of them. The street and its neighbours are invented.

About the 4 and the 8: [El País, Cali](https://www.elpais.com.co/cali/cuales-son-las-caracteristicas-del-estilo-caleno-para-bailar-la-salsa.html).

By Juan José Holguín. Made with the help of AI tools.
