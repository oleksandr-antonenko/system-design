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

// Урок 18: подсистемы. Цепочка настоящая: LED class, leds-pwm, PWM core,
// pwm-apple (узел led-controller в t8103-j293.dts).

const PATH = [
  'gnome',
  'sysfs',
  'led',
  'ledpwm',
  'pwmcore',
  'pwmapple',
  'hw',
] as const

const WORK = ['a device tree entry', 'a new driver', 'an ordinary program']

export default defineLesson(kernel, {
  slug: 'subsystem',
  labels: [
    'gnome',
    'sysfs',
    'led',
    'ledpwm',
    'pwmcore',
    'pwmapple',
    'hw',
    'slot:address',
    'slot:chip',
    'slot:blink',
    'run:address-wrong',
    'run:chip-wrong',
    'run:blink-wrong',
    'run:solved',
  ],
  steps: [
    {
      id: 'own-way',
      ops: [
        block('gnome', 'user', 'GNOME'),
        block('pwmapple', 'driver', 'pwm-apple'),
        block('hw', 'hw', 'PWM controller'),
        ...chain('pwmapple', 'hw'),
      ],
      stage: [highlight('gnome', 'warn')],
    },
    {
      id: 'socket',
      ops: [
        block('sysfs', 'kernel', 'sysfs'),
        block('led', 'kernel', 'LED class'),
        ...chain('gnome', 'sysfs', 'led'),
      ],
      stage: [signal('gnome', 'sysfs', 'led')],
    },
    {
      id: 'chain',
      ops: [
        block('pwmcore', 'kernel', 'PWM core'),
        block('ledpwm', 'driver', 'leds-pwm'),
        ...chain('led', 'ledpwm', 'pwmcore', 'pwmapple'),
      ],
      stage: [signal(...PATH)],
      quiz: {
        id: 'what-is-new',
        kind: 'PickDevice',
        candidates: ['led', 'ledpwm', 'pwmcore', 'pwmapple'],
        answer: 'pwmapple',
      },
    },
    {
      id: 'what-to-write',
      ops: [
        bench('what-to-write', {
          files: [
            file(
              'requests.txt',
              `
# 1. A new MacBook. The PWM controller is the same,
#    but it sits at a different address.
to write: {{address}}

# 2. A laptop of another brand. Its keyboard light
#    also runs on PWM, but the chip is unknown.
to write: {{chip}}

# 3. Blink the keys when a message arrives.
to write: {{blink}}`,
            ),
          ],
          slots: { address: WORK, chip: WORK, blink: WORK },
          outcomes: {
            'address-wrong': {
              when: { address: ['a new driver', 'an ordinary program'] },
              log: `
# request 1
! review: pwm-apple already knows this controller`,
            },
            'chip-wrong': {
              when: { chip: ['a device tree entry', 'an ordinary program'] },
              log: `
# request 1
+ the light works
# request 2
! nobody in the kernel knows these registers`,
            },
            'blink-wrong': {
              when: { blink: ['a device tree entry', 'a new driver'] },
              log: `
# request 1
+ the light works
# request 2
+ the light works
# request 3
! review: the kernel does not need to know about messages`,
            },
            solved: {
              passes: ['solved'],
              log: `
# request 1
+ a few lines in the device tree
# request 2
+ a small driver for the PWM core
# request 3
+ a script that writes to the brightness file`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'what-to-write',
        palette: [],
        surfaces: ['bench:what-to-write'],
        goals: [{ id: 'solved', goal: Goal.Passes({ check: 'solved' }) }],
        solution: fillAndRun({
          address: 'a device tree entry',
          chip: 'a new driver',
          blink: 'an ordinary program',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('pwmapple', 'ok')] },
  ],
})
