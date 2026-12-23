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

// Урок 19: чтение следов. Способ — гипервизор Aura (унаследован от m1n1).
// След учебный: числа посчитаны из регистров pwm-apple (24 МГц, 40 мкс).

export default defineLesson(kernel, {
  slug: 'reverse-engineering',
  labels: [
    'macos',
    'hv',
    'log',
    'pwm',
    'slot:on',
    'slot:period',
    'slot:off',
    'run:wrong-on',
    'run:wrong-period',
    'run:wrong-off',
    'run:decoded',
  ],
  steps: [
    {
      id: 'no-manual',
      ops: [
        block('macos', 'user', 'macOS'),
        block('pwm', 'hw', 'Unknown device'),
        ...chain('macos', 'pwm'),
      ],
      stage: [highlight('pwm', 'warn')],
    },
    {
      id: 'listener',
      ops: [
        block('hv', 'boot', 'Aura hypervisor'),
        block('log', 'boot', 'MMIO trace'),
        ...chain('macos', 'hv', 'pwm'),
        ...chain('hv', 'log'),
      ],
      stage: [signal('macos', 'hv', 'pwm')],
    },
    {
      id: 'clean',
      ops: [],
      stage: [],
      quiz: {
        id: 'allowed',
        kind: 'Choice',
        candidates: ['copy', 'trace', 'leak'],
        answer: 'trace',
      },
    },
    {
      id: 'decode',
      ops: [
        bench('trace', {
          files: [
            file(
              'trace.log',
              `
# slider at 25 %
W 0x23504401c = 240
W 0x235044018 = 720
W 0x235044000 = 0x4021
# slider at 75 %
W 0x23504401c = 720
W 0x235044018 = 240
W 0x235044000 = 0x4021
# slider at 0 %
W 0x235044000 = 0x0`,
            ),
            file(
              'notes.txt',
              `
clock:            24 ticks per microsecond
time "on" is at:  {{on}}
one full cycle:   {{period}}
to switch off:    {{off}}`,
            ),
          ],
          slots: {
            on: ['0x00', '0x18', '0x1c'],
            period: ['10 us', '40 us', '960 us'],
            off: ['write 0 to 0x00', 'write 0 to 0x1c'],
          },
          outcomes: {
            'wrong-on': {
              when: { on: ['0x00', '0x18'] },
              log: `
$ replay --brightness 25
! camera: the keys are not at 25 %`,
            },
            'wrong-period': {
              when: { period: ['10 us', '960 us'] },
              passes: ['register'],
              log: `
$ replay --brightness 25
+ camera: 25 %
$ measure cycle
! oscilloscope: 40 us, your notes say otherwise`,
            },
            'wrong-off': {
              when: { off: 'write 0 to 0x1c' },
              passes: ['register'],
              log: `
$ replay --brightness 0
! compare with the trace: macOS does not touch 0x1c here`,
            },
            decoded: {
              passes: ['register', 'all'],
              log: `
$ replay --brightness 25
+ camera: 25 %
$ measure cycle
+ oscilloscope: 40 us
$ replay --brightness 0
+ camera: dark, same as macOS`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'decode',
        palette: [],
        surfaces: ['bench:trace'],
        goals: [
          { id: 'register', goal: Goal.Passes({ check: 'register' }) },
          { id: 'all', goal: Goal.Passes({ check: 'all' }) },
        ],
        solution: fillAndRun({
          on: '0x1c',
          period: '40 us',
          off: 'write 0 to 0x00',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [signal('macos', 'hv', 'log')] },
  ],
})
