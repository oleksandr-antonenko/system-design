import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Kernel config. Building your own kernel',
  summary:
    'Why rebuild a kernel, what y, m and n mean and how it can lose its disk.',
  preview: {
    alt: 'Diagram: a kernel config as a panel of switches decides which modules go into the kernel image and which stay beside it',
  },
  labels: {
    'layer:user': { name: 'Sources' },
    config: { name: '.config', note: 'the list of decisions' },
    image: { name: 'Image', note: 'the kernel, one file' },
    modules: { name: 'Modules (.ko)', note: 'live on the disk' },
    dtb: { name: 'Device tree (.dtb)', note: 'hardware description' },
    ssd: { name: 'SSD', note: 'the system and modules' },
    'slot:arch': { name: 'Support for Apple chips' },
    'slot:nvme': { name: 'The MacBook disk driver' },
    'slot:pwm': { name: 'The keyboard light driver' },
    'slot:targets': { name: 'What to build?' },
    'run:no-arch': {
      name: 'Silence. Without ARCH_APPLE the kernel lacks even the interrupt controller of this chip.',
    },
    'run:no-root': {
      name: 'The disk driver lives on the disk. To read it you need the driver itself.',
    },
    'run:no-nvme': {
      name: 'The kernel is alive but has no disk driver, so it cannot find the root of the system.',
    },
    'run:no-light': {
      name: 'The system booted, but nothing supports the backlight: the driver was not built.',
    },
    'run:no-modules': {
      name: 'The kernel is new, but its modules were not built. The backlight has nowhere to come from.',
    },
    'run:booted': {
      name: 'The system booted and the backlight module loaded. This is your first kernel.',
    },
  },
  steps: {
    why: {
      title: 'Why build your own?',
      body: `A ready kernel arrives with updates and is usually enough. You build your own when you need to:

- test your driver or fix;
- turn on support that the ready one lacks;
- find which change broke something.

The same source code gives different kernels. The [[config|.config]] file makes the difference.`,
    },
    'three-answers': {
      title: 'Three answers to every question',
      body: `The kernel has thousands of options, and many have three answers:

- **y**: put it into the [[image|Image]], the kernel file itself;
- **m**: build it as a separate [[modules|module]] to load later;
- **n**: do not build it.

A module is handy: you can replace it on the fly, with no reboot.`,
      more: {
        title: 'Where the first .config comes from',
        body: `Nobody writes it from scratch. “make defconfig” gives a sensible base for your architecture, and “make olddefconfig” updates an old file for a new kernel.

The easiest way is to take the .config of a working system and change a couple of lines.`,
      },
    },
    chicken: {
      title: 'Chicken and egg',
      body: 'Modules live on the [[ssd|SSD]]. Suppose you built the driver of that very SSD as a module and prepared nothing else.',
    },
    initramfs: {
      title: 'How distributions get out of it',
      body: `You cannot build the drivers of all disks in the world into the kernel: it would become huge.

So a small archive with the needed modules, the **initramfs**, lies next to the kernel. The bootloader puts it straight into memory. The kernel takes the [[modules|driver]] from there and only then opens the real disk.

In your own kernel for one machine there is a simpler way: build in the one driver you need.`,
    },
    targets: {
      title: 'What to ask make for',
      body: `The command **make** builds the kernel. You tell it which parts you need:

- **Image** is the kernel itself;
- **modules** is everything you answered m to;
- **dtbs** are the hardware descriptions of different models.

What you did not ask for will not be there. The number in -j8 says how many files to build at once.`,
    },
    build: {
      title: 'Build a kernel for the M1',
      body: `Two things are needed: the system boots and the keyboard backlight works. This build has no spare **initramfs**.

Make mistakes freely: a black screen costs nothing here.`,
    },
    summary: {
      title: 'What to remember',
      body: `- **y** is inside the kernel, **m** is beside it on the disk, **n** is nowhere.
- Everything needed to read the disk must reach memory before the disk: through y or an initramfs.
- Do not delete a working kernel. Keep it in the GRUB menu in case the new one fails to boot.`,
    },
  },
  annotations: {},
  quizzes: {
    'disk-driver': {
      question: 'What happens at boot?',
      options: {
        fine: 'The kernel finds the module on the SSD',
        panic: 'The kernel stops: it cannot open the disk',
        slow: 'It boots, but slowly',
      },
      explain:
        'To read a module from the disk you need the disk driver. And that is the module. The kernel says **Kernel panic** and stops.',
      wrong: {
        fine: 'There is nobody to read the SSD yet.',
        slow: 'Waiting does not help: the driver will not appear.',
      },
    },
  },
  tasks: {
    build: {
      prompt:
        'Set up the build so that the MacBook boots and the backlight works.',
      goals: {
        boots: 'The system boots',
        light: 'The keyboard light appears in /sys/class/leds',
      },
      hints: [
        'Read the output: panic is about the disk, FATAL is about a module.',
        'The disk is needed at once, the light can wait.',
        'The right answers are outlined.',
      ],
      solvedNote:
        'The disk is in the kernel, the light is a module, and all is built.',
    },
  },
} satisfies LessonTexts<typeof lesson>
