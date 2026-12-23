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

// Урок 12: сон. Журнал настоящий: echo freeze > /sys/power/state в
// виртуальной машине, где virtio-fs не умеет засыпать. Сокращён.

export default defineLesson(kernel, {
  slug: 'suspend',
  labels: [
    'lid',
    'pm',
    'tasks',
    'drivers',
    'hw',
    'slot:culprit',
    'slot:result',
    'slot:fix',
    'run:wrong-culprit',
    'run:wrong-result',
    'run:wrong-fix',
    'run:solved',
  ],
  steps: [
    {
      id: 'not-off',
      ops: [
        block('lid', 'user', 'systemd'),
        block('pm', 'kernel', 'Power management'),
        block('hw', 'hw', 'Devices'),
        ...chain('lid', 'pm', 'hw'),
      ],
      stage: [signal('lid', 'pm', 'hw')],
    },
    {
      id: 'freeze',
      ops: [block('tasks', 'user', 'Programs'), ...chain('pm', 'tasks')],
      stage: [signal('lid', 'pm', 'tasks')],
    },
    {
      id: 'order',
      ops: [
        block('drivers', 'driver', 'Drivers'),
        ...chain('pm', 'drivers', 'hw'),
      ],
      stage: [signal('pm', 'drivers', 'hw')],
    },
    { id: 'refuse', ops: [], stage: [highlight('drivers', 'bad')] },
    {
      id: 'wake',
      ops: [],
      stage: [signal('hw', 'drivers', 'tasks')],
      quiz: {
        id: 'no-wifi',
        kind: 'Choice',
        candidates: ['router', 'resume', 'battery'],
        answer: 'resume',
      },
    },
    { id: 'log', ops: [], stage: [highlight('pm', 'info')] },
    {
      id: 'read-log',
      ops: [
        bench('suspend', {
          files: [
            file(
              'dmesg.txt',
              `
PM: suspend entry (s2idle)
Freezing user space processes completed
Freezing remaining freezable tasks completed
virtio-fs: suspend/resume not yet supported
virtio-pci 0000:00:01.0: PM: failed to suspend async: error -95
PM: Some devices failed to suspend, or early wake event detected
Restarting tasks: Done
PM: suspend exit`,
            ),
            file(
              'report.txt',
              `
# who refused to sleep?
{{culprit}}

# what did the kernel do then?
{{result}}

# how to fix it?
{{fix}}`,
            ),
          ],
          slots: {
            culprit: ['a program did not freeze', 'the virtio-fs driver'],
            result: ['slept without this device', 'woke everything up again'],
            fix: [
              'add suspend and resume to the driver',
              'close all programs first',
            ],
          },
          outcomes: {
            'wrong-culprit': {
              when: { culprit: 'a program did not freeze' },
              log: `
$ grep Freezing dmesg.txt
! Freezing user space processes completed`,
            },
            'wrong-result': {
              when: { result: 'slept without this device' },
              passes: ['culprit'],
              log: `
$ tail -2 dmesg.txt
! Restarting tasks: Done
! PM: suspend exit`,
            },
            'wrong-fix': {
              when: { fix: 'close all programs first' },
              passes: ['culprit'],
              log: `
$ systemctl suspend
! virtio-fs: suspend/resume not yet supported`,
            },
            solved: {
              passes: ['culprit', 'solved'],
              log: `
+ virtio-fs refused, so the kernel cancelled the sleep
+ the driver needs suspend and resume functions`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'read-log',
        palette: [],
        surfaces: ['bench:suspend'],
        goals: [
          { id: 'culprit', goal: Goal.Passes({ check: 'culprit' }) },
          { id: 'solved', goal: Goal.Passes({ check: 'solved' }) },
        ],
        solution: fillAndRun({
          culprit: 'the virtio-fs driver',
          result: 'woke everything up again',
          fix: 'add suspend and resume to the driver',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('drivers', 'info')] },
  ],
})
