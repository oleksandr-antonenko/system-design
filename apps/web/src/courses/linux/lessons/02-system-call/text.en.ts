import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'System call. The only door into the kernel',
  summary:
    'How a program asks the kernel for things and why it cannot walk in.',
  preview: {
    alt: 'Diagram: a program reaches the kernel through a system call, the only passage in the wall between programs and hardware',
  },
  labels: {
    app: { name: 'glow.c', note: 'your program' },
    syscall: { name: 'System call', note: 'checks and lets in' },
    sysfs: { name: 'sysfs', note: 'devices shown as files' },
    driver: { name: 'Backlight driver', note: 'knows how to light up' },
    light: { name: 'Keyboard backlight', note: 'light under the keys' },
    'slot:path': { name: 'Which file to open?' },
    'slot:flags': { name: 'What for: to read or to write?' },
    'slot:call': { name: 'Which request passes the brightness 128?' },
    'run:no-file': {
      name: 'No such file. The kernel shows the keyboard light in /sys/class/leds.',
    },
    'run:read-only-file': {
      name: 'max_brightness only reports the limit. The kernel does not let you write to it.',
    },
    'run:bad-fd': {
      name: 'The file is open for reading, but the program tries to write. The kernel checked and refused.',
    },
    'run:wrong-call': {
      name: 'This file does not understand ioctl. Files in sysfs are simply read and written.',
    },
    'run:lit': {
      name: 'The keys glow. The program never touched the hardware itself.',
    },
  },
  steps: {
    'two-worlds': {
      title: 'Two worlds in one computer',
      body: `If any program could touch the hardware, one bug in a game would ruin the disk. So the processor works in two modes.

Ordinary programs live in **user space**. They may not touch the hardware or the memory of others.

The kernel lives in **kernel space**. It may do anything.`,
    },
    goal: {
      title: 'Our goal',
      body: `Let us write a small program, [[app|glow.c]]. It has to light the [[light|keyboard backlight]].

The program lives in user space, and the lights are hardware. There is a border between them, and we have to get to the other side.`,
    },
    direct: {
      title: 'What about going direct?',
      body: 'The backlight is controlled by a plain number at address 0x235044000. Suppose the program just writes a value there.',
    },
    door: {
      title: 'Use the door',
      body: `A **system call** is a request to the kernel. There are several hundred, the most common are open, read and write.

The program asks, and the processor switches to kernel mode. The [[syscall|kernel]] checks whether it is allowed and does the work itself. Then the program goes on with the answer in its hands.`,
      more: {
        title: 'What this is called on a MacBook',
        body: 'On ARM processors the modes are called EL0 (programs) and EL1 (the kernel). Above them is EL2, where hypervisors run. We will need it in the reverse engineering lesson.',
      },
    },
    'as-file': {
      title: 'A light looks like a file',
      body: `Which request turns the light on? There is no special one. The kernel shows many devices as files, and ordinary open and write are enough for them.

[[sysfs|sysfs]] is the folder /sys with such files. They are not on the disk, the kernel makes them up. Write a number to the file brightness, and the kernel hands it to the [[driver|driver]], which changes the light.`,
    },
    glow: {
      title: 'Light up the keyboard',
      body: `Fill the gaps and run. The **strace** tool shows every system call and the answer of the kernel.

Try the wrong options too: the answers show what exactly the kernel checks.`,
    },
    summary: {
      title: 'What to remember',
      body: `- A program asks the kernel through a system call, there is no other way in.
- A device often looks like a file in /sys or /dev.
- strace shows the talk between a program and the kernel. It is the first tool to reach for when you do not know who is at fault.`,
    },
  },
  annotations: {},
  quizzes: {
    'direct-access': {
      question: 'What will happen?',
      options: {
        works: 'The light turns on',
        killed: 'The program is stopped',
        slow: 'It turns on, but with a delay',
      },
      explain:
        'This address does not exist for the program. The processor stops it and calls the kernel, which ends the program: **Segmentation fault**.',
      wrong: {
        works: 'Then any browser tab could control your laptop.',
        slow: 'Speed is not the point: access is forbidden.',
      },
    },
  },
  tasks: {
    glow: {
      prompt: 'Complete the program so that the keys light up.',
      goals: { lit: 'The kernel accepted brightness 128' },
      hints: [
        'You need the file named after the brightness itself.',
        'We pass a number to the kernel, so the file is opened for writing.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'It works from a terminal too: echo 128 into the same file.',
    },
  },
} satisfies LessonTexts<typeof lesson>
