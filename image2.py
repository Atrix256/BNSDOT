import sys
import numpy as np
import sdot
from sdot.quantization import uniform_in_support
from PIL import Image
from pathlib import Path
import os
import time

start_time = time.perf_counter()

os.makedirs("out", exist_ok=True)

# Pull out every "-fixed <filename> <offsetX> <offsetY>", leaving the positional arguments
args = sys.argv[1:]
fixed_sets = [np.empty((0, 2))]
while "-fixed" in args:
    i = args.index("-fixed")
    if len(args) < i + 4:
        sys.exit("-fixed needs <filename> <offsetX> <offsetY>")
    filename, offx, offy = args[i + 1:i + 4]
    values = Path(filename).read_text().replace(",", " ").split()
    fixed_sets.append(np.array(values, dtype=np.float64).reshape(-1, 2) + [float(offx), float(offy)])
    del args[i:i + 4]
sys.argv[1:] = args
# Coincident points can't be separated by the solver, so drop exact duplicates
fixed = np.unique(np.concatenate(fixed_sets), axis=0)

if len(sys.argv) < 5:
    print("Usage: python image2.py <filename> <num_points> <out_img_width> <out_img_height> [seed] [background_disk] [radius_sort] [-fixed <filename> <offsetX> <offsetY>]...")
    sys.exit(1)

density_file = sys.argv[1]  # Image file to use for density
num_points = int(sys.argv[2])
img_sizeX = int(sys.argv[3])
img_sizeY = int(sys.argv[4])
seed = int(sys.argv[5]) if len(sys.argv) > 5 else 0
background_disk = sys.argv[6].lower() == "true" if len(sys.argv) > 6 else False
radius_sort = sys.argv[7].lower() == "true" if len(sys.argv) > 7 else False

dark_is_dense = True  # False: bright areas get more points. True: stippling style
density_floor = 1e-5   # minimum density

# Load as grayscale in [0, 1]. Values are used as-is (no sRGB to linear conversion)
density = np.asarray(Image.open(density_file).convert("L"), dtype=np.float64) / 255.0
if dark_is_dense:
    density = 1.0 - density

# Large pure black regions can stop the transport solver from converging
density = np.maximum(density, density_floor)

# Images are [row, column] with row 0 at the top. sdot wants [x, y] with y going up
density = density[::-1, :].T.copy()

# sdot fits the longest side to length 1 and keeps the aspect ratio
extent = np.array(density.shape) / max(density.shape)

target = sdot.Image(density)
tol = 2e-2       # stop when the RMS move is this fraction of sqrt(W2^2)
max_iter = 200

# Free points come first, then the fixed ones (converted from [0,1) to sdot's domain)
positions = np.concatenate([uniform_in_support(target, num_points, seed), fixed * extent])
num_total = len(positions)   # every point, free or fixed, gets the same mass
pb = sdot.OtProblem(sdot.SumOfDiracs(positions), target, periodicity=False)
cfg = sdot.Iterative(tol=1e-4 / num_total)

for iteration in range(max_iter + 1):
    try:
        plan = pb.solve(cfg)  # warm-started from the previous solve
    except sdot.OtNotConverged as e:
        if e.solution.stats["status"] != "stagnation":
            raise
        plan = e.solution

    cost = float(plan.cost)
    print(f"iteration {iteration}: W2^2 = {cost:.9g}")

    # Lloyd step: only the free points move to their barycenters
    barycenters = np.asarray(plan.barycenters)
    new_positions = positions.copy()
    new_positions[:num_points] = barycenters[:num_points]
    rms_move = np.sqrt(np.sum((new_positions - positions) ** 2) / num_points)
    positions = new_positions

    if rms_move <= tol * np.sqrt(cost) or iteration == max_iter:
        break
    pb.source = sdot.SumOfDiracs(positions)

p = positions[:num_points]   # the output text file holds only the new points

# Back to [0,1)^2. A non-square image is stretched to fill the square: remove
# "/ extent" to keep its aspect ratio instead
p = np.clip(np.asarray(p) / extent, 0.0, np.nextafter(1.0, 0.0))

# Order the points from nearest to farthest from the center of the output square
if radius_sort:
    p = p[np.argsort(np.hypot(*(p - 0.5).T), kind="stable")]
    #for (x, y), d in zip(p, np.hypot(*(p - 0.5).T)):
    #    print(f"({x:.9g}, {y:.9g})  distance = {d:.9g}")

print(f"\n{time.perf_counter() - start_time:.4f}s\nWriting out/image2_{Path(density_file).stem}_{num_points}\n")

np.savetxt(f"out/image2_{Path(density_file).stem}_{num_points}.txt", p, delimiter=", ", newline=",\n", fmt="%.9g")

# Save the points as a PNG image, splatting a small gaussian at each one
sigma = 0.7                        # blob size, in pixels
radius = int(np.ceil(3 * sigma))   # how far out to evaluate each blob

img = np.ones((img_sizeY, img_sizeX))  # 1 = white, 0 = black

def make_background(img_size, grey=0.85):
    # pixel center offsets from the image center, in pixels
    c = np.arange(img_size) + 0.5 - img_size / 2
    dist = np.hypot(c[None, :], c[:, None])

    # radius 0.5 in [0,1] space is img_size/2 pixels
    # coverage ramps over 1 pixel at the edge, for antialiasing
    coverage = np.clip(img_size / 2 - dist + 0.5, 0.0, 1.0)

    # blend from white (1) to grey
    return 1.0 - coverage * (1.0 - grey)

if background_disk:
    img = make_background(min(img_sizeX, img_sizeY))

FIXED_COLOR = np.array([0.9, 0.1, 0.1])   # red, RGB in [0, 1]

# Color is only needed to tell fixed points apart
if len(fixed):
    img = np.dstack([img] * 3)

# Fixed points first, so that new points end up on top
points = [(u, v, FIXED_COLOR) for u, v in fixed] + [(u, v, 0.0) for u, v in p]

for u, v, color in points:
    # Fractional position in pixel units. Flips Y so 0 is bottom
    cx = u * img_sizeX
    cy = (1.0 - v) * img_sizeY

    # Pixels touched by this blob, clipped to the image
    x0, x1 = max(int(cx) - radius, 0), max(min(int(cx) + radius + 1, img_sizeX), 0)
    y0, y1 = max(int(cy) - radius, 0), max(min(int(cy) + radius + 1, img_sizeY), 0)

    # Offsets from the point to the pixel centers (hence the + 0.5)
    dx = np.arange(x0, x1) + 0.5 - cx
    dy = np.arange(y0, y1) + 0.5 - cy

    # The 2D gaussian is separable, peak value 1
    blob = np.outer(np.exp(-dy**2 / (2 * sigma**2)),
                    np.exp(-dx**2 / (2 * sigma**2)))

    # Blend the point's color over what's there
    if img.ndim == 3:
        blob = blob[..., None]
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1.0 - blob) + color * blob

Image.fromarray(np.round(img * 255).astype(np.uint8)).save(
    f"out/image2_{Path(density_file).stem}_{num_points}.png")

#pr = np.hypot(*(p / 1 * 2 - 1).T)
#print(np.histogram(pr, bins=10, range=(0, 1)))
