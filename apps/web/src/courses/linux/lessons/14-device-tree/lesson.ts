import {
  Goal,
  bench,
  block,
  chain,
  file,
  fillAndRun,
  highlight,
  kernel,
  signal,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 14: device tree. Узел — настоящий fpwm1 из
// arch/arm64/boot/dts/apple/t8103.dtsi.

const COMPATIBLE = '"apple,t8103-fpwm", "apple,s5l-fpwm"'

export default defineLesson(kernel, {
  slug: 'device-tree',
  labels: [
    'aura',
    'dtb',
    'ofcore',
    'driver',
    'pwm',
    'slot:compatible',
    'slot:reg',
    'slot:status',
    'run:disabled',
    'run:no-driver',
    'run:bad-address',
    'run:found',
  ],
  steps: [
    {
      id: 'blind',
      ops: [
        block('ofcore', 'kernel', 'Device core'),
        block('pwm', 'hw', 'PWM controller'),
      ],
      stage: [highlight('pwm', 'warn')],
    },
    {
      id: 'map',
      ops: [
        block('aura', 'boot', 'Aura'),
        block('dtb', 'boot', 'Device tree'),
        block('driver', 'driver', 'PWM driver'),
        ...chain('aura', 'dtb', 'ofcore', 'driver', 'pwm'),
      ],
      stage: [signal('aura', 'dtb', 'ofcore', 'driver', 'pwm')],
    },
    { id: 'match', ops: [], stage: [signal('dtb', 'ofcore', 'driver')] },
    {
      id: 'node',
      ops: [],
      stage: [highlight('dtb', 'info')],
      quiz: {
        id: 'two-names',
        kind: 'Choice',
        candidates: ['backup', 'new-chip', 'mistake'],
        answer: 'new-chip',
      },
    },
    { id: 'address', ops: [], stage: [signal('dtb', 'pwm')] },
    {
      id: 'write-node',
      ops: [
        bench('dts', {
          files: [
            file(
              't8103.dtsi',
              `
fpwm1: pwm@235044000 {
    compatible = {{compatible}};
    reg = {{reg}};
    clocks = <&clkref>;
    #pwm-cells = <2>;
    status = {{status}};
};`,
            ),
          ],
          slots: {
            compatible: ['"apple,keyboard-light"', COMPATIBLE],
            reg: ['<0x0 0x35044000 0x0 0x4000>', '<0x2 0x35044000 0x0 0x4000>'],
            status: ['"disabled"', '"okay"'],
          },
          outcomes: {
            disabled: {
              when: { status: '"disabled"' },
              log: `
$ make dtbs && boot
$ ls /sys/class/pwm
! (empty)`,
            },
            'no-driver': {
              when: { compatible: '"apple,keyboard-light"' },
              log: `
$ make dtbs && boot
$ ls /sys/bus/platform/devices
235044000.pwm
$ ls /sys/class/pwm
! (empty)`,
            },
            'bad-address': {
              when: { reg: '<0x0 0x35044000 0x0 0x4000>' },
              log: `
$ make dtbs && boot
! SError Interrupt on CPU0
! Kernel panic - not syncing: Asynchronous SError Interrupt`,
            },
            found: {
              passes: ['found'],
              log: `
$ make dtbs && boot
$ ls /sys/bus/platform/devices
235044000.pwm
$ ls /sys/class/pwm
+ pwmchip0`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'write-node',
        palette: [],
        surfaces: ['bench:dts'],
        goals: [{ id: 'found', goal: Goal.Passes({ check: 'found' }) }],
        solution: fillAndRun({
          compatible: COMPATIBLE,
          reg: '<0x2 0x35044000 0x0 0x4000>',
          status: '"okay"',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('dtb', 'ok')] },
  ],
})
