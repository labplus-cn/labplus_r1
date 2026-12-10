# 06 用数字循迹值控制方向。LINE1～5 从左到右，位为 1 表示压线。

LINE_CENTER = 0b00100
LINE_LEFT = 0b00011
LINE_RIGHT = 0b11000

robot.stop()
robot.pidStop()
robot.line_led(True)
basic.pause(100)

while True:
    bits = robot.line_dig()
    if bits < 0 or bits > 31:
        robot.stop()
    elif bits & LINE_CENTER:
        robot.motor(1, 45)
        robot.motor(2, 45)
    elif bits & LINE_LEFT:
        robot.motor(1, 0)
        robot.motor(2, 55)
    elif bits & LINE_RIGHT:
        robot.motor(1, 55)
        robot.motor(2, 0)
    else:  # 丢线时向左转找线
        robot.motor(1, -35)
        robot.motor(2, 35)
    basic.pause(50)
