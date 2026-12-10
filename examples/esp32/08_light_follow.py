# 08 · 双光敏传感器追光（ESP32 / MicroPython）
# 先上传 micropython_robot.py。启动时移开手电筒，让车记录环境光。

from time import sleep_ms
from micropython_robot import Robot

LEFT_SENSOR = 0                  # LIGHT1 对应下标 0，LIGHT2 对应下标 1
LIGHT_SIGN = 1                   # 越亮 ADC 越大用 1，越亮越小用 -1
MIN_LIGHT_CHANGE = 180           # 高于启动时环境光的最小变化量
TURN_DEADBAND = 100              # 左右差值小于等于此值时直行
DRIVE_SPEED = 45

r = Robot()

try:
    r.stop()
    r.pid_stop()
    right_sensor = 1 - LEFT_SENSOR
    ambient = r.light()
    print("已记录环境光。用手电筒从车头两侧或正前方照射。")

    while True:
        light_vals = r.light()
        left = LIGHT_SIGN * (light_vals[LEFT_SENSOR] - ambient[LEFT_SENSOR])
        right = LIGHT_SIGN * (light_vals[right_sensor] - ambient[right_sensor])

        # MicroPython 电机编号为 0=左轮、1=右轮。
        if left < MIN_LIGHT_CHANGE and right < MIN_LIGHT_CHANGE:
            r.stop()
        elif left - right > TURN_DEADBAND:
            r.motor(0, 0)
            r.motor(1, DRIVE_SPEED)
        elif right - left > TURN_DEADBAND:
            r.motor(0, DRIVE_SPEED)
            r.motor(1, 0)
        else:
            r.motor(0, DRIVE_SPEED)
            r.motor(1, DRIVE_SPEED)

        sleep_ms(100)
finally:
    r.stop()
