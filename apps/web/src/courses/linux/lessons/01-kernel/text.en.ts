import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Kernel. The middleman between programs and hardware',
  summary: 'What the kernel does and which part of it a new laptop needs.',
  preview: {
    alt: 'Diagram: the Linux kernel sits as a layer between a program and the hardware, a signal goes down from the app to the storage drive',
  },
  labels: {
    app: { name: 'Text editor', note: 'wants to save a file' },
    syscall: { name: 'System call', note: 'the door into the kernel' },
    vfs: { name: 'VFS', note: 'one language for all files' },
    fs: { name: 'ext4', note: 'where the file lives' },
    blk: { name: 'Block layer', note: 'the queue to the disks' },
    nvme: { name: 'NVMe driver', note: 'talks to the SSD' },
    ssd: { name: 'SSD', note: 'keeps the data' },
    'slot:editor': { name: 'A new editor: what changes in the kernel?' },
    'slot:stick': { name: 'A stick with exFAT: what changes in the kernel?' },
    'slot:disk': { name: 'A SATA disk: what changes in the kernel?' },
    'run:editor-wrong': {
      name: 'Situation one. Every editor asks the kernel in the same words: open, write. The kernel does not care who asks.',
    },
    'run:stick-wrong': {
      name: 'Situation two. The stick was read, but its files are laid out by other rules. Who in the kernel knows where a file is?',
    },
    'run:disk-wrong': {
      name: 'Situation three. The files are laid out as usual, but the disk itself does not understand the commands. Who in the kernel talks to the hardware?',
    },
    'run:solved': {
      name: 'One part changed each time, and the others did not notice.',
    },
  },
  steps: {
    alone: {
      title: 'Imagine there is no kernel',
      body: `The [[app|editor]] wants to save a file to the [[ssd|SSD]]. With no middleman it would have to know the commands of this exact disk model.

There are hundreds of disk models and thousands of programs. Every program would need to know them all. And two programs could write to the same place at once.`,
    },
    middleman: {
      title: 'Add a middleman',
      body: `The **kernel** is a program that stands between all other programs and the hardware.

The [[app|editor]] says “save this to a file”. The [[kernel|kernel]] decides how. Swap the disk and the editor will not notice.`,
    },
    inside: {
      title: 'Look inside',
      body: `The kernel is made of layers. Follow the numbers: the request goes down through them.

The lower the layer, the closer it is to the hardware. The last one before the disk is the [[nvme|driver]]. No need to memorise the names, they come back in later lessons.`,
      more: {
        title: 'What each layer does',
        body: `- **VFS** gives all files the same commands: open, read, write.
- **ext4** remembers which places on the disk hold the file. Btrfs could stand here instead.
- **Block layer** collects requests to the disk in a queue.
- **NVMe driver** turns a request into commands for the disk controller.`,
      },
    },
    'who-knows': {
      title: 'Who knows the hardware?',
      body: 'Linux is being ported to a new laptop. Its disk is controlled differently, while files and programs stay the same.',
    },
    replaceable: {
      title: 'Replaceable parts',
      body: `The “save” request goes through two layers that know different things.

[[fs|ext4]] is a **file system**. It knows in which places of the disk a file lies. There are many ways to lay out files, and ext4 is one of them.

The [[nvme|driver]] knows nothing about files. But it knows which commands to use with this disk.

Each of these parts can be replaced on its own.`,
    },
    'what-changes': {
      title: 'What has to change?',
      body: `Three situations. For each one decide which part of the kernel becomes different, if any. Then run it and see what happens.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Programs do not know the hardware, they ask the kernel.
- Only the [[nvme|driver]] talks to the device.
- Porting Linux to a MacBook mostly means teaching the kernel to talk to new devices. The upper layers are ready.`,
    },
  },
  annotations: {},
  quizzes: {
    'who-knows-hardware': {
      question: 'Which block has to be written anew?',
      explain:
        'Only the **driver** knows the commands of the device. The other layers work with any disk, so they are ready.',
      wrong: {
        syscall: 'The system call is the same on every computer.',
        fs: 'ext4 knows where the file is, not how the disk works.',
        blk: 'The block layer only puts requests in a queue.',
      },
      tags: { nvme: 'knows the hardware' },
    },
  },
  tasks: {
    'what-changes': {
      prompt: 'Decide what changes in the kernel in each situation.',
      goals: { solved: 'All three situations are solved' },
      hints: [
        'Ask yourself: did the program change, the order of files, or the hardware itself?',
        'The file system knows the order of files, the driver knows the commands of the device.',
        'The right fragments are outlined.',
      ],
      solvedNote:
        'This is why the kernel is split into layers: only one of them changes.',
    },
  },
} satisfies LessonTexts<typeof lesson>
