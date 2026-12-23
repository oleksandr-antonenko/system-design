import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Process. A program that is running',
  summary: 'How the kernel starts programs and why some cannot be killed.',
  preview: {
    alt: 'Diagram: a process, one block splits into two identical ones, and the second copy lights up and starts a life of its own',
  },
  labels: {
    shell: { name: 'Shell', note: 'your terminal' },
    ls: { name: 'ls', note: 'a new program' },
    fork: { name: 'fork', note: 'make a copy' },
    exec: { name: 'exec', note: 'change the program' },
    exit: { name: 'exit', note: 'finish the work' },
    wait: { name: 'wait', note: 'learn the result' },
  },
  steps: {
    recipe: {
      title: 'A recipe and a dish',
      body: `A program is a file on the disk. It lies there and does nothing, like a recipe in a book.

A **process** is a program that is running now. That is the dish on the stove.

One recipe can make three dishes at once. Open three terminal windows: there is one program file, but three processes.`,
    },
    number: {
      title: 'Everybody has a place',
      body: `The kernel has to tell processes apart, so each has a number, the **PID**. The command kill 1234 speaks to process 1234 and to nobody else.

Each process also has memory of its own. If one terminal window breaks, the other two keep working.`,
    },
    copy: {
      title: 'First a copy',
      body: `You type the command [[ls|ls]] and wait for a list of files. But the [[shell|terminal]] cannot simply turn into ls: it would disappear, and there would be nowhere to type the next command.

So it asks the kernel to copy it. This call is named [[fork|fork]]. Now there are two terminals: the first stays with you, the second goes to work.`,
    },
    replace: {
      title: 'Then a change',
      body: `The copy can only do what a terminal can. It asks the kernel: “remove my program and put ls in its place”. This is the call [[exec|exec]].

The PID stays the same, the program inside is new. Almost every process in the system appears this way.`,
    },
    end: {
      title: 'How it ends',
      body: `The program [[ls|ls]] printed the list. There is nothing left to do, so it calls [[exit|exit]]: “I am done, here is the result”. Zero means success, another number means an error.

The terminal was waiting all this time. The call [[wait|wait]] gives it the result, and you see the prompt again.`,
    },
    asleep: {
      title: 'A process sleeps most of its life',
      body: `The terminal waits for you to press a key. It does not keep asking in a loop, it simply **sleeps**. The kernel wakes it when a key is pressed.

The command ps shows the state as a letter. **S** means sleeping, **R** means running.

Such a sleep can be interrupted. You press Ctrl+C, the kernel wakes the process, and it ends.`,
    },
    stuck: {
      title: 'A sleep that cannot be interrupted',
      body: `There is another sleep, the letter **D**. A program asked to read a file, the kernel passed the request to the disk and waits for the answer. Dropping it halfway is dangerous: the disk is writing data into the memory of the process right now.

So in state D a process ignores even kill -9. Usually this takes a fraction of a second and you notice nothing.`,
    },
    live: {
      title: 'Live through one command',
      body: 'You pressed Enter. Take ls from its birth to the end, when the [[shell|terminal]] learns the result.',
    },
    summary: {
      title: 'What to remember',
      body: `- A process is a running program with its own PID and memory.
- A new process: fork makes a copy, exec changes the program.
- Stuck in D? Look at the driver or the disk, not at the program.`,
    },
  },
  annotations: {},
  quizzes: {
    unkillable: {
      question:
        'A program hangs in D for hours, kill -9 does not help. Where is the cause?',
      options: {
        rights: 'Not enough rights, sudo is needed',
        driver: 'In the kernel: a driver waits for the device',
        virus: 'The program defends itself',
      },
      explain:
        'The process went into the kernel and waits for a **device**. The kernel does not drop such work halfway, so the signal has to wait. If the device is silent, the wait never ends: a common bug in a new driver.',
      wrong: {
        rights: 'Rights do not matter here: root gets the same result.',
        virus: 'A program cannot refuse kill -9, only the kernel decides.',
      },
    },
  },
  tasks: {
    live: {
      prompt: 'Take the command ls through its whole life.',
      goals: { arrived: 'The terminal learned the result' },
      hints: [
        'A new program does not come from nothing: a copy comes first.',
        'After the copy the program is changed, and only then it runs.',
        'The next block is outlined on the map.',
      ],
      solvedNote: 'Every command you type lives like this.',
    },
  },
} satisfies LessonTexts<typeof lesson>
