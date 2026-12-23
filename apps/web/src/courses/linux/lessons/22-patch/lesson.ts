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

// Урок 22: патч в ядро по Documentation/process/submitting-patches.rst и
// coding-assistants; правила Aurora — github.com/aurora-silicon/agent-guidelines.

const WHY =
  'If the clock is late, probe returns 0 and the light\nnever appears. Return the error, so the kernel retries.'

export default defineLesson(kernel, {
  slug: 'patch',
  labels: [
    'layer:user',
    'layer:kernel',
    'you',
    'list',
    'maintainer',
    'subsystem',
    'mainline',
    'slot:subject',
    'slot:body',
    'slot:sign',
    'slot:to',
    'run:lost',
    'run:vague',
    'run:unsigned',
    'run:no-why',
    'run:applied',
  ],
  steps: [
    {
      id: 'by-mail',
      ops: [
        block('you', 'user', 'Your patch'),
        block('list', 'user', 'Mailing list'),
        ...chain('you', 'list'),
      ],
      stage: [signal('you', 'list')],
    },
    {
      id: 'people',
      ops: [
        block('maintainer', 'kernel', 'Maintainer'),
        block('subsystem', 'kernel', 'Subsystem tree'),
        block('mainline', 'kernel', 'mainline'),
        ...chain('list', 'maintainer', 'subsystem', 'mainline'),
      ],
      stage: [signal('you', 'list', 'maintainer', 'subsystem', 'mainline')],
    },
    { id: 'aurora', ops: [], stage: [highlight('you', 'info')] },
    {
      id: 'review',
      ops: [],
      stage: [highlight('list', 'info')],
      quiz: {
        id: 'got-remarks',
        kind: 'Choice',
        candidates: ['give-up', 'version-two', 'argue'],
        answer: 'version-two',
      },
    },
    { id: 'tools', ops: [], stage: [signal('you', 'list')] },
    {
      id: 'send',
      ops: [
        bench('patch', {
          files: [
            file(
              '0001.patch',
              `
Subject: [PATCH] {{subject}}

{{body}}

{{sign}}
---
 drivers/pwm/pwm-light.c | 2 +-`,
            ),
            file('send.sh', `git send-email --to="{{to}}" 0001.patch`),
          ],
          slots: {
            subject: ['fix bug', 'pwm: light: return the clock error'],
            body: ['Change 0 to dev_err_probe().', WHY],
            sign: ['Thanks!', 'Signed-off-by: Your Name <you@example.org>'],
            to: ['torvalds@...', '$(get_maintainer.pl 0001.patch)'],
          },
          outcomes: {
            unsigned: {
              when: { sign: 'Thanks!' },
              log: `
$ ./scripts/checkpatch.pl 0001.patch
! ERROR: Missing Signed-off-by: line(s)`,
            },
            lost: {
              when: { to: 'torvalds@...' },
              passes: ['clean'],
              log: `
$ ./scripts/checkpatch.pl 0001.patch
+ 0 errors, 0 warnings
$ ./send.sh
# two months later
! (no answer)`,
            },
            vague: {
              when: { subject: 'fix bug' },
              passes: ['clean'],
              log: `
$ ./scripts/checkpatch.pl 0001.patch
+ 0 errors, 0 warnings
$ ./send.sh
! maintainer: which driver and which bug? Please fix the subject`,
            },
            'no-why': {
              when: { body: 'Change 0 to dev_err_probe().' },
              passes: ['clean'],
              log: `
$ ./scripts/checkpatch.pl 0001.patch
+ 0 errors, 0 warnings
$ ./send.sh
! maintainer: I can see what you changed. Why?`,
            },
            applied: {
              passes: ['clean', 'applied'],
              log: `
$ ./scripts/checkpatch.pl 0001.patch
+ 0 errors, 0 warnings
$ ./send.sh
+ maintainer: Applied, thanks!`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'send',
        palette: [],
        surfaces: ['bench:patch'],
        goals: [
          { id: 'clean', goal: Goal.Passes({ check: 'clean' }) },
          { id: 'applied', goal: Goal.Passes({ check: 'applied' }) },
        ],
        solution: fillAndRun({
          subject: 'pwm: light: return the clock error',
          body: WHY,
          sign: 'Signed-off-by: Your Name <you@example.org>',
          to: '$(get_maintainer.pl 0001.patch)',
        }),
      },
    },
    { id: 'ai', ops: [], stage: [highlight('you', 'warn')] },
    {
      id: 'summary',
      ops: [],
      stage: [signal('you', 'list', 'maintainer', 'subsystem', 'mainline')],
    },
  ],
})
