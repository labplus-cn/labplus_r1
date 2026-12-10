# 快速上手

[Wiki 首页](README.md)

关闭小车电源，对照 [装车照片](../img/产品外观.png) 和 PCB 丝印插入主控。接上 3 节 AAA 电池盒或单节锂电池，核对电池极性。首次运行电机示例时架空驱动轮。

## micro:bit / MakeCode

1. 打开 [MakeCode for micro:bit](https://makecode.microbit.org/)，新建项目，在「扩展」中粘贴 [LabPlus R1 扩展仓库地址](https://github.com/labplus-cn/labplus_r1)。
2. 在 Python 编辑器中粘贴 [01 电机示例](../../examples/microbit/01_motor.py)，再将程序下载到 micro:bit。也可在「LabPlus R1」工具箱搭建等效积木。
3. 检查两轮能否前进、后退和转向，并在演示结束后停车。再运行 [04 循迹 ADC 示例](../../examples/microbit/04_sensors.py)，在串口观察黑线和白纸上的读数变化。

## LabPlus Z20 / ESP32-S3 MicroPython

1. 用串口工具将 [micropython_robot.py](../../examples/micropython_robot.py) 上传到已运行 MicroPython 的主控。
2. 运行 [01 电机示例](../../examples/esp32/01_motor.py)。示例库默认 `SCL=43`、`SDA=44`。使用其他 ESP32 主控时，按实际接线修改 `Robot(sda=..., scl=...)`。
3. 再运行 [04 循迹 ADC](../../examples/esp32/04_sensors.py)或 [04b 环境光](../../examples/esp32/04b_light_sensor.py)，检查传感器数据。

主控运行用户程序，CH582M 运行小车外设固件。单独更新 CH582M 时，使用 [固件下载与调试指南](../Download_and_Debug.md)。首次跑赛道前，可先进行 [循迹校准](troubleshooting.md#循迹校准与恢复)。
