#!/usr/bin/env python3
"""Changes the words under BAKX in both logo files.
Usage: pip install fonttools brotli && python3 scripts/logo-tagline.py "BINNEN · BUITEN · RENOVATIE"
"""
import re, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parent.parent / "public"
SIZE, X0, X1, BASE = 19.0, 124.5, 443.0, 102.5  # size and position under the word BAKX
text = sys.argv[1]
font = TTFont(ROOT / "fonts/manrope-latin-600-normal.woff2")
glyphs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm
k = SIZE / upm
widths = [glyphs[cmap[ord(c)]].width * k for c in text]
track = min((X1 - X0 - sum(widths)) / (len(text) - 1), 5.2)
x, out = X0, []
for c, w in zip(text, widths):
    pen = SVGPathPen(glyphs, lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    glyphs[cmap[ord(c)]].draw(TransformPen(pen, (k, 0, 0, -k, x, BASE)))
    out.append(pen.getCommands()); x += w + track
for name in ("logo.svg", "logo-dark.svg"):
    f = ROOT / "brand" / name
    svg = f.read_text()
    paths = list(re.finditer(r'<path d="([^"]*)"', svg))
    last = paths[-1]  # the tagline is the last path in the file
    f.write_text(svg[: last.start(1)] + "".join(out) + svg[last.end(1):])
print(f"right edge {x - track:.1f}, tracking {track:.2f}")
