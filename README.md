# BNSDOT
Making various kinds of blue noise with semi discrete optimal transport.

## Blue Noise In Square

made with [uniform_square_nowrap.py](uniform_square_nowrap.py) and [uniform_square.py](uniform_square.py)

|   | Points | Tiled | Tiled With Border |
| :--- | :--- | :--- | :--- |
| Uniform Square | ![](out/uniform_square_nowrap_1024.png) | ![](out/uniform_square_nowrap_1024_tiled.png) | ![](out/uniform_square_nowrap_1024_tiled_border.png) |
| Uniform Square Toroidal | ![](out/uniform_square_1024.png) | ![](out/uniform_square_1024_tiled.png) | ![](out/uniform_square_1024_tiled_border.png) |

## Blue Noise In Disk

Made with [uniform_disk.py](uniform_disk.py), [uniform_disk_rejection.py](uniform_disk_rejection.py), [image.py](image.py), and [image2.py](image2.py)

|   | Uniform | Linear Radius |
| :--- | :--- | :--- |
| Uniform Disk (1024)<br>Linear was warped | ![](out/uniform_disk_1024.png) | ![](out/uniform_disk_remapped_1024.png) |
| Uniform Disk Rejection (1024)<br>linear was warped | ![](out/uniform_disk_rejection_1024.png) | ![](out/uniform_disk_rejection_remapped_1024.png) |
| Disk Image (1024) | ![](out/image_disk_1024.png) | ![](out/image_linear_radius_disk_1024.png) |
| Uniform Disk (11)<br>Linear was warped | ![](out/uniform_disk_11.png) | ![](out/uniform_disk_remapped_11.png) |
| Uniform Disk Rejection (11)<br>Linear was warped | ![](out/uniform_disk_rejection_11.png) | ![](out/uniform_disk_rejection_remapped_11.png) |
| Disk Image (11) | ![](out/image_disk_11.png) | ![](out/image_linear_radius_disk_11.png) |
| Disk Image (11)<br>With center taken | ![](out/image2_disk_11.png) | ![](out/image2_linear_radius_disk_11.png) |

## Blue Noise Stippling

Made with [image.py](image.py)
|   | Source | 64K Points | 16K Points | 4K Points |
| :--- | :--- | :--- | :--- | :--- |
| Flower | ![](flower.png) | ![](out/image_flower_65536.png) | ![](out/image_flower_16384.png) | ![](out/image_flower_4096.png) |
| Tree | ![](tree.png) | ![](out/image_tree_65536.png) | ![](out/image_tree_16384.png) | ![](out/image_tree_4096.png) |
| Zebras | ![](zebras.png) | ![](out/image_zebras_65536.png) | ![](out/image_zebras_16384.png) | ![](out/image_zebras_4096.png) |


TODO:
* have a version that makes tiles from multiple images, and makes them seamless at the borders (could do wang tiles this way)
* then make a version that orders the points for progressiveness
* also want to try toroidal progressive point set for taa
* maybe want 12 points generated, since the center point being (0,0) isn't needed for AO?
 * this didn't work out well. there was no more sample in the middle.
 * maybe put a point in the center that's immovable, and solve for 11 more.
* implement the tile stuff described below?
 * including how to wang tile?


Blog notes:
* go in readme.md order for showing how to do it and results
* stealthy blue noise (link) is soa, but this is real easy and also high quality. (https://dl.acm.org/doi/10.1145/3842562)
 * also link gaussian blue noise (link), which is also on the pareto frontier for state of the art (https://doi.org/10.2312/cgvc.20241226)
* chekc out BNOT paper for more info including a way to keep from crystals forming (link to bnot)
 * bnot: https://geometry.caltech.edu/BlueNoise/bluenoise.html
* this is useful for making representative points sets of a distribution
 * like to init FAST. link IS FAST.
 * for a generic function, make it into a grid (image)
* how does semi discrete ot compare to lloyd relaxation? it has 2 optimizations in a loop.
* can change seed to make different point sets
* for stippling, looked WAY better after i splatted little gaussian blobs at fractional pixel locations, instead of making a black pixel at the integer rounded pixel locations (show the .old vs the result)
 * and mention connection to gaussian splats
* uniform disk was made with geometry. you could do other shapes!
* uniform disk vs uniform disk rejection - the border is sharper with disk. stays away from edges instead of a cookie cutter out. No bias to keep away from the edge.
 * generalizes to any other shaped binary mask you might want blue noise for. scale shape to have the right number of points. then scale the points up to make them full size.

Tile notes:
* sum up the density in a tile and multiply it by a global user tuneable value to get a point (tree) count for that tile
* for each neighbor put some % strip of the density map around the tile (including corners)
 * for tiles already generated, put the points that fall in that skirt. Do not allow these points to move during optimization.
 * for tiles not already generated, calculate how many point should be there based on density of the section vs density of total and put them there.  Allow these points to move during optimization but throw them away after.
* clamp each point to stay within its region while optimizing. Hopefully that works ok.
 * alternately: if a point is outside, clip Laguerre cell to the tile, and put point in centroid of that.
