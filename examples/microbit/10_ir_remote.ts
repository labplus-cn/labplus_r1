// 10 NEC 红外遥控。遥控器对准车上的红外接收器，然后按键。
robot.irStart()

robot.onIrReceived(function () {
    serial.writeValue("按键码", robot.irButtonCode())
})
