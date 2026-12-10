# 08 · 双光敏传感器追光
# 在 MakeCode Python 编辑器运行。启动时先移开手电筒，让车记录环境光。
# 然后用手电筒从车头左侧、正前方和右侧照射，观察小车转向。

LEFT_SENSOR = 0                  # LIGHT1 对应下标 0，LIGHT2 对应下标 1
LIGHT_SIGN = 1                   # 越亮 ADC 越大用 1，越亮越小用 -1
MIN_LIGHT_CHANGE = 180           # 高于启动时环境光的最小变化量
TURN_DEADBAND = 100              # 左右差值小于等于此值时直行
DRIVE_SPEED = 45

robot.stop()
robot.pidStop()
right_sensor = 1 - LEFT_SENSOR
ambient = robot.light()
basic.show_icon(IconNames.YES)  # 已记录环境光，可以照射

while True:
    light_vals = robot.light()
    left = LIGHT_SIGN * (light_vals[LEFT_SENSOR] - ambient[LEFT_SENSOR])
    right = LIGHT_SIGN * (light_vals[right_sensor] - ambient[right_sensor])

    if left < MIN_LIGHT_CHANGE and right < MIN_LIGHT_CHANGE:
        robot.stop()
    elif left - right > TURN_DEADBAND:
        robot.motor(1, 0)
        robot.motor(2, DRIVE_SPEED)
    elif right - left > TURN_DEADBAND:
        robot.motor(1, DRIVE_SPEED)
        robot.motor(2, 0)
    else:
        robot.motor(1, DRIVE_SPEED)
        robot.motor(2, DRIVE_SPEED)

    basic.pause(100)
