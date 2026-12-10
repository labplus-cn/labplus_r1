# 05 板载 PID 循迹。把车放在黑线上，运行 10 秒后停车。

robot.stop()
robot.pidStart(50)
basic.pause(10000)
robot.pidStop()
robot.stop()
