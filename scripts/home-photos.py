"""Makes the homepage images (crops, calm colour grade, AVIF + WebP) from the retouched project photos.
Usage: python3 scripts/home-photos.py FOLDER   (needs Pillow and numpy)
FOLDER holds hero.jpg (landscape), hero-staand.jpg (portrait) and tuin.jpg (4:5). Crop boxes are fractions of the image."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public/images/home'
SHOTS = {  # name: (source, crop box, output widths)
    'hero': ('hero', (0, 0, 1, 1), (2400, 1600)),
    'hero-staand': ('hero-staand', (0, 0, 1, 1), (1080, 760)),
    'binnen': ('hero', (0.655, 0.2, 0.92, 0.697), (1100, 640)),
    'buiten': ('tuin', (0, 0, 1, 1), (1100, 640)),
}


def grade(im: Image.Image) -> Image.Image:
    """Less yellow, softer greens, a little more contrast."""
    h, s, v = (np.asarray(c) for c in im.convert('HSV').split())
    hue = np.arange(256) * 360 / 256
    green = np.interp(hue, [35, 55, 130, 165], [0, 1, 1, 0])
    sat = np.clip(s / 90, 0, 1)  # near-white areas have no reliable hue: leave them alone
    s2 = (s * (1 - sat * (0.10 + 0.24 * green)[h])).astype(np.uint8)
    v2 = (v * (1 - sat * (0.10 * green)[h])).astype(np.uint8)
    im = Image.merge('HSV', [Image.fromarray(c) for c in (h, s2, v2)]).convert('RGB')
    x = np.arange(256) / 255
    curve = x + 0.10 * (x - 0.5) * 4 * x * (1 - x)
    lut = [np.clip(curve * g * 255, 0, 255).astype(np.uint8).tolist() for g in (0.985, 0.99, 1.05)]
    return im.point(lut[0] + lut[1] + lut[2])


OUT.mkdir(parents=True, exist_ok=True)
for name, (source, box, widths) in SHOTS.items():
    src = Image.open(Path(sys.argv[1]) / f'{source}.jpg').convert('RGB')
    crop = src.crop([round(v * d) for v, d in zip(box, (src.width, src.height) * 2)])
    for w in widths:
        im = grade(crop.resize((w, round(w * crop.height / crop.width)), Image.LANCZOS))
        phone = name == 'hero-staand'  # first image on phones: keep it light, half of it sits under the dark overlay
        im.save(OUT / f'{name}-{w}.webp', quality=66 if phone else 78, method=5)
        im.save(OUT / f'{name}-{w}.avif', quality=44 if phone else 55, speed=4)
        print(name, im.size)
