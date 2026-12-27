"""Generate the app icons for the door panel.

Run from the project root:
    python tools/make_icons.py

Requires Pillow. The design is drawn at 2048 px and downsampled so that the
small home-screen icon stays clean.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "icons"

BG = (7, 12, 21)
CREAM = (248, 243, 234)
AMBER = (255, 178, 74)
AMBER_DEEP = (255, 139, 63)
INK = (35, 22, 8)


def polar(cx: float, cy: float, radius: float, degrees: float) -> tuple[float, float]:
    theta = math.radians(degrees)
    return cx + radius * math.sin(theta), cy - radius * math.cos(theta)


def draw_icon() -> Image.Image:
    size = 2048
    image = Image.new("RGB", (size, size), BG)

    # A soft warm glow behind the clock.
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((320, 20, 1728, 1300), fill=(255, 145, 45, 95))
    glow = glow.filter(ImageFilter.GaussianBlur(190))
    image = Image.alpha_composite(image.convert("RGBA"), glow).convert("RGB")

    draw = ImageDraw.Draw(image)

    # Clock ring.
    cx, cy, ring_radius = 1024, 660, 380
    ring_width = 72
    draw.ellipse(
        (cx - ring_radius, cy - ring_radius, cx + ring_radius, cy + ring_radius),
        outline=CREAM,
        width=ring_width,
    )

    # Clock hands around 10:10.
    minute_x, minute_y = polar(cx, cy, 276, 60)
    hour_x, hour_y = polar(cx, cy, 190, 305)
    line_width = 60
    draw.line((cx, cy, hour_x, hour_y), fill=CREAM, width=line_width)
    draw.line((cx, cy, minute_x, minute_y), fill=CREAM, width=line_width)
    for point in ((cx, cy), (hour_x, hour_y), (minute_x, minute_y)):
        r = line_width / 2
        draw.ellipse((point[0] - r, point[1] - r, point[0] + r, point[1] + r), fill=CREAM)
    dot_r = 38
    draw.ellipse((cx - dot_r, cy - dot_r, cx + dot_r, cy + dot_r), fill=AMBER)

    # Door below the clock.
    door_left, door_top, door_right, door_bottom = 826, 1160, 1222, 1770
    draw.rounded_rectangle(
        (door_left, door_top, door_right, door_bottom),
        radius=58,
        fill=AMBER,
    )
    # Recessed panel line.
    inset_left, inset_top = door_left + 70, door_top + 85
    inset_right, inset_bottom = door_right - 70, door_bottom - 85
    draw.rounded_rectangle(
        (inset_left, inset_top, inset_right, inset_bottom),
        radius=34,
        outline=(214, 116, 40),
        width=22,
    )
    # Knob.
    rx = 2 * 18
    draw.ellipse((1158 - rx, 1490 - rx, 1158 + rx, 1490 + rx), fill=INK)

    # Three sound waves, suggesting the spoken reminder.
    for index, radius in enumerate((170, 250, 330)):
        width = 30 - index * 5
        draw.arc(
            (1340 - radius, 1260 - radius, 1340 + radius, 1260 + radius),
            start=-36,
            end=36,
            fill=CREAM,
            width=width,
        )

    return image


def main() -> None:
    ICONS.mkdir(parents=True, exist_ok=True)
    image = draw_icon()
    for name, pixels in (
        ("icon-512.png", 512),
        ("icon-192.png", 192),
        ("apple-touch-icon.png", 180),
        ("icon-32.png", 32),
    ):
        image.resize((pixels, pixels), Image.Resampling.LANCZOS).save(
            ICONS / name, format="PNG", optimize=True
        )
        print(f"wrote {ICONS / name} ({pixels}x{pixels})")


if __name__ == "__main__":
    main()
