// 11 RGB 底灯。按 micro:bit 的 A 键切换预置灯效，按 B 键熄灯。
const effects = [
    LabPlusUnderglowEffect.Rainbow,
    LabPlusUnderglowEffect.Chase,
    LabPlusUnderglowEffect.Breathe,
    LabPlusUnderglowEffect.Flash
]
let nextEffect = 0

input.onButtonPressed(Button.A, function () {
    robot.underglowEffect(effects[nextEffect])
    nextEffect = (nextEffect + 1) % effects.length
})

input.onButtonPressed(Button.B, function () {
    robot.underglowEffect(LabPlusUnderglowEffect.Off)
})
