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

// Урок 5: своё ядро. y, m, n и ловушка «драйвер диска лежит на диске».
// Имена опций — из дерева ядра: ARCH_APPLE, NVME_APPLE, PWM_APPLE.

export default defineLesson(kernel, {
  slug: 'kernel-config',
  labels: [
    'layer:user',
    'config',
    'image',
    'modules',
    'dtb',
    'ssd',
    'slot:arch',
    'slot:nvme',
    'slot:pwm',
    'slot:targets',
    'run:no-arch',
    'run:no-root',
    'run:no-nvme',
    'run:no-light',
    'run:no-modules',
    'run:booted',
  ],
  steps: [
    {
      id: 'why',
      ops: [
        block('source', 'user', 'Source code'),
        block('config', 'user', '.config'),
      ],
      stage: [highlight('config', 'info')],
    },
    {
      id: 'three-answers',
      ops: [
        block('image', 'kernel', 'Image'),
        block('modules', 'driver', 'Modules (.ko)'),
        ...chain('source', 'image'),
        ...chain('config', 'image'),
        ...chain('config', 'modules'),
      ],
      stage: [highlight('image', 'info'), highlight('modules', 'info')],
    },
    {
      id: 'chicken',
      ops: [
        block('ssd', 'hw', 'SSD'),
        ...chain('image', 'ssd'),
        ...chain('modules', 'ssd'),
      ],
      stage: [],
      quiz: {
        id: 'disk-driver',
        kind: 'Choice',
        candidates: ['fine', 'panic', 'slow'],
        answer: 'panic',
      },
    },
    { id: 'initramfs', ops: [], stage: [signal('modules', 'image')] },
    { id: 'targets', ops: [], stage: [highlight('source', 'info')] },
    {
      id: 'build',
      ops: [
        block('dtb', 'kernel', 'Device tree (.dtb)'),
        ...chain('source', 'dtb'),
        bench('build', {
          files: [
            file(
              '.config',
              `
CONFIG_ARCH_APPLE={{arch}}
CONFIG_NVME_APPLE={{nvme}}
CONFIG_PWM_APPLE={{pwm}}`,
            ),
            file(
              'build.sh',
              `
make -j8 {{targets}}
make modules_install
# no initramfs: Image has to find the disk itself`,
            ),
          ],
          slots: {
            arch: ['y', 'n'],
            nvme: ['y', 'm', 'n'],
            pwm: ['m', 'n'],
            targets: ['Image', 'Image modules dtbs'],
          },
          outcomes: {
            'no-arch': {
              when: { arch: 'n' },
              log: `
$ boot
Aura: starting kernel
! (nothing else, forever)`,
            },
            'no-root': {
              when: { nvme: 'm' },
              log: `
$ boot
Machine model: Apple MacBook Pro (13-inch, M1, 2020)
! VFS: Cannot open root device "nvme0n1p6" or unknown-block(0,0)
! Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)`,
            },
            'no-nvme': {
              when: { nvme: 'n' },
              log: `
$ boot
Machine model: Apple MacBook Pro (13-inch, M1, 2020)
! VFS: Cannot open root device "nvme0n1p6" or unknown-block(0,0)
! Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)`,
            },
            'no-light': {
              when: { pwm: 'n' },
              passes: ['boots'],
              log: `
$ boot
+ VFS: Mounted root (ext4 filesystem)
$ ls /sys/class/leds/kbd_backlight
! No such file or directory`,
            },
            'no-modules': {
              when: { targets: 'Image' },
              passes: ['boots'],
              log: `
$ boot
+ VFS: Mounted root (ext4 filesystem)
$ modprobe pwm-apple
! modprobe: FATAL: Module pwm-apple not found`,
            },
            booted: {
              passes: ['boots', 'light'],
              log: `
$ boot
+ VFS: Mounted root (ext4 filesystem)
$ modprobe pwm-apple
$ ls /sys/class/leds
+ kbd_backlight`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'build',
        palette: [],
        surfaces: ['bench:build'],
        goals: [
          { id: 'boots', goal: Goal.Passes({ check: 'boots' }) },
          { id: 'light', goal: Goal.Passes({ check: 'light' }) },
        ],
        solution: fillAndRun({
          arch: 'y',
          nvme: 'y',
          pwm: 'm',
          targets: 'Image modules dtbs',
        }),
      },
    },
    {
      id: 'summary',
      ops: [],
      stage: [signal('config', 'image', 'ssd')],
    },
  ],
})
