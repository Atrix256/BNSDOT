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

if len(sys.argv) < 4:
    print("Usage: python progressive_image.py <filename> <num_points> <num_groups> <out_img_width> <out_img_height> [seed] [toroidal]")
    sys.exit(1)

density_file = sys.argv[1]  # Image file to use for density
num_points = int(sys.argv[2])
num_groups = int(sys.argv[3])
img_sizeX = int(sys.argv[4])
img_sizeY = int(sys.argv[5])
seed = int(sys.argv[6]) if len(sys.argv) > 6 else 0
toroidal = sys.argv[7].lower() == "true" if len(sys.argv) > 7 else False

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

tol = 2e-6       # stop when the RMS move is this fraction of sqrt(W2^2)
max_iter = 200

positions = uniform_in_support(target, num_points, seed)
num_total = []
pb = []
cfg = []
for group_index in range(num_groups):
    num_total.append(num_points * (group_index+1) // num_groups) # every point gets the same mass
    pb.append(sdot.OtProblem(sdot.SumOfDiracs(positions[:num_total[group_index]]), target, periodicity=toroidal))
    cfg.append(sdot.Iterative(tol=1e-4 / num_total[group_index]))

for iteration in range(max_iter + 1):

    disp = np.zeros((num_points, 2))    # summed offsets to barycenters
    count = np.zeros((num_points, 1))   # how many groups contain each point
    plan = []
    for group_index in range(num_groups):
        try:
            plan.append(pb[group_index].solve(cfg[group_index]))  # warm-started from the previous solve
        except sdot.OtNotConverged as e:
            if e.solution.stats["status"] != "stagnation":
                raise
            plan.append(e.solution)

        n = num_total[group_index]
        d = np.asarray(plan[group_index].barycenters) - positions[:n]
        disp[:n] += d
        count[:n] += 1

    average_cost = np.mean([p.cost * n for p, n in zip(plan, num_total)])
    print(f"iteration {iteration}: avg N*W2^2 = {average_cost:.9g}")

    disp /= count

    # Lloyd step: move points toward their barycenters
    positions = np.asarray(positions) + disp
    if toroidal:
        positions %= extent   # keep the points in the fundamental domain
    rms_move = np.sqrt(np.sum(disp**2) / num_points)

    if rms_move <= tol * np.sqrt(average_cost / num_points) or iteration == max_iter:
        break

    for group_index in range(num_groups):
        pb[group_index].source = sdot.SumOfDiracs(positions[:num_total[group_index]])

positions = np.asarray(positions)

print(f"\n{time.perf_counter() - start_time:.4f}s\nWriting out/progressive_image_{Path(density_file).stem}_{num_points}_{num_groups}\n")

np.savetxt(f"out/progressive_image_{Path(density_file).stem}_{num_points}_{num_groups}.txt", positions, delimiter=", ", newline=",\n", fmt="%.9g")

for group_index in range(num_groups):
    p = positions[:num_total[group_index]]

    # Save the points as a PNG image, splatting a small gaussian at each one
    sigma = 0.7                        # blob size, in pixels
    radius = int(np.ceil(3 * sigma))   # how far out to evaluate each blob

    img = np.ones((img_sizeY, img_sizeX))  # 1 = white, 0 = black

    for u, v in p:
        # Fractional position in pixel units. Flips Y so 0 is bottom
        cx = u / extent[0] * img_sizeX
        cy = (1.0 - v / extent[1]) * img_sizeY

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
        f"out/progressive_image_{Path(density_file).stem}_{num_points}_{num_groups}_{group_index}.png")
