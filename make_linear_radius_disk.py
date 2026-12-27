import numpy as np
from PIL import Image

size = 256
y, x = (np.indices((size, size)) + 0.5) / size * 2 - 1   # pixel centers in [-1,1]^2
r = np.hypot(x, y)

density = np.where(r <= 1, (1 / size) / np.maximum(r, 1 / size), 0)
values = np.floor(density * 255 + np.random.default_rng(0).random(r.shape))
Image.fromarray((255 - values).astype(np.uint8)).save("linear_radius_disk.png")

img = np.where(r <= 1, 0, 1)
Image.fromarray(np.round(img * 255).astype(np.uint8)).save("disk.png")

#print(np.histogram(r, bins=10, range=(0, 1), weights=values / 255))