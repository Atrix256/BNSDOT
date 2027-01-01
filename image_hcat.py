import argparse
from PIL import Image

parser = argparse.ArgumentParser(description="Append two PNGs horizontally.")
parser.add_argument("left")
parser.add_argument("right")
parser.add_argument("output")
args = parser.parse_args()

a = Image.open(args.left).convert("RGBA")
b = Image.open(args.right).convert("RGBA")

out = Image.new("RGBA", (a.width + b.width, max(a.height, b.height)))
out.paste(a, (0, 0))
out.paste(b, (a.width, 0))
out.save(args.output)
