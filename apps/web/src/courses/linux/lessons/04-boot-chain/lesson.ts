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

// Урок 4: цепочка загрузки Apple Silicon по документации Aura
// (загрузчик Aurora Silicon, вырос из m1n1). Этапы Aura сведены в один блок, разделение — в
// «Подробнее».

const PATH = [
  'rom',
  'iboot',
  'aura',
  'uboot',
  'grub',
  'kernel',
  'systemd',
] as const

const LINKS = ['Aura', 'GRUB', 'Linux kernel', 'systemd']

export default defineLesson(kernel, {
  slug: 'boot-chain',
  labels: [
    'rom',
    'iboot',
    'aura',
    'uboot',
    'grub',
    'kernel',
    'systemd',
    'slot:first',
    'slot:second',
    'slot:third',
    'run:first-wrong',
    'run:second-wrong',
    'run:third-wrong',
    'run:solved',
  ],
  steps: [
    {
      id: 'power',
      ops: [
        block('rom', 'boot', 'SecureROM'),
        block('iboot', 'boot', 'iBoot'),
        ...chain('rom', 'iboot'),
      ],
      stage: [signal('rom', 'iboot')],
    },
    {
      id: 'bridge',
      ops: [
        block('aura', 'boot', 'Aura'),
        block('kernel', 'kernel', 'Linux kernel'),
        ...chain('iboot', 'aura', 'kernel'),
      ],
      stage: [highlight('aura', 'info')],
    },
    { id: 'papers', ops: [], stage: [signal('aura', 'kernel')] },
    {
      id: 'menu',
      ops: [
        block('uboot', 'boot', 'U-Boot'),
        block('grub', 'boot', 'GRUB'),
        block('systemd', 'user', 'systemd'),
        ...chain('aura', 'uboot', 'grub', 'kernel', 'systemd'),
      ],
      stage: [signal(...PATH)],
    },
    { id: 'handover', ops: [], stage: [signal('grub', 'kernel', 'systemd')] },
    {
      id: 'stuck',
      ops: [],
      stage: [],
      quiz: {
        id: 'stuck-at-grub',
        kind: 'PickDevice',
        candidates: ['iboot', 'aura', 'kernel', 'systemd'],
        answer: 'kernel',
      },
    },
    {
      id: 'where-stopped',
      ops: [
        bench('where-stopped', {
          files: [
            file(
              'reports.txt',
              `
# Which link did not do its job?

# 1. The Apple logo appears, then the screen
#    stays black. The Aura logo never shows up.
suspect: {{first}}

# 2. The Aura logo is there, U-Boot prints:
#    "EFI boot manager: Cannot load any image"
#    The menu never appears.
suspect: {{second}}

# 3. The menu worked, the kernel log runs by,
#    the disk is mounted. The last line:
#    "Kernel panic: No working init found"
suspect: {{third}}`,
            ),
          ],
          slots: { first: LINKS, second: LINKS, third: LINKS },
          outcomes: {
            'first-wrong': {
              when: { first: ['GRUB', 'Linux kernel', 'systemd'] },
              log: `
# report 1
! this link never got its turn`,
            },
            'second-wrong': {
              when: { second: ['Aura', 'Linux kernel', 'systemd'] },
              log: `
# report 1
+ Aura is reinstalled, its logo is back
# report 2
! still no menu`,
            },
            'third-wrong': {
              when: { third: ['Aura', 'GRUB', 'Linux kernel'] },
              log: `
# report 1
+ Aura is reinstalled, its logo is back
# report 2
+ GRUB is back on the disk, the menu works
# report 3
! this link has already done its job`,
            },
            solved: {
              passes: ['solved'],
              log: `
# report 1
+ Aura is reinstalled, its logo is back
# report 2
+ GRUB is back on the disk, the menu works
# report 3
+ systemd is reinstalled, the login window is there`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'where-stopped',
        palette: [],
        surfaces: ['bench:where-stopped'],
        goals: [{ id: 'solved', goal: Goal.Passes({ check: 'solved' }) }],
        solution: fillAndRun({
          first: 'Aura',
          second: 'GRUB',
          third: 'systemd',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('aura', 'ok')] },
  ],
})
