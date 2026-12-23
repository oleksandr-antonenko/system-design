import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Lock. Two change one number',
  summary: 'Why kernel code breaks once a week and how to prevent it.',
  preview: {
    alt: 'Diagram: a lock, two blocks reach for one glowing cell, a narrow gate lets one through while the other waits outside',
  },
  labels: {
    first: { name: 'Thread 0', note: 'on one core' },
    second: { name: 'Thread 1', note: 'on another core' },
    mutex: { name: 'mutex', note: 'lets one in at a time' },
    counter: { name: 'counter', note: 'a shared number in memory' },
    'slot:before': { name: 'What to do before touching the number?' },
    'slot:after': { name: 'What to do after?' },
    'run:lost': {
      name: 'Half of the additions are lost. The threads read the same old number and overwrote the work of each other.',
    },
    'run:stuck': {
      name: 'The door was locked and never opened. On the second round the thread waits for itself, and the others wait for it. This is a deadlock.',
    },
    'run:stranger': {
      name: 'You open a door you did not lock. There is no protection, and the mutex itself is damaged.',
    },
    'run:exact': { name: 'All two million are there.' },
  },
  steps: {
    one: {
      title: 'Plus one is three actions',
      body: `A number lies in memory, a [[counter|counter]]. Kernel code adds one to it. It looks like one action, but the processor does three:

- read the number from memory;
- add one;
- write it back.

While [[first|one thread]] works, all is well. A thread is a piece of work that the scheduler runs on its own.`,
    },
    two: {
      title: 'Now there are two',
      body: `The counter is 2. The [[first|first thread]] reads 2. At the same moment, on another processor core, the [[second|second one]] reads 2 as well.

Both add one, both write 3. We added twice, and the result is one short.

This is a **race condition**: the result depends on who was faster.`,
    },
    door: {
      title: 'A door with a lock',
      body: `The three actions have to go in a row with nobody in between. That is what a **lock** is for.

The most common kind is a [[mutex|mutex]]. Picture a room with one door:

- **mutex_lock(&lock)**: go in and lock;
- **mutex_unlock(&lock)**: unlock and leave.

Whoever comes second sleeps at the door until it opens.`,
    },
    forgotten: {
      title: 'If you forget to unlock',
      body: `A thread locked the door and left without unlocking. The next one lies down at the door and never wakes up. This is a **deadlock**.

Remember the letter D from the process lesson: that is what these sleepers look like. They cannot be killed, only a reboot helps.`,
    },
    fix: {
      title: 'Bring back the lost additions',
      body: `Two threads add a million each. Try it without protection first and look at the number.

The figures are real: we ran this module on kernel 7.3 in a virtual machine.`,
      more: {
        title: 'Why such bugs are hard to find',
        body: `Our module fails every time, because its threads do nothing but compete. In an ordinary driver two events meet once a week, and only for one user.

So the kernel has guards: **lockdep** looks for a wrong order of locks, **KCSAN** looks for races. They are switched on in a test build.`,
      },
    },
    'no-sleep': {
      title: 'When sleep is not allowed',
      body: `A [[mutex|mutex]] has a condition: if the door is taken, you fall asleep. An ordinary thread does not mind.

But some code is called by the kernel right at a signal from a device: a key was pressed, a packet arrived. The processor dropped other work for it. Such code has no place of its own in the queue of the scheduler, so it cannot fall asleep and wake up.

The interrupt lesson tells more about it.`,
    },
    'two-kinds': {
      title: 'Waiting without sleep',
      body: `Such code has another lock, the **spinlock**. If the door is taken, it does not fall asleep but spins there: “open? and now?”

Yes, this is the bad waiting from the scheduler lesson. Here it is justified: the door is taken for millionths of a second. Falling asleep and waking up would take longer.

Hence the rule: do a couple of short actions under a spinlock and leave at once.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Touch shared data only under a lock.
- Every lock needs an unlock, even if the function leaves early because of an error.
- Sleep is allowed: mutex. It is not: spinlock, and very briefly.`,
    },
  },
  annotations: {},
  quizzes: {
    interrupt: {
      question:
        'Code answers a signal from a device and changes shared data. How to protect it?',
      options: {
        mutex: 'mutex',
        spinlock: 'spinlock',
        none: 'No need, the code is short and fast enough',
      },
      explain:
        'Sleep is not allowed here, and a mutex may put you to sleep. That leaves the **spinlock**. Ordinary code that shares data with it uses spin_lock_irqsave: it also holds back the signals while the door is locked.',
      wrong: {
        mutex:
          'If the door is taken, a mutex puts you to sleep. That is forbidden here.',
        none: 'One billionth of a second is enough to spoil a number.',
      },
    },
  },
  tasks: {
    fix: {
      prompt: 'Get exactly 2000000.',
      goals: { exact: 'No addition is lost' },
      hints: [
        'Reading and writing must be behind the same door.',
        'If you lock, unlock, or the next round never starts.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'Two lines, and the bug is gone.',
    },
  },
} satisfies LessonTexts<typeof lesson>
