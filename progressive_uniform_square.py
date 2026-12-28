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

if len(sys.argv) < 3:
    print("Usage: python uniform_progressive_square.py <num_points> <img_size> [seed]")
    sys.exit(1)

num_points = int(sys.argv[1])
img_size = int(sys.argv[2])
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 0

target = sdot.Box([0, 0], [1, 1])
tol = 2e-2       # stop when the RMS move is this fraction of sqrt(W2^2)
max_iter = 200

positions = uniform_in_support(target, num_points, seed)
num_total = len(positions)   # every point gets the same mass
pb = sdot.OtProblem(sdot.SumOfDiracs(positions), target, periodicity=True)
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

    # Lloyd step: move points to their barycenters
    new_positions = np.asarray(plan.barycenters)
    rms_move = np.sqrt(np.sum((new_positions - positions) ** 2) / num_points)
    positions = new_positions

    if rms_move <= tol * np.sqrt(cost) or iteration == max_iter:
        break
    pb.source = sdot.SumOfDiracs(positions)

p = positions
p = np.asarray(p) % 1.0        # points can drift outside [0,1)

print(f"\n{time.perf_counter() - start_time:.4f}s\nWriting out/progressive_uniform_square_{num_points}\n")

np.savetxt(f"out/progressive_uniform_square_{num_points}.txt", p, delimiter=", ", newline=",\n", fmt="%.9g")

# Save the points as a PNG image for visualization
img = np.full((img_size, img_size), 255, dtype=np.uint8)
px = np.clip((p[:, 0] * img_size).astype(int), 0, img_size - 1)
py = np.clip(((1.0 - p[:, 1]) * img_size).astype(int), 0, img_size - 1)  # Flips Y so 0 is bottom
img[py, px] = 0
Image.fromarray(img).save(f"out/progressive_uniform_square_{num_points}.png")

# Save a 2x2 tiled version of the image that is toroidally shifted so that the original image is centered
tiled_img = np.tile(img, (2, 2))
tiled_img = np.roll(tiled_img, (img_size // 2, img_size // 2), axis=(0, 1))
Image.fromarray(tiled_img).save(f"out/progressive_uniform_square_{num_points}_tiled.png")

# Save the points as a PNG image, splatting a small gaussian at each one
sigma = 0.7                        # blob size, in pixels
radius = int(np.ceil(3 * sigma))   # how far out to evaluate each blob

img = np.ones((img_size, img_size))  # 1 = white, 0 = black

for u, v in p:
    # Fractional position in pixel units. Flips Y so 0 is bottom
    cx = u * img_size
    cy = (1.0 - v) * img_size

    # Pixels touched by this blob, clipped to the image
    x0, x1 = max(int(cx) - radius, 0), min(int(cx) + radius + 1, img_size)
    y0, y1 = max(int(cy) - radius, 0), min(int(cy) + radius + 1, img_size)

    # Offsets from the point to the pixel centers (hence the + 0.5)
    dx = np.arange(x0, x1) + 0.5 - cx
    dy = np.arange(y0, y1) + 0.5 - cy

    # The 2D gaussian is separable, peak value 1
    blob = np.outer(np.exp(-dy**2 / (2 * sigma**2)),
                    np.exp(-dx**2 / (2 * sigma**2)))

    # Composite black over what's there, so overlaps never go below 0
    img[y0:y1, x0:x1] *= 1.0 - blob

Image.fromarray(np.round(img * 255).astype(np.uint8)).save(
    f"out/uniform_square_{num_points}.png")

# Save a 2x2 tiled version of the image that is toroidally shifted so that the original image is centered
tiled_img = np.tile(img, (2, 2))
tiled_img = np.roll(tiled_img, (img_size // 2, img_size // 2), axis=(0, 1))
Image.fromarray(np.round(tiled_img * 255).astype(np.uint8)).save(
    f"out/progressive_uniform_square_{num_points}_tiled.png")

# draw an outline around the original image in the tiled image
tiled_img[int(img_size*1/2), :] = 0.75
tiled_img[int(img_size*3/2), :] = 0.75
tiled_img[:, int(img_size*1/2)] = 0.75
tiled_img[:, int(img_size*3/2)] = 0.75
Image.fromarray(np.round(tiled_img * 255).astype(np.uint8)).save(
    f"out/progressive_uniform_square_{num_points}_tiled_border.png")
