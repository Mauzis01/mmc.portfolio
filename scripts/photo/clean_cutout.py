import sys
from PIL import Image, ImageFilter, ImageChops
src, out = sys.argv[1], sys.argv[2]
image = Image.open(src).convert("RGBA")
alpha = image.getchannel("A")
# The subject mask is a few pixels too generous, leaving a rim of sky: shrink it, then soften the new edge by a pixel.
scale = max(1, round(image.width / 768))
alpha = alpha.filter(ImageFilter.MinFilter(3 + 2 * scale)).filter(ImageFilter.GaussianBlur(0.8 * scale))
# Where the edge is half transparent, pull the colour from just inside the body so no blue spills through.
solid_colour = image.convert("RGB").filter(ImageFilter.MinFilter(5))
is_edge = alpha.point(lambda value: 255 if 0 < value < 250 else 0)
rgb = Image.composite(solid_colour, image.convert("RGB"), is_edge)
cleaned = rgb.convert("RGBA"); cleaned.putalpha(alpha)
cleaned.save(out)
