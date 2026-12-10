# 02 舵机。0=S1，1=S2，角度范围是 0～180 度。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

while True:
    for angle in [0, 90, 180, 90]:
        r.servo(0, angle)
        r.servo(1, angle)
        sleep_ms(500)
