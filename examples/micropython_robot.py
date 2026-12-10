# -*- coding: utf-8 -*-
"""
CH582M 外设从机 —— ESP32 主机库（MicroPython，纯库）

接线（默认，可通过 Robot() 传参修改 SDA/SCL）：
    ESP32 IO43 (SCL) -> 从机 PB13
    ESP32 IO44 (SDA) -> 从机 PB12
    GND 与从机共地；逻辑电平 3.3V
    从机 7 位地址：0x12

协议与寄存器说明：doc/I2C_Slave_Protocol.md（协议版本 0x14）

用法（每个外设的示例见 ../esp32/ 目录）：
    from micropython_robot import Robot
    r = Robot()                      # 默认 SDA=44, SCL=43
    # r = Robot(sda=21, scl=22)      # 自定义引脚
    r.motor(0, 30)
"""

import time
from machine import I2C, Pin

ADDR = 0x12
SDA_PIN = 44
SCL_PIN = 43
FREQ = 400000

# ---------------- 寄存器地址 ----------------
REG_DEV_ID = 0x00
REG_VERSION = 0x01
REG_LINE1 = 0x02          # LINE1~5，各 16 位大端，共 10 字节
REG_LINE_DIG = 0x0C
REG_M1_DIR = 0x10
REG_M1_SPEED = 0x11
REG_M2_DIR = 0x12
REG_M2_SPEED = 0x13
REG_SERVO1 = 0x14
REG_SERVO2 = 0x15
REG_RGB1 = 0x16
REG_RGB2 = 0x17
REG_IR_EN = 0x18
REG_THRESHOLD = 0x19
REG_LIGHT1 = 0x1A         # LIGHT1~2，各 16 位大端，共 4 字节
REG_RUN_MODE = 0x20
REG_LF_BASE = 0x21
REG_LF_KP = 0x22
REG_LF_KI = 0x23
REG_LF_KD = 0x24
REG_LF_MAX_CORR = 0x25
REG_LF_ERROR = 0x26
REG_LF_CORR = 0x28
REG_CAL_CMD = 0x30
REG_CAL_STATUS = 0x31
REG_CAL_PROGRESS = 0x32
REG_CAL_TH = 0x33         # 5 路阈值，共 10 字节
REG_CAL_WHITE = 0x40      # 5 路最小观测值，共 10 字节
REG_CAL_BLACK = 0x4A      # 5 路最大观测值，共 10 字节
REG_CAL_AUTO = 0x3D       # 按键自动校准使能：0=关闭，1=开启
REG_RGB_EFFECT = 0x60
REG_RGB_SPEED = 0x61
REG_RGB1_CUR = 0x62
REG_RGB2_CUR = 0x63


i2c = I2C(0, scl=Pin(SCL_PIN), sda=Pin(SDA_PIN), freq=FREQ)


def _wr(reg, data):
    """写寄存器：data 可为 int 或 bytes/bytearray/list"""
    buf = bytearray()
    buf.append(reg & 0xFF)
    if type(data) is int:
        buf.append(data & 0xFF)
    else:
        for b in data:
            buf.append(b & 0xFF)
    i2c.writeto(ADDR, buf)


def _rd(reg, n):
    """读寄存器：先写指针再读取，返回 bytes"""
    buf = bytearray()
    buf.append(reg & 0xFF)
    i2c.writeto(ADDR, buf)
    return i2c.readfrom(ADDR, n)


def _u16(buf, pos=0):
    return (buf[pos] << 8) | buf[pos + 1]


def _s16(buf, pos=0):
    v = (buf[pos] << 8) | buf[pos + 1]
    return v - 0x10000 if v & 0x8000 else v


class Robot:
    def __init__(self, sda=SDA_PIN, scl=SCL_PIN, freq=FREQ):
        global i2c
        i2c = I2C(0, scl=Pin(scl), sda=Pin(sda), freq=freq)
        self.addr = ADDR

    # ---------------- 识别 ----------------
    def dev_id(self):
        return _rd(REG_DEV_ID, 1)[0]

    def version(self):
        return _rd(REG_VERSION, 1)[0]

    # ---------------- 传感器 ----------------
    def line(self):
        d = _rd(REG_LINE1, 10)
        return [_u16(d, i * 2) for i in range(5)]

    def line_dig(self):
        return _rd(REG_LINE_DIG, 1)[0]

    def light(self):
        d = _rd(REG_LIGHT1, 4)
        return [_u16(d, 0), _u16(d, 2)]

    # ---------------- 电机 ----------------
    def motor(self, idx, speed):
        """idx: 0=左, 1=右；speed: -100~100，负值反转"""
        if speed > 100:
            speed = 100
        elif speed < -100:
            speed = -100

        if speed > 0:
            d, s = 1, speed
        elif speed < 0:
            d, s = 2, -speed
        else:
            d, s = 0, 0

        _wr(REG_M1_DIR + idx * 2, bytes([d, s]))

    def stop(self):
        _wr(REG_M1_DIR, bytes([0, 0, 0, 0]))

    def brake(self):
        _wr(REG_M1_DIR, bytes([3, 0, 3, 0]))

    # ---------------- 舵机 ----------------
    def servo(self, idx, angle):
        if angle < 0 or angle > 180:
            angle = 0xFF
        _wr(REG_SERVO1 + idx, angle & 0xFF)

    # ---------------- RGB ----------------
    def rgb(self, mask1, mask2):
        _wr(REG_RGB1, bytes([mask1 & 0x07, mask2 & 0x07]))

    def rgb_effect(self, effect, speed=25):
        _wr(REG_RGB_EFFECT, bytes([effect & 0x07, speed & 0xFF]))

    def rgb_current(self):
        d = _rd(REG_RGB1_CUR, 2)
        return d[0], d[1]

    # ---------------- 循迹灯 / 阈值 ----------------
    def line_led(self, on):
        _wr(REG_IR_EN, 1 if on else 0)

    def threshold(self, value=None):
        if value is None:
            return _rd(REG_THRESHOLD, 1)[0]
        _wr(REG_THRESHOLD, value & 0xFF)

    # ---------------- PID 循迹 ----------------
    def pid_start(self, base=40, kp=32, ki=2, kd=8, max_corr=60):
        _wr(REG_LF_BASE, bytes([base & 0xFF, kp & 0xFF, ki & 0xFF,
                                kd & 0xFF, max_corr & 0xFF]))
        _wr(REG_RUN_MODE, 1)

    def pid_stop(self):
        _wr(REG_RUN_MODE, 0)

    def pid_state(self):
        e = _rd(REG_LF_ERROR, 2)
        c = _rd(REG_LF_CORR, 2)
        return _s16(e), _s16(c)

    # ---------------- 现场校准 ----------------
    def cal_start(self):
        _wr(REG_CAL_CMD, 1)

    def cal_finish(self):
        _wr(REG_CAL_CMD, 2)

    def cal_status(self):
        d = _rd(REG_CAL_STATUS, 2)
        return d[0], d[1]

    def cal_wait(self, timeout_s=15):
        for _ in range(timeout_s * 10):
            st, prog = self.cal_status()
            if st in (2, 4):
                return True
            if st == 3:
                return False
            time.sleep_ms(100)
        return False

    def cal_thresholds(self):
        d = _rd(REG_CAL_TH, 10)
        return [_u16(d, i * 2) for i in range(5)]

    def cal_range(self):
        d = _rd(REG_CAL_WHITE, 20)
        white = [_u16(d, i * 2) for i in range(5)]
        black = [_u16(d, i * 2 + 10) for i in range(5)]
        return white, black

    def factory_reset(self):
        _wr(REG_CAL_CMD, 3)

    def cal_auto_enable(self, on):
        # 按键自动校准（高级功能）：开启后将小车置于黑线上，按车上校准键启动
        _wr(REG_CAL_AUTO, 1 if on else 0)
