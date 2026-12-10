# LabPlus R1 —— ESP32 示例

这里放 **ESP32（MicroPython）的使用示例**，每个外设一个独立示例，按编号从小到大学习即可。

## 库 与 示例 分离

- **库**：`../micropython_robot.py`（`Robot` 类）。把该文件上传到 ESP32 后，
  示例里 `from micropython_robot import Robot` 即可使用，**不需要复制库代码**。
- **示例**：本目录下的 `01_*.py` ~ `08_*.py`，每个文件独立运行。

所以：**先把库上传到 ESP32 → 再把示例文件内容粘贴/上传运行**。

## 接线

| ESP32 | CH582M | 说明 |
|---|---|---|
| IO43 (SCL) | PB13 | 串行时钟 |
| IO44 (SDA) | PB12 | 串行数据 |
| GND | GND | 必须共地 |
| 3.3V | 3.3V | 总线需 4.7kΩ 上拉到 3.3V |

> 默认 SDA=44、SCL=43；可传参 `Robot(sda=xx, scl=xx)` 修改。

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
| 06 | `06_linefollow_remote.py` | 循迹用法②：自己读数据控制电机 | ★★ |
| 07 | `07_calibrate.py` | 按键自动黑白校准 | ★★ |
| 08 | [`08_light_follow.py`](08_light_follow.py) | 两路光敏差速追光 | ★★ |

### 传感器入门

循迹入门用 04，只调用 `r.line()` 读取五路 ADC。光敏入门用 04b，只调用 `r.light()` 读取两路 ADC。需要查看数字位图、实际阈值和校准状态时，再运行 04c。三个示例均可单独运行，使用同一份 `micropython_robot.py`。

### 双光敏追光

运行 08 前移开手电筒，待串口提示已记录环境光后，从车头左侧、右侧或正前方照射。小车向较亮一侧转弯，两侧明显变亮且亮度接近时直行，光源移开后停车。

若转向相反，用 04b 的光敏输出核对传感器顺序，必要时将 `LEFT_SENSOR` 改为 `1`。若照亮时 ADC 下降，将 `LIGHT_SIGN` 改为 `-1`。

### 校准与恢复出厂

- 先运行 [07 校准示例](07_calibrate.py)。串口提示后，把车放在实际赛道的黑线上，按车上的校准键。小车原地旋转采样，串口会显示各路黑白值与阈值。
- 用 [04c 循迹诊断](04c_line_diagnostics.py) 观察 `LINE`、`TH`、`DIG` 和 `CAL`。每路 ADC 高于对应阈值时，`DIG` 该位为 1。
- 调用 `r.factory_reset()` 后，运行 04c 验证 `CAL 0` 和五路 `TH 1024`。有有效校准时，各路使用自己的黑白中点。全局阈值和 PID 参数见 [I²C 协议](../../doc/I2C_Slave_Protocol.md#45-阈值)。

## 循迹的两种用法（重点）

1. **板载 PID（`05_linefollow_pid.py`）**
   把循迹交给 CH582M 固件，ESP32 只下一条命令 `r.pid_start()`。固件内部用 PID 自动循迹。

2. **自己控制（`06_linefollow_remote.py`）**
   ESP32 自己读 5 路循迹数据，用 if/else 判断线在哪儿，再控制左右电机。**不涉及 PID**。
