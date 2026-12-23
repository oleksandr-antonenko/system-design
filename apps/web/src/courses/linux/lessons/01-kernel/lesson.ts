import {
  Goal,
  bench,
  block,
  chain,
  file,
  fillAndRun,
  highlight,
  kernel,
  remove,
  signal,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 1: ядро — посредник. Одна идея: программа не знает железа, драйвер
// не знает программ, всё остальное ядро стоит между ними.

const PATH = ['app', 'syscall', 'vfs', 'fs', 'blk', 'nvme', 'ssd'] as const

const PARTS = ['nothing', 'the file system', 'the driver']

export default defineLesson(kernel, {
  slug: 'kernel',
  labels: [
    'app',
    'syscall',
    'vfs',
    'fs',
    'blk',
    'nvme',
    'ssd',
    'slot:editor',
    'slot:stick',
    'slot:disk',
    'run:editor-wrong',
    'run:stick-wrong',
    'run:disk-wrong',
    'run:solved',
  ],
  steps: [
    {
      id: 'alone',
      ops: [
        block('app', 'user', 'Text editor'),
        block('ssd', 'hw', 'SSD'),
        ...chain('app', 'ssd'),
      ],
      stage: [highlight('app', 'warn')],
    },
    {
      id: 'middleman',
      ops: [
        remove('app'),
        remove('ssd'),
        block('app', 'user', 'Text editor'),
        block('kernel', 'kernel', 'Linux kernel'),
        block('ssd', 'hw', 'SSD'),
        ...chain('app', 'kernel', 'ssd'),
      ],
      stage: [signal('app', 'kernel', 'ssd')],
    },
    {
      id: 'inside',
      ops: [
        remove('kernel'),
        block('syscall', 'kernel', 'System call'),
        block('vfs', 'kernel', 'VFS'),
        block('fs', 'kernel', 'ext4'),
        block('blk', 'kernel', 'Block layer'),
        block('nvme', 'driver', 'NVMe driver'),
        ...chain(...PATH),
      ],
      stage: [signal(...PATH)],
    },
    {
      id: 'who-knows',
      ops: [],
      stage: [],
      quiz: {
        id: 'who-knows-hardware',
        kind: 'PickDevice',
        candidates: ['syscall', 'fs', 'blk', 'nvme'],
        answer: 'nvme',
      },
    },
    {
      id: 'replaceable',
      ops: [],
      stage: [highlight('fs', 'info'), highlight('nvme', 'info')],
    },
    {
      id: 'what-changes',
      ops: [
        bench('what-changes', {
          files: [
            file(
              'changes.txt',
              `
# 1. You install a different text editor.
what changes in the kernel: {{editor}}

# 2. A USB stick arrives. Its files are laid out
#    in the exFAT way, not in the ext4 way.
what changes in the kernel: {{stick}}

# 3. An old disk is connected. It does not
#    understand NVMe commands, only SATA ones.
what changes in the kernel: {{disk}}`,
            ),
          ],
          slots: { editor: PARTS, stick: PARTS, disk: PARTS },
          outcomes: {
            'editor-wrong': {
              when: { editor: ['the file system', 'the driver'] },
              log: `
# 1. a new editor
! it asks for the same thing: open, write`,
            },
            'stick-wrong': {
              when: { stick: ['nothing', 'the driver'] },
              log: `
# 1. a new editor
+ works
# 2. the USB stick
! the blocks are read, but where is the file?`,
            },
            'disk-wrong': {
              when: { disk: ['nothing', 'the file system'] },
              log: `
# 1. a new editor
+ works
# 2. the USB stick
+ files are visible
# 3. the old disk
! the disk does not understand the commands`,
            },
            solved: {
              passes: ['solved'],
              log: `
# 1. a new editor
+ works, the kernel did not notice
# 2. the USB stick
+ exFAT took the place of ext4
# 3. the old disk
+ a SATA driver took the place of the NVMe one`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'what-changes',
        palette: [],
        surfaces: ['bench:what-changes'],
        goals: [{ id: 'solved', goal: Goal.Passes({ check: 'solved' }) }],
        solution: fillAndRun({
          editor: 'nothing',
          stick: 'the file system',
          disk: 'the driver',
        }),
      },
    },
    {
      id: 'summary',
      ops: [],
      stage: [highlight('nvme', 'ok')],
    },
  ],
})
