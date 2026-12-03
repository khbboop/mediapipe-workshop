"""Pack the album covers from a streaming-chart HTML page into one texture atlas
and inline it into projector/index.html (between the COVERS markers).

usage: python3 tools/build_covers.py <chart.html>
"""
import base64, io, json, re, sys
from pathlib import Path
from PIL import Image

CELL, COLS = 128, 16
src = Path(sys.argv[1]).read_text(encoding="utf-8")
data = json.loads(re.search(r"const DATA = (\{.*?\});\n", src, re.S).group(1))

covers, seen = [], set()
for chart in data.values():
    for r in chart:
        if r.get("img") and r["img"] not in seen:
            seen.add(r["img"])
            covers.append(r)

rows = -(-len(covers) // COLS)
atlas = Image.new("RGB", (CELL * COLS, CELL * rows), "white")
for k, r in enumerate(covers):
    raw = base64.b64decode(r["img"].split(",", 1)[1])
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    w, h = im.size; m = min(w, h)                      # centre-crop to a square
    im = im.crop(((w - m) // 2, (h - m) // 2, (w + m) // 2, (h + m) // 2)).resize((CELL, CELL), Image.LANCZOS)
    atlas.paste(im, ((k % COLS) * CELL, (k // COLS) * CELL))

buf = io.BytesIO(); atlas.save(buf, "JPEG", quality=82, optimize=True)
payload = {
    "cols": COLS, "rows": rows, "n": len(covers),
    "meta": [[r["t"], r["a"]] for r in covers],
    "atlas": "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode(),
}
out = Path(__file__).resolve().parent.parent / "index.html"
html = out.read_text(encoding="utf-8")
block = "/*COVERS_START*/" + json.dumps(payload, ensure_ascii=False) + "/*COVERS_END*/"
html, n = re.subn(r"/\*COVERS_START\*/.*?/\*COVERS_END\*/", lambda _: block, html, flags=re.S)
assert n == 1, "COVERS markers not found in index.html"
out.write_text(html, encoding="utf-8")
print(f"{len(covers)} covers, atlas {atlas.size}, {len(buf.getvalue()) // 1024} KB")
