# 07 · 板载按键自动校准
# 依赖：已安装 LabPlus R1 MakeCode 扩展，并刷入支持独立按键校准的固件。
# 显示箭头后，将车放在黑线上，按车上的校准键。小车会原地低速旋转约两圈。

robot.calAutoEnable(True)
basic.show_arrow(ArrowNames.NORTH)

# 先等本次采集开始，避免把上一次的结果当成这次的。
status = robot.calStatus()[0]
while status != 1:
    basic.pause(50)
    status = robot.calStatus()[0]

while status == 1:
    basic.pause(100)
    status = robot.calStatus()[0]

robot.calAutoEnable(False)
if status == 2:
    basic.show_icon(IconNames.YES)
else:
    basic.show_icon(IconNames.NO)

if status == 2 or status == 4:
    serial.write_line("校准阈值 = " + str(robot.calThresholds()))
    serial.write_line("黑白采样（前五白、后五黑）= " + str(robot.calRange()))
if status == 4:
    serial.write_line("采样完成，Flash 保存失败")
elif status != 2:
    serial.write_line("校准失败，状态 = " + str(status))

# 如需恢复出厂阈值，取消下一行注释：
# robot.factoryReset()
