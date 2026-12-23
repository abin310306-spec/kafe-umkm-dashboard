"""Bikin huruf judul "Papan Miring" dari Boogaloo: condong 10 derajat dan sedikit lebih ramping.

Boogaloo berlisensi OFL dengan nama yang dicadangkan, jadi hasil ubahannya wajib berganti nama.
Butuh: pip install fonttools brotli
"""
import math
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SUDUT, RAMPING, NAMA = 10, 0.93, "Papan Miring"
f = TTFont("node_modules/@fontsource/boogaloo/files/boogaloo-latin-400-normal.woff2")
gs, baru = f.getGlyphSet(), {}
for g in f.getGlyphOrder():
    rekam, pena = DecomposingRecordingPen(gs), TTGlyphPen(None)
    gs[g].draw(rekam)
    rekam.replay(TransformPen(pena, (RAMPING, 0, math.tan(math.radians(SUDUT)), 1, 0, 0)))
    baru[g] = pena.glyph()
for g, bentuk in baru.items():
    f["glyf"][g] = bentuk
    bentuk.recalcBounds(f["glyf"])
    f["hmtx"][g] = (round(f["hmtx"][g][0] * RAMPING), getattr(bentuk, "xMin", 0))
if "GPOS" in f:
    for l in f["GPOS"].table.LookupList.Lookup:
        for t in l.SubTable:
            t = getattr(t, "ExtSubTable", t)
            nilai = [r.Value1 for s in getattr(t, "PairSet", None) or [] for r in s.PairValueRecord]
            nilai += [r.Value1 for k in getattr(t, "Class1Record", None) or [] for r in k.Class2Record]
            for v in nilai:
                if v and hasattr(v, "XAdvance"):
                    v.XAdvance = round(v.XAdvance * RAMPING)
for t in ("fpgm", "prep", "cvt ", "hdmx", "VDMX", "LTSH", "DSIG"):  # petunjuk piksel milik bentuk lama
    if t in f:
        del f[t]
for n in f["name"].names:
    if n.nameID in (1, 16): n.string = NAMA
    elif n.nameID in (3, 4): n.string = NAMA + " Regular"
    elif n.nameID == 6: n.string = "PapanMiring-Regular"
f["post"].italicAngle = -SUDUT
f.flavor = "woff2"
f.save("src/assets/papan/papan-miring.woff2")
