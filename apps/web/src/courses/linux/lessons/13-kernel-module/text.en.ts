import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Kernel module. Your first code in the kernel',
  summary: 'Ten lines of C that run inside the kernel.',
  preview: {
    alt: 'Diagram: a kernel module slides into the body of a running kernel like a removable block while the system stays on',
  },
  labels: {
    insmod: { name: 'insmod', note: 'the load command' },
    loader: { name: 'Module loader', note: 'checks and connects' },
    module: { name: 'hello.ko', note: 'your module' },
    log: { name: 'Kernel log', note: 'dmesg reads it' },
    'slot:print': { name: 'What writes to the kernel log?' },
    'slot:result': { name: 'How to tell the kernel “all is well”?' },
    'slot:license': { name: 'The licence of the module' },
    'run:no-printf': {
      name: 'printf lives in the C library, and the kernel has none. It has functions of its own.',
    },
    'run:no-license': {
      name: 'Without a licence the module will not even build: the kernel build requires it.',
    },
    'run:refused': {
      name: 'The module itself said “no such device”, so the kernel did not keep it.',
    },
    'run:tainted': {
      name: 'It works, but the kernel is marked as tainted. Developers may refuse a bug report with this mark, and some kernel functions are off limits.',
    },
    'run:loaded': {
      name: 'The module entered the kernel and left it. You did that.',
    },
  },
  steps: {
    lego: {
      title: 'A brick you add on the go',
      body: `A **kernel module** is a .ko file with code. It is added to a running kernel with no reboot.

Almost all drivers are modules. But a module does not have to control a device: our [[module|hello.ko]] will just say hello.`,
    },
    life: {
      title: 'Coming in and going out',
      body: `An ordinary program has main: it starts, works and ends. A module lives differently. It comes, waits to be called, and leaves.

So it has two main functions. The kernel calls **init** when the module is loaded with the command [[insmod|insmod]]. It calls **exit** when the module is unloaded with rmmod.`,
    },
    log: {
      title: 'How a module talks to you',
      body: `A module has no window and no terminal. It writes to the [[log|kernel log]], and you read it with the command **dmesg**.

There is no familiar printf in the kernel either: it comes from a library for programs, and that library stayed in user space. Use **pr_info** instead.`,
    },
    answer: {
      title: 'Did it work',
      body: `The function init has to say whether all is well. The kernel has a convention: **0** is success, a negative number is an error code.

The codes have names. For example, **-ENODEV** means “no such device”. If init returns an error, the [[loader|kernel]] throws the module out at once.`,
    },
    danger: {
      title: 'No safety net here',
      body: `A mistake in an ordinary program closes that program. A module works inside the kernel, next to everything else.

Suppose a module wrote data to a random address.`,
    },
    license: {
      title: 'A module names its licence',
      body: `Kernel code is shared under the **GPL** licence: you may change it, but the changes have to stay open.

Every module declares its licence with a MODULE_LICENSE line. Without it the module does not build. With an unknown or closed licence the kernel marks itself as **tainted**: developers will see that there is foreign code inside.`,
    },
    hello: {
      title: 'Build and load it',
      body: `Fill the three gaps. The build errors are real: we built this code against kernel 7.3.`,
      more: {
        title: 'Try it on your own Linux',
        body: `Install the kernel headers: the linux-headers package in Arch, kernel-devel in Fedora. Next to hello.c create a Makefile with one line: obj-m := hello.o

Build: make -C /lib/modules/$(uname -r)/build M=$PWD modules

If the compiler complains about unknown flags, your kernel was built with clang. Add LLVM=1 to the end of the command.

Load it with sudo insmod hello.ko and look at sudo dmesg. A virtual machine is the best place to try.`,
      },
    },
    summary: {
      title: 'What to remember',
      body: `- A module adds code to a living kernel.
- There is no C library in the kernel, it has its own functions: pr_info instead of printf.
- 0 is success, minus a code is an error.
- Try new things in a virtual machine: a mistake hits the whole system.`,
    },
  },
  annotations: {},
  quizzes: {
    'null-in-kernel': {
      question: 'What is at risk?',
      options: {
        'module-only': 'Only the module itself',
        'whole-system': 'The whole system',
        nothing: 'Nothing, the kernel checks addresses',
      },
      explain:
        'A module has the same rights as the rest of the kernel. It can spoil the data of others, the file system included. So a new driver is tested on **a separate or virtual machine**.',
      wrong: {
        'module-only': 'There are no walls between a module and the kernel.',
        nothing:
          'Programs from user space are checked, but the kernel trusts itself.',
      },
    },
  },
  tasks: {
    hello: {
      prompt: 'Complete the module so that it builds and loads cleanly.',
      goals: {
        builds: 'The module builds',
        loads: 'The module loads with no remarks',
      },
      hints: [
        'The log function is already used lower in the same file.',
        'Success in the kernel is 0, and the kernel licence is the GPL.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'Every driver is made of the same parts.',
    },
  },
} satisfies LessonTexts<typeof lesson>
