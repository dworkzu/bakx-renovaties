"""Resizes photos for the website (AVIF + WebP, metadata such as GPS removed).

Homepage image:  python3 scripts/photos.py home FOLDER            (hero.jpg, hero-staand.jpg, binnen.jpg, buiten.jpg)
Project photos:  python3 scripts/photos.py project SLUG FOLDER    (every image in FOLDER; the file name becomes the photo name)
Page openings:   python3 scripts/photos.py koppen FOLDER          (NAME.jpg in 16:10 and NAME-staand.jpg for phones; add NAME to src/data/koppen.ts)
Then add the project to src/data/projects.ts. Needs Pillow."""
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent / 'public/images'


def export(src: Path, out: Path, widths: tuple[int, ...], phone: bool = False, prefix: str = '') -> None:
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    out.mkdir(parents=True, exist_ok=True)
    for w in widths:
        w = min(w, im.width)  # never enlarge; set `max` in projects.ts when this happens
        small = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        small.save(out / f'{prefix}{src.stem}-{w}.webp', quality=66 if phone else 78, method=5)
        small.save(out / f'{prefix}{src.stem}-{w}.avif', quality=44 if phone else 55, speed=4)
    print(src.stem, 'ratio', round(im.width / im.height, 3), 'max', min(im.width, widths[0]))


if sys.argv[1] == 'home':
    folder, out = Path(sys.argv[2]), ROOT / 'home'
    export(folder / 'hero.jpg', out, (2400, 1600))
    export(folder / 'hero-staand.jpg', out, (1080, 760), phone=True)  # first image on phones: keep it light
    export(folder / 'binnen.jpg', out, (1200, 700))
    export(folder / 'buiten.jpg', out, (1200, 700))
elif sys.argv[1] == 'koppen':
    for f in sorted(Path(sys.argv[2]).glob('*.jpg')):
        tall = f.stem.endswith('-staand')
        export(f, ROOT / 'koppen', (840, 560) if tall else (2000, 1200), phone=True)
else:
    for f in sorted(Path(sys.argv[3]).iterdir()):
        if f.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp'}:
            export(f, ROOT / 'projecten' / sys.argv[2], (1600, 800), prefix=f'{sys.argv[2]}-')
