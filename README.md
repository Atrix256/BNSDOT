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

## Progressive Blue Noise

Made with [progressive_uniform_square.py](progressive_uniform_square.py) and [uniform_square.py](uniform_square.py)

| Count | Sequence | DFT | Set | DFT |
| :--- | :--- | :--- | :--- | :--- |
| 128 | ![](out/progressive_uniform_square_1024_8_0.png) | ![](out/progressive_uniform_square_1024_8_0_dft.png) | ![](out/uniform_square_128.png) | ![](out/uniform_square_128_dft.png) |
| 256 | ![](out/progressive_uniform_square_1024_8_1.png) | ![](out/progressive_uniform_square_1024_8_1_dft.png) | ![](out/uniform_square_256.png) | ![](out/uniform_square_256_dft.png) |
| 384 | ![](out/progressive_uniform_square_1024_8_2.png) | ![](out/progressive_uniform_square_1024_8_2_dft.png) | ![](out/uniform_square_384.png) | ![](out/uniform_square_384_dft.png) |
| 512 | ![](out/progressive_uniform_square_1024_8_3.png) | ![](out/progressive_uniform_square_1024_8_3_dft.png) | ![](out/uniform_square_512.png) | ![](out/uniform_square_512_dft.png) |
| 640 | ![](out/progressive_uniform_square_1024_8_4.png) | ![](out/progressive_uniform_square_1024_8_4_dft.png) | ![](out/uniform_square_640.png) | ![](out/uniform_square_640_dft.png) |
| 768 | ![](out/progressive_uniform_square_1024_8_5.png) | ![](out/progressive_uniform_square_1024_8_5_dft.png) | ![](out/uniform_square_768.png) | ![](out/uniform_square_768_dft.png) |
| 896 | ![](out/progressive_uniform_square_1024_8_6.png) | ![](out/progressive_uniform_square_1024_8_6_dft.png) | ![](out/uniform_square_896.png) | ![](out/uniform_square_896_dft.png) |
| 1024 | ![](out/progressive_uniform_square_1024_8_7.png) | ![](out/progressive_uniform_square_1024_8_7_dft.png) | ![](out/uniform_square_1024.png) | ![](out/uniform_square_1024_dft.png) |

Made with [progressive_image.py](progressive_image.py)

| Count | Sequence | Set |
| :--- | :--- | :--- |
| 8192 | ![](out/progressive_image_zebras_65536_8_0.png) | ![](out/image_zebras_8192.png) |
| 16384 | ![](out/progressive_image_zebras_65536_8_1.png) | ![](out/image_zebras_16384.png) |
| 24576 | ![](out/progressive_image_zebras_65536_8_2.png) | ![](out/image_zebras_24576.png) |
| 32768 | ![](out/progressive_image_zebras_65536_8_3.png) | ![](out/image_zebras_32768.png) |
| 40960 | ![](out/progressive_image_zebras_65536_8_4.png) | ![](out/image_zebras_40960.png) |
| 49152 | ![](out/progressive_image_zebras_65536_8_5.png) | ![](out/image_zebras_49152.png) |
| 57344 | ![](out/progressive_image_zebras_65536_8_6.png) | ![](out/image_zebras_57344.png) |
| 65536 | ![](out/progressive_image_zebras_65536_8_7.png) | ![](out/image_zebras_65536.png) |


## Toroidal Progressive Blue Noise

Made with [toroidal_progressive_uniform_square.py](toroidal_progressive_uniform_square.py)

| Count & Mask | Sequence | DFT | Set | DFT |
| :--- | :--- | :--- | :--- | :--- |
| 256<br>0001 | ![](out/toroidal_progressive_uniform_square_1024_4_4_0001.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_0001_dft.png) | ![](out/uniform_square_256.png) | ![](out/uniform_square_256_dft.png) |
| 0010 | ![](out/toroidal_progressive_uniform_square_1024_4_4_0010.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_0010_dft.png) | | |
| 0100 | ![](out/toroidal_progressive_uniform_square_1024_4_4_0100.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_0100_dft.png) | | |
| 1000 | ![](out/toroidal_progressive_uniform_square_1024_4_4_1000.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_1000_dft.png) | | |
| 512<br>0011 | ![](out/toroidal_progressive_uniform_square_1024_4_4_0011.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_0011_dft.png) | ![](out/uniform_square_512.png) | ![](out/uniform_square_512_dft.png) |
| 0110 | ![](out/toroidal_progressive_uniform_square_1024_4_4_0110.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_0110_dft.png) | | |
| 1100 | ![](out/toroidal_progressive_uniform_square_1024_4_4_1100.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_1100_dft.png) | | |
| 1001 | ![](out/toroidal_progressive_uniform_square_1024_4_4_1001.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_1001_dft.png) | | |
| 768<br>0111 | ![](out/toroidal_progressive_uniform_square_1024_4_4_0111.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_0111_dft.png) | ![](out/uniform_square_768.png) | ![](out/uniform_square_768_dft.png) |
| 1110 | ![](out/toroidal_progressive_uniform_square_1024_4_4_1110.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_1110_dft.png) | | |
| 1101 | ![](out/toroidal_progressive_uniform_square_1024_4_4_1101.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_1101_dft.png) | | |
| 1011 | ![](out/toroidal_progressive_uniform_square_1024_4_4_1011.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_1011_dft.png) | | |
| 1024<br>1111 | ![](out/toroidal_progressive_uniform_square_1024_4_4_1111.png) | ![](out/toroidal_progressive_uniform_square_1024_4_4_1111_dft.png) | ![](out/uniform_square_1024.png) | ![](out/uniform_square_1024_dft.png) |

TODO:
* toroidal progressiveness of images
* make a comment at the top of each script about what it does
! see what fsot / bnot claim. refamiliarize with those papers and capabilities. unsure if should make paper or no
! fsot may be faster since it scales better with more constraints.
* want to try toroidal progressive point set for taa. can try doing a % of the total tests stochastically instead of exhaustively, for speed. Could try making it projective blue noise too for better convergence.

Practical Use notes:
* 11 point in disk with right distribution and center taken. sorted by radius ascending to get the same benefits of the spiral
* progressive density around a point: https://demofox.org/ProgressiveDots/
* there is a way to make it run on the gpu apparently, so could be faster.
 * can alsollelize stuff on the cpu in python with a little effort, for progressive stff
* toroidal progressiveness - like for sparse rendering, temporal filtered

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
* show the dft difference in the progressive vs non progressive 1024 blue noise points. Actually, for each count in the progressiveness.
* progressive points are lower quality, probably unavoidable. unsure if there is a higher quality way to make progressive points though. there may be.
 * currently every step of the progressive sequence is weighted equally for quality. could weigh sparser or denser more heavily for better quality there.
* talk about the possibility of wang tiling
* talk about sorting disk points from closest (smallest radius) to farthest (biggest radius) to keep the SAO spiral order benefits.

Tile notes:
* sum up the density in a tile and multiply it by a global user tuneable value to get a point (tree) count for that tile
* for each neighbor put some % strip of the density map around the tile (including corners)
 * for tiles already generated, put the points that fall in that skirt. Do not allow these points to move during optimization.
 * for tiles not already generated, calculate how many point should be there based on density of the section vs density of total and put them there.  Allow these points to move during optimization but throw them away after.
* clamp each point to stay within its region while optimizing. Hopefully that works ok.
 * alternately: if a point is outside, clip Laguerre cell to the tile, and put point in centroid of that.
