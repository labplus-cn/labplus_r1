# 07 · 板载按键自动校准
# 依赖：将 micropython_robot.py 上传到 ESP32，并刷入支持独立按键校准的固件。

from time import sleep_ms
from micropython_robot import Robot

r = Robot()

r.cal_auto_enable(True)
print("将车放在黑线上，按车上的校准键。小车会原地低速旋转约两圈。")
try:
    # 先等本次采集开始，避免把上一次的结果当成这次的。
    status = r.cal_status()[0]
    while status != 1:
        sleep_ms(50)
        status = r.cal_status()[0]

    while status == 1:
        sleep_ms(100)
        status = r.cal_status()[0]

    if status == 2 or status == 4:
        white, black = r.cal_range()
        print("白值：", white, "黑值：", black)
        print("阈值：", r.cal_thresholds())
    if status == 2:
        print("校准完成并保存")
    elif status == 4:
        print("采样完成，Flash 保存失败")
    else:
        print("校准失败，状态：", status)
finally:
    r.cal_auto_enable(False)

# 如需恢复出厂阈值，取消下一行注释：
# r.factory_reset()
