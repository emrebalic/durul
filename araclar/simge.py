"""Ana ekran simgesini çizer: ufukta güneş, altında duran su ve yansıma."""
import math, sys
from PIL import Image, ImageDraw
def karis(a, b, t): return tuple(round(x + (y - x) * t) for x, y in zip(a, b))
S = 2048
im = Image.new('RGB', (S, S)); d = ImageDraw.Draw(im)
ufuk = int(S * .56)
for y in range(S):
    d.line([(0, y), (S, y)], fill=karis((150, 188, 212), (222, 233, 238), y / ufuk) if y < ufuk else karis((92, 146, 178), (30, 78, 112), (y - ufuk) / (S - ufuk)))
gunes = (246, 211, 160); R = int(S * .165); cx = S // 2; cy = ufuk - int(R * .18)
d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=gunes)
for y in range(ufuk, S):
    d.line([(0, y), (S, y)], fill=karis((92, 146, 178), (30, 78, 112), (y - ufuk) / (S - ufuk)))
# Suda genişleyen üç halka (yatık elips), ortada güneşin yansıması
my = int(S * .74)
for r, w in ((.13, 20), (.25, 16), (.37, 12)):
    a, b = int(S * r), int(S * r * .30)
    d.ellipse([cx - a, my - b, cx + a, my + b], outline=(214, 230, 239), width=w)
a, b = int(S * .055), int(S * .055 * .34)
d.ellipse([cx - a, my - b, cx + a, my + b], fill=gunes)
for n in (180, 192, 512): im.resize((n, n), Image.LANCZOS).save(f'{sys.argv[1]}/icon-{n}.png', optimize=True)
