import sys
import numpy as np
import sdot
from PIL import Image
from pathlib import Path
import os
import time
from sdot.quantization import uniform_in_support

start_time = time.perf_counter()

os.makedirs("out", exist_ok=True)

if len(sys.argv) < 5:
    print("Usage: python image.py <filename> <num_points> <out_img_width> <out_img_height> [seed] [background_disk]")
    sys.exit(1)

density_file = sys.argv[1]  # Image file to use for density
num_points = int(sys.argv[2])
img_sizeX = int(sys.argv[3])
img_sizeY = int(sys.argv[4])
seed = int(sys.argv[5]) if len(sys.argv) > 5 else 0
background_disk = sys.argv[6].lower() == "true" if len(sys.argv) > 6 else False

dark_is_dense = True  # False: bright areas get more points. True: stippling style
density_floor = 1e-5   # minimum density

def print_cost(iteration, positions, plan):
    print(f"iteration {iteration}: W2^2 = {float(plan.cost):.9g}")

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

positions = uniform_in_support(target, num_points, seed)
pb = sdot.OtProblem(sdot.SumOfDiracs(positions), target, periodicity=False)
cfg = sdot.Iterative(tol=1e-4 / num_points)

for iteration in range(max_iter + 1):
    try:
        plan = pb.solve(cfg)  # warm-started from the previous solve
    except sdot.OtNotConverged as e:
        if e.solution.stats["status"] != "stagnation":
            raise
        plan = e.solution

    cost = float(plan.cost)
    print(f"iteration {iteration}: W2^2 = {cost:.9g}")

    # Lloyd step: each point moves to the barycenter of its cell
    barycenters = np.asarray(plan.barycenters)
    rms_move = np.sqrt(np.sum((barycenters - positions) ** 2) / num_points)
    positions = barycenters

    if rms_move <= tol * np.sqrt(cost) or iteration == max_iter:
        break
    pb.source = sdot.SumOfDiracs(positions)

p = positions

# Back to [0,1)^2. A non-square image is stretched to fill the square: remove
# "/ extent" to keep its aspect ratio instead
p = np.clip(np.asarray(p) / extent, 0.0, np.nextafter(1.0, 0.0))

print(f"\n{time.perf_counter() - start_time:.4f}s\nWriting out/image_{Path(density_file).stem}_{num_points}\n")

np.savetxt(f"out/image_{Path(density_file).stem}_{num_points}.txt", p, delimiter=", ", newline=",\n", fmt="%.9g")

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

for u, v in p:
    # Fractional position in pixel units. Flips Y so 0 is bottom
    cx = u * img_sizeX
    cy = (1.0 - v) * img_sizeY

    # Pixels touched by this blob, clipped to the image
    x0, x1 = max(int(cx) - radius, 0), min(int(cx) + radius + 1, img_sizeX)
    y0, y1 = max(int(cy) - radius, 0), min(int(cy) + radius + 1, img_sizeY)

    # Offsets from the point to the pixel centers (hence the + 0.5)
    dx = np.arange(x0, x1) + 0.5 - cx
    dy = np.arange(y0, y1) + 0.5 - cy

    # The 2D gaussian is separable, peak value 1
    blob = np.outer(np.exp(-dy**2 / (2 * sigma**2)),
                    np.exp(-dx**2 / (2 * sigma**2)))

    # Composite black over what's there, so overlaps never go below 0
    img[y0:y1, x0:x1] *= 1.0 - blob

Image.fromarray(np.round(img * 255).astype(np.uint8)).save(
    f"out/image_{Path(density_file).stem}_{num_points}.png")

#pr = np.hypot(*(p / 1 * 2 - 1).T)
#print(np.histogram(pr, bins=10, range=(0, 1)))