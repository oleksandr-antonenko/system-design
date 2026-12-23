import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Page cache. “Saved” is not on the disk yet',
  summary: 'What the kernel does between the Save button and the disk.',
  preview: {
    alt: 'Diagram: a page cache, data quickly lands on a glowing shelf in memory and goes on to the disk later along a dotted line',
  },
  labels: {
    editor: { name: 'Text editor', note: 'Save was pressed' },
    vfs: { name: 'VFS', note: 'the common door for files' },
    cache: { name: 'Page cache', note: 'a copy in memory' },
    fs: { name: 'btrfs', note: 'the file system' },
    ssd: { name: 'SSD', note: 'the real disk' },
    'slot:target': { name: 'Where to write the new text?' },
    'slot:flush': { name: 'Wait for the disk?' },
    'slot:finish': { name: 'How to put the file in place?' },
    'run:torn': {
      name: 'The old file is already erased and the new one is not finished. Write next to it, to another file.',
    },
    'run:gap': {
      name: 'Between rm and mv there is a moment with no file at all. mv replaces the old file by itself, in one action.',
    },
    'run:empty': {
      name: 'The name changed before the text reached the disk. Wait for the write first. Many file systems try to soften this mistake, but you cannot rely on that.',
    },
    'run:safe': {
      name: 'At any moment there is a whole file on the disk: the old one or the new one.',
    },
  },
  steps: {
    fast: {
      title: 'Suspiciously fast',
      body: `You pressed Save, and it was done at once. A disk cannot do that.

The kernel put the text into the [[cache|page cache]], which is ordinary memory, and said “done”. It has not reached the [[ssd|disk]] yet.`,
    },
    later: {
      title: 'To the disk, later',
      body: `Why such a trick? A disk is much slower than memory. And if you save a file ten times in a row, only the last version has to reach the disk.

Every 5 seconds the kernel wakes up and writes what has waited for more than 30 seconds. These are the usual settings, a system may change them.`,
    },
    reading: {
      title: 'Reading gets faster too',
      body: `A file that was read stays in the [[cache|page cache]]. Open it again, and the disk is not needed. That is why a program often starts faster the second time.

Little by little files fill almost all free memory. That is fine: when programs need it, the kernel throws old copies away.`,
    },
    layers: {
      title: 'One door, many file systems',
      body: `A program does not know what you have: btrfs, ext4 or a USB stick. It talks to [[vfs|VFS]], a common layer of the kernel, and that calls the right [[fs|file system]].

A familiar idea: a common layer on top, a replaceable part below. Drivers are built the same way.`,
    },
    danger: {
      title: 'Why this is dangerous',
      body: `You pressed Save, saw “done”, and a second later the power went off. Memory is empty now. The text never reached the [[ssd|disk]].

In kernel work this happens all the time: a test computer hangs and is switched off with the button. Then the last lines of the log are lost, the very ones that explained the crash.`,
    },
    sync: {
      title: 'Wait for the disk',
      body: `The command **sync notes.tmp** tells the kernel: “write this file now and answer when you are done”. While it works, the data goes from [[cache|memory]] to the [[ssd|disk]].

Just sync with no name writes everything. Programs use the call fsync for this.`,
    },
    rename: {
      title: 'Replace in one move',
      body: `If you write right over the old file, there is a dangerous gap: the old text is gone, the new one is not there yet.

The way out is to write the new text next to it, to a temporary file, and then rename it: **mv notes.tmp notes.txt**. Within one disk a rename is indivisible. The name points either to the old file or to the new one, never to something in between.`,
    },
    save: {
      title: 'Survive a power cut',
      body: `Write a save that always leaves a whole file. You have seen all you need: a temporary file, sync and a rename.

The power cuts are training ones: we picked the worst moment for each.`,
    },
    summary: {
      title: 'What to remember',
      body: `- “Saved” means “the kernel remembers”. The disk comes later.
- Need to be sure? sync or fsync.
- A safe replacement: write next to the file, wait, rename.
- Type sync before you cut the power of a test machine, or you lose the log.`,
    },
  },
  annotations: {},
  quizzes: {
    'free-memory': {
      question:
        'The command free shows almost no free memory. What does it mean?',
      options: {
        leak: 'Some program ate all the memory',
        cache: 'Most likely the kernel keeps files in it. Look at available',
        more: 'It is time to buy a laptop with more memory',
      },
      explain:
        'Empty memory is useless, so the kernel keeps files in it. The **available** column shows how much you can really use.',
      wrong: {
        leak: 'It happens, but look at the available column first.',
        more: 'Too early: the cache is freed as soon as the memory is needed.',
      },
    },
  },
  tasks: {
    save: {
      prompt: 'Make a save that never loses the file.',
      goals: { safe: 'The file is whole after any power cut' },
      hints: [
        'Do not touch the old text until the new one is written.',
        'First the text on the disk, then the new name.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'Editors and databases save files this way.',
    },
  },
} satisfies LessonTexts<typeof lesson>
