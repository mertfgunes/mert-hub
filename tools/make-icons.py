# Draws the Mert Hub app icons: a calm 3×3 pixel tile in the games' colours on dark navy.
# Usage: python tools/make-icons.py <output folder>
import sys
from PIL import Image, ImageDraw

out = sys.argv[1] if len(sys.argv) > 1 else "."
BG, EMPTY = (22, 29, 48), (40, 52, 82)
TILES = [  # row by row; None = empty tile
    (232, 106, 106), (232, 106, 106), None,
    None, (233, 196, 106), (90, 169, 214),
    (108, 192, 139), (108, 192, 139), (108, 192, 139),
]

def icon(size, safe):
    """safe = share of the icon the tiles may use (maskable icons get cropped to a circle)."""
    img = Image.new("RGB", (size, size), BG)
    d = ImageDraw.Draw(img)
    area = size * safe
    gap = area * 0.06
    tile = (area - 2 * gap) / 3
    x0 = y0 = (size - area) / 2
    for i, col in enumerate(TILES):
        r, c = divmod(i, 3)
        x, y = x0 + c * (tile + gap), y0 + r * (tile + gap)
        d.rounded_rectangle([x, y, x + tile, y + tile], radius=tile * 0.18, fill=col or EMPTY)
    return img

icon(192, 0.62).save(f"{out}/icon-192.png")
icon(512, 0.62).save(f"{out}/icon-512.png")
icon(512, 0.5).save(f"{out}/icon-maskable-512.png")
icon(180, 0.62).save(f"{out}/icon-180.png")
print("icons written to", out)
