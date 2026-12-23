import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Virtual memory. Everybody has their own addresses',
  summary: 'Why programs do not see the data of others and where memory goes.',
  preview: {
    alt: 'Diagram: virtual memory, two programs look at their own maps and the maps lead to different cells of the shared memory',
  },
  labels: {
    app: { name: 'Browser', note: 'writes to its own address' },
    other: { name: 'Editor', note: 'has its own addresses' },
    mmu: { name: 'MMU', note: 'translates addresses' },
    fault: { name: 'Page fault handler', note: 'finds out what happened' },
    alloc: { name: 'Page allocator', note: 'finds free space' },
    ram: { name: 'RAM', note: 'the real memory' },
  },
  steps: {
    'own-map': {
      title: 'Their own addresses',
      body: `Computer memory is a long row of cells, and each has a number, an address. If programs worked with them directly, the [[app|browser]] could read a password from the program next door. Or erase it by accident.

So a program does not see real addresses, it sees **its own**. This is **virtual memory**.`,
    },
    table: {
      title: 'Who translates the addresses',
      body: `A program's address has to become a real one. The [[mmu|MMU]], a part of the processor, does this at every access to memory.

It looks into a table: “address 0x5000 of the browser is over there”. The kernel makes such a table for each process. What is not in the table, the program can neither read nor damage.`,
    },
    pages: {
      title: 'Memory is cut into pages',
      body: `Listing every cell in the table would take too long. So memory is split into equal pieces, **pages**. One row of the table is one page.

On an ordinary PC a page is 4 KB, and a kernel for a Mac is usually built with pages of 16 KB. Because of this some programs broke on Macs at first: they had the number 4096 written into them.`,
    },
    'same-address': {
      title: 'The same number',
      body: `The [[app|browser]] and the [[other|editor]] both wrote data to the address 0x5000 at the same time.`,
    },
    credit: {
      title: 'Memory on credit',
      body: `Programs often ask for more memory than they need. If all of it were handed out at once, it would soon run out.

So the kernel only promises. We asked for 4 GB, and the kernel said “fine”. 13 MB stayed in use, the same as before. Then we wrote data to 100 MB, and exactly 100 MB more were in use.`,
    },
    promise: {
      title: 'When the promise is kept',
      body: `The program writes to a promised page for the first time. The [[mmu|MMU]] looks for it in the table and does not find it. The processor stops the program and calls the kernel. This is a **page fault**.

The [[fault|handler]] checks: was the page promised? Yes. Then the [[alloc|Page allocator]] finds free space, the kernel writes it into the table, and the program goes on from the same place. It noticed nothing.`,
    },
    touch: {
      title: 'The first write',
      body: 'The browser got its promise and writes to a new page for the first time. The page is not in the table yet. Take the write to the real memory.',
    },
    empty: {
      title: 'What if memory runs out?',
      body: `The kernel may promise more than there is. Usually it gets away with it: not everybody comes for what was promised. But sometimes no free pages are left at all.

Then the kernel picks one process and ends it to save the rest. This is the job of the **OOM killer** (out of memory).

Did a program vanish without an error? Look in dmesg for the line “Out of memory: Killed process”.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Each process has its own address table, so it does not see the data of others.
- Memory is given in pages and only at the first access.
- A page fault in a program is an everyday thing. An access to an empty address inside the kernel is a crash.`,
    },
  },
  annotations: {},
  quizzes: {
    same: {
      question: 'What happens to the data?',
      options: {
        shared: 'The editor overwrites the data of the browser',
        separate: 'Nothing, these are two different places in memory',
        error: 'The second program gets an error',
      },
      explain:
        'The processes have different tables, and the same address leads to **different** pages. This is how the kernel protects programs from each other.',
      wrong: {
        shared:
          'Old systems without an MMU worked that way. One bug took everything down.',
        error:
          'There is no error: both addresses are valid, each in its own table.',
      },
    },
  },
  tasks: {
    touch: {
      prompt: 'Take the first write from the browser to RAM.',
      goals: { arrived: 'The data is in the real memory' },
      hints: [
        'The processor translates every address first.',
        'There is no page, so the processor calls the kernel, and the kernel looks for a free one.',
        'The next block is outlined on the map.',
      ],
      solvedNote:
        'The next write to this page goes through without the kernel.',
    },
  },
} satisfies LessonTexts<typeof lesson>
