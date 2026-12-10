# 01 电机。先架空车轮。1=左轮，2=右轮，负速度表示后退。

robot.stop()
robot.pidStop()

# 前进一秒
robot.motor(1, 40)
robot.motor(2, 40)
basic.pause(1000)

# 后退一秒
robot.motor(1, -40)
robot.motor(2, -40)
basic.pause(1000)

# 原地左转，再右转
robot.motor(1, -30)
robot.motor(2, 30)
basic.pause(800)
robot.motor(1, 30)
robot.motor(2, -30)
basic.pause(800)
robot.stop()
