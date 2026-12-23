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

// Урок 3: экосистема. Ядро — одна деталь дистрибутива; практика — понять по
// симптому, в какой проект нести ошибку.

const PROJECTS = ['Linux kernel', 'Mesa', 'systemd']

export default defineLesson(kernel, {
  slug: 'distribution',
  labels: [
    'desktop',
    'mesa',
    'systemd',
    'libc',
    'kernel',
    'firmware',
    'slot:wifi',
    'slot:game',
    'slot:service',
    'run:wifi-wrong',
    'run:game-wrong',
    'run:service-wrong',
    'run:routed',
  ],
  steps: [
    {
      id: 'only-kernel',
      ops: [
        block('kernel', 'kernel', 'Linux kernel'),
        block('laptop', 'hw', 'MacBook'),
        ...chain('kernel', 'laptop'),
      ],
      stage: [highlight('kernel', 'info')],
    },
    {
      id: 'neighbours',
      ops: [
        block('desktop', 'user', 'GNOME'),
        block('mesa', 'user', 'Mesa'),
        block('systemd', 'user', 'systemd'),
        block('libc', 'user', 'glibc'),
        ...chain('desktop', 'mesa', 'kernel'),
        ...chain('systemd', 'kernel'),
        ...chain('libc', 'kernel'),
      ],
      stage: [],
    },
    {
      id: 'assembled',
      ops: [],
      stage: [signal('desktop', 'mesa', 'kernel', 'laptop')],
    },
    {
      id: 'firmware',
      ops: [
        block('firmware', 'hw', 'Wi-Fi firmware'),
        ...chain('kernel', 'firmware'),
      ],
      stage: [highlight('firmware', 'info')],
    },
    {
      id: 'gpu',
      ops: [],
      stage: [signal('desktop', 'mesa', 'kernel', 'laptop')],
      quiz: {
        id: 'gpu-parts',
        kind: 'Choice',
        candidates: ['one', 'two', 'zero'],
        answer: 'two',
      },
    },
    {
      id: 'triage',
      ops: [
        bench('triage', {
          files: [
            file(
              'bugs.txt',
              `
# 1. dmesg: brcmfmac: probe failed with error -110
#    Wi-Fi is missing
report to: {{wifi}}

# 2. The desktop is fine, dmesg is clean,
#    one game crashes in libvulkan_aurora.so
report to: {{game}}

# 3. backup.service: Failed with result 'timeout'
#    The disk works, dmesg is clean
report to: {{service}}`,
            ),
          ],
          slots: { wifi: PROJECTS, game: PROJECTS, service: PROJECTS },
          outcomes: {
            'wifi-wrong': {
              when: { wifi: ['Mesa', 'systemd'] },
              log: `
$ report 1
! closed: brcmfmac is a kernel driver, not our code`,
            },
            'game-wrong': {
              when: { game: ['Linux kernel', 'systemd'] },
              log: `
$ report 1
+ accepted
$ report 2
! closed: the crash is inside libvulkan_aurora.so, part of Mesa`,
            },
            'service-wrong': {
              when: { service: ['Linux kernel', 'Mesa'] },
              log: `
$ report 1
+ accepted
$ report 2
+ accepted
$ report 3
! closed: .service files are run by systemd`,
            },
            routed: {
              passes: ['routed'],
              log: `
$ report 1
+ accepted by the brcmfmac maintainers
$ report 2
+ accepted by Mesa
$ report 3
+ accepted: raise TimeoutStartSec`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'triage',
        palette: [],
        surfaces: ['bench:triage'],
        goals: [{ id: 'routed', goal: Goal.Passes({ check: 'routed' }) }],
        solution: fillAndRun({
          wifi: 'Linux kernel',
          game: 'Mesa',
          service: 'systemd',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('kernel', 'ok')] },
  ],
})
