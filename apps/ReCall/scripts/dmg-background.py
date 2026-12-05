#!/usr/bin/env python3
"""Gera fundo claro do DMG: ReCall.app → Applications com seta."""
from PIL import Image, ImageDraw, ImageFont
import sys

W, H = 660, 420
out = sys.argv[1] if len(sys.argv) > 1 else "dmg-background.png"

img = Image.new("RGB", (W, H), (245, 247, 250))
draw = ImageDraw.Draw(img)

# seta central (esquerda → direita)
cx, cy = W // 2, H // 2 - 10
arrow_color = (51, 140, 237)  # #338CED
shaft_y0, shaft_y1 = cy - 10, cy + 10
draw.rounded_rectangle([cx - 70, shaft_y0, cx + 40, shaft_y1], radius=6, fill=arrow_color)
draw.polygon(
    [(cx + 35, cy - 28), (cx + 90, cy), (cx + 35, cy + 28)],
    fill=arrow_color,
)

try:
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Unicode.ttf", 14)
except OSError:
    font = ImageFont.load_default()

hint = "Arraste ReCall para Applications"
bbox = draw.textbbox((0, 0), hint, font=font)
tw = bbox[2] - bbox[0]
draw.text(((W - tw) / 2, H - 56), hint, fill=(90, 100, 115), font=font)

img.save(out, "PNG")
print(out)
