# 06 用数字循迹值控制方向。LINE1～5 从左到右，位为 1 表示压线。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

LINE_CENTER = 0b00100
LINE_LEFT = 0b00011
LINE_RIGHT = 0b11000

r.stop()
r.pid_stop()
r.line_led(True)
sleep_ms(100)

while True:
    bits = r.line_dig()
    if bits < 0 or bits > 31:
        r.stop()
    elif bits & LINE_CENTER:
        r.motor(0, 45)
        r.motor(1, 45)
    elif bits & LINE_LEFT:
        r.motor(0, 0)
        r.motor(1, 55)
    elif bits & LINE_RIGHT:
        r.motor(0, 55)
        r.motor(1, 0)
    else:  # 丢线时向左转找线
        r.motor(0, -35)
        r.motor(1, 35)
    sleep_ms(50)
