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

// Урок 11: блокировка. Модуль запускали в машине на ядре 7.3 с четырьмя
// процессорами: без mutex 1008623 из 2000000, с mutex ровно 2000000, с
// забытым unlock потоки навсегда в состоянии D.

const NOTHING = '/* nothing */'
const LOCK = 'mutex_lock(&lock);'
const UNLOCK = 'mutex_unlock(&lock);'

export default defineLesson(kernel, {
  slug: 'lock',
  labels: [
    'first',
    'second',
    'mutex',
    'counter',
    'slot:before',
    'slot:after',
    'run:lost',
    'run:stuck',
    'run:stranger',
    'run:exact',
  ],
  steps: [
    {
      id: 'one',
      ops: [
        block('first', 'kernel', 'Thread 0'),
        block('counter', 'hw', 'counter'),
        ...chain('first', 'counter'),
      ],
      stage: [signal('counter', 'first')],
    },
    {
      id: 'two',
      ops: [
        block('second', 'kernel', 'Thread 1'),
        ...chain('second', 'counter'),
      ],
      stage: [highlight('counter', 'bad')],
    },
    {
      id: 'door',
      ops: [
        block('mutex', 'kernel', 'mutex'),
        ...chain('first', 'mutex', 'counter'),
        ...chain('second', 'mutex'),
      ],
      stage: [signal('first', 'mutex', 'counter')],
    },
    { id: 'forgotten', ops: [], stage: [highlight('mutex', 'warn')] },
    {
      id: 'fix',
      ops: [
        bench('race', {
          files: [
            file(
              'race.c',
              `
/* two threads run this at the same time */
static int worker(void *arg)
{
        int i, value;

        for (i = 0; i < 1000000; i++) {
                {{before}}
                value = READ_ONCE(counter);
                WRITE_ONCE(counter, value + 1);
                {{after}}
        }
        return 0;
}`,
            ),
          ],
          slots: {
            before: [NOTHING, LOCK],
            after: [NOTHING, UNLOCK],
          },
          outcomes: {
            exact: {
              when: { before: LOCK, after: UNLOCK },
              passes: ['exact'],
              log: `
$ insmod race.ko
$ dmesg | grep race:
+ race: 2000000 of 2000000`,
            },
            stuck: {
              when: { before: LOCK },
              log: `
$ insmod race.ko
# (no answer)
$ ps -eo stat,comm | grep race
! D    race/0
! D    race/1`,
            },
            stranger: {
              when: { after: UNLOCK },
              log: `
$ insmod race.ko
# unlock without lock: no protection, and the mutex is damaged`,
            },
            lost: {
              log: `
$ insmod race.ko
$ dmesg | grep race:
! race: 1008623 of 2000000`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'fix',
        palette: [],
        surfaces: ['bench:race'],
        goals: [{ id: 'exact', goal: Goal.Passes({ check: 'exact' }) }],
        solution: fillAndRun({ before: LOCK, after: UNLOCK }),
      },
    },
    { id: 'no-sleep', ops: [], stage: [highlight('first', 'warn')] },
    {
      id: 'two-kinds',
      ops: [],
      stage: [highlight('mutex', 'info')],
      quiz: {
        id: 'interrupt',
        kind: 'Choice',
        candidates: ['mutex', 'spinlock', 'none'],
        answer: 'spinlock',
      },
    },
    { id: 'summary', ops: [], stage: [signal('second', 'mutex', 'counter')] },
  ],
})
