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

// Урок 13: первый модуль. Код решения и две ошибки (printf, нет лицензии)
// собраны с заголовками ядра 7.3; тексты ошибок — из настоящей сборки.

export default defineLesson(kernel, {
  slug: 'kernel-module',
  labels: [
    'insmod',
    'loader',
    'module',
    'log',
    'slot:print',
    'slot:result',
    'slot:license',
    'run:no-printf',
    'run:no-license',
    'run:refused',
    'run:tainted',
    'run:loaded',
  ],
  steps: [
    {
      id: 'lego',
      ops: [
        block('insmod', 'user', 'insmod'),
        block('loader', 'kernel', 'Module loader'),
        block('log', 'kernel', 'Kernel log'),
        block('module', 'driver', 'hello.ko'),
        ...chain('insmod', 'loader', 'module', 'log'),
      ],
      stage: [highlight('module', 'info')],
    },
    {
      id: 'life',
      ops: [],
      stage: [signal('insmod', 'loader', 'module', 'log')],
    },
    { id: 'log', ops: [], stage: [signal('module', 'log')] },
    { id: 'answer', ops: [], stage: [signal('loader', 'module')] },
    {
      id: 'danger',
      ops: [],
      stage: [highlight('module', 'warn')],
      quiz: {
        id: 'null-in-kernel',
        kind: 'Choice',
        candidates: ['module-only', 'whole-system', 'nothing'],
        answer: 'whole-system',
      },
    },
    { id: 'license', ops: [], stage: [highlight('module', 'info')] },
    {
      id: 'hello',
      ops: [
        bench('hello', {
          files: [
            file(
              'hello.c',
              `
#include <linux/module.h>

static int __init hello_init(void)
{
    {{print}}("hello: I am in the kernel\\n");
    return {{result}};
}

static void __exit hello_exit(void)
{
    pr_info("hello: goodbye\\n");
}

module_init(hello_init);
module_exit(hello_exit);
MODULE_DESCRIPTION("My first module");
{{license}}`,
            ),
          ],
          slots: {
            print: ['printf', 'pr_info'],
            result: ['0', '-ENODEV'],
            license: [
              '/* no license */',
              'MODULE_LICENSE("MIT");',
              'MODULE_LICENSE("GPL");',
            ],
          },
          outcomes: {
            'no-printf': {
              when: { print: 'printf' },
              log: `
$ make
! hello.c:5: error: call to undeclared library function 'printf'
! make: *** [hello.o] Error 1`,
            },
            'no-license': {
              when: { license: '/* no license */' },
              log: `
$ make
! ERROR: modpost: hello.ko: missing MODULE_LICENSE()`,
            },
            refused: {
              when: { result: '-ENODEV' },
              passes: ['builds'],
              log: `
$ make
$ insmod hello.ko
! insmod: ERROR: could not insert module hello.ko: No such device
$ dmesg
hello: I am in the kernel`,
            },
            tainted: {
              when: { license: 'MODULE_LICENSE("MIT");' },
              passes: ['builds'],
              log: `
$ make
$ insmod hello.ko
$ dmesg
! hello: module license 'MIT' taints kernel.
hello: I am in the kernel`,
            },
            loaded: {
              passes: ['builds', 'loads'],
              log: `
$ make
$ insmod hello.ko
$ dmesg
+ hello: I am in the kernel
$ rmmod hello
+ hello: goodbye`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'hello',
        palette: [],
        surfaces: ['bench:hello'],
        goals: [
          { id: 'builds', goal: Goal.Passes({ check: 'builds' }) },
          { id: 'loads', goal: Goal.Passes({ check: 'loads' }) },
        ],
        solution: fillAndRun({
          print: 'pr_info',
          result: '0',
          license: 'MODULE_LICENSE("GPL");',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('module', 'ok')] },
  ],
})
