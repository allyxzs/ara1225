#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif with PIL.

Mirrors the real conveyor-belt UI: dark steel-green background,
industrial-green accent with safety-yellow hazard stripe, stat cards,
six stations over a roller belt with order crates, OEE order cards and
alert pills. Deterministic: fixed fictional demo values, no randomness.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"

BG = (6, 15, 10)
PANEL = (16, 34, 24)
PANEL2 = (22, 46, 32)
LINE = (36, 81, 58)
GREEN = (34, 197, 94)
GREEN2 = (74, 222, 128)
YELLOW = (250, 204, 21)
TEXT = (231, 246, 236)
MUTED = (147, 184, 161)
ORANGE = (251, 146, 60)
RED = (248, 113, 113)

STATS = [("79.79%", "Weighted OEE"), ("3.96%", "Scrap rate"),
         ("6286", "Good units"), ("883.82", "Throughput (good/h)"),
         ("9", "Active alerts")]
STATIONS = [("Queued", 1), ("Setup", 1), ("Running", 2),
            ("Quality", 1), ("Done", 2), ("Blocked", 1)]
# (id, oee, stage) — same values as the demo.
CRATES = [("OP-101", 89.79, "running"), ("OP-102", 80.63, "quality"),
          ("OP-103", 44.17, "blocked"), ("OP-104", 92.0, "running"),
          ("OP-105", 94.94, "done"), ("OP-106", 62.85, "setup"),
          ("OP-107", 96.07, "done"), ("OP-108", 0.0, "queued")]
# (id, product, line, stage label, oee, A, P, Q, band color)
CARDS = [
    ("OP-101", "Gear housing", "L1", "Running", 89.79, 95, 96.49, 97.95, GREEN2),
    ("OP-103", "Valve body", "L2", "Blocked", 44.17, 60.42, 82.76, 88.33, RED),
    ("OP-106", "Flange ring", "L3", "Setup", 62.85, 80.21, 84.85, 92.35, YELLOW),
    ("OP-107", "Bearing seat", "L1", "Done", 96.07, 98.33, 98.52, 99.17, GREEN2),
]
ALERTS = [("CRITICAL", "OP-103 · Downtime", RED),
          ("HIGH", "OP-103 · Blocked", ORANGE),
          ("HIGH", "OP-103 · Scrap", ORANGE),
          ("MEDIUM", "OP-106 · Downtime", YELLOW)]


def font(size, bold=False):
    names = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for n in names:
        if Path(n).exists():
            return ImageFont.truetype(n, size)
    return ImageFont.load_default()


def rounded(d, box, r, **kw):
    d.rounded_rectangle(box, radius=r, **kw)


def draw_frame(w=1280, h=800, shift=0):
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([w - 520, -260, w + 160, 300], fill=(18, 53, 36, 90))
    d.ellipse([-260, 320, 320, 780], fill=(12, 36, 23, 80))
    # header
    d.text((48, 36), "ARA 1225 · Industrial Production Manager",
           font=font(37, True), fill=TEXT)
    d.text((50, 86), "Organize production orders and indicators: OEE, scrap, throughput, downtime, bottleneck line",
           font=font(18), fill=MUTED)
    # hazard stripe
    for i in range(28):
        x = 48 + i * 32
        if i % 2 == 0:
            d.polygon([(x, 122), (x + 16, 122), (x + 8, 134), (x - 8, 134)], fill=YELLOW)
        else:
            d.polygon([(x, 122), (x + 16, 122), (x + 8, 134), (x - 8, 134)], fill=(19, 32, 21))
    # language pills
    x = w - 250
    rounded(d, [x, 36, x + 202, 80], 22, fill=PANEL, outline=LINE, width=2)
    for i, lab in enumerate(["EN", "PT", "ES"]):
        bx = x + 8 + i * 64
        if i == 0:
            rounded(d, [bx, 42, bx + 58, 74], 16, fill=GREEN)
            d.text((bx + 16, 49), lab, font=font(17, True), fill=(4, 21, 10))
        else:
            d.text((bx + 16, 49), lab, font=font(17, True), fill=MUTED)
    # stats
    sw = (w - 96 - 4 * 14) // 5
    for i, (v, k) in enumerate(STATS):
        x = 48 + i * (sw + 14)
        rounded(d, [x, 150, x + sw, 232], 18, fill=PANEL, outline=LINE, width=2)
        d.text((x + 18, 164), v, font=font(32, True), fill=GREEN2)
        d.text((x + 18, 204), k, font=font(14), fill=MUTED)
    # stations
    cw = (w - 96 - 5 * 12) // 6
    for i, (name, cnt) in enumerate(STATIONS):
        x = 48 + i * (cw + 12)
        blocked = name == "Blocked"
        rounded(d, [x, 252, x + cw, 356], 16, fill=PANEL, outline=LINE, width=2)
        col = RED if blocked else GREEN
        d.arc([x + cw // 2 - 24, 268, x + cw // 2 + 24, 316], 180, 360, fill=col, width=5)
        d.line([x + cw // 2 - 24, 292, x + cw // 2 - 24, 308], fill=col, width=5)
        d.line([x + cw // 2 + 24, 292, x + cw // 2 + 24, 308], fill=col, width=5)
        d.ellipse([x + cw // 2 - 6, 280, x + cw // 2 + 6, 292], fill=RED if blocked else GREEN2)
        tw = d.textlength(name, font=font(16, True))
        d.text((x + (cw - tw) / 2, 316), name, font=font(16, True), fill=TEXT)
        rounded(d, [x + cw - 36, 260, x + cw - 10, 284], 12,
                fill=RED if blocked else GREEN)
        d.text((x + cw - 28, 263), str(cnt), font=font(14, True),
               fill=(26, 5, 5) if blocked else (4, 21, 10))
    # belt with rollers and moving crates
    by0, by1 = 372, 428
    rounded(d, [48, by0, w - 48, by1], 14, fill=(11, 30, 19), outline=(29, 58, 42), width=2)
    for rx in range(70 + (shift % 46), w - 60, 46):
        d.ellipse([rx - 9, by0 + 19, rx + 9, by0 + 37], outline=(46, 110, 70), width=3)
    span = w - 96
    for i, (oid, oee, stage) in enumerate(CRATES):
        cx = 118 + ((i * (span - 140) // len(CRATES) + shift) % (span - 140))
        label = f"{oid} · {oee:g}%"
        tw = int(d.textlength(label, font=font(13, True))) + 18
        col = RED if stage == "blocked" else GREEN
        rounded(d, [cx - tw // 2, by0 + 6, cx + tw // 2, by0 + 34], 8,
                fill=(18, 53, 36), outline=col, width=2)
        d.text((cx - tw // 2 + 9, by0 + 11), label, font=font(13, True),
               fill=(254, 202, 202) if stage == "blocked" else (220, 252, 231))
    # order cards
    cw4 = (w - 96 - 3 * 16) // 4
    for i, (oid, name, line, stage, oee, a_, p_, q_, color) in enumerate(CARDS):
        x = 48 + i * (cw4 + 16)
        y = 452
        rounded(d, [x, y, x + cw4, y + 196], 18, fill=PANEL2, outline=LINE, width=2)
        d.rectangle([x, y + 10, x + 5, y + 186], fill=color)
        d.text((x + 18, y + 14), f"{oid} · {line}", font=font(14, True), fill=GREEN2)
        d.text((x + 18, y + 36), name, font=font(19, True), fill=TEXT)
        d.text((x + 18, y + 62), stage, font=font(14), fill=MUTED)
        d.text((x + 18, y + 84), f"{oee:g}%", font=font(38, True), fill=TEXT)
        d.text((x + 18 + int(d.textlength(f"{oee:g}%", font=font(38, True))) + 8, y + 106),
               "OEE", font=font(15), fill=MUTED)
        for j, (lab, v) in enumerate([("Availability", a_), ("Performance", p_), ("Quality", q_)]):
            fy = y + 136 + j * 20
            d.text((x + 18, fy), lab, font=font(12), fill=MUTED)
            d.text((x + cw4 - 62, fy), f"{v:g}%", font=font(12, True), fill=TEXT)
            rounded(d, [x + 118, fy + 3, x + cw4 - 70, fy + 10], 3, fill=(12, 33, 20))
            rounded(d, [x + 118, fy + 3, x + 118 + (cw4 - 188) * v / 100, fy + 10], 3, fill=GREEN)
    # alerts row
    y = 668
    x = 48
    for sev, label, color in ALERTS:
        label_full = f"{sev}  {label}"
        tw = int(d.textlength(label_full, font=font(15, True))) + 36
        rounded(d, [x, y, x + tw, y + 42], 14, fill=PANEL, outline=LINE, width=2)
        d.rectangle([x, y + 6, x + 6, y + 36], fill=color)
        d.text((x + 18, y + 11), label_full, font=font(15, True), fill=TEXT)
        x += tw + 14
    d.text((48, 736), "Local only · 127.0.0.1:12250 · fictional demo orders · connects to no machine or MES",
           font=font(16), fill=MUTED)
    return img


def main():
    ASSETS.mkdir(exist_ok=True)
    draw_frame().save(ASSETS / "print.png")
    frames = []
    for i in range(24):  # ~2.4 s loop: crates travel along the belt
        frames.append(draw_frame(shift=i * 14).resize((768, 480)).convert("P", palette=Image.ADAPTIVE, colors=128))
    frames[0].save(ASSETS / "demo.gif", save_all=True, append_images=frames[1:],
                   duration=100, loop=0)
    print("wrote", ASSETS / "print.png", "and", ASSETS / "demo.gif")


if __name__ == "__main__":
    main()
