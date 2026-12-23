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

// Урок 26: настоящий oops. Модуль и выводы проверены в машине урока 24:
// запись по смещению 4 от пустого указателя, строка 13.

export default defineLesson(kernel, {
  slug: 'own-crash',
  labels: [
    'code',
    'crash',
    'report',
    'cmd:make',
    'cmd:boot',
    'cmd:load',
    'cmd:line',
    'cmd:rebuild',
    'cmd:again',
    'run:build-error',
    'run:crashed',
    'run:no-crash',
    'run:size',
    'run:no-debug',
    'run:found',
    'run:no-line',
    'run:still',
    'run:fixed',
    'run:not-yet',
  ],
  steps: [
    {
      id: 'on-purpose',
      ops: [
        block('code', 'user', 'crash.c'),
        block('crash', 'kernel', 'Oops'),
        block('report', 'user', 'dmesg'),
        ...chain('code', 'crash', 'report'),
      ],
      stage: [highlight('crash', 'bad')],
    },
    {
      id: 'break',
      ops: [
        lab('break', {
          files: [
            file(
              'crash.c',
              `
#include <linux/module.h>

struct light {
        int id;
        int level;
};

static struct light *light;

static int __init crash_init(void)
{
        pr_info("crash: setting the level\\n");
        light->level = 5;
        pr_info("crash: level is %d\\n", light->level);
        return 0;
}

static void __exit crash_exit(void)
{
        pr_info("crash: bye\\n");
}

module_init(crash_init);
module_exit(crash_exit);
MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("A module with a bug");`,
            ),
            file(
              'Makefile',
              `
obj-m := crash.o
ccflags-y := -g`,
            ),
          ],
          commands: [
            onHost(
              'make',
              `cd ~/kernel-lab/crash
make -C ~/kernel-lab/linux M=$PWD modules`,
            ),
            onHost('boot', 'cd ~/kernel-lab/linux && vng'),
            inVm(
              'load',
              `cd ../crash
insmod crash.ko
dmesg | tail -50 | grep -E "Unable|BUG|pc :|RIP"`,
            ),
          ],
          outcomes: {
            'build-error': {
              has: ['error:'],
              sample: 'crash.c:13:9: error: expected declaration',
            },
            crashed: {
              has: ['NULL pointer dereference', 'crash_init+'],
              passes: ['crashed'],
              sample: `
[    0.530935] Unable to handle kernel NULL pointer dereference at virtual address 0000000000000004
[    0.548400] pc : crash_init+0x20/0xfdc [crash]`,
            },
            'no-crash': {
              sample: 'insmod: ERROR: could not load module crash.ko',
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'break',
        palette: [],
        surfaces: ['lab:break'],
        goals: [{ id: 'crashed', goal: Goal.Reported({ check: 'crashed' }) }],
        solution: reportOutput('crashed'),
      },
    },
    {
      id: 'address',
      ops: [],
      stage: [signal('code', 'crash', 'report')],
      quiz: {
        id: 'why-four',
        kind: 'Choice',
        candidates: ['line', 'field', 'code'],
        answer: 'field',
      },
    },
    {
      id: 'find',
      ops: [
        lab('find', {
          commands: [
            onHost(
              'line',
              `cd ~/kernel-lab/linux
./scripts/faddr2line ../crash/crash.ko crash_init+0x20`,
            ),
          ],
          outcomes: {
            size: {
              has: ['size mismatch'],
              sample: `
skipping crash_init address at 0x20 due to size mismatch (0xfdc != 0x40)
no match for crash_init+0x20/0xfdc`,
            },
            'no-debug': { has: ['??:'], sample: 'crash_init at ??:?' },
            found: {
              has: ['crash.c:13'],
              passes: ['found'],
              sample: `
crash_init+0x20/0x40:
crash_init at /home/you/kernel-lab/crash/crash.c:13`,
            },
            'no-line': { sample: 'crash_init+0x20' },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'find',
        palette: [],
        surfaces: ['lab:find'],
        goals: [{ id: 'found', goal: Goal.Reported({ check: 'found' }) }],
        solution: reportOutput('found'),
      },
    },
    {
      id: 'fix',
      ops: [
        lab('fix', {
          commands: [
            onHost(
              'rebuild',
              `cd ~/kernel-lab/crash
make -C ~/kernel-lab/linux M=$PWD modules
cd ~/kernel-lab/linux && vng`,
            ),
            inVm(
              'again',
              `cd ../crash
insmod crash.ko
dmesg | tail -50 | grep -E "Unable|BUG|crash:"`,
            ),
          ],
          outcomes: {
            still: {
              has: ['NULL pointer dereference'],
              sample: `
[    0.456334] crash: setting the level
[    0.530935] Unable to handle kernel NULL pointer dereference at virtual address 0000000000000004`,
            },
            fixed: {
              has: ['crash: level is 5'],
              passes: ['fixed'],
              sample: `
[    0.456334] crash: setting the level
[    0.456334] crash: level is 5`,
            },
            'not-yet': { sample: 'crash.c:9:15: error: conflicting types' },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'fix',
        palette: [],
        surfaces: ['lab:fix'],
        goals: [{ id: 'fixed', goal: Goal.Reported({ check: 'fixed' }) }],
        solution: reportOutput('fixed'),
      },
    },
    { id: 'summary', ops: [], stage: [signal('code', 'crash', 'report')] },
  ],
})
