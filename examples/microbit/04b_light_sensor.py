# 04b 光敏传感器入门。用手电筒分别照亮车头两侧，观察串口读数。

while True:
    light_vals = robot.light()
    serial.write_value("LIGHT1", light_vals[0])
    serial.write_value("LIGHT2", light_vals[1])
    basic.pause(500)
