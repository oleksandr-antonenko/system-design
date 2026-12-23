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

// Урок 6: зачем новые ядра. Ритм выпуска — Documentation/process/2.Process;
// версии на карте и в задаче — kernel.org, декабрь 2026.

const TREES = ['longterm 6.18', 'linux-aurora', 'linux-next']

export default defineLesson(kernel, {
  slug: 'kernel-release',
  labels: [
    'layer:user',
    'layer:kernel',
    'layer:hw',
    'you',
    'aurora',
    'subsystem',
    'mainline',
    'stable',
    'longterm',
    'slot:server',
    'slot:macbook',
    'slot:driver',
    'run:server-wrong',
    'run:macbook-wrong',
    'run:driver-wrong',
    'run:chosen',
  ],
  steps: [
    {
      id: 'why-new',
      ops: [
        block('mainline', 'kernel', 'mainline 7.4'),
        block('users', 'hw', 'Computers'),
        ...chain('mainline', 'users'),
      ],
      stage: [highlight('mainline', 'info')],
    },
    {
      id: 'rhythm',
      ops: [
        block('you', 'user', 'Your patch'),
        block('subsystem', 'user', 'Subsystem tree'),
        ...chain('you', 'subsystem', 'mainline'),
      ],
      stage: [signal('you', 'subsystem', 'mainline')],
    },
    { id: 'trees', ops: [], stage: [signal('you', 'subsystem', 'mainline')] },
    {
      id: 'branches',
      ops: [
        block('stable', 'kernel', 'stable 7.3'),
        block('longterm', 'kernel', 'longterm 6.18'),
        ...chain('mainline', 'stable'),
        ...chain('mainline', 'longterm'),
        ...chain('stable', 'users'),
        ...chain('longterm', 'users'),
      ],
      stage: [highlight('stable', 'ok'), highlight('longterm', 'ok')],
    },
    {
      id: 'downstream',
      ops: [
        block('aurora', 'user', 'linux-aurora'),
        ...chain('you', 'aurora', 'subsystem'),
      ],
      stage: [highlight('aurora', 'warn')],
      quiz: {
        id: 'why-upstream',
        kind: 'Choice',
        candidates: ['law', 'moves', 'speed'],
        answer: 'moves',
      },
    },
    {
      id: 'choose',
      ops: [
        bench('choose', {
          files: [
            file(
              'kernels.txt',
              `
# A file server. No surprises for years
server uses:       {{server}}

# A MacBook M3. Its drivers are not in mainline yet
macbook uses:      {{macbook}}

# A new driver to be sent to the kernel
patch is based on: {{driver}}`,
            ),
          ],
          slots: { server: TREES, macbook: TREES, driver: TREES },
          outcomes: {
            'server-wrong': {
              when: { server: ['linux-aurora', 'linux-next'] },
              log: `
$ uptime
! rebooted 3 times this week: unfinished code from the test tree`,
            },
            'macbook-wrong': {
              when: { macbook: ['longterm 6.18', 'linux-next'] },
              log: `
$ boot macbook
! OF: fdt: Unknown machine model
! no device tree for this MacBook in the tree`,
            },
            'driver-wrong': {
              when: { driver: ['longterm 6.18', 'linux-aurora'] },
              log: `
$ git am 0001-new-driver.patch
! error: patch failed: drivers/pwm/Kconfig:76
maintainer: please rebase, this does not apply`,
            },
            chosen: {
              passes: ['chosen'],
              log: `
$ uptime
+ up 412 days
$ boot macbook
+ Machine model: Apple MacBook Pro
$ git am 0001-new-driver.patch
+ Applying: pwm: add a new driver`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'choose',
        palette: [],
        surfaces: ['bench:choose'],
        goals: [{ id: 'chosen', goal: Goal.Passes({ check: 'chosen' }) }],
        solution: fillAndRun({
          server: 'longterm 6.18',
          macbook: 'linux-aurora',
          driver: 'linux-next',
        }),
      },
    },
    {
      id: 'summary',
      ops: [],
      stage: [signal('you', 'subsystem', 'mainline', 'stable', 'users')],
    },
  ],
})
