import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Git bisect. Who broke the screen?',
  summary:
    'How to find one bad change among thousands without knowing the code.',
  preview: {
    alt: 'Diagram: git bisect splits a long ribbon of kernel changes in half again and again until one glowing block is left',
  },
  labels: {
    'layer:user': { name: 'Before' },
    'layer:kernel': { name: 'It broke somewhere here' },
    'layer:hw': { name: 'Now' },
    good: { name: 'Linux 7.3', note: 'the screen works' },
    middle: { name: 'Middle commit', note: 'we test this one' },
    bad: { name: 'Linux 7.4-rc1', note: 'the screen is black' },
  },
  steps: {
    broken: {
      title: 'It worked yesterday',
      body: `The MacBook screen worked with kernel [[good|7.3]] and is black with [[bad|7.4-rc1]]. Between them are more than ten thousand changes (**commits**).

Reading them all is impossible. And not needed.`,
    },
    halves: {
      title: 'Split in half',
      body: `Take the [[middle|commit in the middle]], build that kernel, boot it.

The screen works: it broke later, drop the early half. The screen is black: drop the late half. Repeat with the rest. This is a **bisect**, and git runs it for you.`,
      more: {
        title: 'The commands',
        body: `- git bisect start
- git bisect bad v7.4-rc1
- git bisect good v7.3
- build, boot, answer git bisect good or git bisect bad
- if the kernel does not build: git bisect skip`,
      },
    },
    count: {
      title: 'How many tests will it take?',
      body: 'Suppose there are 14,000 commits between the versions. Every test drops half.',
    },
    find: {
      title: 'Find the culprit',
      body: `Here are 12 suspects. Git picks the middle itself. Boot the kernel, look at the screen and answer honestly: good or bad.

Try guessing by the title first. Then compare with the result.`,
    },
    summary: {
      title: 'What to remember',
      body: `- A bisect does not require knowing the code, only answering “works or not”.
- One wrong answer leads astray, so test the same thing every time.
- The commit you found is the best part of a bug report. It often shows the developer the cause at once.`,
    },
  },
  annotations: {},
  quizzes: {
    'how-many': {
      question: 'How many kernels do you have to build?',
      options: {
        fourteen: 'About 14',
        hundred: 'About 100',
        thousands: 'About 7,000',
      },
      explain:
        '14,000, 7,000, 3,500… After **14 splits** one is left. That is why a bisect fits into a day even for a big kernel.',
      wrong: {
        hundred: 'Each test removes half, not a hundred.',
        thousands: 'The first test already drops 7,000.',
      },
    },
  },
  tasks: {
    find: {
      prompt: 'Find the commit that made the screen black.',
      goals: { culprit: 'The culprit is named correctly' },
      hints: [
        'Boot the kernel and look only at the screen, not at the title.',
        'The screen works: good. The screen is black: bad.',
        'The right answer for the current commit is outlined.',
      ],
      solvedNote:
        'The screen code is innocent. “Turn off unused domains” is to blame: it decided the screen power was not needed.',
    },
  },
} satisfies LessonTexts<typeof lesson>
