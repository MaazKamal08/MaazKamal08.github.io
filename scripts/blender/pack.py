"""PNG renders to WebP. Run from the repo root: python scripts/blender/pack.py RENDERS_DIR  (expects rise/ and stills/ inside)"""
import sys
import glob,os
from PIL import Image
P='public/';SRC=sys.argv[1]
for f in sorted(glob.glob(SRC+'/rise/*.png')):
    m=Image.open(f);n=os.path.basename(f)[:-3]+'webp';m.save(P+'film/d/'+n,quality=74,method=6);m.resize((760,661),Image.LANCZOS).save(P+'film/m/'+n,quality=68,method=6)
for f in glob.glob(SRC+'/stills/*.png'):Image.open(f).save(P+'machine/'+os.path.basename(f)[:-3]+'webp',quality=82,method=6)
