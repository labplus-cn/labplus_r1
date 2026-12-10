// 09 超声波测距。接好超声波模块后，打开 MakeCode 串口查看距离。
robot.ultrasonicStart()

basic.forever(function () {
    const distance = robot.ultrasonicDistance()
    if (distance > 0 && distance < 300) {
        serial.writeValue("cm", distance)
    } else {
        serial.writeLine("未测到距离")
    }
    basic.pause(200)
})
