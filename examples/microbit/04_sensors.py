# 04 循迹传感器入门。打开串口，把探头放到白底和黑线上，比较 ADC 读数。

robot.line_led(True)
basic.pause(100)

while True:
    line_vals = robot.line()
    for i in range(5):
        serial.write_value("LINE" + str(i + 1), line_vals[i])
    basic.pause(500)
