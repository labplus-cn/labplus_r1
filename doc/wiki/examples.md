# 玩法与示例

[返回使用指南](README.md)

## 先挑一个想玩的

- **给小车换灯效**。运行 [底灯示例](../../examples/microbit/11_rgb_underglow.ts)，按 micro:bit 的 A 键切换彩虹、跑马、呼吸和双闪，按 B 键熄灯。
- **用手电筒带路**。运行 [追光示例](../../examples/microbit/08_light_follow.py)。启动时先移开手电筒，等小车记录环境光，再从左侧或右侧照它。
- **让小车沿黑线走**。在白纸上铺一段黑线，把小车放在线上，再运行 [自动循迹示例](../../examples/microbit/05_linefollow_pid.py)。小车跑约 10 秒后会停车。

先按 [第一次让小车动起来](quick-start.md) 装好扩展。每次使用表格中的一个示例即可。对于 micro:bit，后缀为 `.py` 的文件粘贴到 MakeCode 的 Python 编辑器，`.ts` 粘贴到 JavaScript 编辑器。ESP32 使用 MicroPython。

## 全部示例

| 练习 | micro:bit | ESP32 | 预期现象 |
|---|---|---|---|
| 电机 | [01](../../examples/microbit/01_motor.py) | [01](../../examples/esp32/01_motor.py) | 前进、后退、左右转，最后停车 |
| 舵机 | [02](../../examples/microbit/02_servo.py) | [02](../../examples/esp32/02_servo.py) | 外接舵机在设定角度之间摆动 |
| RGB 前灯 | [03](../../examples/microbit/03_rgb.py) | [03](../../examples/esp32/03_rgb.py) | 循环显示前灯灯效 |
| 循迹 ADC | [04](../../examples/microbit/04_sensors.py) | [04](../../examples/esp32/04_sensors.py) | 串口显示五路 ADC，比较白纸与黑线 |
| 光敏 ADC | [04b](../../examples/microbit/04b_light_sensor.py) | [04b](../../examples/esp32/04b_light_sensor.py) | 手电筒照向一侧时，对应读数变化 |
| 循迹诊断 | [04c](../../examples/microbit/04c_line_diagnostics.py) | [04c](../../examples/esp32/04c_line_diagnostics.py) | 对照 ADC、阈值、黑线位图及校准状态 |
| 板载 PID | [05](../../examples/microbit/05_linefollow_pid.py) | [05](../../examples/esp32/05_linefollow_pid.py) | 沿黑线行驶，约 10 秒后停车 |
| 条件判断循迹 | [06](../../examples/microbit/06_linefollow_remote.py) | [06](../../examples/esp32/06_linefollow_remote.py) | 主控根据压线位置决定前进或转向 |
| 按键校准 | [07](../../examples/microbit/07_calibrate.py) | [07](../../examples/esp32/07_calibrate.py) | 原地旋转采集，输出各路黑白值和阈值 |
| 追光 | [08](../../examples/microbit/08_light_follow.py) | [08](../../examples/esp32/08_light_follow.py) | 朝较亮的一侧转向，移开光源后停车 |
| 超声波测距 | [09](../../examples/microbit/09_ultrasonic.ts) | — | 移动物体，串口显示厘米读数 |
| NEC 遥控 | [10](../../examples/microbit/10_ir_remote.ts) | — | 按遥控器，串口显示按键码 |
| WS2812B 底灯 | [11](../../examples/microbit/11_rgb_underglow.ts) | — | A 键切换四种灯效，B 键熄灯 |

## 课堂路线

1. **认识输入和输出**。从电机、前灯和 ADC 示例开始，记录不同条件下的传感器读数。
2. **让小车做判断**。用 07 校准实际赛道，再运行 05 和 06，对比同一条赛道上的转向表现。
3. **组合功能**。先用 09 验证测距，再试着把有效距离小于 15 cm 作为停车条件。也可以先用 10 查出遥控器键码，再给不同按键分配动作。

09～11 需要 MakeCode 扩展 `v0.0.9` 或更新版本。使用前请从 [LabPlus R1 扩展仓库](https://github.com/labplus-cn/labplus_r1/tree/v0.0.9) 安装或更新扩展。
