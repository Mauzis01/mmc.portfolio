import sys
from PIL import Image, ImageFilter, ImageChops, ImageMath
src, out = sys.argv[1], sys.argv[2]
image = Image.open(src).convert("RGBA")
alpha = image.getchannel("A")
scale = max(1, round(image.width / 768))
# The subject mask is a few pixels too generous and fades out slowly, leaving a rim of sky:
# shrink it, make the fade steep so the edge is crisp, then soften it by about a pixel.
alpha = alpha.filter(ImageFilter.MinFilter(3 + 2 * scale))
alpha = alpha.point(lambda value: max(0, min(255, (value - 128) * 3 + 128)))
alpha = alpha.filter(ImageFilter.GaussianBlur(0.5 * scale))
# Where the edge is half transparent, paint it with the average colour of the solid body nearby,
# so neither sky blue nor the black of the cut-away background shows through.
is_solid = image.getchannel("A").point(lambda value: 255 if value > 250 else 0)
nearby_solid = is_solid.filter(ImageFilter.GaussianBlur(2 * scale))
def body_colour(channel):
    nearby_body = ImageChops.multiply(channel, is_solid).filter(ImageFilter.GaussianBlur(2 * scale))
    return ImageMath.unsafe_eval("convert(min(body * 255 / max(solid, 1), 255), 'L')", body=nearby_body, solid=nearby_solid)
inside_colour = Image.merge("RGB", [body_colour(channel) for channel in image.convert("RGB").split()])
is_edge = alpha.point(lambda value: 255 if 0 < value < 250 else 0)
rgb = Image.composite(inside_colour, image.convert("RGB"), is_edge)
cleaned = rgb.convert("RGBA"); cleaned.putalpha(alpha)
cleaned.save(out)
