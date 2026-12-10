# LabPlus R1 —— micro:bit 示例

这里放 **micro:bit 的使用示例**，每个外设一个独立示例，按编号从小到大学习即可。

## 库 与 示例 分离

- **库**：`../makecode_extension/robot.ts`（MakeCode 扩展）。装一次扩展后，所有示例里的
  `robot.xxx()` 就能直接用，**不需要复制任何库代码**。
- **示例**：本目录下的 01～08 是 MakeCode Python，09～11 是 MakeCode JavaScript，每个文件独立运行。

先安装 LabPlus R1 扩展，再按文件类型切换到 MakeCode 的 Python 或 JavaScript 编辑器，粘贴一个示例运行。09～11 需要包含超声波、红外遥控和 RGB 底灯功能的扩展版本。

## 接线

| micro:bit | CH582M | 说明 |
|---|---|---|
| P19 (SCL) | PB13 | 串行时钟 |
| P20 (SDA) | PB12 | 串行数据 |
| GND | GND | 必须共地 |
| 3.3V | 3.3V | 总线需 4.7kΩ 上拉到 3.3V |

## 示例清单

| 编号 | 文件 | 内容 | 难度 |
|---|---|---|---|
| 01 | `01_motor.py` | 电机前进/后退/转向/停车 | ★ |
| 02 | `02_servo.py` | 舵机摆动 | ★ |
| 03 | `03_rgb.py` | RGB 颜色与灯效 | ★ |
| 04 | [`04_sensors.py`](04_sensors.py) | 看五路循迹 ADC | ★ |
| 04b | [`04b_light_sensor.py`](04b_light_sensor.py) | 看两路光敏 ADC | ★ |
| 04c | [`04c_line_diagnostics.py`](04c_line_diagnostics.py) | 排查循迹阈值、数字位图和校准 | ★★ |
| 05 | `05_linefollow_pid.py` | 循迹用法①：板载 PID 自动循迹 | ★★★ |
| 06 | `06_linefollow_remote.py` | 循迹用法②：micro:bit 自己读数据控制电机 | ★★ |
| 07 | `07_calibrate.py` | 按键自动黑白校准 | ★★ |
| 08 | [`08_light_follow.py`](08_light_follow.py) | 两路光敏差速追光 | ★★ |
| 09 | [`09_ultrasonic.ts`](09_ultrasonic.ts) | 超声波测距，串口输出厘米值 | ★ |
| 10 | [`10_ir_remote.ts`](10_ir_remote.ts) | NEC 遥控器按键码，串口输出 | ★ |
| 11 | [`11_rgb_underglow.ts`](11_rgb_underglow.ts) | A 键切换四种底灯灯效，B 键熄灯 | ★ |

### 双光敏追光

启动 08 时先移开手电筒，让小车采样环境光。用手电筒分别照车头两侧，亮的一侧车轮停转，另一侧前进，车头就会朝亮处转。两侧都没有明显变亮时小车停车。

如果转向相反，用 04b 的光敏输出确认车头左侧对应哪一路，必要时把 `LEFT_SENSOR` 改为 `1`。如果照亮时 ADC 下降，把 `LIGHT_SIGN` 改为 `-1`。环境光明显变化后重新启动示例。

### 校准与恢复出厂

- 先运行 [07 校准示例](07_calibrate.py)。显示箭头后，把车放在实际赛道的黑线上，按车上的校准键。小车原地旋转采样，串口会显示各路黑白值与阈值。
- 用 [04c 循迹诊断](04c_line_diagnostics.py) 观察 `LINE`、`TH`、`DIG` 和 `CAL`。每路 ADC 高于对应阈值时，`DIG` 该位为 1。
- 在单独的程序中调用 `robot.factoryReset()`，再运行 04c 验证 `CAL 0` 和五路 `TH 1024`。无有效校准时可用 `robot.setThreshold(value)`，ADC 阈值为 `value × 16`。有校准时使用各路黑白中点。详细设置见 [I²C 协议](../../doc/I2C_Slave_Protocol.md#45-阈值)。

## 循迹的两种用法（重点）

循迹小车有两种玩法，根据自己的水平选一种：

1. **板载 PID（`05_linefollow_pid.py`）**
   把"沿黑线走"这件事交给 CH582M 固件，micro:bit 只下一条命令 `robot.pidStart()`。
   固件内部用 PID 算法自动循迹。适合高年级、想探究自动控制的学生。

2. **micro:bit 外控（`06_linefollow_remote.py`）**
   micro:bit 自己读 5 路循迹数据，用简单的 if/else 判断线在哪儿，再控制左右电机。
   **完全不涉及 PID**，逻辑直白，中小学生能看懂、能改。

> 建议：小学生从 `06` 入门，理解"读传感器 → 做判断 → 控制电机"；
> 高年级再学 `05`，对比"自己写规则"和"PID 算法"的差别。
