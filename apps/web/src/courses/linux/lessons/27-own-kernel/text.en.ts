import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Own kernel. Change the kernel itself',
  summary: 'We add a line to the start-up code and see it at boot.',
  preview: {
    alt: 'Diagram: an own kernel, one new block glows in a large kernel of dark blocks and a line runs from it up through the whole kernel',
  },
  labels: {
    main: { name: 'init/main.c', note: 'the kernel starts here' },
    image: { name: 'Image', note: 'the built kernel' },
    log: { name: 'Kernel log', note: 'the first boot lines' },
    'cmd:branch': {
      name: 'Create your own branch and find the place: the command prints the line number.',
    },
    'cmd:build': {
      name: 'Add the line to the file, then build and start. It is quick now: it took us 15 seconds.',
    },
    'cmd:look': { name: 'Read the beginning of the log.' },
    'run:compile': {
      name: 'The kernel did not build. The first line with the word error names the place. Most often a semicolon is missing.',
    },
    'run:mine': { name: 'The kernel said hello in your words.' },
    'run:old': {
      name: 'Your line is not in the log. Look at the build number: #1 means the old kernel booted. Save the file and build again.',
    },
  },
  steps: {
    inside: {
      title: 'Deeper than a module',
      body: `A module is added to the kernel from outside. But that does not cover everything: the scheduler or the system start can only be changed in the kernel itself.

The function start_kernel in [[main|init/main.c]] is almost the very beginning. Only a little assembly code runs before it.`,
    },
    edit: {
      title: 'Add your line',
      body: `Open init/main.c and find linux_banner inside start_kernel. Right below that line add a call to pr_info with the text:

**hello from my own kernel**

The text needs \\n at the end.`,
    },
    summary: {
      title: 'What to remember',
      body: `- The second build is quick: make rebuilds only what changed.
- The number #2 next to the version grows with each build. It tells you whether the right kernel booted.
- The git branch keeps your change apart. You need it in the next lesson.`,
    },
  },
  annotations: {},
  tasks: {
    edit: {
      prompt: 'Build the kernel with your line and paste the log.',
      goals: { mine: 'Your line is in the boot log' },
      hints: [
        'The line looks like the one in your module.',
        'pr_info("hello from my own kernel\\n"); and remember to save the file.',
        'Your line should come right after the version.',
      ],
      solvedNote: 'Now you know how new kernels are made: edit, build, boot.',
    },
  },
} satisfies LessonTexts<typeof lesson>
