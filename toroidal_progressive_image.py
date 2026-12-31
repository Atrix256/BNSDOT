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

if len(sys.argv) < 5:
    print("Usage: python toroidal_progressive_uniform_square.py <num_points> <num_groups> <max_groups> <img_size> [seed] [dft]")
    sys.exit(1)

num_points = int(sys.argv[1])
num_groups = int(sys.argv[2])
max_groups = int(sys.argv[3])
img_size = int(sys.argv[4])
seed = int(sys.argv[5]) if len(sys.argv) > 5 else 0
dft = sys.argv[6].lower() == "true" if len(sys.argv) > 6 else False

if not 1 <= num_groups <= num_points or max_groups < 1:
    print("Need 1 <= num_groups <= num_points, and max_groups >= 1")
    sys.exit(1)

if num_points % num_groups != 0:
    print("num_points must be a multiple of num_groups")
    sys.exit(1)

points_per_group = num_points // num_groups

target = sdot.Box([0, 0], [1, 1])
tol = 2e-6       # stop when the RMS move is this fraction of sqrt(W2^2)
max_iter = 200

# Make unique list of optimization groups
opt_groups = []
for start_group in range(num_groups):
    for group_count in range(max_groups):
        membership = []
        for group_index in range(num_groups):
            if (group_index >= start_group and group_index <= start_group + group_count) or (group_index + num_groups >= start_group and group_index + num_groups <= start_group + group_count):
                membership.append(True)
            else:
                membership.append(False)
        opt_groups.append(tuple(membership))
opt_groups = list(dict.fromkeys(opt_groups))
num_opt_groups = len(opt_groups)

positions = uniform_in_support(target, num_points, seed)
num_total = []
pb = []
cfg = []
for group_index in range(num_opt_groups):
    group_positions = []
    for membership_index in range(num_groups):
        if opt_groups[group_index][membership_index]:
            group_positions.extend(positions[membership_index*points_per_group:(membership_index+1)*points_per_group])
    num_total.append(len(group_positions)) # every point gets the same mass
    pb.append(sdot.OtProblem(sdot.SumOfDiracs(group_positions), target, periodicity=True))
    cfg.append(sdot.Iterative(tol=1e-4 / num_total[group_index]))

for iteration in range(max_iter + 1):

    disp = np.zeros((num_points, 2))    # summed offsets to barycenters
    count = np.zeros((num_points, 1))   # how many groups contain each point
    plan = []
    for group_index in range(num_opt_groups):
        try:
            plan.append(pb[group_index].solve(cfg[group_index]))  # warm-started from the previous solve
        except sdot.OtNotConverged as e:
            if e.solution.stats["status"] != "stagnation":
                raise
            plan.append(e.solution)

        point_group_index = 0
        for membership_index in range(num_groups):
            if opt_groups[group_index][membership_index]:
                d = plan[group_index].barycenters[point_group_index * points_per_group : (point_group_index+1) * points_per_group]
                d -= positions[membership_index*points_per_group:(membership_index+1)*points_per_group]
                d -= np.round(d)                # take the short way around the square
                disp[membership_index*points_per_group:(membership_index+1)*points_per_group] += d
                count[membership_index*points_per_group:(membership_index+1)*points_per_group] += 1
                point_group_index = point_group_index + 1

    average_cost = np.mean([p.cost * n for p, n in zip(plan, num_total)])
    print(f"iteration {iteration}: avg N*W2^2 = {average_cost:.9g}")

    disp /= count

    # Lloyd step: move points toward their barycenters, wrapping into [0,1)
    positions = (np.asarray(positions) + disp) % 1.0
    rms_move = np.sqrt(np.sum(disp**2) / num_points)

    if rms_move <= tol * np.sqrt(average_cost / num_points) or iteration == max_iter:
        break

    for group_index in range(num_opt_groups):
        group_positions = []
        for membership_index in range(num_groups):
            if opt_groups[group_index][membership_index]:
                group_positions.extend(positions[membership_index*points_per_group:(membership_index+1)*points_per_group])
        pb[group_index].source = sdot.SumOfDiracs(group_positions)

positions = np.asarray(positions) % 1.0

print(f"\n{time.perf_counter() - start_time:.4f}s\nWriting out/toroidal_progressive_uniform_square_{num_points}_{num_groups}_{max_groups}\n")

np.savetxt(f"out/toroidal_progressive_uniform_square_{num_points}_{num_groups}_{max_groups}.txt", positions, delimiter=", ", newline=",\n", fmt="%.9g")

for group_index in range(num_opt_groups):
    p = []
    for membership_index in range(num_groups):
        if opt_groups[group_index][membership_index]:
            p.extend(positions[membership_index*points_per_group:(membership_index+1)*points_per_group])
    p = np.array(p)

    membership_string = "".join(str(int(b)) for b in opt_groups[group_index])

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
        f"out/toroidal_progressive_uniform_square_{num_points}_{num_groups}_{max_groups}_{membership_string}.png")

    # DFT magnitude, computed from the points at integer frequencies
    if dft:
        k = np.arange(img_size) - img_size // 2
        ex = np.exp(-2j * np.pi * np.outer(p[:, 0], k))
        ey = np.exp(-2j * np.pi * np.outer(p[:, 1], -k))   # -k puts +y frequencies at the top
        mag = np.abs(ey.T @ ex) / np.sqrt(len(p))          # white noise averages about 0.9
        mag[img_size // 2, img_size // 2] = 0              # hide the DC spike
        Image.fromarray(np.round(np.clip(mag / 2, 0, 1) * 255).astype(np.uint8)).save(
            f"out/toroidal_progressive_uniform_square_{num_points}_{num_groups}_{max_groups}_{membership_string}_dft.png")

    # Save a 2x2 tiled version of the image that is toroidally shifted so that the original image is centered
    tiled_img = np.tile(img, (2, 2))
    tiled_img = np.roll(tiled_img, (img_size // 2, img_size // 2), axis=(0, 1))
    #Image.fromarray(np.round(tiled_img * 255).astype(np.uint8)).save(
    #    f"out/progressive_uniform_square_{num_points}_{num_groups}_{group_index}_tiled.png")

    # draw an outline around the original image in the tiled image
    tiled_img[int(img_size*1/2), :] = 0.75
    tiled_img[int(img_size*3/2), :] = 0.75
    tiled_img[:, int(img_size*1/2)] = 0.75
    tiled_img[:, int(img_size*3/2)] = 0.75
    #Image.fromarray(np.round(tiled_img * 255).astype(np.uint8)).save(
    #    f"out/toroidal_progressive_uniform_square_{num_points}_{num_groups}_{max_groups}_{membership_string}_tiled_border.png")
