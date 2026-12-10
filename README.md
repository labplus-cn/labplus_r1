# LabPlus R1 (CH582M) MakeCode 扩展

面向 micro:bit 的 MakeCode 扩展，通过 I2C 控制 LabPlus R1 外设从机板（CH582M）：
5 路循迹 + 2 路光敏 + 双电机 + 双舵机 + 双 RGB 灯 + 循迹灯 + 现场校准。

## 接线

| micro:bit | CH582M | 说明 |
|---|---|---|
| P19 (SCL) | PB13 | 串行时钟 |
| P20 (SDA) | PB12 | 串行数据 |
| GND | GND | 必须共地 |
| 3.3V | 3.3V | 逻辑电平（总线需 4.7kΩ 上拉到 3.3V） |

从机 7 位地址：`0x12`，协议版本 `0x14`。

## 安装

1. 打开 [MakeCode for micro:bit](https://makecode.microbit.org/)；
2. 新建或打开一个 micro:bit 项目，点击右上角齿轮 → **扩展（Extensions）**，在搜索框粘贴完整地址 `https://github.com/labplus-cn/labplus_r1` 并按回车；
3. 安装后，积木分类里出现 **LabPlus R1**，Python 里可用 `robot.*` 调用。

如果要编辑扩展源码，从 MakeCode 首页选择 **导入 → 导入 URL**，输入同一个仓库地址。MakeCode 按 GitHub 上的版本安装扩展，本地改动需要推送后才能从该地址获取。

## API（积木 / Python 通用）

在积木工具箱打开「LabPlus R1」，可按电机、舵机、RGB 灯、RGB 底灯、循迹传感器、光敏传感器、超声波、红外遥控、PID 循迹、循迹校准和设备查找。鼠标移到积木上可查看用途、参数范围或返回值。

| 功能 | 积木 | Python |
|---|---|---|
| 连接检查 | 连接并检查设备 | `robot.connect()` |
| 电机 | 电机 (1/2) 速度 (-100~100) | `robot.motor(idx, speed)`（1=左、2=右） |
| 停车 / 刹车 | 停车 / 刹车 | `robot.stop()` / `robot.brake()` |
| 舵机 | 舵机 (1/2) 角度 (0~180) | `robot.servo(idx, angle)`（1=S1、2=S2） |
| RGB | RGB 灯1 灯2 | `robot.rgb(m1, m2)` |
| 灯效 | RGB 灯效 (0~7) 速度 | `robot.rgbEffect(effect, speed)` |
| WS2812B 底灯 | 设置整组颜色 / 设置单颗颜色 / RGB 底灯灯效 | `robot.underglowColor(color)` / `robot.underglowPixel(index, color)` / `robot.underglowEffect(effect)` |
| 循迹灯 | 循迹灯 开/关 | `robot.lineLed(on)` |
| 阈值 | 设置阈值 (0~255) | `robot.setThreshold(value)` |
| 循迹 PID | 循迹 速度（默认 50） / 停止循迹 | `robot.pidStart(base)` / `robot.pidStop()` |
| 循迹急转 | 设置循迹急转 阈值 内轮反转速度 | `robot.pidSetPivot(threshold, innerSpeed)` |
| 读取循迹 | 读取循迹 / 数字量 | `robot.line()` / `robot.lineDig()` |
| 读取光敏 | 读取光敏 | `robot.light()` |
| 超声波 | 启动超声波测距 / 超声波距离（厘米） | `robot.ultrasonicStart()` / `robot.ultrasonicDistance()` |
| 红外遥控 | 启动 NEC / 当收到 NEC 红外指令 / 红外遥控按键码 | `robot.irStart()` / `robot.onIrReceived(handler)` / `robot.irButtonCode()` |
| 现场校准 | 开始 / 结束 / 恢复出厂 | `robot.calStart()` / `robot.calFinish()` / `robot.factoryReset()` |
| 按键自动校准 | 按键自动校准 开/关 | `robot.calAutoEnable(on)` |
| 校准状态 | 校准状态（返回 [状态, 进度]） | `robot.calStatus()` |
| 校准阈值 | 读取每路阈值 | `robot.calThresholds()` |
| 校准范围 | 读取黑白范围 | `robot.calRange()` |

## WS2812B RGB 底灯

车底 4 颗 WS2812B 由 micro:bit 的 P15 控制。使用「RGB 底灯」分组可以设置整组颜色、按串接顺序控制第 1～4 颗灯，或播放彩虹流动、蓝色跑马、青色呼吸和橙色双闪。灯效在后台播放。设置颜色会结束灯效，选择「关闭」会熄灭四颗底灯。车头两颗 RGB 灯仍用「RGB 灯」分组控制。

```typescript
robot.underglowEffect(LabPlusUnderglowEffect.Rainbow)
basic.pause(3000)
robot.underglowColor(neopixel.colors(NeoPixelColors.Green))
robot.underglowPixel(1, neopixel.colors(NeoPixelColors.Blue))
```

## 超声波测距与 NEC 红外遥控

扩展自动加载 MakerBit 的超声波和红外接收依赖。将兼容 HC-SR04 的超声波模块接到 R1 的扩展口，Trig 对应 P14，Echo 对应 P13。模块的 Echo 若输出 5 V，接入 micro:bit 的 P13 前需降到 3.3 V 逻辑电平。板载红外接收器已接 P16。

用以下 MakeCode JavaScript 程序在串口同时查看距离和遥控按键码。遥控器型号可能有不同的键码，可先逐个按键记录。

```typescript
robot.ultrasonicStart()
robot.irStart()
robot.onIrReceived(function () {
    serial.writeValue("IR", robot.irButtonCode())
})
basic.forever(function () {
    serial.writeValue("cm", robot.ultrasonicDistance())
    basic.pause(200)
})
```

## 循迹设置、校准与恢复出厂

1. **按键自动校准**。在程序中调用 `robot.calAutoEnable(true)`。把小车放在实际赛道的黑线上，再按车上的校准键。小车低速原地旋转约两圈，手动模式下即可启动。若探头无法在旋转中都扫到白底和黑线，可用 `robot.calStart()` 启动手动校准，在约 10 秒内移动或转动车身。
2. **查看结果**。`robot.calStatus()` 返回状态和进度。状态 `2` 表示有效校准已保存或从 Flash 加载，`3` 表示采集失败，`4` 表示采样成功但 Flash 写入失败，本次通电仍会使用新值。`robot.calRange()` 的前五项是白值，后五项是黑值。`robot.calThresholds()` 返回五路实际生效的阈值，校准值由各路黑白中点计算。
3. **设置阈值和速度**。无有效校准时，`robot.setThreshold(64)` 对应全局 ADC 阈值 1024。有有效校准时，数字循迹和 PID 使用每路校准阈值。用 `robot.pidStart(50)` 设置基础速度并启动循迹，默认急转阈值为 45、内轮反转速度为 35%。`robot.pidSetPivot(0, 35)` 可关闭急转。
4. **恢复出厂循迹设置**。调用 `robot.factoryReset()` 会停车、退出 PID 并清除已保存的循迹校准。确认 `robot.calStatus()[0] == 0`，且 `robot.calThresholds()` 返回五个 1024。断电重启后可再确认一次。PID 参数和校准许可按上电默认值初始化，主控程序可以在启动时重新配置。

## 电机正反转测试

在积木工具箱中使用 **电机 (1/2) [正转/反转] 速度 (0~100)**，可通过下拉菜单选择方向。

`robot.motor(1, speed)` 控制左电机 M1（AIN1/AIN2），`robot.motor(2, speed)` 控制右电机 M2（BIN1/BIN2）。速度单位为百分比，正数正转、负数反转、`0` 滑行停车。

把车轮架空，先在 MakeCode JavaScript 编辑器运行这段代码。`robot.pidStop()` 让固件进入手动模式，`robot.stop()` 清除两路手动电机指令。若正在校准，等校准结束后再运行。确认左轮每秒换向一次后，可把两处 `1` 改成 `2` 测试右轮，再加回 `SHT2xDriver.read_temperature()` 检查一起运行的表现。

```typescript
robot.stop()
robot.pidStop()
basic.forever(function () {
    robot.motor(1, 83)
    basic.pause(1000)
    robot.motor(1, -45)
    basic.pause(1000)
})
```

## 说明

- 扩展以 **TypeScript 命名空间 `robot`** 形式提供，安装后在 Python 里直接 `robot.servo(2, 90)` 调用；
- 构建扩展需要 pxt 工具链（Node.js/npm + GitHub 仓库），本目录只提供源码。
