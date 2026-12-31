"""PNG renders to WebP. Run from the repo root: python scripts/blender/pack.py RENDERS_DIR  (expects d/, m/ and s/ inside)"""
import glob, os, sys
from PIL import Image
S = sys.argv[1]
for k in "dm":
    os.makedirs(f"public/film/{k}", exist_ok=True)
    for f in sorted(glob.glob(f"{S}/{k}/*.png")):
        Image.open(f).convert("RGB").save(f"public/film/{k}/{os.path.basename(f)[:-3]}webp", quality=72, method=6)
for n, v in dict(auto=420, ai=565, sec=710, ops=855).items():
    Image.open(f"{S}/s/{v}.png").convert("RGB").save(f"public/device/{n}.webp", quality=82, method=6)
