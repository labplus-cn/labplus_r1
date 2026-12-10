# 02 舵机。1=S1，2=S2，角度范围是 0～180 度。

while True:
    for angle in [0, 90, 180, 90]:
        robot.servo(1, angle)
        robot.servo(2, angle)
        basic.pause(500)
