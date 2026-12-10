# 第一次让小车动起来

[返回使用指南](README.md)

下面以 micro:bit 为例。使用 Z20 的读者可跳到本页末尾。

## 1. 装上主控和电池

关掉小车电源，对照 [装车照片](../img/产品外观.png) 和插槽旁的标记插入 micro:bit。接上 3 节 7 号（AAA）电池盒或单节锂电池，核对正负极。先把两个驱动轮架空，再开小车电源。

## 2. 打开 MakeCode，加小车积木

用 USB 线把 micro:bit 连到电脑。打开 [MakeCode for micro:bit](https://makecode.microbit.org/)，点击「新建项目」，再打开「扩展」。把下面这个地址整行粘贴到搜索框，选中「LabPlus R1」。

```text
https://github.com/labplus-cn/labplus_r1
```

## 3. 让左轮转一秒

在「当开机时」积木里，按顺序放入这三条指令：

1. 在「LabPlus R1」选方向式电机积木，填 **电机 1、正转、速度 40**。
2. 在「基本」选「暂停」，填 **1000 毫秒**。
3. 在「LabPlus R1」选「停车」。

点击「下载」，按页面提示把程序传到 micro:bit。左轮应转约一秒后停下。看到车轮按预期转动后，再把车放到地面，试试 [双轮电机示例](../../examples/microbit/01_motor.py) 或选一个 [小项目](examples.md)。

[搜不到扩展或车轮没动？](troubleshooting.md)

## 用 LabPlus Z20 或 ESP32-S3

在已运行 MicroPython 的主控上上传 [小车驱动](../../examples/micropython_robot.py)，再运行 [电机示例](../../examples/esp32/01_motor.py)。默认使用 SCL=43、SDA=44；如果用了其他 ESP32 主控，请对照实际接线。[ESP32 示例与接线](../../examples/esp32/README.md)
