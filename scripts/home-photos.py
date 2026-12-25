"""Makes the homepage images from one source photo: crops, a calm colour grade, WebP + AVIF.
Usage: python3 scripts/home-photos.py path/to/photo.jpg   (needs Pillow and numpy)
Crop boxes are written for the current photo (coordinates on an 1800 px wide version); adjust them for a new one."""
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms, ImageOps

OUT = Path(__file__).resolve().parent.parent / 'public/images/home'
SHOTS = {  # name: (crop box, output widths)
    'hero': ((0, 0, 1800, 1200), (2400, 1600)),
    'hero-staand': ((462, 170, 1041, 1200), (1080, 720)),
    'binnen': ((752, 322, 1048, 692), (1100, 640)),
    'buiten': ((128, 344, 464, 764), (1100, 640)),
    'detail': ((940, 222, 1640, 522), (2400, 1200)),
}


def grade(im: Image.Image) -> Image.Image:
    """Softer greens and blues, slightly deeper lawn."""
    h, s, v = (np.asarray(c) for c in im.convert('HSV').split())
    hue = np.arange(256) * 360 / 256
    green = np.interp(hue, [50, 75, 140, 170], [0, 1, 1, 0])
    blue = np.interp(hue, [170, 190, 230, 260], [0, 1, 1, 0])
    sat = np.clip(s / 90, 0, 1)  # near-white walls have no reliable hue: leave them alone
    s2 = (s * (1 - sat * (0.06 + 0.36 * green + 0.30 * blue)[h])).astype(np.uint8)
    v2 = (v * (1 - sat * (0.18 * green)[h])).astype(np.uint8)
    return Image.merge('HSV', [Image.fromarray(c) for c in (h, s2, v2)]).convert('RGB')


src = ImageOps.exif_transpose(Image.open(sys.argv[1]))
if icc := src.info.get('icc_profile'):
    src = ImageCms.profileToProfile(src, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
k = src.width / 1800
OUT.mkdir(parents=True, exist_ok=True)
for name, (box, widths) in SHOTS.items():
    crop = src.crop([round(v * k) for v in box])
    for w in widths:
        im = grade(crop.resize((w, round(w * crop.height / crop.width)), Image.LANCZOS))
        im.save(OUT / f'{name}-{w}.webp', quality=78, method=5)
        im.save(OUT / f'{name}-{w}.avif', quality=55, speed=6)
        print(name, im.size)
