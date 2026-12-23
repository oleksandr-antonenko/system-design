import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Reverse engineering. Reading hardware by its tracks',
  summary: 'How to learn the registers of a device that has no documentation.',
  preview: {
    alt: 'Diagram: reverse engineering, a transparent layer between a system and a chip records every access as an even track',
  },
  labels: {
    macos: { name: 'macOS', note: 'knows how to control it' },
    hv: { name: 'Aura hypervisor', note: 'stands between them' },
    log: { name: 'MMIO trace', note: 'a record of accesses' },
    pwm: { name: 'Unknown device', note: 'what are the registers?' },
    'slot:on': { name: 'Which register holds the “on” time?' },
    'slot:period': { name: 'How long is a full cycle? Add both times.' },
    'slot:off': { name: 'How does macOS switch the light off?' },
    'run:wrong-on': {
      name: 'Compare 25 % and 75 %. The “on” time must grow together with the brightness.',
    },
    'run:wrong-period': {
      name: 'A cycle has 240 + 720 = 960 ticks. A microsecond has 24, so divide.',
    },
    'run:wrong-off': {
      name: 'Look at the last record of the trace: to which address does macOS write zero?',
    },
    'run:decoded': {
      name: 'You decoded the device. These notes are enough to write a driver.',
    },
  },
  steps: {
    'no-manual': {
      title: 'There will be no manual',
      body: `Apple does not publish descriptions of its chips. We only know that the [[pwm|device]] exists and that [[macos|macOS]] controls it.

**Reverse engineering** means learning how a thing works by watching it.`,
    },
    listener: {
      title: 'Place a listener',
      body: `[[hv|Aura]] can act as a hypervisor: it runs macOS inside itself, and macOS thinks it is alone.

Every access to the registers goes through Aura, which writes it to a [[log|log]]. Move the brightness slider and see which numbers went to the device.`,
      more: {
        title: 'What it looks like in practice',
        body: `You need two computers and a USB cable. The MacBook runs Aura, and the second computer runs the run_guest.py script from the proxyclient/tools folder.

For each kind of device people write a small tracer in Python: it labels the registers that are already understood.

On new chips this is harder, and the project is still working out the procedure. Ask the team before your first try.`,
      },
    },
    clean: {
      title: 'What is allowed and what is not',
      body: `Apple code is protected by copyright. If you copy it, even “in your own words”, the driver may be rejected and the project may get into trouble.

In Aurora you may study hardware and firmware with any tool. But only **your own description** is published: what a register means and how to talk to it. Listings, Apple files and serial numbers stay out.`,
    },
    decode: {
      title: 'Decode the trace',
      body: `The brightness slider was moved three times. **W** means “write”. All addresses start with 0x235044000, only the tail matters.

Compare what changes between the records and fill the notes. The trace is a training one, but the numbers are calculated for the real controller.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Change one thing and see what changed in the trace.
- Write down facts about the hardware, not the code of others.
- You already know the number 0x4021: bits 0, 5 and 14 from the MMIO lesson.`,
    },
  },
  annotations: {},
  quizzes: {
    allowed: {
      question: 'Which way suits a newcomer to the project?',
      options: {
        copy: 'Take apart the macOS driver and rewrite it in C',
        trace: 'Record the accesses to the hardware and describe the registers',
        leak: 'Find internal Apple documents on the web',
      },
      explain:
        'Watching hardware is fine: a trace holds **facts**, not code. Written down in your own words and your own code, they can be published.',
      wrong: {
        copy: 'A function translated to C is still the code of somebody else. The project will not accept it.',
        leak: 'These are closed materials of another company. They have no place in an open project.',
      },
    },
  },
  tasks: {
    decode: {
      prompt: 'Fill the notes about the registers using the trace.',
      goals: {
        register: 'The brightness register is found',
        all: 'The cycle and switching off are right too',
      },
      hints: [
        'Which number grew when the brightness went up?',
        'Divide 960 ticks by 24 ticks in a microsecond.',
        'The right fragments are outlined.',
      ],
      solvedNote:
        'The same 40 microseconds are in the MacBook Pro device tree: 40000 nanoseconds.',
    },
  },
} satisfies LessonTexts<typeof lesson>
