import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Oops. Reading a kernel crash report',
  summary: 'Three lines that almost always name the culprit.',
  preview: {
    alt: 'Diagram: an oops, one module glows with alarm in a row of kernel modules, a chain of calls leads back from it to the cause',
  },
  labels: {
    ledpwm: { name: 'leds-pwm', note: 'asks for light' },
    light: { name: 'light.c', note: 'it crashed here' },
    regs: { name: 'PWM registers', note: 'never reached' },
    'slot:tool': { name: 'Which script finds the line of code?' },
    'slot:what': { name: 'Which pointer turned out empty?' },
    'slot:order': { name: 'What must probe do earlier?' },
    'run:wrong-tool': {
      name: 'checkpatch looks at style, it will not find the line.',
    },
    'run:wrong-reason': {
      name: 'The line is found. An addition led to 0x1c: an empty pointer plus ON_CYCLES.',
    },
    'run:still-crashes': {
      name: 'As soon as the controller is declared ready, it is asked for light. But there is no address yet.',
    },
    'run:fixed': {
      name: 'First the address, then “I am ready”. The crash is gone.',
    },
  },
  steps: {
    calm: {
      title: 'Do not panic',
      body: `An **oops** is a kernel report about an error in its own code. It looks scary: dozens of lines, numbers, registers.

You do not have to read it all. Three lines are enough. The machine may keep running after an oops, but do not trust it: reboot.`,
    },
    'three-lines': {
      title: 'The three lines you need',
      body: `- **Unable to handle…** says what happened and at which address.
- **pc** says where. PC means program counter: the place the processor was executing at that moment.
- **Call trace** says how we got there. Each function was called by the one a line below, so it is read from the bottom up.`,
      more: {
        title: 'If the machine died and the log is gone',
        body: `On a MacBook, developers read the log over a serial port: a second computer on USB-C and a tool from the Aura set.

Without a second computer pstore can help: the kernel saves its last lines, and after a reboot they are in /sys/fs/pstore. It does not work on every machine.`,
      },
    },
    offset: {
      title: 'How to read the place of the crash',
      body: `The pc line says, for example, light_apply+0x5c/0xb0 [light]. Part by part:

- **light_apply** is the function where it broke;
- **0x5c** is how far from its beginning, in bytes;
- **0xb0** is the length of the whole function;
- **[light]** is the module it lives in.

So the crash is about in the middle of light_apply. A program finds the exact line, you will do that in practice.`,
    },
    address: {
      title: 'What the address tells you',
      body: 'The crash happened at address 0x1c. The real registers of the controller start at huge numbers. And the ON_CYCLES offset is exactly 0x1c.',
    },
    investigate: {
      title: 'Investigate the crash',
      body: 'Here are the report and a plan. The Call trace shows that light_apply was called while probe was still running.',
    },
    summary: {
      title: 'What to remember',
      body: `- What, where, who called: three lines.
- A small address almost always means “an empty pointer plus the offset of a field”.
- Declare the device ready last: it may be called the same second.`,
    },
  },
  annotations: {},
  quizzes: {
    'small-address': {
      question: 'What does it mean?',
      options: {
        'broken-chip': 'The chip is broken',
        'null-base':
          'The register address is empty, and 0x1c was added to zero',
        memory: 'Memory ran out',
      },
      explain:
        'NULL is zero. Zero plus **0x1c** gives the address in the report. So the driver took the right register, but from an empty start.',
      wrong: {
        'broken-chip': 'The access never reached the chip.',
        memory:
          'A lack of memory looks different: the log would say “Out of memory”.',
      },
    },
  },
  tasks: {
    investigate: {
      prompt: 'Find the line, the cause and the fix.',
      goals: {
        line: 'The line of code is found',
        fixed: 'The driver no longer crashes',
      },
      hints: [
        'The name of the script says it: function and address to line.',
        'The register is added to the start, which is kept in light->base.',
        'The right fragments are outlined.',
      ],
      solvedNote:
        'Report, line, cause, fix: almost any oops is repaired this way.',
    },
  },
} satisfies LessonTexts<typeof lesson>
