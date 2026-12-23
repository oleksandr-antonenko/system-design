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

// Урок 25: первый модуль без пропусков и вариантов. Выводы — настоящие,
// сборка с ядром 7.3 из урока 24.

export default defineLesson(kernel, {
  slug: 'own-module',
  labels: [
    'source',
    'object',
    'kernel',
    'cmd:folder',
    'cmd:make',
    'cmd:boot',
    'cmd:load',
    'run:no-license',
    'run:compile',
    'run:loaded',
    'run:silent-exit',
    'run:unknown',
  ],
  steps: [
    {
      id: 'blank',
      ops: [
        block('source', 'user', 'first.c'),
        block('object', 'user', 'first.ko'),
        block('kernel', 'kernel', 'Test kernel'),
        ...chain('source', 'object', 'kernel'),
      ],
      stage: [signal('source', 'object', 'kernel')],
    },
    {
      id: 'write',
      ops: [
        lab('first', {
          files: [
            file(
              'first.c',
              `
#include <linux/module.h>

/* 1. A function that runs on load:
      prints "first: hello" and returns 0 */

/* 2. A function that runs on unload:
      prints "first: bye" */

/* 3. module_init(...) and module_exit(...) */

/* 4. MODULE_LICENSE("GPL") and MODULE_DESCRIPTION("...") */`,
            ),
            file('Makefile', 'obj-m := first.o'),
          ],
          commands: [
            onHost(
              'folder',
              'mkdir -p ~/kernel-lab/first && cd ~/kernel-lab/first',
            ),
            onHost('make', 'make -C ~/kernel-lab/linux M=$PWD modules'),
            onHost('boot', 'cd ~/kernel-lab/linux && vng'),
            inVm(
              'load',
              `cd ../first
insmod first.ko
rmmod first
dmesg | grep first`,
            ),
          ],
          outcomes: {
            'no-license': {
              has: ['missing MODULE_LICENSE'],
              sample: `
  MODPOST Module.symvers
ERROR: modpost: first.ko: missing MODULE_LICENSE()`,
            },
            compile: {
              has: ['error:'],
              sample: `
first.c: In function ‘first_init’:
first.c:6:17: error: expected ‘;’ before ‘}’ token`,
            },
            loaded: {
              has: ['first: hello', 'first: bye'],
              passes: ['loaded'],
              sample: `
[    0.506066] first: loading out-of-tree module taints kernel.
[    0.506490] first: hello
[    0.508757] first: bye`,
            },
            'silent-exit': {
              has: ['first: hello'],
              sample: '[    0.506490] first: hello',
            },
            unknown: {
              sample: 'rmmod: ERROR: Module first is not currently loaded',
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'write',
        palette: [],
        surfaces: ['lab:first'],
        goals: [{ id: 'loaded', goal: Goal.Reported({ check: 'loaded' }) }],
        solution: reportOutput('loaded'),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('object', 'ok')] },
  ],
})
