import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Scheduler. Whose turn is it',
  summary: 'How hundreds of processes share a few processor cores.',
  preview: {
    alt: 'Diagram: a scheduler, blocks queue for the processor, one works and glows and then returns to the end of the queue',
  },
  labels: {
    video: { name: 'Video player', note: 'works a little at a time' },
    build: { name: 'Kernel build', note: 'takes all it can get' },
    sched: { name: 'Scheduler', note: 'picks the next one' },
    cpu: { name: 'CPU core', note: 'does one thing' },
    'slot:build': { name: 'How to start the build?' },
    'slot:wait': { name: 'How to wait for a frame?' },
    'run:stutter': {
      name: 'The build and the video compete as equals. The build can wait, the video cannot: give the build a smaller share.',
    },
    'run:hot': {
      name: 'The code asks “ready?” without a pause and takes a whole core. Waiting should be done asleep.',
    },
    'run:smooth': {
      name: 'The video is smooth, and the build takes what is left.',
    },
  },
  steps: {
    queue: {
      title: 'Few workers, many jobs',
      body: `A laptop has hundreds of processes. It has far fewer processor cores: eight to eighteen.

[[cpu|One core]] runs one process at any moment. The second one stands and waits. Yet the video plays, the music sounds, the mail arrives. How?`,
    },
    turns: {
      title: 'Everybody works a little',
      body: `The kernel lets the [[video|video]] work for a few thousandths of a second, stops it and lets the [[build|build]] in. Then the video again. The switches are too fast for the eye.

The [[sched|scheduler]] decides who is next. It remembers how much time each one got and picks the one that received less than its share.`,
    },
    nice: {
      title: 'Somebody can give way',
      body: `Equal is not always good. If the video is late for a moment, the picture jerks. The build does not care whether it ends at 14:05 or 14:06.

A process can have a politeness, a number called **nice** from -20 to 19. The larger it is, the less time the process asks for. The usual value is 0.

The command **nice -n 19 make** starts the most polite build.`,
    },
    proof: {
      title: 'Let us check',
      body: `We ran two identical loops on one processor core. The first had nice 0, the second nice 19.

The first got **97 %** of the time, the second **1 %**.

If the first one stops, the second gets everything. A polite process gives way only when there is somebody to give way to.`,
    },
    sleep: {
      title: 'Sleepers do not queue',
      body: `A process that waits for a key or for data from the network does not need the processor. It falls asleep and leaves the queue for the [[cpu|core]].

That is why hundreds of processes do not disturb each other. On our laptop three out of seven hundred were running.`,
    },
    spin: {
      title: 'Bad waiting',
      body: `A driver often waits too. For example, the camera has not sent a frame yet. The simplest code asks without a pause:

**while (!READ_ONCE(ready)) ;**

In plain words: “while it is not ready, ask again”. READ_ONCE says to read the value from memory anew each time.

There is no frame and no useful work, but the [[cpu|core]] is 100 % busy. The laptop heats up.`,
    },
    wait: {
      title: 'Good waiting',
      body: `The kernel has a ready way to wait asleep:

**wait_event(queue, ready);**

In plain words: “I sleep in the queue until ready becomes true”. The process does not use the processor.

When the frame arrives, another part of the driver sets ready and calls wake_up. The kernel wakes the sleeper, and it goes on from the next line.`,
    },
    tune: {
      title: 'Save the video',
      body: `A kernel is building, a video is playing, and the camera driver waits for a frame. Set up both files.

The example is a training one, but the function wait_event is real.`,
    },
    summary: {
      title: 'What to remember',
      body: `- The scheduler shares the time, and nice changes the shares.
- Wait asleep. An empty loop heats the processor.
- The laptop is hot for no reason? Start top: somebody is awake.`,
    },
  },
  annotations: {},
  quizzes: {
    load: {
      question:
        'There are 700 processes, and the processor is almost free. Why?',
      options: {
        broken: 'They hang',
        sleeping: 'Almost all sleep and wait for events',
        hidden: 'The command top does not tell the truth',
      },
      explain:
        'Sleep is the **normal** state of a process. A browser waits for a click, a terminal waits for a key. Only those with something to do are running.',
      wrong: {
        broken: 'A hanging process is usually fully busy or stands in state D.',
        hidden: 'top is right: a sleeping process does not use the processor.',
      },
    },
  },
  tasks: {
    tune: {
      prompt: 'Make the video smooth and keep the laptop cool.',
      goals: {
        cool: 'The camera driver does not waste the processor',
        smooth: 'The video drops no frames',
      },
      hints: [
        'Which one can wait: the video or the build?',
        'Wait for the frame so that the kernel wakes you up.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'One polite start, one calm sleep.',
    },
  },
} satisfies LessonTexts<typeof lesson>
