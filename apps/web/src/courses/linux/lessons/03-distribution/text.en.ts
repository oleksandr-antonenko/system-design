import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Distribution. The kernel is not the whole system',
  summary: 'Which projects make up Linux and where to take a bug.',
  preview: {
    alt: 'Diagram: a distribution gathers modules around the kernel: graphics, service start-up, libraries and device firmware',
  },
  labels: {
    desktop: { name: 'GNOME', note: 'the desktop' },
    mesa: { name: 'Mesa', note: 'draws with the GPU' },
    systemd: { name: 'systemd', note: 'starts services' },
    libc: { name: 'glibc', note: 'ready-made functions' },
    kernel: { name: 'Linux kernel', note: 'talks to the hardware' },
    firmware: { name: 'Wi-Fi firmware', note: 'code inside the chip' },
    'slot:wifi': { name: 'Who should hear about Wi-Fi?' },
    'slot:game': { name: 'Who should hear about the game?' },
    'slot:service': { name: 'Who should hear about the backup?' },
    'run:wifi-wrong': {
      name: 'The first report was closed. The word probe and a driver name in dmesg point to the kernel.',
    },
    'run:game-wrong': {
      name: 'The second report was closed. dmesg is clean and the crash is inside a Mesa library.',
    },
    'run:service-wrong': {
      name: 'The third report was closed. systemd is what runs .service files.',
    },
    'run:routed': {
      name: 'All three reports reached people who can fix them.',
    },
  },
  steps: {
    'only-kernel': {
      title: 'A kernel alone shows nothing',
      body: `The [[kernel|kernel]] has started and knows the hardware. But there are no windows, no browser, not even a login prompt.

The kernel is an engine. To drive, you need the whole car.`,
    },
    neighbours: {
      title: 'The neighbours',
      body: `Separate projects work around the [[kernel|kernel]], each with authors of its own:

- [[systemd|systemd]] starts everything else after boot;
- [[libc|glibc]] gives programs ready functions, printf for example;
- [[mesa|Mesa]] can draw with the graphics card;
- [[desktop|GNOME]] shows windows and menus.`,
    },
    assembled: {
      title: 'Who puts the car together',
      body: `Putting all this together by hand takes long. A **distribution** takes the kernel and hundreds of projects around it, tests them together and gives you a ready system. Fedora, Arch and Debian are distributions.

The Aurora Silicon project is not a distribution. It makes a [[kernel|kernel]] for the MacBook, and distributions take that kernel into their packages.`,
    },
    firmware: {
      title: 'Code inside the hardware',
      body: `**Firmware** is a program inside the device itself, for example the [[firmware|Wi-Fi chip]]. Usually the vendor writes it.

The kernel loads the firmware into the chip and then talks to it. If their versions do not match, the device stays silent even with a correct driver.`,
    },
    gpu: {
      title: 'The graphics card is special',
      body: 'A picture goes through [[mesa|Mesa]], then the [[kernel|kernel]], then to the graphics card.',
    },
    triage: {
      title: 'Where does the bug go?',
      body: `Three users sent complaints. Use the symptoms to decide whose code it is.

The main clue is **dmesg**, the kernel log. If a device is missing or a driver complains, there will be a line in it.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Linux is many projects, the kernel is just one of them.
- dmesg complains about a driver: start with the kernel. dmesg is clean: look higher.
- Taking a fix to where the code lives is called working **upstream**.`,
    },
  },
  annotations: {},
  quizzes: {
    'gpu-parts': {
      question: 'How many drivers does a graphics card need?',
      options: {
        one: 'One, in the kernel',
        two: 'Two: in the kernel and in Mesa',
        zero: 'None, GNOME does the drawing',
      },
      explain:
        'The **kernel** part hands out memory and sends work to the card. The **Mesa** part translates the commands of a game into the language of this card. For the M1 both were written.',
      wrong: {
        one: 'The kernel does not know what a shader is: Mesa prepares the commands.',
        zero: 'GNOME asks Mesa and does not know the card itself.',
      },
    },
  },
  tasks: {
    triage: {
      prompt: 'Send each bug to the right project.',
      goals: { routed: 'All three reports are accepted' },
      hints: [
        'Check whether the complaint has a line from a driver.',
        'The name of the crashed file hints at the project: libvulkan is graphics.',
        'The right answers are outlined.',
      ],
      solvedNote: 'The right address saves weeks for you and the developers.',
    },
  },
} satisfies LessonTexts<typeof lesson>
