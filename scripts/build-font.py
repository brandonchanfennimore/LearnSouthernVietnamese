# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools", "brotli"]
# ///
"""Build Mekong Pixel: VT323's letters with redrawn Vietnamese marks.

Run: uv run scripts/build-font.py
Writes src/fonts/mekong-pixel.woff2 (web) and .ttf (to install on a computer).
"""
import shutil
import unicodedata
from pathlib import Path

from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).parent.parent
SRC = ROOT / "node_modules/@fontsource/vt323"
OUT = ROOT / "src/fonts"
NAME = "Mekong Pixel"

ROW = 80   # one VT323 scanline
COL = 40   # half of a stroke width
LEFT = 40  # left edge of most letters; marks are 8 columns wide from here

GRAVE, ACUTE, CIRCUMFLEX, TILDE = "\u0300", "\u0301", "\u0302", "\u0303"
BREVE, HOOK, HORN, DOT = "\u0306", "\u0309", "\u031b", "\u0323"

# Top row first. The bottom row sits one empty scanline above the letter.
MARKS = {
    GRAVE: [".XX.....",
            "..XX....",
            "...XX..."],
    ACUTE: [".....XX.",
            "....XX..",
            "...XX..."],
    TILDE: [".XXXX.XX",
            "XX.XXXX."],
    HOOK: ["..XXXX..",
           "....XX..",
           "...XX..."],
    CIRCUMFLEX: ["..XXXX..",
                 "XXX..XXX"],
    BREVE: ["XX....XX",
            "..XXXX.."],
}

VOWELS = "aăâeêioôơuưy"
TONES = ["", GRAVE, HOOK, TILDE, ACUTE, DOT]
LETTERS = [unicodedata.normalize("NFC", v + t) for v in VOWELS + VOWELS.upper() for t in TONES]
LETTERS = [c for c in LETTERS if ord(c) > 127] + ["đ", "Đ"]


def run(pen, x0, x1, y):
    """One horizontal pixel run, with the slightly bulging ends VT323 has."""
    pen.moveTo((x0, y))
    pen.qCurveTo((x0 - 4, y + 17), (x0 - 4, y + 40))
    pen.qCurveTo((x0 - 4, y + 64), (x0, y + ROW))
    pen.lineTo((x1, y + ROW))
    pen.qCurveTo((x1 + 4, y + 64), (x1 + 4, y + 40))
    pen.qCurveTo((x1 + 4, y + 17), (x1, y))
    pen.closePath()


def bitmap(pen, rows, y, dx=0):
    """Draw rows upward from y. Returns the y just above the top row."""
    for row in reversed(rows):
        start = None
        for i, cell in enumerate(row + "."):
            if cell == "X" and start is None:
                start = i
            elif cell != "X" and start is not None:
                run(pen, LEFT + dx + start * COL, LEFT + dx + i * COL, y)
                start = None
        y += ROW
    return y


def build():
    font = TTFont(SRC / "files/vt323-latin-400-normal.woff2")
    viet = TTFont(SRC / "files/vt323-vietnamese-400-normal.woff2")
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    made = {}

    def copy(pen, glyphset, name):
        rec = DecomposingRecordingPen(glyphset)
        glyphset[name].draw(rec)
        rec.replay(pen)

    for char in LETTERS:
        pen = TTGlyphPen(None)
        width = 400
        if char in "đĐ":
            copy(pen, glyphs, cmap[ord("d" if char == "đ" else "D")])
            if char == "đ":  # taller stem, so the bar clears the bowl
                run(pen, 280, 360, 560)
                run(pen, 200, 440, 480)
                width = 440
            else:
                run(pen, 0, 200, 240)
        else:
            base, *marks = unicodedata.normalize("NFD", char)
            name = cmap[0x131 if base == "i" and marks != [DOT] else ord(base)]
            copy(pen, glyphs, name)
            height = 560 if base.isupper() else 400
            if HORN in marks:
                right = 280 if base in "oO" else 320
                run(pen, right, right + 120, height - ROW)
                run(pen, right + 80, right + 160, height)
                width = right + 160
            if DOT in marks:
                # y's tail is in the way, so its dot goes to the right of it
                x = 300 if base == "y" else 160
                run(pen, x, x + ROW, -160)
            y = height + ROW
            dx = -COL if HORN in marks else 0  # keep the tone off the horn
            for mark in (m for m in marks if m in MARKS):
                y = bitmap(pen, MARKS[mark], y, dx) + ROW
        made[char] = (pen.glyph(), width)

    pen = TTGlyphPen(None)
    copy(pen, viet.getGlyphSet(), viet.getBestCmap()[ord("₫")])
    made["₫"] = (pen.glyph(), 400)

    # The old layout and hinting tables describe VT323's own marks.
    for tag in ("GSUB", "GPOS", "GDEF", "fpgm", "prep", "cvt ", "gasp", "DSIG"):
        if tag in font:
            del font[tag]
    glyf = font["glyf"]
    for name in font.getGlyphOrder():
        glyf[name].removeHinting()
    for char, (glyph, width) in made.items():
        name = f"vi{ord(char):04X}"
        glyf[name] = glyph
        glyph.recalcBounds(glyf)
        font["hmtx"][name] = (width, glyph.xMin)
        for table in font["cmap"].tables:
            if table.isUnicode():
                table.cmap[ord(char)] = name

    options = subset.Options(name_IDs=["*"], notdef_outline=True)
    pruner = subset.Subsetter(options)
    pruner.populate(unicodes=font.getBestCmap())
    pruner.subset(font)

    top = max(glyf[n].yMax for n in font.getGlyphOrder() if glyf[n].numberOfContours)
    font["OS/2"].usWinAscent = max(font["OS/2"].usWinAscent, top)
    font["post"].isFixedPitch = 0  # ơ, ư and đ are wider
    font["OS/2"].panose.bProportion = 0

    names = font["name"]
    credit = names.getDebugName(0) or "Copyright 2011, The VT323 Project Authors (peter.hull@oikoi.com)"
    names.names = []
    for name_id, text in {
        0: credit, 1: NAME, 2: "Regular", 3: "Mekong Pixel 1.0", 4: NAME, 5: "Version 1.000",
        6: "MekongPixel-Regular", 10: "VT323 with redrawn Vietnamese marks.",
        13: "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        14: "https://openfontlicense.org",
    }.items():
        names.setName(text, name_id, 3, 1, 0x409)
        names.setName(text, name_id, 1, 0, 0)
    return font


def check(path):
    """Every letter exists, looks different from the others, and stays clear of its neighbours."""
    font = TTFont(path)
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
    assert len(LETTERS) == 134, len(LETTERS)
    seen = {}
    for char in LETTERS + list("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?!₫"):
        assert ord(char) in cmap, f"missing {char}"
        rec = DecomposingRecordingPen(glyphs)
        glyphs[cmap[ord(char)]].draw(rec)
        shape = str(rec.value)
        assert shape not in seen, f"{char} looks the same as {seen[shape]}"
        seen[shape] = char
        box = BoundsPen(glyphs)
        glyphs[cmap[ord(char)]].draw(box)
        assert box.bounds[0] >= -4 and box.bounds[2] <= glyphs[cmap[ord(char)]].width + 4, f"{char} spills out"
    return len(cmap)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    font = build()
    font.flavor = None
    font.save(OUT / "mekong-pixel.ttf")
    font.flavor = "woff2"
    font.save(OUT / "mekong-pixel.woff2")
    shutil.copy(SRC / "LICENSE", OUT / "OFL.txt")
    for file in ("mekong-pixel.ttf", "mekong-pixel.woff2"):
        print(file, check(OUT / file), "characters,", (OUT / file).stat().st_size, "bytes")
