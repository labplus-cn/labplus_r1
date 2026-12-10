# 04c 循迹诊断。查看 ADC、各路阈值、数字位图和校准状态。

robot.line_led(True)              # 打开循迹灯（红外发射）
basic.pause(100)                  # 等待固件打开循迹灯并刷新采样

# 每 0.5 秒读一次，串口里能看到实时读数
while True:
    d = robot.line_dig()          # 数字量，便于看哪几路压线

    # 把 5 路压线情况拼成 "10100" 这样的字符串
    bits = ""
    for i in range(5):
        if d & (1 << i):
            bits = bits + "1"
        else:
            bits = bits + "0"

    # 正常位图只有低五位有效。0xFF 等无效读数不能当成五路压线。
    if d < 0 or d > 31:
        bits = "INVALID(" + str(d) + ")"

    line_vals = robot.line()
    thresholds = robot.calThresholds()
    status = robot.calStatus()[0]

    # 逐个元素拼成字符串，避免直接打印数组显示成 [Object]
    line_s = str(line_vals[0]) + " " + str(line_vals[1]) + " " + str(line_vals[2]) + " " + str(line_vals[3]) + " " + str(line_vals[4])
    th_s = str(thresholds[0]) + " " + str(thresholds[1]) + " " + str(thresholds[2]) + " " + str(thresholds[3]) + " " + str(thresholds[4])

    serial.write_line("LINE " + line_s + "  TH " + th_s + "  DIG " + bits + "  CAL " + str(status))
    basic.pause(500)
