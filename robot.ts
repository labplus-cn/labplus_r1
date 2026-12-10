// LabPlus R1 (CH582M) 外设从机 —— MakeCode 扩展
//
// 7 位 I2C 地址 0x12；micro:bit 接线：P19=SCL -> PB13，P20=SDA -> PB12，共地，
// 总线需 4.7kΩ 上拉到 3.3V。协议见 doc/I2C_Slave_Protocol.md（版本 0x14）。

enum LabPlusMotorDirection {
    //% block="正转"
    Forward = 1,
    //% block="反转"
    Reverse = 2
}

enum LabPlusUnderglowEffect {
    //% block="关闭"
    Off,
    //% block="彩虹流动"
    Rainbow,
    //% block="蓝色跑马"
    Chase,
    //% block="青色呼吸"
    Breathe,
    //% block="橙色双闪"
    Flash
}

//% color="#3b82f6" weight=90 icon="\uf1b9" block="LabPlus R1" advanced=false
//% groups=["电机","舵机","RGB 灯","RGB 底灯","循迹传感器","光敏传感器","超声波","红外遥控","PID 循迹","循迹校准","设备"]
namespace robot {

    const ADDR = 0x12
    const DEV_ID = 0x5A
    const PROTOCOL = 0x14
    const M1_DIR = 0x10
    const M2_DIR = 0x12
    const UNDERGLOW_COUNT = 4
    const underglowRainbow = [0xff0000, 0xff8000, 0xffff00, 0x00ff00, 0x0080ff, 0x8000ff]
    let underglowStrip: neopixel.Strip = null
    let underglowMode = LabPlusUnderglowEffect.Off
    let underglowFrame = 0
    let underglowRunning = false

    function getUnderglow(): neopixel.Strip {
        if (!underglowStrip) {
            underglowStrip = neopixel.create(DigitalPin.P15, UNDERGLOW_COUNT, NeoPixelMode.RGB)
            underglowStrip.setBrightness(64)
        }
        return underglowStrip
    }

    // 写寄存器：首字节为寄存器地址，其后数据按地址自增
    function writeReg(reg: number, data: number[]) {
        const buf = pins.createBuffer(data.length + 1)
        buf[0] = reg
        for (let i = 0; i < data.length; i++) {
            buf[i + 1] = data[i] & 0xff
        }
        pins.i2cWriteBuffer(ADDR, buf, false)
    }

    // 读寄存器：先写指针（STOP 结束），再单独读 count 字节
    function readReg(reg: number, count: number): Buffer {
        const ptr = pins.createBuffer(1)
        ptr[0] = reg
        pins.i2cWriteBuffer(ADDR, ptr, false)
        return pins.i2cReadBuffer(ADDR, count, false)
    }

    function u16(buf: Buffer, pos: number): number {
        return (buf[pos] << 8) | buf[pos + 1]
    }

    function s16(buf: Buffer, pos: number): number {
        const v = u16(buf, pos)
        return v >= 0x8000 ? v - 0x10000 : v
    }

    /**
     * 设备 ID 和协议版本匹配时返回真。
     */
    //% group="设备" weight=100
    //% blockId=robot_connect block="连接并检查设备"
    //% advanced=true
    export function connect(): boolean {
        const d = readReg(0x00, 1)
        const v = readReg(0x01, 1)
        return d.length > 0 && v.length > 0 && d[0] == DEV_ID && v[0] == PROTOCOL
    }

    /**
     * 读取设备 ID。LabPlus R1 返回 90（0x5A）。
     */
    //% group="设备" weight=95
    //% blockId=robot_dev_id block="设备 ID"
    //% advanced=true
    export function devId(): number {
        return readReg(0x00, 1)[0]
    }

    /**
     * 控制单个电机。PID 循迹时，先停止循迹。
     * @param index 1 左轮，2 右轮
     * @param speed -100～100%。正转用正数，反转用负数，0 停车
     */
    //% group="电机" weight=100
    //% blockId=robot_motor block="电机 %index 速度 %speed"
    //% advanced=true
    //% index.min=1 index.max=2
    //% speed.min=-100 speed.max=100
    export function motor(index: number, speed: number) {
        if (index != 1 && index != 2) return
        const magnitude = Math.min(100, Math.floor(Math.abs(speed)))
        const dir = magnitude == 0 ? 0 : speed < 0 ? 2 : 1
        writeReg(index == 1 ? M1_DIR : M2_DIR, [dir, magnitude])
    }

    /**
     * 按指定方向驱动单轮。PID 循迹时，先停止循迹。
     * @param index 1 左轮，2 右轮
     * @param direction 正转或反转
     * @param speed 0～100%，0 停车
     */
    //% group="电机" weight=95
    //% blockId=robot_motor_direction block="电机 %index %direction 速度 %speed"
    //% index.min=1 index.max=2 speed.min=0 speed.max=100 speed.defl=50
    export function motorDirection(index: number, direction: LabPlusMotorDirection, speed: number): void {
        const magnitude = Math.max(0, Math.min(100, speed))
        motor(index, direction === LabPlusMotorDirection.Reverse ? -magnitude : magnitude)
    }

    /**
     * 停止驱动双轮，车轮自然滑停。PID 循迹时，先停止循迹。
     */
    //% group="电机" weight=90
    //% blockId=robot_stop block="停车"
    export function stop() {
        writeReg(M1_DIR, [0, 0, 0, 0])
    }

    /**
     * 主动制动双轮。PID 循迹时，先停止循迹。
     */
    //% group="电机" weight=85
    //% blockId=robot_brake block="刹车"
    //% deprecated=true
    export function brake() {
        writeReg(M1_DIR, [3, 0, 3, 0])
    }

    /**
     * 将舵机转到指定角度。
     * @param index 1 为 S1，2 为 S2
     * @param angle 0～180°
     */
    //% group="舵机" weight=100
    //% blockId=robot_servo block="舵机 %index 角度 %angle"
    //% index.min=1 index.max=2
    //% angle.min=0 angle.max=180
    export function servo(index: number, angle: number) {
        if (angle < 0 || angle > 180) angle = 0xff
        if (index == 2) writeReg(0x14, [angle & 0xff])      // S2
        else if (index == 1) writeReg(0x15, [angle & 0xff]) // S1
    }

    /**
     * 设置两颗 RGB 前灯。0 熄灭，红=1、绿=2、蓝=4，相加可混色。
     * @param mask1 灯 1 色值，0～7
     * @param mask2 灯 2 色值，0～7
     */
    //% group="RGB 灯" weight=100
    //% blockId=robot_rgb block="RGB 灯1 %mask1 灯2 %mask2"
    export function rgb(mask1: number, mask2: number) {
        writeReg(0x16, [mask1 & 0x07, mask2 & 0x07])
    }

    /**
     * 播放 RGB 前灯灯效。
     * @param effect 0 静态，1 同步闪，2 交替闪，3 七色同步，4 七色错开，5 红蓝闪，6 双闪，7 红蓝交替
     * @param speed 0～255，默认 25。数值越大，灯效越慢
     */
    //% group="RGB 灯" weight=95
    //% blockId=robot_rgb_effect block="RGB 灯效 %effect 速度 %speed"
    //% effect.min=0 effect.max=7
    export function rgbEffect(effect: number, speed: number = 25) {
        writeReg(0x60, [effect & 0x07, speed & 0xff])
    }

    /**
     * 设置四颗底灯并结束动态灯效。
     * @param color 选颜色，黑色熄灭
     */
    //% group="RGB 底灯" weight=100
    //% blockId=robot_underglow_color block="设置 RGB 底灯颜色 %color"
    //% color.shadow=neopixel_colors
    export function underglowColor(color: number): void {
        underglowMode = LabPlusUnderglowEffect.Off
        getUnderglow().showColor(color)
    }

    /**
     * 设置一颗底灯并结束动态灯效。
     * @param index 1～4，按串接顺序编号
     * @param color 选颜色，黑色熄灭
     */
    //% group="RGB 底灯" weight=95
    //% blockId=robot_underglow_pixel block="设置 RGB 底灯 %index 颜色 %color"
    //% index.min=1 index.max=4 color.shadow=neopixel_colors
    export function underglowPixel(index: number, color: number): void {
        if (index < 1 || index > UNDERGLOW_COUNT) return
        underglowMode = LabPlusUnderglowEffect.Off
        const strip = getUnderglow()
        strip.setPixelColor(index - 1, color)
        strip.show()
    }

    /**
     * 在后台播放底灯灯效。
     * @param effect 从下拉菜单选择，选「关闭」熄灯
     */
    //% group="RGB 底灯" weight=90
    //% blockId=robot_underglow_effect block="RGB 底灯灯效 %effect"
    export function underglowEffect(effect: LabPlusUnderglowEffect): void {
        if (effect == LabPlusUnderglowEffect.Off) {
            underglowColor(0)
            return
        }
        underglowMode = effect
        underglowFrame = 0
        if (underglowRunning) return

        underglowRunning = true
        control.inBackground(function () {
            const strip = getUnderglow()
            while (underglowMode != LabPlusUnderglowEffect.Off) {
                const frame = underglowFrame
                switch (underglowMode) {
                    case LabPlusUnderglowEffect.Rainbow:
                        for (let i = 0; i < UNDERGLOW_COUNT; i++) {
                            strip.setPixelColor(i, underglowRainbow[(frame + i) % underglowRainbow.length])
                        }
                        strip.show()
                        break
                    case LabPlusUnderglowEffect.Chase:
                        strip.clear()
                        strip.setPixelColor(frame % UNDERGLOW_COUNT, 0x0040ff)
                        strip.show()
                        break
                    case LabPlusUnderglowEffect.Breathe: {
                        const level = 16 * Math.min(frame % 32, 32 - frame % 32)
                        strip.showColor(neopixel.rgb(0, Math.min(255, level), Math.min(255, level)))
                        break
                    }
                    case LabPlusUnderglowEffect.Flash:
                        strip.showColor(frame % 12 == 0 || frame % 12 == 2 ? 0xff6000 : 0)
                        break
                }
                underglowFrame = (frame + 1) % 96
                basic.pause(100)
            }
            underglowRunning = false
        })
    }

    /**
     * 控制循迹探头的红外照明。
     * @param on 真为开，假为关
     */
    //% group="循迹传感器" weight=100
    //% blockId=robot_line_led block="循迹灯 %on"
    export function lineLed(on: boolean) {
        writeReg(0x18, [on ? 1 : 0])
    }

    /**
     * 设置未校准时的五路共用阈值。
     * @param value 0～255，实际 ADC 阈值为该值 ×16
     */
    //% group="循迹传感器" weight=85
    //% blockId=robot_set_threshold block="设置阈值 %value"
    //% advanced=true
    //% value.min=0 value.max=255
    export function setThreshold(value: number) {
        writeReg(0x19, [value & 0xff])
    }

    /**
     * 启动板载 PID 循迹。
     * @param base 基础速度 0～100%，默认 50%
     */
    //% group="PID 循迹" weight=100
    //% blockId=robot_pid_start block="循迹 速度 %base"
    //% base.min=0 base.max=100 base.defl=50
    export function pidStart(base: number = 50) {
        writeReg(0x21, [base & 0xff])
        writeReg(0x20, [1])
    }

    /**
     * 退出板载 PID，恢复手动电机控制。停车请再用「停车」。
     */
    //% group="PID 循迹" weight=95
    //% blockId=robot_pid_stop block="停止循迹"
    export function pidStop() {
        writeReg(0x20, [0])
    }

    /**
     * 修正量超过阈值时，内侧轮反转。
     * @param threshold 0～255，0 关闭急转
     * @param innerSpeed 内侧轮反转速度 0～100%
     */
    //% group="PID 循迹" weight=90
    //% blockId=robot_pid_pivot block="设置循迹急转 阈值 %threshold 内轮反转速度 %innerSpeed"
    //% advanced=true
    //% threshold.min=0 threshold.max=255 threshold.defl=45
    //% innerSpeed.min=0 innerSpeed.max=100 innerSpeed.defl=35
    export function pidSetPivot(threshold: number, innerSpeed: number): void {
        writeReg(0x2a, [
            Math.max(0, Math.min(255, threshold)),
            Math.max(0, Math.min(100, innerSpeed))
        ])
    }

    /**
     * 关闭按键自动校准许可后使用。固件停车，请在 10 秒内手动让五路探头扫过黑线和白底。
     */
    //% group="循迹校准" weight=95
    //% blockId=robot_cal_start block="开始手动校准"
    //% advanced=true
    export function calStart() {
        writeReg(0x30, [1])
    }

    /**
     * 提前结束采样。通过校验后保存。按键自动校准会自行结束。
     */
    //% group="循迹校准" weight=90
    //% blockId=robot_cal_finish block="提前结束校准并保存"
    //% advanced=true
    export function calFinish() {
        writeReg(0x30, [2])
    }

    /**
     * 清除已保存的循迹校准，停车并恢复五路默认阈值 1024。
     */
    //% group="循迹校准" weight=70
    //% blockId=robot_factory_reset block="恢复出厂阈值"
    //% advanced=true
    export function factoryReset() {
        writeReg(0x30, [3])
    }

    /**
     * 返回 [状态, 进度%]。状态 0 未校准，1 采集中，2 已保存，3 采样失败，4 保存失败。
     */
    //% group="循迹校准" weight=85
    //% blockId=robot_cal_status block="校准状态"
    //% advanced=true
    export function calStatus(): number[] {
        const d = readReg(0x31, 2)
        return [d[0], d[1]]
    }

    /**
     * 返回 1～5 路当前生效的循迹 ADC 阈值。
     */
    //% group="循迹校准" weight=80
    //% blockId=robot_cal_thresholds block="读取每路阈值"
    //% advanced=true
    export function calThresholds(): number[] {
        const d = readReg(0x33, 10)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        return out
    }

    /**
     * 返回十个 ADC 值。前五个为白值，后五个为黑值。
     */
    //% group="循迹校准" weight=75
    //% blockId=robot_cal_range block="读取黑白范围"
    //% advanced=true
    export function calRange(): number[] {
        const d = readReg(0x40, 20)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        for (let i = 0; i < 5; i++) out.push(u16(d, 10 + i * 2))
        return out
    }

    /**
     * 开启后等待车上按键。按键触发原地旋转约两圈，校准成功后自动保存。
     * @param on 开启或关闭按键校准许可
     */
    //% group="循迹校准" weight=100
    //% blockId=robot_cal_auto block="允许按键自动校准 %on"
    //% advanced=true
    //% on.shadow="toggleOnOff"
    export function calAutoEnable(on: boolean) {
        writeReg(0x3d, [on ? 1 : 0])
    }

    /**
     * 返回从左到右五路循迹 ADC，范围 0～4095。
     */
    //% group="循迹传感器" weight=95
    //% blockId=robot_line block="读取循迹"
    export function line(): number[] {
        const d = readReg(0x02, 10)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        return out
    }

    /**
     * 返回五路压线位图。bit0 为最左，bit4 为最右，1 表示压线。
     */
    //% group="循迹传感器" weight=90
    //% blockId=robot_line_dig block="循迹数字量"
    export function lineDig(): number {
        return readReg(0x0c, 1)[0]
    }

    /**
     * 返回 [光敏 1, 光敏 2] 的 ADC 值，范围 0～4095。
     */
    //% group="光敏传感器" weight=100
    //% blockId=robot_light block="读取光敏"
    export function light(): number[] {
        const d = readReg(0x1a, 4)
        return [u16(d, 0), u16(d, 2)]
    }

    /**
     * 开始后台测距。Trig=P14，Echo=P13。
     */
    //% group="超声波" weight=100
    //% blockId=robot_ultrasonic_start block="启动超声波测距"
    export function ultrasonicStart(): void {
        makerbit.connectUltrasonicDistanceSensor(DigitalPin.P14, DigitalPin.P13)
    }

    /**
     * 返回最近距离（厘米）。-1 未启动，300 无有效回波。
     */
    //% group="超声波" weight=95
    //% blockId=robot_ultrasonic_distance block="超声波距离（厘米）"
    export function ultrasonicDistance(): number {
        return makerbit.getUltrasonicDistance(DistanceUnit.CM)
    }

    /**
     * 启用 P16 板载红外接收器，解码 NEC 信号。
     */
    //% group="红外遥控" weight=100
    //% blockId=robot_ir_start block="启动 NEC 红外遥控"
    export function irStart(): void {
        makerbit.connectIrReceiver(DigitalPin.P16, IrProtocol.NEC)
    }

    /**
     * 收到完整 NEC 指令时触发。
     * @param handler 在此读取按键码并执行动作
     */
    //% group="红外遥控" weight=95
    //% blockId=robot_on_ir_received block="当收到 NEC 红外指令"
    export function onIrReceived(handler: () => void): void {
        makerbit.onIrDatagram(handler)
    }

    /**
     * 返回最近收到的 NEC 遥控按键码。
     */
    //% group="红外遥控" weight=90
    //% blockId=robot_ir_button_code block="红外遥控按键码"
    export function irButtonCode(): number {
        return makerbit.irButton()
    }

    /**
     * 返回 [位置偏差, 转向修正量]。位置偏差为正表示黑线偏右。
     */
    //% group="PID 循迹" weight=85
    //% blockId=robot_pid_state block="循迹偏差/修正"
    //% advanced=true
    export function pidState(): number[] {
        const e = readReg(0x26, 2)
        const c = readReg(0x28, 2)
        return [s16(e, 0), s16(c, 0)]
    }
}
