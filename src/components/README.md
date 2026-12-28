# Components

`London.astro` assembles the homepage illustration. It owns the train, precipitation and scene-wide motion controls. Keep animated layers inside `.scene` so the pause and reduced-motion rules cover them. Use distinct CSS keyframe names across components.

- `Skyline.astro` uses crops of the original artwork to move the clouds and clear space for birds and the cat. Crop coordinates use native image pixels.
- `BigBen.astro` follows the London clock even during sky previews. `LondonEye.astro` turns the wheel and counter-rotates the cabins. `Skyline.astro` clears the old water tower, clips both landmarks behind the nearer roofs and places the Eye to the left of the TV aerial on phones.
- `SkyActivity.astro` draws the flock, plane and stars. `RooftopBreeze.astro` handles the chimney smoke and leaves.
- `RooftopCat.astro` times the cat's reactions to the train's 18-second crossing. `CityLights.astro` aligns the windows, neighbour and tower lights with the two night illustrations.
- `Clock.astro` supplies the weather and scene controls. `SunControl.astro` provides the draggable sun and moon.

`Projects.astro` reads the project collection. `ProjectIcon.astro` and `Arrow.astro` provide icons. Shared page styles are in `../styles/site.css`.
