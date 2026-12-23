import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Kernel release. Why new kernels come out',
  summary:
    'The release rhythm, the branches and why Aurora Silicon keeps its own tree.',
  preview: {
    alt: 'Diagram: a kernel release, changes flow into the main tree, stable and long-term branches lead from it to the computers',
  },
  labels: {
    'layer:user': { name: 'Development' },
    'layer:kernel': { name: 'Releases' },
    'layer:hw': { name: 'Users' },
    you: { name: 'Your patch', note: 'your change' },
    aurora: { name: 'linux-aurora', note: 'the tree for MacBooks' },
    subsystem: { name: 'Subsystem tree', note: 'one topic' },
    mainline: { name: 'mainline 7.4', note: 'the main tree' },
    stable: { name: 'stable 7.3', note: 'fixes only' },
    longterm: { name: 'longterm 6.18', note: 'fixes for years' },
    'slot:server': { name: 'What goes on the server?' },
    'slot:macbook': { name: 'What goes on the MacBook M3?' },
    'slot:driver': { name: 'What should a new driver be based on?' },
    'run:server-wrong': {
      name: 'A server wants boredom: a branch that only receives fixes.',
    },
    'run:macbook-wrong': {
      name: 'This tree has no description of that MacBook yet. For now it lives in linux-aurora.',
    },
    'run:driver-wrong': {
      name: 'The patch does not apply to fresh code. New work is based on what goes into the next release.',
    },
    'run:chosen': { name: 'Everyone got a suitable kernel.' },
  },
  steps: {
    'why-new': {
      title: 'It works, so why a new one?',
      body: `A new kernel comes out every two or three months. It brings:

- support for new hardware;
- closed security holes;
- fixes and speed.

The kernel looks after programs: an old program must work on a new kernel. So you can update calmly.`,
    },
    rhythm: {
      title: 'The rhythm of a release',
      body: `A release has two parts.

First the **merge window** is open for two weeks: the [[mainline|main tree]] takes in new things. Then it closes, and about once a week a trial version comes out: -rc1, -rc2 and so on. They only fix things.

When no serious bugs are left, the final version is released.`,
    },
    trees: {
      title: 'The road of your patch',
      body: `A **tree** here is a copy of the kernel source with a history of its own. There are many such copies, and each has an owner.

[[you|Your patch]] does not go straight to Linus Torvalds: nobody could read everything. First it is taken into the [[subsystem|tree of its topic]]: PWM, network, graphics. In the merge window the owners of these trees pass what they gathered to the [[mainline|main one]].`,
    },
    branches: {
      title: 'Three kinds of releases',
      body: `After a release, branches leave the main tree:

- [[stable|stable]] gets only fixes, until the next release;
- [[longterm|longterm]] gets them for years. It runs on servers and devices.

The numbers on the map are from December 2026, see kernel.org for fresh ones.`,
    },
    downstream: {
      title: 'The Aurora tree',
      body: `Patch review takes months, but the laptop is needed now. So [[aurora|linux-aurora]] keeps drivers that the main tree has not accepted yet. Such a tree is called **downstream**.

Living like that forever is hard. So the code is written to suit the main tree (**upstream**) from the start.`,
      more: {
        title: 'Edge, nightly, stable',
        body: `Aurora has one main branch, main, and three build channels:

- **edge** is built after every change;
- **nightly** once a day;
- **stable** is tested on several models, and users get it.

A new version of the main kernel is brought in on its own branch, rebase/v7.4, and tested on real computers.`,
      },
    },
    choose: {
      title: 'Pick a kernel',
      body: `Three situations, three trees. **linux-next** is a build of everything prepared for the next release.`,
    },
    summary: {
      title: 'What to remember',
      body: `- A new kernel means new hardware, security and fixes.
- New things go to the main tree, fixes spread to stable and longterm.
- Code outside the main tree has to catch up with every release. So the goal of any driver is to get in.`,
    },
  },
  annotations: {},
  quizzes: {
    'why-upstream': {
      question: 'Why is it hard to keep a driver in your own tree?',
      options: {
        law: 'The licence forbids it',
        moves: 'Kernel internals change and the driver breaks',
        speed: 'Such a driver runs slower',
      },
      explain:
        'The kernel promises stability to programs, not to drivers: internal functions change freely. Whoever changes a function fixes every driver **in the main tree**. Other trees are fixed by their owners.',
      wrong: {
        law: 'The GPL allows your own tree if you share the code.',
        speed: 'Speed does not depend on where the code lives.',
      },
    },
  },
  tasks: {
    choose: {
      prompt: 'Choose a tree for each situation.',
      goals: { chosen: 'All three choices work' },
      hints: [
        'Ask yourself: is it boredom, fresh hardware or fresh code?',
        'A new driver goes into the next release, so its base comes from there.',
        'The right answers are outlined.',
      ],
      solvedNote:
        'In practice a new driver may also be based on the tree of its subsystem.',
    },
  },
} satisfies LessonTexts<typeof lesson>
