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
     * 检查 CH582M 的设备 ID 和协议版本。两者匹配时返回真。
     */
    //% group="设备" weight=100
    //% blockId=robot_connect block="连接并检查设备"
    export function connect(): boolean {
        const d = readReg(0x00, 1)
        const v = readReg(0x01, 1)
        return d.length > 0 && v.length > 0 && d[0] == DEV_ID && v[0] == PROTOCOL
    }

    /**
     * 读取小车的设备 ID。正常返回 0x5A，也就是十进制 90。
     */
    //% group="设备" weight=95
    //% blockId=robot_dev_id block="设备 ID"
    export function devId(): number {
        return readReg(0x00, 1)[0]
    }

    /**
     * 按带正负号的速度控制一个电机。请先停止板载 PID 循迹。
     * @param index 电机编号，1 为左轮，2 为右轮
     * @param speed 速度百分比，-100～100。正数正转，负数反转，0 停车
     */
    //% group="电机" weight=100
    //% blockId=robot_motor block="电机 %index 速度 %speed"
    //% index.min=1 index.max=2
    //% speed.min=-100 speed.max=100
    export function motor(index: number, speed: number) {
        if (index != 1 && index != 2) return
        const magnitude = Math.min(100, Math.floor(Math.abs(speed)))
        const dir = magnitude == 0 ? 0 : speed < 0 ? 2 : 1
        writeReg(index == 1 ? M1_DIR : M2_DIR, [dir, magnitude])
    }

    /**
     * 选定方向和速度，控制一个电机。请先停止板载 PID 循迹。
     * @param index 电机编号，1 为左轮，2 为右轮
     * @param direction 正转或反转
     * @param speed 速度百分比，0～100
     */
    //% group="电机" weight=95
    //% blockId=robot_motor_direction block="电机 %index %direction 速度 %speed"
    //% index.min=1 index.max=2 speed.min=0 speed.max=100 speed.defl=50
    export function motorDirection(index: number, direction: LabPlusMotorDirection, speed: number): void {
        const magnitude = Math.max(0, Math.min(100, speed))
        motor(index, direction === LabPlusMotorDirection.Reverse ? -magnitude : magnitude)
    }

    /**
     * 让两个电机滑行停车。若在 PID 循迹中，请先使用「停止循迹」。
     */
    //% group="电机" weight=90
    //% blockId=robot_stop block="停车"
    export function stop() {
        writeReg(M1_DIR, [0, 0, 0, 0])
    }

    /**
     * 让两个电机主动刹车。若在 PID 循迹中，请先使用「停止循迹」。
     */
    //% group="电机" weight=85
    //% blockId=robot_brake block="刹车"
    export function brake() {
        writeReg(M1_DIR, [3, 0, 3, 0])
    }

    /**
     * 将指定舵机转到目标角度。
     * @param index 插座编号，1 为 S1，2 为 S2
     * @param angle 目标角度，0～180 度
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
     * 分别设置两颗板载 RGB 前灯的颜色。红、绿、蓝的数值分别为 1、2、4，可相加混色。
     * @param mask1 灯 1 的颜色，0 熄灭，7 白色
     * @param mask2 灯 2 的颜色，0 熄灭，7 白色
     */
    //% group="RGB 灯" weight=100
    //% blockId=robot_rgb block="RGB 灯1 %mask1 灯2 %mask2"
    export function rgb(mask1: number, mask2: number) {
        writeReg(0x16, [mask1 & 0x07, mask2 & 0x07])
    }

    /**
     * 设置两颗板载 RGB 前灯的灯效。灯效切换时可用「RGB 灯1 灯2」设置基础颜色。
     * @param effect 灯效编号，0 为静态，1～7 为动态灯效
     * @param speed 每个时间单位为 20 毫秒，数值越大，变化越慢
     */
    //% group="RGB 灯" weight=95
    //% blockId=robot_rgb_effect block="RGB 灯效 %effect 速度 %speed"
    //% effect.min=0 effect.max=7
    export function rgbEffect(effect: number, speed: number = 25) {
        writeReg(0x60, [effect & 0x07, speed & 0xff])
    }

    /**
     * 将车底四颗 WS2812B 设为同一种颜色，并结束正在播放的底灯灯效。
     * @param color 底灯颜色，黑色表示熄灭
     */
    //% group="RGB 底灯" weight=100
    //% blockId=robot_underglow_color block="设置 RGB 底灯颜色 %color"
    //% color.shadow=neopixel_colors
    export function underglowColor(color: number): void {
        underglowMode = LabPlusUnderglowEffect.Off
        getUnderglow().showColor(color)
    }

    /**
     * 设置单颗 RGB 底灯，并结束正在播放的底灯灯效。
     * @param index 底灯编号，按 WS2812B 串接顺序从 1 到 4
     * @param color 这颗底灯的颜色，黑色表示熄灭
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
     * 在后台连续播放预置底灯灯效，可同时控制小车。
     * @param effect 彩虹流动、蓝色跑马、青色呼吸、橙色双闪或关闭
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
     * 开关五路循迹探头的红外照明。PID 循迹和校准期间，固件会打开循迹灯。
     * @param on 开启或关闭
     */
    //% group="循迹传感器" weight=100
    //% blockId=robot_line_led block="循迹灯 %on"
    export function lineLed(on: boolean) {
        writeReg(0x18, [on ? 1 : 0])
    }

    /**
     * 设置未校准时五路共用的阈值。若已有有效校准，固件使用各路的校准阈值。
     * @param value 0～255，实际 ADC 阈值为这个数乘以 16
     */
    //% group="循迹传感器" weight=85
    //% blockId=robot_set_threshold block="设置阈值 %value"
    //% value.min=0 value.max=255
    export function setThreshold(value: number) {
        writeReg(0x19, [value & 0xff])
    }

    /**
     * 让小车使用板载 PID 沿黑线行驶。固件会打开循迹灯并控制左右电机。
     * @param base 基础速度百分比，0～100，默认 50
     */
    //% group="PID 循迹" weight=100
    //% blockId=robot_pid_start block="循迹 速度 %base"
    //% base.min=0 base.max=100 base.defl=50
    export function pidStart(base: number = 50) {
        writeReg(0x21, [base & 0xff])
        writeReg(0x20, [1])
    }

    /**
     * 退出板载 PID 循迹，恢复手动电机控制。可接着使用「停车」清除手动电机指令。
     */
    //% group="PID 循迹" weight=95
    //% blockId=robot_pid_stop block="停止循迹"
    export function pidStop() {
        writeReg(0x20, [0])
    }

    /**
     * 设置循迹时的急转动作。转向修正量的绝对值超过阈值时，内侧轮反转。
     * @param threshold 急转阈值，设为 0 可关闭急转
     * @param innerSpeed 内侧轮反转速度百分比，0～100
     */
    //% group="PID 循迹" weight=90
    //% blockId=robot_pid_pivot block="设置循迹急转 阈值 %threshold 内轮反转速度 %innerSpeed"
    //% threshold.min=0 threshold.max=255 threshold.defl=45
    //% innerSpeed.min=0 innerSpeed.max=100 innerSpeed.defl=35
    export function pidSetPivot(threshold: number, innerSpeed: number): void {
        writeReg(0x2a, [
            Math.max(0, Math.min(255, threshold)),
            Math.max(0, Math.min(100, innerSpeed))
        ])
    }

    /**
     * 开始手动校准。固件会停车并打开循迹灯，请在约 10 秒内移动小车，让五路探头扫过白底和黑线。
     */
    //% group="循迹校准" weight=95
    //% blockId=robot_cal_start block="开始校准"
    export function calStart() {
        writeReg(0x30, [1])
    }

    /**
     * 提前结束本次校准。五路采样通过校验后，固件会保存黑白值和阈值。
     */
    //% group="循迹校准" weight=90
    //% blockId=robot_cal_finish block="结束校准并保存"
    export function calFinish() {
        writeReg(0x30, [2])
    }

    /**
     * 清除已保存的循迹校准，停止电机并退出 PID，恢复五路默认 ADC 阈值 1024。
     */
    //% group="循迹校准" weight=70
    //% blockId=robot_factory_reset block="恢复出厂阈值"
    export function factoryReset() {
        writeReg(0x30, [3])
    }

    /**
     * 返回状态和进度百分比。状态 0 为无有效校准，1 为采集中，2 为已保存，3 为采样失败，4 为保存失败。
     */
    //% group="循迹校准" weight=85
    //% blockId=robot_cal_status block="校准状态"
    export function calStatus(): number[] {
        const d = readReg(0x31, 2)
        return [d[0], d[1]]
    }

    /**
     * 返回五路实际生效的循迹阈值。每路已校准时使用该路黑白值的中点。
     */
    //% group="循迹校准" weight=80
    //% blockId=robot_cal_thresholds block="读取每路阈值"
    export function calThresholds(): number[] {
        const d = readReg(0x33, 10)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        return out
    }

    /**
     * 返回十个 ADC 值，前五项为循迹 1～5 的白值，后五项为循迹 1～5 的黑值。
     */
    //% group="循迹校准" weight=75
    //% blockId=robot_cal_range block="读取黑白范围"
    export function calRange(): number[] {
        const d = readReg(0x40, 20)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        for (let i = 0; i < 5; i++) out.push(u16(d, 10 + i * 2))
        return out
    }

    /**
     * 允许用车上的按键启动自动校准。开启后把车放在黑线上，再按车上的校准键。
     * @param on 是否允许按键启动校准
     */
    //% group="循迹校准" weight=100
    //% blockId=robot_cal_auto block="按键自动校准 %on"
    export function calAutoEnable(on: boolean) {
        writeReg(0x3d, [on ? 1 : 0])
    }

    /**
     * 返回从左到右五路循迹探头的 ADC 列表，每路范围 0～4095。读取前可先打开循迹灯。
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
     * 返回五路探头的黑线位图。最低位对应最左探头，接下来四位依次向右。某位为 1 表示该探头压线。
     */
    //% group="循迹传感器" weight=90
    //% blockId=robot_line_dig block="循迹数字量"
    export function lineDig(): number {
        return readReg(0x0c, 1)[0]
    }

    /**
     * 返回光敏 1 和光敏 2 的 ADC 列表，每路范围 0～4095。可用手电筒分别照亮两侧观察变化。
     */
    //% group="光敏传感器" weight=100
    //% blockId=robot_light block="读取光敏"
    export function light(): number[] {
        const d = readReg(0x1a, 4)
        return [u16(d, 0), u16(d, 2)]
    }

    /** 启动 R1 外接超声波模块的后台测距。固定使用 P14（Trig）和 P13（Echo）。 */
    //% group="超声波" weight=100
    //% blockId=robot_ultrasonic_start block="启动超声波测距"
    export function ultrasonicStart(): void {
        makerbit.connectUltrasonicDistanceSensor(DigitalPin.P14, DigitalPin.P13)
    }

    /** 返回最近的距离，单位为厘米。未初始化时返回 -1，无有效回波时返回 300。 */
    //% group="超声波" weight=95
    //% blockId=robot_ultrasonic_distance block="超声波距离（厘米）"
    export function ultrasonicDistance(): number {
        return makerbit.getUltrasonicDistance(DistanceUnit.CM)
    }

    /** 启用 R1 主板上的 P16 红外接收器，接收 NEC 编码的遥控信号。 */
    //% group="红外遥控" weight=100
    //% blockId=robot_ir_start block="启动 NEC 红外遥控"
    export function irStart(): void {
        makerbit.connectIrReceiver(DigitalPin.P16, IrProtocol.NEC)
    }

    /**
     * 收到一个完整的 NEC 红外数据帧时运行积木内的指令。可在其中读取按键码。
     * @param handler 收到红外指令时运行的代码
     */
    //% group="红外遥控" weight=95
    //% blockId=robot_on_ir_received block="当收到 NEC 红外指令"
    export function onIrReceived(handler: () => void): void {
        makerbit.onIrDatagram(handler)
    }

    /** 读取最近收到的红外按键码。遥控器型号不同，按键码也可能不同。 */
    //% group="红外遥控" weight=90
    //% blockId=robot_ir_button_code block="红外遥控按键码"
    export function irButtonCode(): number {
        return makerbit.irButton()
    }

    /**
     * 返回两个数，依次为黑线位置偏差和 PID 转向修正量。偏差为正表示黑线偏右。
     */
    //% group="PID 循迹" weight=85
    //% blockId=robot_pid_state block="循迹偏差/修正"
    export function pidState(): number[] {
        const e = readReg(0x26, 2)
        const c = readReg(0x28, 2)
        return [s16(e, 0), s16(c, 0)]
    }
}
