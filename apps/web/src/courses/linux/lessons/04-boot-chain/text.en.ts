import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Boot chain. Who wakes whom on a MacBook',
  summary:
    'From the power button to the login: seven links and why Aura exists.',
  preview: {
    alt: 'Diagram: a boot chain, loader modules stand in a row, each one starts the next, and the Linux kernel lights up at the end',
  },
  labels: {
    rom: { name: 'SecureROM', note: 'burnt into the chip' },
    iboot: { name: 'iBoot', note: 'the Apple loader' },
    aura: { name: 'Aura', note: 'the bridge to Linux' },
    uboot: { name: 'U-Boot', note: 'offers familiar UEFI' },
    grub: { name: 'GRUB', note: 'the kernel menu' },
    kernel: { name: 'Linux kernel', note: 'finds the hardware' },
    systemd: { name: 'systemd', note: 'the first program' },
    'slot:first': { name: 'Who failed in the first case?' },
    'slot:second': { name: 'Who failed in the second case?' },
    'slot:third': { name: 'Who failed in the third case?' },
    'run:first-wrong': {
      name: 'Case one. The Apple logo means that iBoot worked. Whom does it hand control to?',
    },
    'run:second-wrong': {
      name: 'Case two. U-Boot is alive, since it prints to the screen. It looks on the disk for the one who shows the menu and finds nobody.',
    },
    'run:third-wrong': {
      name: 'Case three. The kernel works: it writes to the log and mounted the disk. init is the first program. Who is it usually?',
    },
    'run:solved': {
      name: 'You found all three places, although the complaint was the same.',
    },
  },
  steps: {
    power: {
      title: 'You press the button',
      body: `Memory is empty, there is no kernel in it yet. [[rom|SecureROM]] wakes up first: code burnt into the chip forever.

It checks and starts [[iboot|iBoot]], the Apple loader. Each link wakes the next one. That is the **boot chain**.`,
    },
    bridge: {
      title: 'Two worlds that do not speak',
      body: `iBoot can only start macOS. Linux expects a very different greeting, and the two cannot agree directly.

So [[aura|Aura]], the bootloader of the Aurora Silicon project, stands between them. It is an interpreter: to Apple it looks like a macOS kernel, to [[kernel|Linux]] like an ordinary bootloader.`,
      more: {
        title: 'Two stages and the name m1n1',
        body: `The first stage is installed once and hardly ever changes. It finds the second one on the disk.

The second stage is updated together with the system. It picks the device tree for your model and fills in what is only known at power-on.

Aura grew out of **m1n1**, the loader of the Asahi Linux project. You will still meet that name in articles and older code.`,
      },
    },
    papers: {
      title: 'A note for the kernel',
      body: `There is one kernel for Macs, but many models. How does it know which one it runs on and where the screen is?

[[aura|Aura]] hands the [[kernel|kernel]] a description of the hardware, the **device tree**. For now it is enough to know that such a note exists. Later in the course you will write a part of it yourself.`,
    },
    menu: {
      title: 'From here it is like any PC',
      body: `Ordinary PCs start through **UEFI**: common rules by which a bootloader and a computer understand each other. A Mac does not have them.

[[uboot|U-Boot]] pretends to be UEFI. So [[grub|GRUB]], the usual menu for choosing a system, works on a Mac unchanged.`,
    },
    handover: {
      title: 'The kernel takes over',
      body: `[[grub|GRUB]] puts the kernel into memory and hands over control. From this moment the bootloaders are not needed.

The [[kernel|kernel]] finds the devices, mounts the disk and starts the first program, [[systemd|systemd]]. That one brings up everything else, up to the login window.`,
    },
    stuck: {
      title: 'The screen froze',
      body: 'You see the GRUB menu, pick an entry, and the screen goes dark forever. Each link only starts the next one.',
    },
    'where-stopped': {
      title: 'Where did the chain break?',
      body: `Three people write: “Linux does not boot”. But they saw different things. Use their words to find the link that failed.

The cases are training ones, but this is how the project reasons.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Booting is a relay race. The place where it stops narrows the search at once.
- The Apple links are not changed. The Linux world starts at [[aura|Aura]].
- Aura can receive a new kernel over USB from another computer. That is how developers test builds without writing to the disk.`,
    },
  },
  annotations: {},
  quizzes: {
    'stuck-at-grub': {
      question: 'Who is the first suspect?',
      explain:
        'GRUB showed its menu, so every link before it worked. It passed control to the **kernel**, and there everything stopped.',
      wrong: {
        iboot: 'iBoot finished earlier: otherwise there would be no menu.',
        aura: 'Aura finished earlier: U-Boot and then GRUB started after it.',
        systemd: 'systemd never got its turn: a living kernel starts it.',
      },
      tags: { kernel: 'first after GRUB' },
    },
  },
  tasks: {
    'where-stopped': {
      prompt: 'Find the guilty link in each case.',
      goals: { solved: 'All three links are found' },
      hints: [
        'Find the last link that certainly worked.',
        'Suspect the one that should have started right after it.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'With an answer like this the person can be helped.',
    },
  },
} satisfies LessonTexts<typeof lesson>
