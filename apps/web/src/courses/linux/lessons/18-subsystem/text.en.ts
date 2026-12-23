import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Subsystem. Do not invent your own socket',
  summary: 'Why a good driver is small: subsystems do the rest for it.',
  preview: {
    alt: 'Diagram: a subsystem as a row of identical sockets in the kernel, a small driver plugs into one, the rest is ready',
  },
  labels: {
    gnome: { name: 'GNOME', note: 'the brightness key' },
    sysfs: { name: 'sysfs', note: 'the brightness file' },
    led: { name: 'LED class', note: 'all lamps' },
    ledpwm: { name: 'leds-pwm', note: 'a lamp on PWM' },
    pwmcore: { name: 'PWM core', note: 'all blinkers' },
    pwmapple: { name: 'pwm-apple', note: 'the Apple blinker' },
    hw: { name: 'PWM controller', note: 'hardware' },
    'slot:address': {
      name: 'The same controller, another address: what to write?',
    },
    'slot:chip': { name: 'An unknown chip: what to write?' },
    'slot:blink': { name: 'Blinking on a message: what to write?' },
    'run:address-wrong': {
      name: 'Request one. The controller is familiar, only its address is new. Where does the kernel learn addresses?',
    },
    'run:chip-wrong': {
      name: 'Request two. The kernel knows lamps and PWM, but not the registers of this chip. Who should know them?',
    },
    'run:blink-wrong': {
      name: 'Request three. The brightness can already be changed through a file. When to blink is not for the kernel to decide.',
    },
    'run:solved': { name: 'Three requests, and only one needed a new driver.' },
  },
  steps: {
    'own-way': {
      title: 'The driver works, but nobody sees it',
      body: `The [[pwmapple|driver]] can control the hardware. You could invent your own /dev/my-light file and your own commands.

But [[gnome|GNOME]] knows nothing about them. Every program would have to change for every laptop.`,
    },
    socket: {
      title: 'A standard socket',
      body: `A **subsystem** is the shared part of the kernel for devices of one kind: screens, sound, network, lamps.

It shows one face to programs and one list of functions to drivers. For GNOME the backlight of any laptop is the brightness file of the [[led|LED class]].`,
    },
    chain: {
      title: 'The nesting dolls of the backlight',
      body: `The MacBook keyboard light is a lamp powered by PWM. The kernel has a subsystem for each word: the [[led|LED class]] and the [[pwmcore|PWM core]].

Between them stands a ready driver, [[ledpwm|leds-pwm]]. It fits any board.`,
      more: {
        title: 'Who connected them?',
        body: `The device tree. The file of the model has a led-controller node with compatible “pwm-leds” and the line “pwms = <&fpwm1 0 40000>”. It says: “the lamp is connected to the fpwm1 controller, one cycle lasts 40000 nanoseconds”.

Not a single line of C.`,
      },
    },
    'what-to-write': {
      title: 'What has to be written?',
      body: `You got three requests. For each one choose the smallest work that is enough. The rest is already in the kernel.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Before writing a driver, find its subsystem: a folder in drivers/ and a similar neighbour.
- A driver is responsible for one thing: how to talk to this hardware.
- The real [[pwmapple|pwm-apple]] is about 160 lines. The rest was already written.`,
    },
  },
  annotations: {},
  quizzes: {
    'what-is-new': {
      question: 'Which of these had to be written for the MacBook?',
      explain:
        'Only **pwm-apple**: nothing else knows the Apple registers. Everything else worked on other boards years before the M1.',
      wrong: {
        led: 'The LED class is shared by all lamps.',
        ledpwm: 'leds-pwm fits any lamp on PWM.',
        pwmcore: 'The PWM core is shared by all controllers.',
      },
      tags: { pwmapple: 'new' },
    },
  },
  tasks: {
    'what-to-write': {
      prompt: 'Choose the smallest work for each request.',
      goals: { solved: 'All three requests are solved' },
      hints: [
        'What is new here: the address, the chip or a wish of the user?',
        'Addresses live in the device tree, knowledge of registers in a driver, wishes in programs.',
        'The right fragments are outlined.',
      ],
      solvedNote:
        'Every job starts with this question: what has already been written before us?',
    },
  },
} satisfies LessonTexts<typeof lesson>
