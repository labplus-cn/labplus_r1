# 05 板载 PID 循迹。把车放在黑线上，运行 10 秒后停车。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

r.stop()
r.pid_start(40)
sleep_ms(10000)
r.pid_stop()
r.stop()
