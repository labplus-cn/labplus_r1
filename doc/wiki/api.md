# API 参考

[Wiki 首页](README.md) · [MakeCode 扩展说明](../../README.md) · [MicroPython 驱动源码](../../examples/micropython_robot.py)

下表 MakeCode 一栏使用 JavaScript 函数名。MicroPython 一栏使用 ESP32 端 `Robot` 实例 `r`。积木的使用说明可在 LabPlus R1 工具箱查看。

从 [扩展 `v0.0.10`](https://github.com/labplus-cn/labplus_r1/tree/v0.0.10) 起，循迹校准、恢复出厂、全局阈值、PID 急转和状态、连接诊断，以及带正负号的电机控制位于 LabPlus R1 的「更多」（More）。

## 电机、舵机和 RGB 前灯

| MakeCode | ESP32 MicroPython | 用法 |
|---|---|---|
| `robot.motor(index, speed)` | `r.motor(idx, speed)` | 左右轮在 MakeCode 是 1/2，在 MicroPython 是 0/1。速度 −100～100，负数为反转，0 为停止 |
| `robot.motorDirection(index, direction, speed)` | `r.motor(idx, speed)` | MakeCode 可用下拉方向和 0～100 的速度。MicroPython 用速度的正负表示方向 |
| `robot.stop()` | `r.stop()` | 停止驱动双轮，小车靠摩擦自然停下。若在 PID 模式，先退出 PID |
| `robot.brake()` | `r.brake()` | 主动制动，通常比滑行停车更快。MakeCode 电机工具箱统一提供「停车」，原刹车积木和代码调用仍可使用 |
| `robot.servo(index, angle)` | `r.servo(idx, angle)` | 角度 0～180。MakeCode 的 1/2 对应板上 S1/S2。MicroPython 的 0/1 分别写寄存器 `0x14` / `0x15`，接线时按板上丝印实测确认 |
| `robot.rgb(mask1, mask2)` | `r.rgb(mask1, mask2)` | 设置两颗前灯，红=1、绿=2、蓝=4，可相加。0 熄灭，7 白色 |
| `robot.rgbEffect(effect, speed)` | `r.rgb_effect(effect, speed)` | 灯效 0～7，速度参数以应用任务周期为单位，当前为 10 ms |

## 循迹、光敏与校准

| MakeCode | ESP32 MicroPython | 用法 |
|---|---|---|
| `robot.lineLed(on)` | `r.line_led(on)` | 循迹红外照明开关 |
| `robot.line()` / `robot.lineDig()` | `r.line()` / `r.line_dig()` | 从左到右五路 ADC / 位图，bit0 对应第 1 路 |
| `robot.light()` | `r.light()` | 返回两路光敏 ADC |
| `robot.setThreshold(value)` | `r.threshold(value)` | 写入 0～255，实际 ADC 阈值为写入值 ×16。有有效校准时优先使用各路校准阈值 |
| `robot.pidStart(base)` / `robot.pidStop()` | `r.pid_start(base, kp, ki, kd, max_corr)` / `r.pid_stop()` | 启停板载 PID。MicroPython 的启动调用还会写入传入的 PID 参数 |
| `robot.pidSetPivot(threshold, innerSpeed)` | — | 设置急转阈值及内侧轮反转速度。阈值 0 关闭急转 |
| `robot.pidState()` | `r.pid_state()` | 返回位置偏差和转向修正量 |
| `robot.calAutoEnable(on)` | `r.cal_auto_enable(on)` | 允许板载按键启动自动校准 |
| `robot.calStart()` / `robot.calFinish()` | `r.cal_start()` / `r.cal_finish()` | 开始手动校准 / 提前结束采样 |
| `robot.calStatus()` | `r.cal_status()` | 返回状态和进度百分比 |
| `robot.calThresholds()` | `r.cal_thresholds()` | 返回五路生效阈值 |
| `robot.calRange()` | `r.cal_range()` | MakeCode 返回 10 项，前五白后五黑。MicroPython 返回两组 `(white, black)` |
| `robot.factoryReset()` | `r.factory_reset()` | 清除循迹校准、停车、退出 PID，恢复 ADC 阈值 1024 |
| `robot.connect()` / `robot.devId()` | `r.dev_id()` / `r.version()` | 连接诊断。期望设备 ID `0x5A`、版本 `0x14` |

## 插接主控直连外设

下列调用自 MakeCode 扩展 `v0.0.9` 提供。ESP32 的 `micropython_robot.py` 提供 CH582M I²C 驱动，这三组外设需要在 ESP32 侧另行编程。

| 功能 | 调用 | 参数与返回 |
|---|---|---|
| 超声波 | `robot.ultrasonicStart()`、`robot.ultrasonicDistance()` | 固定 Trig=P14、Echo=P13。厘米值，未初始化为 −1，无有效回波为 300 |
| NEC 红外遥控 | `robot.irStart()`、`robot.onIrReceived(handler)`、`robot.irButtonCode()` | P16 接收，收到指令触发事件，可在事件中读取按键码 |
| WS2812B 底灯 | `robot.underglowColor(color)`、`robot.underglowPixel(index, color)`、`robot.underglowEffect(effect)` | P15 控制四颗灯。单灯编号 1～4，灯效为彩虹、跑马、呼吸、双闪或关闭 |
