import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Virtual machine. A kernel you can break',
  summary: 'We build a kernel and run it in a terminal window.',
  preview: {
    alt: 'Diagram: a virtual machine, a transparent cube floats above a laptop keyboard and a small separate computer glows inside it',
  },
  labels: {
    laptop: { name: 'Your kernel', note: 'works as usual' },
    qemu: { name: 'QEMU', note: 'acts as a computer' },
    guest: { name: 'Test kernel', note: 'you may break it' },
    files: { name: 'Your disk', note: 'read only' },
    'cmd:install': {
      name: 'Install the programs for building and running. This command is for Arch.',
    },
    'cmd:source': {
      name: 'Download the source of kernel 7.3, about 300 MB. On disk it takes almost 3 GB.',
    },
    'cmd:build': {
      name: 'Build the kernel. It took us 4 minutes, an old laptop needs longer. A good moment to stretch.',
    },
    'cmd:boot': {
      name: 'Start it. A new prompt appears in a few seconds.',
    },
    'cmd:who': { name: 'Ask which kernel is running.' },
    'run:missing': {
      name: 'A program is missing. Its name is next to the words “not found”. Install it and repeat the same command.',
    },
    'run:own': { name: 'The kernel you built yourself is running.' },
    'run:other': {
      name: 'There is no “-virtme” in the answer. Most likely uname ran in the ordinary terminal. Run vng first and wait for the new prompt.',
    },
  },
  steps: {
    sandbox: {
      title: 'A computer inside a computer',
      body: `From here on it is real: your terminal, your code, your mistakes. There is no need to break your working system to learn.

A **virtual machine** is a program that acts as a whole computer. The [[guest|test kernel]] lives in it, and [[laptop|yours]] works as usual.`,
    },
    copy: {
      title: 'Your files are inside, behind glass',
      body: `We take **virtme-ng**, its command is vng. It starts a kernel and shows it [[files|your disk]]. So all your programs are there.

The machine cannot write to that disk: changes live only in memory.`,
    },
    boot: {
      title: 'Build and start',
      body: `Go in order, one command at a time. Paste the last answer into the field.

The command exit leaves the machine.`,
      more: {
        title: 'If you do not use Arch',
        body: `Fedora: sudo dnf install virtme-ng virtiofsd gcc make flex bison bc openssl-devel elfutils-libelf-devel

Debian and Ubuntu: sudo apt install virtme-ng virtiofsd build-essential flex bison bc libssl-dev libelf-dev

We have not tested these two commands, package names may have changed.`,
      },
    },
    summary: {
      title: 'What to remember',
      body: `- vng --build builds, vng starts, exit leaves.
- The machine hangs? Press Ctrl+A, release, then X.
- You will need the folder ~/kernel-lab in the next lessons.`,
    },
  },
  annotations: {},
  quizzes: {
    deleted: {
      question:
        'You deleted all files in the machine. What happens to the laptop?',
      options: {
        gone: 'The files are gone from the laptop too',
        safe: 'Nothing, all is back after the machine restarts',
        refused: 'The machine refuses to delete anything',
      },
      explain:
        'The deletion was written only to the memory of the machine. It is off now, and no trace is left. Only the **--rw** option is dangerous: it allows writing to the real disk.',
      wrong: {
        gone: 'That would happen with the --rw option. Without it the disk is read only.',
        refused: 'Deleting works inside, but it does not touch the real files.',
      },
    },
  },
  tasks: {
    boot: {
      prompt: 'Start your kernel and paste the answer of uname -r.',
      goals: { own: 'A kernel marked virtme is running' },
      hints: [
        'Command not found? Install the package and repeat it.',
        'After vng the prompt changes. Only then type uname -r.',
        'The answer should contain “7.3.0-virtme”.',
      ],
      solvedNote: 'You built a kernel from source and booted it.',
    },
  },
} satisfies LessonTexts<typeof lesson>
