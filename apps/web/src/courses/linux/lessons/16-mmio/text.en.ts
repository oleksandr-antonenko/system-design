import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'MMIO. The switches of a device',
  summary: 'How numbers at special addresses light up real LEDs.',
  preview: {
    alt: 'Diagram: MMIO, a driver writes numbers into a row of controller registers, and they light up the LEDs under the keys',
  },
  labels: {
    light: { name: 'light.c', note: 'writes numbers' },
    regs: { name: 'PWM registers', note: 'from 0x235044000' },
    led: { name: 'Key LEDs', note: 'shine under the keys' },
    'slot:on_reg': { name: 'Where does the “on” time go?' },
    'slot:off_reg': { name: 'Where does the “off” time go?' },
    'slot:bits': { name: 'Which switches go up?' },
    'run:same-on': {
      name: 'Both numbers went into one register, the other stayed empty.',
    },
    'run:same-off': {
      name: 'Both numbers went into one register, the other stayed empty.',
    },
    'run:swapped': {
      name: 'The times are swapped: the LED is on longer than it should be. Hardware registers do not check meaning.',
    },
    'run:no-output': {
      name: 'The controller is counting, but its output is not connected to the LEDs.',
    },
    'run:stale': {
      name: 'The new numbers are written, but nobody told the controller to apply them.',
    },
    'run:bright': {
      name: 'A quarter of the brightness. You control the hardware directly.',
    },
  },
  steps: {
    switches: {
      title: 'A device is a control panel',
      body: `A device has **registers**. They are cells that look like memory but work like switches and knobs on a panel.

Write a number to ordinary memory, and it just lies there. Write it to a [[regs|register]], and the device does something.`,
      more: {
        title: 'Why not just *address = number',
        body: `The compiler thinks memory is ordinary: it may swap writes or drop an “extra” one. For switches the order matters.

writel forbids such liberties. And the address itself first comes from ioremap, which probe takes care of.`,
      },
    },
    mmio: {
      title: 'How to reach a switch',
      body: `Registers are visible as ordinary addresses. This is **MMIO** (memory-mapped I/O).

The function **writel(number, address)** writes to a register, **readl(address)** reads.

An address is made of two parts: where the chip begins and how far to step. light->base + 0x1c means “from the beginning of the chip step 0x1c bytes”.`,
    },
    pwm: {
      title: 'How to get half the light',
      body: `An [[led|LED]] can only be on or off. How do we get a quarter of the brightness?

By blinking. It is on for 25 % of the time and off for 75 %. The blinking is so fast that the eye sees a steady dim light. This is **PWM** (pulse-width modulation).`,
    },
    cycles: {
      title: 'Time is counted in cycles',
      body: `The [[regs|controller]] blinks by itself, without the processor. It only has to be told how long to be on and how long to be off.

It measures time in **cycles**, the ticks of its clock. One blink is 960 cycles here. For a quarter of the brightness: 240 on, 720 off.

There are two registers for these numbers: ON_CYCLES and OFF_CYCLES.`,
    },
    'three-bits': {
      title: 'Three switches in one register',
      body: `Now switch it on. The third register, CTRL, is for that. It has 32 bits, and each is a separate switch. We need three:

- **ENABLE**, bit 0: start blinking;
- **OUTPUT_ENABLE**, bit 14: connect the output to the lights;
- **UPDATE**, bit 5: take the new numbers.`,
    },
    bits: {
      title: 'How to raise several at once',
      body: `**BIT(5)** is a number in which only switch five is up. The sign **|** puts switches together: BIT(0) | BIT(5) raises both.

A register is written as a whole, so all the switches you need are listed at once. We need 0, 5 and 14.`,
    },
    'write-registers': {
      title: 'Light it to a quarter',
      body: `The registers and bits come from the real driver. Simplified on the bench: how the chip really behaves with a forgotten bit may differ.`,
    },
    summary: {
      title: 'What to remember',
      body: `- A register is a switch cell at a special address.
- Write with writel, read with readl.
- Hardware does not check meaning: mix up a register and you get odd behaviour with no error at all.
- How do we know which bit does what? The reverse engineering lesson is about that.`,
    },
  },
  annotations: {},
  quizzes: {
    'which-number': {
      question: 'Which number goes into the register?',
      options: {
        sum: '19, that is 0 + 5 + 14',
        mask: '0x4021',
        hex: '0x0514',
      },
      explain:
        'Bits are powers of two: 1 + 32 + 16384 = 16417, or **0x4021** in hexadecimal. Remember it: it comes back in the lesson about traces.',
      wrong: {
        sum: 'Add the values of the bits, not their numbers.',
        hex: 'These digits are bit numbers, not a ready value.',
      },
    },
  },
  tasks: {
    'write-registers': {
      prompt: 'Complete the three writes so that the keys glow at 25 %.',
      goals: { bright: 'Brightness is exactly 25 %' },
      hints: [
        'The register names speak for themselves.',
        'Read the comments next to the bits: you need all three.',
        'The right fragments are outlined.',
      ],
      solvedNote:
        'Three writes and the keyboard glows. This is the heart of the driver.',
    },
  },
} satisfies LessonTexts<typeof lesson>
