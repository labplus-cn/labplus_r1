# 04 循迹传感器入门。打开串口，把探头放到白底和黑线上，比较 ADC 读数。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

r.line_led(True)
sleep_ms(100)

while True:
    line_vals = r.line()
    print("LINE1~5:", line_vals)
    sleep_ms(500)
