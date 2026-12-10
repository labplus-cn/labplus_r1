# 03 RGB 灯。灯效编号为 0～7，灯效速度数值越大，变化越慢。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

while True:
    for effect in range(8):
        r.rgb_effect(effect, 10)
        sleep_ms(2000)
