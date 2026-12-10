# 01 电机。先架空车轮。0=左轮，1=右轮，负速度表示后退。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

r.stop()
r.pid_stop()

# 前进一秒
r.motor(0, 40)
r.motor(1, 40)
sleep_ms(1000)

# 后退一秒
r.motor(0, -40)
r.motor(1, -40)
sleep_ms(1000)

# 原地左转，再右转
r.motor(0, -30)
r.motor(1, 30)
sleep_ms(800)
r.motor(0, 30)
r.motor(1, -30)
sleep_ms(800)
r.stop()
