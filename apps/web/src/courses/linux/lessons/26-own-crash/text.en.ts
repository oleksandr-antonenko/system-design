import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Own crash. Break the kernel and fix it',
  summary: 'A real crash, from the kernel report to the fixed line.',
  preview: {
    alt: 'Diagram: an own crash, a kernel block inside a transparent cube is cracked and glows red while the laptop outside works calmly',
  },
  labels: {
    code: { name: 'crash.c', note: 'has a bug' },
    crash: { name: 'Oops', note: 'the kernel stopped the code' },
    report: { name: 'dmesg', note: 'the crash report' },
    'cmd:make': {
      name: 'Make the folder ~/kernel-lab/crash, save both files in it and build.',
    },
    'cmd:boot': { name: 'Start the machine.' },
    'cmd:load': {
      name: 'Load the module and find the main part of the report.',
    },
    'cmd:line': {
      name: 'Turn the address into a line number. If your report has another number after “+”, use yours.',
    },
    'cmd:rebuild': {
      name: 'Fix crash.c, build and start the machine again.',
    },
    'cmd:again': { name: 'Load the fixed module.' },
    'run:build-error': {
      name: 'The module did not build. Check that the whole file was copied.',
    },
    'run:crashed': {
      name: 'The kernel caught the error. This is the oops, and it is yours.',
    },
    'run:no-crash': {
      name: 'There is no crash report in the output. Is the module built and loaded with insmod crash.ko?',
    },
    'run:size': {
      name: 'Drop the part after the slash: crash_init+0x20. For load functions the size in the report differs from the file.',
    },
    'run:no-debug': {
      name: 'The module has no line numbers. Add the line ccflags-y := -g to the Makefile and build again.',
    },
    'run:found': { name: 'Line 13: light->level = 5. This is where it broke.' },
    'run:no-line': {
      name: 'There is no line number here. Run the command from the folder ~/kernel-lab/linux.',
    },
    'run:still': {
      name: 'The pointer is still empty. Did you build after the edit? Did you restart the machine?',
    },
    'run:fixed': {
      name: 'The module works. You found and fixed a kernel crash.',
    },
    'run:not-yet': {
      name: 'There is no line “crash: level is 5” yet. If you see the word error, start with the first such line.',
    },
  },
  steps: {
    'on-purpose': {
      title: 'Break it on purpose',
      body: `In the oops lesson you read a report made by somebody else. Now get your own, in a safe place.

The module [[code|crash.c]] has one bug. Do not read the code first: let the [[report|report]] show it.`,
    },
    break: {
      title: 'Crash the kernel',
      body: `Copy the files, build and load. insmod says “Segmentation fault”, and that is the plan.

After a crash the machine may hang. The way out: Ctrl+A, release, then X.`,
    },
    address: {
      title: 'A strange address',
      body: `The crash address is 0000000000000004. Look at struct light: the field id comes first and takes 4 bytes, then comes level.`,
    },
    find: {
      title: 'Find the line',
      body: `The report has a place: crash_init+0x20. That is byte 20 (in hexadecimal) of the function.

The program **faddr2line** finds the line of code for it.`,
    },
    fix: {
      title: 'Fix it',
      body: `The pointer light points nowhere. Give it a real structure: create a variable of type struct light and store its address in light.

There are several right solutions. The lesson looks only at the result.`,
      more: {
        title: 'One of the solutions',
        body: `Add a line before the pointer:

static struct light keys;

And change the pointer like this:

static struct light *light = &keys;

A real driver usually gets memory from devm_kzalloc in probe.`,
      },
    },
    summary: {
      title: 'What to remember',
      body: `- A small crash address is an empty pointer plus the place of a field.
- faddr2line leads from the report to the code.
- Restart the machine after a crash: the kernel is already damaged.`,
    },
  },
  annotations: {},
  quizzes: {
    'why-four': {
      question: 'Where does the four come from?',
      options: {
        line: 'It is the number of the broken line',
        field:
          'The pointer is empty, and the field level is 4 bytes from the start',
        code: 'It is a kernel error code',
      },
      explain:
        'An empty pointer is 0. The field level is 4 bytes further, so the write went to address **0 + 4**. The address 0x1c in the oops lesson came the same way.',
      wrong: {
        line: 'The kernel does not know line numbers, a separate program finds them.',
        code: 'Error codes are negative, and this is a memory address.',
      },
    },
  },
  tasks: {
    break: {
      prompt: 'Load the module and paste the lines of the report.',
      goals: { crashed: 'You have a crash report' },
      hints: [
        'Both files must be in one folder: crash.c and Makefile.',
        'The message Segmentation fault means success. Next comes dmesg.',
        'The output should contain “NULL pointer dereference” and “crash_init+”.',
      ],
      solvedNote: 'Your laptop did not even notice.',
    },
    find: {
      prompt: 'Find the line of code and paste the answer.',
      goals: { found: 'The broken line is known' },
      hints: [
        'The command runs on your computer, not in the machine.',
        'Take only the name and the number: crash_init+0x20, no slash.',
        'The answer should contain “crash.c:13”.',
      ],
      solvedNote: 'One command leads from an address to a line.',
    },
    fix: {
      prompt: 'Fix the module and paste the new output.',
      goals: { fixed: 'The level is stored, no crash' },
      hints: [
        'The pointer needs the address of a real structure.',
        'The & sign takes the address of a variable.',
        'A ready solution is under the text of the step.',
      ],
      solvedNote:
        'Report, line, reason, fix. The real kernel is repaired the same way.',
    },
  },
} satisfies LessonTexts<typeof lesson>
