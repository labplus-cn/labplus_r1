# 04b 光敏传感器入门。用手电筒分别照亮车头两侧，观察串口读数。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

while True:
    light_vals = r.light()
    print("LIGHT1:", light_vals[0], "LIGHT2:", light_vals[1])
    sleep_ms(500)
