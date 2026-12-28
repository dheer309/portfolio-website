# Public files

Astro copies this folder into the build unchanged. Add only files intended for public access. `sun.svg` supplies the favicon and the day clock icon.

## London Eye cutouts

`foreground-london.png`, `foreground-mobile.png` and `foreground-mobile-night.png` are transparent crops of the nearer roofs and TV aerial. [Skyline.astro](../src/components/Skyline.astro) positions these in front of the wheel. It grades the London crop for desktop night. `foreground-night.png` is an earlier desktop cutout with no current scene reference.

## Sky masks

The four `sky-mask-*.png` files match the full [source plate](../assets/plates/README.md) dimensions. Their alpha reveals cloud and branch pixels in front of the sun and moon. Clear sky and gaps between leaves stay transparent. If a plate moves a cloud or branch across the orbit, update its mask and the matching crop bounds in [Skyline.astro](../src/components/Skyline.astro).
