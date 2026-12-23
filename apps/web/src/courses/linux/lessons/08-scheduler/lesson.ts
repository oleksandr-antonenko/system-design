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

// Урок 8: планировщик. Доли 98 и 1 процент измерены: два бесконечных цикла на
// одном ядре процессора, nice 0 и nice 19 (веса 1024 и 15).

const SPIN = 'while (!READ_ONCE(ready)) ;'
const WAIT = 'wait_event(queue, ready);'

export default defineLesson(kernel, {
  slug: 'scheduler',
  labels: [
    'video',
    'build',
    'sched',
    'cpu',
    'slot:build',
    'slot:wait',
    'run:stutter',
    'run:hot',
    'run:smooth',
  ],
  steps: [
    {
      id: 'queue',
      ops: [
        block('video', 'user', 'Video player'),
        block('build', 'user', 'Kernel build'),
        block('sched', 'kernel', 'Scheduler'),
        block('cpu', 'hw', 'CPU core'),
        ...chain('video', 'sched', 'cpu'),
        ...chain('build', 'sched'),
      ],
      stage: [signal('video', 'sched', 'cpu')],
    },
    { id: 'turns', ops: [], stage: [highlight('sched', 'info')] },
    { id: 'nice', ops: [], stage: [highlight('build', 'info')] },
    { id: 'proof', ops: [], stage: [signal('build', 'sched', 'cpu')] },
    {
      id: 'sleep',
      ops: [],
      stage: [highlight('cpu', 'warn')],
      quiz: {
        id: 'load',
        kind: 'Choice',
        candidates: ['broken', 'sleeping', 'hidden'],
        answer: 'sleeping',
      },
    },
    { id: 'spin', ops: [], stage: [highlight('cpu', 'bad')] },
    { id: 'wait', ops: [], stage: [highlight('sched', 'ok')] },
    {
      id: 'tune',
      ops: [
        bench('sched', {
          files: [
            file(
              'build.sh',
              `
# a video is playing while the kernel builds
{{build}}`,
            ),
            file(
              'camera.c',
              `
/* wait until the camera has a frame */
static void wait_for_frame(void)
{
        {{wait}}
}`,
            ),
          ],
          slots: {
            build: ['make -j18', 'nice -n 19 make -j18'],
            wait: [SPIN, WAIT],
          },
          outcomes: {
            hot: {
              when: { wait: SPIN },
              log: `
$ top
! camera   100% CPU   (no frame yet)
# the fans are loud, the battery is going down`,
            },
            stutter: {
              when: { build: 'make -j18' },
              passes: ['cool'],
              log: `
$ top
+ camera     0% CPU
! player: late, 41 frames dropped`,
            },
            smooth: {
              passes: ['cool', 'smooth'],
              log: `
$ top
+ camera     0% CPU
+ player: 0 frames dropped
+ build: running on the time that is left`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'tune',
        palette: [],
        surfaces: ['bench:sched'],
        goals: [
          { id: 'cool', goal: Goal.Passes({ check: 'cool' }) },
          { id: 'smooth', goal: Goal.Passes({ check: 'smooth' }) },
        ],
        solution: fillAndRun({ build: 'nice -n 19 make -j18', wait: WAIT }),
      },
    },
    { id: 'summary', ops: [], stage: [signal('video', 'sched', 'cpu')] },
  ],
})
