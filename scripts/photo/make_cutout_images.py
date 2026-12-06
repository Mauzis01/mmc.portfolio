import sys
from PIL import Image, ImageDraw, ImageFont
cutout_path, public, app = sys.argv[1], sys.argv[2], sys.argv[3]
cutout = Image.open(cutout_path).convert("RGBA")
# Crop boxes were picked on the 768px-wide export; scale them to whatever resolution the photo has.
k = cutout.width / 768
def box(left, top, right, bottom): return tuple(round(value * k) for value in (left, top, right, bottom))
OLIVE, MINT, CREAM = (58, 68, 36), (69, 227, 200), (246, 243, 223)

# Hero: head to just below the jacket hem, transparent around him.
hero = cutout.crop(box(160, 345, 530, 840))
# Shown up to 420px wide: keep 2x that for retina screens, never upscale.
hero_file = hero.resize((880, round(hero.height * 880 / hero.width)), Image.LANCZOS) if hero.width > 880 else hero
hero_file.save(f"{public}/musa-cutout.webp", quality=90)

# Favicon: his face (no background) on an olive disc inside a mint ring.
def face_icon(size):
    scale = 4; big = size * scale
    icon = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    disc = Image.new("L", (big, big), 0); ImageDraw.Draw(disc).ellipse((0, 0, big - 1, big - 1), fill=255)
    icon.paste(Image.new("RGBA", (big, big), OLIVE + (255,)), (0, 0), disc)
    face = cutout.crop(box(268, 350, 428, 510)).resize((int(big * 0.96), int(big * 0.96)), Image.LANCZOS)
    layer = Image.new("RGBA", (big, big), (0, 0, 0, 0)); layer.alpha_composite(face, (int(big * 0.02), int(big * 0.06)))
    clipped = Image.new("RGBA", (big, big), (0, 0, 0, 0)); clipped.paste(layer, (0, 0), Image.composite(layer.getchannel("A"), Image.new("L", (big, big), 0), disc))
    icon.alpha_composite(clipped)
    width = big // 18
    ImageDraw.Draw(icon).ellipse((0, 0, big - 1, big - 1), outline=MINT + (255,), width=width)
    return icon.resize((size, size), Image.LANCZOS)
face_icon(192).save(f"{app}/icon.png")
apple = Image.new("RGBA", (180, 180), OLIVE + (255,)); apple.alpha_composite(face_icon(164), (8, 8)); apple.convert("RGB").save(f"{app}/apple-icon.png")

# Share image 1200x630: name and role left, the cut-out on the right standing on the bottom edge.
og = Image.new("RGBA", (1200, 630), OLIVE + (255,))
person = hero.resize((int(hero.width * 600 / hero.height), 600), Image.LANCZOS)
og.alpha_composite(person, (1200 - person.width - 60, 630 - person.height))
draw = ImageDraw.Draw(og)
bold = ImageFont.truetype("/System/Library/Fonts/HelveticaNeue.ttc", 76, index=1)
regular = ImageFont.truetype("/System/Library/Fonts/HelveticaNeue.ttc", 34, index=0)
draw.rectangle((72, 180, 132, 188), fill=MINT)
draw.text((72, 210), "Musa Chughtai", font=bold, fill=CREAM)
draw.text((72, 310), "Product engineer.", font=regular, fill=MINT)
draw.text((72, 360), "I turn rough ideas into", font=regular, fill=CREAM)
draw.text((72, 404), "products people use.", font=regular, fill=CREAM)
og.convert("RGB").save(f"{app}/opengraph-image.jpg", quality=86)
