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

// Урок 16: регистры. Смещения и биты — из drivers/pwm/pwm-apple.c. Что
// видит глаз при неверном порядке битов, на стенде упрощено: это сказано
// в тексте урока.

const ALL_BITS = 'ENABLE | OUTPUT_ENABLE | UPDATE'

export default defineLesson(kernel, {
  slug: 'mmio',
  labels: [
    'light',
    'regs',
    'led',
    'slot:on_reg',
    'slot:off_reg',
    'slot:bits',
    'run:same-on',
    'run:same-off',
    'run:swapped',
    'run:no-output',
    'run:stale',
    'run:bright',
  ],
  steps: [
    {
      id: 'switches',
      ops: [
        block('light', 'driver', 'light.c'),
        block('regs', 'hw', 'PWM registers'),
        block('led', 'hw', 'Key LEDs'),
        ...chain('light', 'regs', 'led'),
      ],
      stage: [signal('light', 'regs', 'led')],
    },
    { id: 'mmio', ops: [], stage: [signal('light', 'regs')] },
    {
      id: 'pwm',
      ops: [],
      stage: [highlight('led', 'info')],
    },
    { id: 'cycles', ops: [], stage: [signal('light', 'regs', 'led')] },
    { id: 'three-bits', ops: [], stage: [highlight('regs', 'info')] },
    {
      id: 'bits',
      ops: [],
      stage: [highlight('regs', 'info')],
      quiz: {
        id: 'which-number',
        kind: 'Choice',
        candidates: ['sum', 'mask', 'hex'],
        answer: 'mask',
      },
    },
    {
      id: 'write-registers',
      ops: [
        bench('mmio', {
          files: [
            file(
              'light.c',
              `
#define CTRL       0x00
#define OFF_CYCLES 0x18
#define ON_CYCLES  0x1c

#define ENABLE        BIT(0)
#define UPDATE        BIT(5)   /* take the new values */
#define OUTPUT_ENABLE BIT(14)  /* connect the pin */

/* 25 % brightness: on = 240, off = 720 */
writel(on, light->base + {{on_reg}});
writel(off, light->base + {{off_reg}});
writel({{bits}}, light->base + CTRL);`,
            ),
          ],
          slots: {
            on_reg: ['ON_CYCLES', 'OFF_CYCLES'],
            off_reg: ['ON_CYCLES', 'OFF_CYCLES'],
            bits: ['ENABLE', 'ENABLE | OUTPUT_ENABLE', ALL_BITS],
          },
          outcomes: {
            'no-output': {
              when: { bits: 'ENABLE' },
              log: `
$ echo 64 > brightness
CTRL = 0x00000001
! keys: dark`,
            },
            stale: {
              when: { bits: 'ENABLE | OUTPUT_ENABLE' },
              log: `
$ echo 64 > brightness
CTRL = 0x00004001
! keys: still at the old brightness`,
            },
            'same-on': {
              when: { on_reg: 'ON_CYCLES', off_reg: 'ON_CYCLES' },
              log: `
$ echo 64 > brightness
0x1c = 240, then 0x1c = 720
! 0x18 was never written`,
            },
            'same-off': {
              when: { on_reg: 'OFF_CYCLES', off_reg: 'OFF_CYCLES' },
              log: `
$ echo 64 > brightness
0x18 = 240, then 0x18 = 720
! 0x1c was never written`,
            },
            swapped: {
              when: { on_reg: 'OFF_CYCLES' },
              log: `
$ echo 64 > brightness
0x18 = 240, 0x1c = 720, CTRL = 0x00004021
! keys: 75 % instead of 25 %`,
            },
            bright: {
              passes: ['bright'],
              log: `
$ echo 64 > brightness
0x1c = 240, 0x18 = 720, CTRL = 0x00004021
+ keys: 25 %`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'write-registers',
        palette: [],
        surfaces: ['bench:mmio'],
        goals: [{ id: 'bright', goal: Goal.Passes({ check: 'bright' }) }],
        solution: fillAndRun({
          on_reg: 'ON_CYCLES',
          off_reg: 'OFF_CYCLES',
          bits: ALL_BITS,
        }),
      },
    },
    { id: 'summary', ops: [], stage: [signal('light', 'regs', 'led')] },
  ],
})
