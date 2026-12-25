# How the films and pictures are made

Everything in `public/media` and `public/models` is made with these scripts, [Blender](https://www.blender.org) 5.3
and a graphics card with OptiX. Set `RENDER_DIR` to a folder with a few GB of space.

| Script | Makes |
| --- | --- |
| `film_camera.py` | The Main camera rising out of the phone, once per finish |
| `chip_textures.py`, `film_chip.py` | Silicon and circuit textures, then the chip film |
| `aperture_photo.py`, `iris.py` | The chess photo and the blades for every step of the aperture ruler |
| `wallpaper.py` | Wallpapers of the phone display |
| `web_phone.py`, `web_light.py` | The phone model, its baked shadows and the studio light for the browser |

`studio.py` holds lights, camera and render settings, `phone.py` builds the detailed phone and lens module.

```bash
blender -b -P film_camera.py -- burgundy 0-245 out/camera-burgundy
```

The arguments of each script are explained in its first line. The films have two parts at 30 frames per second: frames
0 to 95 play once, frames 96 to 245 repeat. If you change the camera path in `film_camera.py`, change it in
`src/components/iphone18/stage/filmShot.ts` too: the 3D phone of the page lands on the first frame.

Source files to download into `RENDER_DIR/assets` first: `phone-source.glb`
([Phone 17 Pro Max](https://sketchfab.com/3d-models/phone-17-pro-max-66809964eff043a39d553c3795995008) by Ranguel,
CC BY 4.0) and from [Poly Haven](https://polyhaven.com) (CC0) `chess_set`, `wood_table_001` and `shanghai_bund.hdr`.
