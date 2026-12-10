# 04c 循迹诊断。查看 ADC、各路阈值、数字位图和校准状态。

from micropython_robot import Robot
import time

r = Robot()

r.line_led(True)                  # 打开循迹灯（红外发射）
time.sleep_ms(100)                # 等待固件打开循迹灯并刷新采样

# 每 0.5 秒读一次，串口里能看到实时读数
while True:
    d = r.line_dig()              # 数字量，便于看哪几路压线

    # 把 5 路压线情况拼成 "10100" 这样的字符串
    bits = ""
    for i in range(5):
        bits += "1" if (d & (1 << i)) else "0"

    if not 0 <= d <= 31:
        bits = "INVALID(" + str(d) + ")"

    status, _ = r.cal_status()
    print("LINE:", r.line(), "TH:", r.cal_thresholds(), "DIG:", bits,
          "CAL:", status)
    time.sleep_ms(500)
