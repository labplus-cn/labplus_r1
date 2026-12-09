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

从机 7 位地址：`0x30`，协议版本 `0x14`。

## 安装

1. 打开 [MakeCode for micro:bit](https://makecode.microbit.org/)；
2. 新建或打开一个 micro:bit 项目，点击右上角齿轮 → **扩展（Extensions）**，在搜索框粘贴完整地址 `https://github.com/labplus-cn/labplus_r1` 并按回车；
3. 安装后，积木分类里出现 **LabPlus R1**，Python 里可用 `robot.*` 调用。

如果要编辑扩展源码，从 MakeCode 首页选择 **导入 → 导入 URL**，输入同一个仓库地址。MakeCode 按 GitHub 上的版本安装扩展，本地改动需要推送后才能从该地址获取。

## API（积木 / Python 通用）

| 功能 | 积木 | Python |
|---|---|---|
| 连接检查 | 连接并检查设备 | `robot.connect()` |
| 电机 | 电机 (1/2) 速度 (-100~100) | `robot.motor(idx, speed)`（1=左、2=右） |
| 停车 / 刹车 | 停车 / 刹车 | `robot.stop()` / `robot.brake()` |
| 舵机 | 舵机 (1/2) 角度 (0~180) | `robot.servo(idx, angle)`（1=S1、2=S2） |
| RGB | RGB 灯1 灯2 | `robot.rgb(m1, m2)` |
| 灯效 | RGB 灯效 (0~7) 速度 | `robot.rgbEffect(effect, speed)` |
| 循迹灯 | 循迹灯 开/关 | `robot.lineLed(on)` |
| 阈值 | 设置阈值 (0~255) | `robot.setThreshold(value)` |
| 循迹 PID | 循迹 速度 / 停止循迹 | `robot.pidStart(base)` / `robot.pidStop()` |
| 读取循迹 | 读取循迹 / 数字量 | `robot.line()` / `robot.lineDig()` |
| 读取光敏 | 读取光敏 | `robot.light()` |
| 现场校准 | 开始 / 结束 / 恢复出厂 | `robot.calStart()` / `robot.calFinish()` / `robot.factoryReset()` |

## 说明

- 扩展以 **TypeScript 命名空间 `robot`** 形式提供，安装后在 Python 里直接 `robot.servo(2, 90)` 调用；
- 若你更习惯用 **`Robot` 类实例**（`r = Robot()` / `r.servo(...)`），请用同目录的
  `microbit_robot.py`，直接整段粘贴进 MakeCode Python 编辑器即可；
- 构建扩展需要 pxt 工具链（Node.js/npm + GitHub 仓库），本目录只提供源码。
