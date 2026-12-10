# 03 RGB 灯。灯效编号为 0～7，灯效速度数值越大，变化越慢。

while True:
    for effect in range(8):
        robot.rgbEffect(effect, 10)
        basic.pause(2000)
