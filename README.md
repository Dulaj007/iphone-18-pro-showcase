# iPhone 18 Pro in 3D

An independent design study of the iPhone 18 Pro, built with Next.js and React Three Fiber.
A live 3D phone travels down the page while you scroll. In between, ray-traced films show what
a browser cannot draw in real time. There are no hard edges between the chapters: the phone flies
into the camera film, and every other scene appears in place.

![The first screen: a burgundy iPhone 18 Pro between giant letters](docs/hero.jpg)

| | |
| --- | --- |
| ![The camera comes apart in front of the phone](docs/camera.jpg) | ![Aperture ruler below a photo of a chess set](docs/aperture.jpg) |
| ![The phone charges between the numbers 45 and 36](docs/battery.jpg) | ![The same phone turned around in front of the word Glacier](docs/finishes.jpg) |

- **Camera:** the Main camera rises out of the phone and comes apart, down to the sensor
- **Aperture:** drag a ruler from ƒ/1.48 to ƒ/4.0 and watch the blades and the photo change
- **Zoom:** five focal lengths in the viewfinder of the 3D phone
- **Dynamic Island:** switch up to three Live Activities on and off
- **A20 Pro:** the vapor chamber lifts off and the package opens down to the silicon
- **Battery and finishes:** one scene, one phone. It charges between two giant numbers, turns around
  while they run dry, and the name of its finish fills up. Drag it any time
- **Pricing:** four finishes recolour the phone, the films and the light of the page

It is also part of [iphone-showcase](https://github.com/Dulaj007/iphone-showcase), where a switch
changes between this design and the earlier iPhone 17 Pro page.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm run lint`, `npm run typecheck` and `npm run build` are the
same checks that run on every pull request.

## How it works

| Path | What it does |
| --- | --- |
| `src/components/iphone18/content.ts` | Numbers, prices, finishes, and `plan`: how long each chapter stays and how it appears |
| `src/components/iphone18/Chapter.tsx` | A scene that stands still while the page scrolls. `useChapters.ts` tells which one is on |
| `src/components/iphone18/stage` | The live 3D phone. `poses.ts` says where it is in each chapter, `screen.ts` draws its display |
| `src/components/iphone18/media` | Film player and the blend between aperture pictures |
| `src/components/iphone18/sections` | One file per chapter of the page |
| `src/components/iphone18/showcase.css` | Styles, all scoped to `.ip18` |
| `public/media`, `public/models` | Films, pictures, the phone model and its light |
| `tools/renders` | The Blender scripts that make all of them |

- `stage/filmShot.ts` knows the camera of the first film. The 3D phone lands exactly on the first picture,
  and on the way back it starts from the picture the film is showing, at any window size.
- There is a single canvas behind the text. It stops while a film covers it or the tab is hidden.
- A film loads shortly before its chapter and only in the chosen finish.
- The scroll position lives in a ref, so scrolling does not re-render React.
- With reduced motion turned on, films stay on one picture and the phone jumps to its place.

## Credits

- Phone body adapted from [Phone 17 Pro Max](https://sketchfab.com/3d-models/phone-17-pro-max-66809964eff043a39d553c3795995008)
  by Ranguel, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with new materials, lenses and display.
- Zoom photo: [Berchtesgaden Hi-Res Panorama](https://commons.wikimedia.org/wiki/File:Berchtesgaden_Hi-Res_Panorama_(27453090906).jpg)
  by Bernd Thaller, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), cropped.
- Chess set, wood and skyline: [Poly Haven](https://polyhaven.com), CC0.
- Facts and prices from the [Apple Newsroom](https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/)
  and the [spec page](https://www.apple.com/iphone-18-pro/specs/).

Not made by or connected to Apple. iPhone, A20 Pro and Dynamic Island are trademarks of Apple Inc.
