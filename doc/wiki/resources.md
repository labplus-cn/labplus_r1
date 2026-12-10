# 产品资料

[Wiki 首页](README.md)

| 资料 | 内容 |
|---|---|
| [产品规格书](../../output/pdf/LabPlus_R1_产品规格书.pdf) | 规格、标注后的顶底视图及接口清单 |
| [原理图](../labplus_R1.pdf) | CH582M、供电、插槽、电机驱动、循迹和扩展接口 |
| [板载资源表](../labplus_R1板载资源.xlsx) | 插接主控与 CH582M 的信号分配 |
| [产品外观](../img/产品外观.png) · [顶视图](../img/顶视图.png) · [底视图](../img/底视图.png) | 装车照片与器件实物位置 |
| [固件下载与调试](../Download_and_Debug.md) | MounRiver Studio、USB ISP、UART ISP、WCH-Link 和日志排查 |
| [MakeCode 扩展源码](../../robot.ts) · [MicroPython 驱动](../../examples/micropython_robot.py) | 主控端库文件 |

## 插接主控侧接口

| 接口或外设 | 信号 |
|---|---|
| CH582M 与外部 I²C 扩展 | P19=SCL，P20=SDA |
| 超声波模块 | P14=Trig，P13=Echo |
| 四颗 WS2812B 底灯 | P15 |
| 板载 NEC 红外接收器 | P16 |
| 板载蜂鸣器 | P0，由板上切换开关接通 |

使用超声波模块前核对电源、信号顺序和 Echo 电平。若模块 Echo 输出 5 V，需降到 3.3 V 逻辑电平后接入 micro:bit P13。
