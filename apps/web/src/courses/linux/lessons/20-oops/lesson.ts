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

// Урок 20: oops. Отчёт сокращён до трёх важных строк; адрес 0x1c — это
// ON_CYCLES при base = NULL.

const REGISTER = 'devm_pwmchip_add(dev, chip)'
const MAP = 'devm_platform_ioremap_resource(pdev, 0)'

export default defineLesson(kernel, {
  slug: 'oops',
  labels: [
    'ledpwm',
    'light',
    'regs',
    'slot:tool',
    'slot:what',
    'slot:order',
    'run:wrong-tool',
    'run:wrong-reason',
    'run:still-crashes',
    'run:fixed',
  ],
  steps: [
    {
      id: 'calm',
      ops: [
        block('ledpwm', 'driver', 'leds-pwm'),
        block('light', 'driver', 'light.c'),
        block('regs', 'hw', 'PWM registers'),
        ...chain('ledpwm', 'light', 'regs'),
      ],
      stage: [highlight('light', 'bad')],
    },
    {
      id: 'three-lines',
      ops: [],
      stage: [signal('ledpwm', 'light')],
    },
    { id: 'offset', ops: [], stage: [highlight('light', 'bad')] },
    {
      id: 'address',
      ops: [],
      stage: [highlight('regs', 'info')],
      quiz: {
        id: 'small-address',
        kind: 'Choice',
        candidates: ['broken-chip', 'null-base', 'memory'],
        answer: 'null-base',
      },
    },
    {
      id: 'investigate',
      ops: [
        bench('oops', {
          files: [
            file(
              'dmesg.txt',
              `
Unable to handle kernel NULL pointer dereference
        at virtual address 000000000000001c
pc : light_apply+0x5c/0xb0 [light]
Call trace:
 light_apply+0x5c/0xb0 [light]
 pwm_apply_might_sleep+0x48/0x120
 led_pwm_set+0x74/0xa0 [leds_pwm]
 light_probe+0x9c/0x110 [light]`,
            ),
            file(
              'investigation.txt',
              `
# find the line of code behind light_apply+0x5c
$ ./scripts/{{tool}} light.ko light_apply+0x5c/0xb0

# the empty pointer is
{{what}}

# light_probe must call first
{{order}}`,
            ),
          ],
          slots: {
            tool: ['checkpatch.pl', 'faddr2line'],
            what: ['chip', 'light->base', 'state'],
            order: [REGISTER, MAP],
          },
          outcomes: {
            'wrong-tool': {
              when: { tool: 'checkpatch.pl' },
              log: `
$ ./scripts/checkpatch.pl light.ko
! this script checks the style of patches`,
            },
            'wrong-reason': {
              when: { what: ['chip', 'state'] },
              passes: ['line'],
              log: `
$ ./scripts/faddr2line light.ko light_apply+0x5c/0xb0
+ light.c:42: writel(on, light->base + ON_CYCLES);
! ON_CYCLES is 0x1c. Which pointer is it added to?`,
            },
            'still-crashes': {
              when: { order: REGISTER },
              passes: ['line'],
              log: `
+ light.c:42: writel(on, light->base + ON_CYCLES);
$ insmod light.ko
! Unable to handle kernel NULL pointer dereference
! at virtual address 000000000000001c`,
            },
            fixed: {
              passes: ['line', 'fixed'],
              log: `
+ light.c:42: writel(on, light->base + ON_CYCLES);
$ insmod light.ko
$ dmesg | grep Unable
+ (empty)
+ keys: on`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'investigate',
        palette: [],
        surfaces: ['bench:oops'],
        goals: [
          { id: 'line', goal: Goal.Passes({ check: 'line' }) },
          { id: 'fixed', goal: Goal.Passes({ check: 'fixed' }) },
        ],
        solution: fillAndRun({
          tool: 'faddr2line',
          what: 'light->base',
          order: MAP,
        }),
      },
    },
    {
      id: 'summary',
      ops: [],
      stage: [signal('ledpwm', 'light', 'regs')],
    },
  ],
})
