import {
  Goal,
  block,
  chain,
  highlight,
  inVm,
  kernel,
  lab,
  onHost,
  reportOutput,
  signal,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 24: виртуальная машина. Все команды выполнены на ядре 7.3 (aarch64,
// virtme-ng 1.42): первая сборка около 4 минут, загрузка около 3 секунд.

export default defineLesson(kernel, {
  slug: 'virtual-machine',
  labels: [
    'laptop',
    'qemu',
    'guest',
    'files',
    'cmd:install',
    'cmd:source',
    'cmd:build',
    'cmd:boot',
    'cmd:who',
    'run:missing',
    'run:own',
    'run:other',
  ],
  steps: [
    {
      id: 'sandbox',
      ops: [
        block('qemu', 'user', 'QEMU'),
        block('guest', 'user', 'Test kernel'),
        block('laptop', 'kernel', 'Your kernel'),
        block('files', 'hw', 'Your disk'),
        ...chain('guest', 'qemu', 'laptop', 'files'),
      ],
      stage: [highlight('guest', 'info')],
    },
    {
      id: 'copy',
      ops: [],
      stage: [signal('guest', 'qemu', 'laptop', 'files')],
      quiz: {
        id: 'deleted',
        kind: 'Choice',
        candidates: ['gone', 'safe', 'refused'],
        answer: 'safe',
      },
    },
    {
      id: 'boot',
      ops: [
        lab('boot', {
          commands: [
            onHost(
              'install',
              'sudo pacman -S --needed base-devel git bc cpio virtme-ng virtiofsd',
            ),
            onHost(
              'source',
              `mkdir -p ~/kernel-lab && cd ~/kernel-lab
git clone --depth 1 --branch v7.3 \\
  https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git`,
            ),
            onHost(
              'build',
              `cd ~/kernel-lab/linux
vng --build`,
            ),
            onHost('boot', 'vng'),
            inVm('who', 'uname -r'),
          ],
          outcomes: {
            missing: {
              has: ['not found'],
              sample: '/bin/sh: line 1: bc: command not found',
            },
            own: { has: ['-virtme'], passes: ['own'], sample: '7.3.0-virtme' },
            other: { sample: '7.3.0-1-ARCH' },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'boot',
        palette: [],
        surfaces: ['lab:boot'],
        goals: [{ id: 'own', goal: Goal.Reported({ check: 'own' }) }],
        solution: reportOutput('own'),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('guest', 'ok')] },
  ],
})
