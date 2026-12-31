python ./make_linear_radius_disk.py

python ./uniform_square_nowrap.py 1024 256 0
python ./uniform_square.py 1024 256 0

python ./uniform_disk.py 11 512 0
python ./uniform_disk_rejection.py 11 512 0
python ./uniform_disk.py 1024 512 0
python ./uniform_disk_rejection.py 1024 512 0
python ./image.py linear_radius_disk.png 11 512 512 0 True
python ./image.py linear_radius_disk.png 1024 512 512 0 True
python ./image.py disk.png 11 512 512 0 True
python ./image.py disk.png 1024 512 512 0 True
python ./image2.py linear_radius_disk.png 11 512 512 0 True True -fixed points_1center.txt 0 0
python ./image2.py disk.png 11 512 512 0 True True -fixed points_1center.txt 0 0

python ./image.py zebras.png 4096 512 512 0
python ./image.py zebras.png 16384 512 512 0
python ./image.py zebras.png 65536 512 512 0

python ./image.py flower.png 4096 512 512 0
python ./image.py flower.png 16384 512 512 0
python ./image.py flower.png 65536 512 512 0

python ./image.py tree.png 4096 512 512 0
python ./image.py tree.png 16384 512 512 0
python ./image.py tree.png 65536 512 512 0

python ./progressive_uniform_square.py 1024 8 256 0 True
python ./uniform_square.py 128 256 0 True
python ./uniform_square.py 256 256 0 True
python ./uniform_square.py 384 256 0 True
python ./uniform_square.py 512 256 0 True
python ./uniform_square.py 640 256 0 True
python ./uniform_square.py 768 256 0 True
python ./uniform_square.py 896 256 0 True
python ./uniform_square.py 1024 256 0 True

python ./progressive_image.py zebras.png 65536 8 512 512 0 False

python ./image.py zebras.png 8192 512 512 0
python ./image.py zebras.png 16384 512 512 0
python ./image.py zebras.png 24576 512 512 0
python ./image.py zebras.png 32768 512 512 0
python ./image.py zebras.png 40960 512 512 0
python ./image.py zebras.png 49152 512 512 0
python ./image.py zebras.png 57344 512 512 0
python ./image.py zebras.png 65536 512 512 0

python ./progressive_image.py blobnoise.png 8192 8 512 512 0 True

python ./toroidal_progressive_uniform_square.py 1024 4 4 256 0 true
python ./uniform_square.py 256 256 0 true
python ./uniform_square.py 512 256 0 true
python ./uniform_square.py 768 256 0 true
python ./uniform_square.py 1024 256 0 true
