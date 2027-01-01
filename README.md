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
