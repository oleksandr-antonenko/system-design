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

// Урок 17: прерывания. Датчик крышки учебный: в настоящем MacBook о крышке
// сообщает контроллер SMC. Код собран с заголовками ядра 7.3.

const ACK = 'writel(LID_ACK, lid->base + LID_STATUS)'

export default defineLesson(kernel, {
  slug: 'interrupt',
  labels: [
    'lid',
    'aic',
    'handler',
    'thread',
    'desktop',
    'slot:first',
    'slot:result',
    'slot:pause',
    'run:sleeping',
    'run:nobody',
    'run:no-thread',
    'run:burning',
    'run:closed',
  ],
  steps: [
    {
      id: 'polling',
      ops: [
        block('handler', 'driver', 'lid_irq()'),
        block('lid', 'hw', 'Lid sensor'),
        ...chain('handler', 'lid'),
      ],
      stage: [highlight('handler', 'warn')],
    },
    {
      id: 'doorbell',
      ops: [
        block('aic', 'hw', 'Interrupt controller'),
        ...chain('lid', 'aic', 'handler'),
      ],
      stage: [signal('lid', 'aic', 'handler')],
    },
    { id: 'ack', ops: [], stage: [signal('handler', 'lid')] },
    {
      id: 'two-halves',
      ops: [
        block('desktop', 'user', 'GNOME'),
        block('thread', 'driver', 'lid_thread()'),
        ...chain('handler', 'thread', 'desktop'),
      ],
      stage: [signal('lid', 'aic', 'handler', 'thread', 'desktop')],
      quiz: {
        id: 'who-may-sleep',
        kind: 'PickDevice',
        candidates: ['aic', 'handler', 'thread'],
        answer: 'thread',
      },
    },
    { id: 'replies', ops: [], stage: [signal('aic', 'handler', 'thread')] },
    { id: 'pause', ops: [], stage: [highlight('thread', 'info')] },
    {
      id: 'write-handler',
      ops: [
        bench('irq', {
          files: [
            file(
              'lid.c',
              `
static irqreturn_t lid_irq(int irq, void *data)
{
    struct lid *lid = data;

    {{first}};
    return {{result}};
}

static irqreturn_t lid_thread(int irq, void *data)
{
    struct lid *lid = data;

    {{pause}};  /* let the contact settle */
    input_report_switch(lid->input, SW_LID, lid_is_closed(lid));
    input_sync(lid->input);
    return IRQ_HANDLED;
}`,
            ),
          ],
          slots: {
            first: ['msleep(20)', ACK],
            result: ['IRQ_NONE', 'IRQ_HANDLED', 'IRQ_WAKE_THREAD'],
            pause: ['mdelay(20)', 'msleep(20)'],
          },
          outcomes: {
            sleeping: {
              when: { first: 'msleep(20)' },
              log: `
$ close the lid
! BUG: scheduling while atomic: swapper/0/0/0x00010002`,
            },
            nobody: {
              when: { result: 'IRQ_NONE' },
              log: `
# after 100 000 unanswered calls
! irq 57: nobody cared (try booting with the "irqpoll" option)
! Disabling IRQ #57`,
            },
            'no-thread': {
              when: { result: 'IRQ_HANDLED' },
              log: `
$ close the lid
$ grep lid /proc/interrupts
57:  1  lid
! evtest: no events`,
            },
            burning: {
              when: { pause: 'mdelay(20)' },
              passes: ['event'],
              log: `
$ close the lid
+ evtest: SW_LID value 1
$ top
! 20 ms of a full processor core spent on waiting`,
            },
            closed: {
              passes: ['event', 'polite'],
              log: `
$ close the lid
+ evtest: SW_LID value 1
+ systemd-logind: Lid closed. Suspending...`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'write-handler',
        palette: [],
        surfaces: ['bench:irq'],
        goals: [
          { id: 'event', goal: Goal.Passes({ check: 'event' }) },
          { id: 'polite', goal: Goal.Passes({ check: 'polite' }) },
        ],
        solution: fillAndRun({
          first: ACK,
          result: 'IRQ_WAKE_THREAD',
          pause: 'msleep(20)',
        }),
      },
    },
    {
      id: 'summary',
      ops: [],
      stage: [signal('lid', 'aic', 'handler', 'thread', 'desktop')],
    },
  ],
})
