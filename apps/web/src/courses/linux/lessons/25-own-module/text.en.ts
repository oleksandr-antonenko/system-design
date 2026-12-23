import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Own module. From an empty file',
  summary: 'We write the first module ourselves, with no options to pick.',
  preview: {
    alt: 'Diagram: an own module, a glowing block slides from outside into a free slot of a kernel that stands inside a transparent cube',
  },
  labels: {
    source: { name: 'first.c', note: 'you write it' },
    object: { name: 'first.ko', note: 'make builds it' },
    kernel: { name: 'Test kernel', note: 'insmod loads it' },
    'cmd:folder': {
      name: 'Make a folder. Save first.c and Makefile in it.',
    },
    'cmd:make': {
      name: 'Build the module with the kernel from the last lesson.',
    },
    'cmd:boot': { name: 'Start the machine.' },
    'cmd:load': { name: 'Load the module, unload it and read the log.' },
    'run:no-license': {
      name: 'The code is right, but the licence is missing. Add the line MODULE_LICENSE("GPL"); at the end of the file and build again.',
    },
    'run:compile': {
      name: 'The compiler did not understand the code. Look at the first line with the word error: it has the file name and the line number. Start fixing there.',
    },
    'run:loaded': {
      name: 'The module came in and went out. All the code is yours.',
    },
    'run:silent-exit': {
      name: 'There is a hello but no bye. Is the module unloaded? Is the exit function named in module_exit? If so, check that the line ends with \\n.',
    },
    'run:unknown': {
      name: 'There are no lines “first: hello” and “first: bye” here. Check that the build ended without errors and that pr_info writes to the log.',
    },
  },
  steps: {
    blank: {
      title: 'No hints in the code',
      body: `In the kernel module lesson you picked fragments. Now write everything yourself. It is about fifteen lines.

It will probably not build at the first try. That is normal: it happens to everybody, and the compiler says where to look.`,
    },
    write: {
      title: 'Write the module',
      body: `Copy the skeleton and replace each comment with code. If you forgot how it is written, look at lesson 13.

It does not build? Paste the error into the field too: the lesson will recognise it.`,
      more: {
        title: 'The shape of one function',
        body: `static int __init first_init(void) is the load function, it returns a number.

static void __exit first_exit(void) is the unload function, it returns nothing.

Inside each there is a line pr_info("text\\n"); with a semicolon at the end.`,
      },
    },
    summary: {
      title: 'What to remember',
      body: `- The work loop: edit, make, vng, insmod, dmesg.
- Fix the first error in the list. The others often go away with it.
- The words “taints kernel” are not an error here: the kernel noted that the module was built outside of it.`,
    },
  },
  annotations: {},
  tasks: {
    write: {
      prompt: 'Write the module and paste the output of dmesg.',
      goals: { loaded: 'The log has hello and bye' },
      hints: [
        'Start with the load function: pr_info and return 0.',
        'The names of the functions go to module_init and module_exit.',
        'Both lines are needed: “first: hello” after insmod and “first: bye” after rmmod.',
      ],
      solvedNote:
        'This was not picking options any more. You wrote kernel code.',
    },
  },
} satisfies LessonTexts<typeof lesson>
