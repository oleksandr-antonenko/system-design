import {
  Goal,
  block,
  chain,
  file,
  highlight,
  inVm,
  kernel,
  lab,
  onHost,
  reportOutput,
  signal,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 27: правка самого ядра. Проверено: повторная сборка 15 секунд,
// строка появляется в журнале второй.

export default defineLesson(kernel, {
  slug: 'own-kernel',
  labels: [
    'main',
    'image',
    'log',
    'cmd:branch',
    'cmd:build',
    'cmd:look',
    'run:compile',
    'run:mine',
    'run:old',
  ],
  steps: [
    {
      id: 'inside',
      ops: [
        block('main', 'user', 'init/main.c'),
        block('image', 'kernel', 'Image'),
        block('log', 'kernel', 'Kernel log'),
        ...chain('main', 'image', 'log'),
      ],
      stage: [signal('main', 'image', 'log')],
    },
    {
      id: 'edit',
      ops: [
        lab('kernel', {
          files: [
            file(
              'init/main.c',
              `
void start_kernel(void)
{
        ...
        pr_notice("%s", linux_banner);
        /* your line goes here */
        setup_arch(&command_line);`,
            ),
          ],
          commands: [
            onHost(
              'branch',
              `cd ~/kernel-lab/linux
git switch -c my-first
grep -n linux_banner init/main.c`,
            ),
            onHost('build', 'vng --build && vng'),
            inVm('look', 'dmesg | grep -A2 "Linux version"'),
          ],
          outcomes: {
            compile: {
              has: ['error:'],
              sample:
                'init/main.c:1009:9: error: implicit declaration of function',
            },
            mine: {
              has: ['hello from my own kernel'],
              passes: ['mine'],
              sample: `
[    0.000000] Linux version 7.3.0-virtme (gcc (GCC) 16.1.1) #2 SMP PREEMPT
[    0.000000] hello from my own kernel
[    0.000000] KASLR enabled`,
            },
            old: {
              sample: `
[    0.000000] Linux version 7.3.0-virtme (gcc (GCC) 16.1.1) #1 SMP PREEMPT
[    0.000000] KASLR enabled`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'edit',
        palette: [],
        surfaces: ['lab:kernel'],
        goals: [{ id: 'mine', goal: Goal.Reported({ check: 'mine' }) }],
        solution: reportOutput('mine'),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('image', 'ok')] },
  ],
})
