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
| 循迹 PID | 循迹 速度（默认 50） / 停止循迹 | `robot.pidStart(base)` / `robot.pidStop()` |
| 循迹急转 | 设置循迹急转 阈值 内轮反转速度 | `robot.pidSetPivot(threshold, innerSpeed)` |
| 读取循迹 | 读取循迹 / 数字量 | `robot.line()` / `robot.lineDig()` |
| 读取光敏 | 读取光敏 | `robot.light()` |
| 现场校准 | 开始 / 结束 / 恢复出厂 | `robot.calStart()` / `robot.calFinish()` / `robot.factoryReset()` |
| 按键自动校准 | 按键自动校准 开/关 | `robot.calAutoEnable(on)` |
| 校准状态 | 校准状态（返回 [状态, 进度]） | `robot.calStatus()` |
| 校准阈值 | 读取每路阈值 | `robot.calThresholds()` |
| 校准范围 | 读取黑白范围 | `robot.calRange()` |

## 循迹急转与校准

- 固件默认急转阈值为 45，内轮反转速度为 35%。`robot.pidSetPivot(0, 35)` 关闭急转功能。
- 手动校准用 `robot.calStart()` 启动，再手动转动车身使探头扫过黑线和白底。
- 自动校准默认关闭。调用 `robot.calAutoEnable(true)` 并启动 PID 循迹后，按车上的校准键，小车由固件驱动原地旋转采样。转动时间按两圈设定，校准结束后固件退出循迹模式。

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
- 若你更习惯用 **`Robot` 类实例**（`r = Robot()` / `r.servo(...)`），请用同目录的
  `microbit_robot.py`，直接整段粘贴进 MakeCode Python 编辑器即可；
- 构建扩展需要 pxt 工具链（Node.js/npm + GitHub 仓库），本目录只提供源码。

## 使用示例

**库（本扩展）与示例已分离**：装一次扩展后，每个外设的示例都在上一级
`../microbit/` 目录里，按编号 `01` ~ `07` 依次学习即可。每个示例是一个独立
`.py` 文件，整段粘贴进 MakeCode Python 编辑器就能运行。

### 循迹的两种用法

| 用法 | 示例文件 | 说明 | 适合 |
|---|---|---|---|
| ① 板载 PID | `../microbit/05_linefollow_pid.py` | 一条 `robot.pidStart(速度)` 交给固件自动循迹 | 高年级 |
| ② 自己控制 | `../microbit/06_linefollow_remote.py` | micro:bit 读 `robot.lineDig()`，用 if/else 控电机，**无 PID** | 中小学生 |

> 小学生建议从 `06` 入手，理解「读传感器 → 判断 → 控制电机」；
> 高年级再学 `05`，对比自己写规则与 PID 算法的差别。
