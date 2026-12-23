import {
  Goal,
  block,
  chain,
  highlight,
  kernel,
  lab,
  onHost,
  reportOutput,
  signal,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 28: патч из правки урока 27. Выводы checkpatch.pl настоящие.

export default defineLesson(kernel, {
  slug: 'own-patch',
  labels: [
    'change',
    'commit',
    'patch',
    'check',
    'cmd:name',
    'cmd:commit',
    'cmd:format',
    'cmd:check',
    'run:unsigned',
    'run:no-why',
    'run:warnings',
    'run:clean',
    'run:unknown',
  ],
  steps: [
    {
      id: 'from-change',
      ops: [
        block('change', 'user', 'init/main.c'),
        block('commit', 'user', 'git commit'),
        block('patch', 'kernel', '0001.patch'),
        block('check', 'kernel', 'checkpatch.pl'),
        ...chain('change', 'commit', 'patch', 'check'),
      ],
      stage: [signal('change', 'commit', 'patch', 'check')],
    },
    {
      id: 'make',
      ops: [
        lab('patch', {
          commands: [
            onHost(
              'name',
              `cd ~/kernel-lab/linux
git config user.name
git config user.email`,
            ),
            onHost('commit', 'git commit -a -s'),
            onHost('format', 'git format-patch -1 -o ..'),
            onHost('check', './scripts/checkpatch.pl ../0001-*.patch'),
          ],
          outcomes: {
            unsigned: {
              has: ['Missing Signed-off-by'],
              sample: `
WARNING: Missing commit description - Add an appropriate one
ERROR: Missing Signed-off-by: line(s)
total: 1 errors, 1 warnings, 7 lines checked`,
            },
            'no-why': {
              has: ['Missing commit description'],
              sample: `
WARNING: Missing commit description - Add an appropriate one
total: 0 errors, 1 warnings, 7 lines checked`,
            },
            clean: {
              has: ['total: 0 errors, 0 warnings'],
              passes: ['clean'],
              sample: `
total: 0 errors, 0 warnings, 7 lines checked

../0001-init-greet-from-my-own-kernel.patch has no obvious style problems and is ready for submission.`,
            },
            warnings: {
              has: ['lines checked'],
              sample: `
ERROR: code indent should use tabs where possible
total: 1 errors, 0 warnings, 7 lines checked`,
            },
            unknown: { sample: 'fatal: not a git repository' },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'make',
        palette: [],
        surfaces: ['lab:patch'],
        goals: [{ id: 'clean', goal: Goal.Reported({ check: 'clean' }) }],
        solution: reportOutput('clean'),
      },
    },
    { id: 'next', ops: [], stage: [highlight('patch', 'ok')] },
  ],
})
