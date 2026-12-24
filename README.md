# iPhone 18 Pro in 3D

An independent design study of the iPhone 18 Pro, built with Next.js and React Three Fiber.
One 3D phone travels down the page while you scroll, and a few parts of it can be used:

- **Aperture:** open and close a working six-blade model and see the effect in a photo
- **Dynamic Island:** switch up to three Live Activities on and off
- **A20 Pro:** the chip package comes apart while you scroll
- **Finishes:** burgundy, glacier, silver and black recolour the phone and the whole page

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
| `src/components/iphone18/content.ts` | All text, numbers and finishes |
| `src/components/iphone18/stage` | The 3D canvas. `poses.ts` says where the phone is in each chapter |
| `src/components/iphone18/sections` | One file per chapter of the page |
| `src/components/iphone18/showcase.css` | Styles, all scoped to `.ip18` |

- There is a single canvas, fixed behind the text. It renders only when something moves.
- The scroll position is kept in a ref, so scrolling does not re-render React.
- The light is made of simple panels, no HDR file is downloaded.
- With reduced motion turned on, objects jump to their place instead of gliding.

## Credits

- Phone adapted from [Phone 17 Pro Max](https://sketchfab.com/3d-models/phone-17-pro-max-66809964eff043a39d553c3795995008)
  by Ranguel, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It is recoloured and has a new screen.
- Facts from the [Apple Newsroom](https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/)
  and the [spec page](https://www.apple.com/iphone-18-pro/specs/).

Not made by or connected to Apple. iPhone, A20 Pro and Dynamic Island are trademarks of Apple Inc.
