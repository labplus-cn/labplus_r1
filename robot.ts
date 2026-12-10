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

//% color="#3b82f6" weight=90 icon="\uf1b9" block="LabPlus R1" advanced=false
namespace robot {

    const ADDR = 0x12
    const DEV_ID = 0x5A
    const PROTOCOL = 0x14
    const M1_DIR = 0x10
    const M2_DIR = 0x12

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

    //% blockId=robot_connect block="连接并检查设备"
    export function connect(): boolean {
        const d = readReg(0x00, 1)
        const v = readReg(0x01, 1)
        return d.length > 0 && v.length > 0 && d[0] == DEV_ID && v[0] == PROTOCOL
    }

    //% blockId=robot_dev_id block="设备 ID"
    export function devId(): number {
        return readReg(0x00, 1)[0]
    }

    /**
     * 手动控制电机，1 为左轮，2 为右轮。正数正转，负数反转，0 停车。
     * 若已开启 PID 循迹，请先调用停止循迹。校准期间电机由固件接管。
     */
    //% blockId=robot_motor block="电机 %index 速度 %speed"
    //% index.min=1 index.max=2
    //% speed.min=-100 speed.max=100
    export function motor(index: number, speed: number) {
        if (index != 1 && index != 2) return
        const magnitude = Math.min(100, Math.floor(Math.abs(speed)))
        const dir = magnitude == 0 ? 0 : speed < 0 ? 2 : 1
        writeReg(index == 1 ? M1_DIR : M2_DIR, [dir, magnitude])
    }

    //% blockId=robot_motor_direction block="电机 %index %direction 速度 %speed"
    //% index.min=1 index.max=2 speed.min=0 speed.max=100 speed.defl=50
    export function motorDirection(index: number, direction: LabPlusMotorDirection, speed: number): void {
        const magnitude = Math.max(0, Math.min(100, speed))
        motor(index, direction === LabPlusMotorDirection.Reverse ? -magnitude : magnitude)
    }

    //% blockId=robot_stop block="停车"
    export function stop() {
        writeReg(M1_DIR, [0, 0, 0, 0])
    }

    //% blockId=robot_brake block="刹车"
    export function brake() {
        writeReg(M1_DIR, [3, 0, 3, 0])
    }

    //% blockId=robot_servo block="舵机 %index 角度 %angle"
    //% index.min=1 index.max=2
    //% angle.min=0 angle.max=180
    export function servo(index: number, angle: number) {
        if (angle < 0 || angle > 180) angle = 0xff
        if (index == 2) writeReg(0x14, [angle & 0xff])      // S2
        else if (index == 1) writeReg(0x15, [angle & 0xff]) // S1
    }

    //% blockId=robot_rgb block="RGB 灯1 %mask1 灯2 %mask2"
    export function rgb(mask1: number, mask2: number) {
        writeReg(0x16, [mask1 & 0x07, mask2 & 0x07])
    }

    //% blockId=robot_rgb_effect block="RGB 灯效 %effect 速度 %speed"
    //% effect.min=0 effect.max=7
    export function rgbEffect(effect: number, speed: number = 25) {
        writeReg(0x60, [effect & 0x07, speed & 0xff])
    }

    //% blockId=robot_line_led block="循迹灯 %on"
    export function lineLed(on: boolean) {
        writeReg(0x18, [on ? 1 : 0])
    }

    //% blockId=robot_set_threshold block="设置阈值 %value"
    //% value.min=0 value.max=255
    export function setThreshold(value: number) {
        writeReg(0x19, [value & 0xff])
    }

    //% blockId=robot_pid_start block="循迹 速度 %base"
    //% base.min=0 base.max=100 base.defl=50
    export function pidStart(base: number = 50) {
        writeReg(0x21, [base & 0xff])
        writeReg(0x20, [1])
    }

    //% blockId=robot_pid_stop block="停止循迹"
    export function pidStop() {
        writeReg(0x20, [0])
    }

    /**
     * PID 修正量的绝对值超过阈值时，内侧轮以指定速度反转。阈值为 0 时关闭急转。
     */
    //% blockId=robot_pid_pivot block="设置循迹急转 阈值 %threshold 内轮反转速度 %innerSpeed"
    //% threshold.min=0 threshold.max=255 threshold.defl=45
    //% innerSpeed.min=0 innerSpeed.max=100 innerSpeed.defl=35
    export function pidSetPivot(threshold: number, innerSpeed: number): void {
        writeReg(0x2a, [
            Math.max(0, Math.min(255, threshold)),
            Math.max(0, Math.min(100, innerSpeed))
        ])
    }

    //% blockId=robot_cal_start block="开始校准"
    export function calStart() {
        writeReg(0x30, [1])
    }

    //% blockId=robot_cal_finish block="结束校准并保存"
    export function calFinish() {
        writeReg(0x30, [2])
    }

    //% blockId=robot_factory_reset block="恢复出厂阈值"
    export function factoryReset() {
        writeReg(0x30, [3])
    }

    //% blockId=robot_cal_status block="校准状态"
    export function calStatus(): number[] {
        const d = readReg(0x31, 2)
        return [d[0], d[1]]
    }

    //% blockId=robot_cal_thresholds block="读取每路阈值"
    export function calThresholds(): number[] {
        const d = readReg(0x33, 10)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        return out
    }

    //% blockId=robot_cal_range block="读取黑白范围"
    export function calRange(): number[] {
        const d = readReg(0x40, 20)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        for (let i = 0; i < 5; i++) out.push(u16(d, 10 + i * 2))
        return out
    }

    /**
     * 启用后，在 PID 循迹模式中按车上的校准键可启动原地旋转采样。
     */
    //% blockId=robot_cal_auto block="按键自动校准 %on"
    export function calAutoEnable(on: boolean) {
        writeReg(0x3d, [on ? 1 : 0])
    }

    //% blockId=robot_line block="读取循迹"
    export function line(): number[] {
        const d = readReg(0x02, 10)
        const out: number[] = []
        for (let i = 0; i < 5; i++) out.push(u16(d, i * 2))
        return out
    }

    //% blockId=robot_line_dig block="循迹数字量"
    export function lineDig(): number {
        return readReg(0x0c, 1)[0]
    }

    //% blockId=robot_light block="读取光敏"
    export function light(): number[] {
        const d = readReg(0x1a, 4)
        return [u16(d, 0), u16(d, 2)]
    }

    //% blockId=robot_pid_state block="循迹偏差/修正"
    export function pidState(): number[] {
        const e = readReg(0x26, 2)
        const c = readReg(0x28, 2)
        return [s16(e, 0), s16(c, 0)]
    }
}
