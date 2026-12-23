import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Interrupt. The hardware calls you',
  summary: 'How a device reports an event and why its handler must not sleep.',
  preview: {
    alt: 'Diagram: an interrupt, a short signal runs from the laptop lid sensor to the processor, long work moves to a separate block',
  },
  labels: {
    lid: { name: 'Lid sensor', note: 'knows if it is closed' },
    aic: { name: 'Interrupt controller', note: 'passes the call' },
    handler: { name: 'lid_irq()', note: 'answers at once' },
    thread: { name: 'lid_thread()', note: 'works calmly' },
    desktop: { name: 'GNOME', note: 'puts it to sleep' },
    'slot:first': { name: 'What comes right after the call?' },
    'slot:result': { name: 'What to answer the kernel?' },
    'slot:pause': { name: 'How to wait 20 milliseconds?' },
    'run:sleeping': {
      name: 'msleep asks the kernel to switch to other work, and inside an interrupt that is forbidden.',
    },
    'run:nobody': {
      name: 'You answered “not mine”. After many such calls the kernel switched the line off.',
    },
    'run:no-thread': {
      name: 'The call was taken, but the second half never started, so nobody heard about the lid.',
    },
    'run:burning': {
      name: 'The event arrived. But mdelay spins in place and occupies a processor core, although sleeping is allowed here.',
    },
    'run:closed': {
      name: 'The lid is closed, the system goes to sleep. All polite.',
    },
  },
  steps: {
    polling: {
      title: 'Ask all the time?',
      body: `The [[lid|sensor]] knows whether the lid is closed. The [[handler|driver]] could ask it a thousand times a second.

But a lid is closed a couple of times a day. All the other questions just heat the processor and drain the battery.`,
    },
    doorbell: {
      title: 'A doorbell',
      body: `An **interrupt** is a signal from a device: “something happened”. It is like a doorbell: you do not have to look outside every minute.

The [[lid|sensor]] sends a signal, the [[aic|interrupt controller]] passes it to the processor. The processor drops its work and calls a function of the [[handler|driver]].`,
    },
    ack: {
      title: 'Say “I hear you”',
      body: `The [[lid|sensor]] rings until somebody answers. The answer is called **acknowledge**, or ACK for short. Usually it is a write to a register of the device, the familiar writel.

If you forget it, the bell never stops. The processor calls [[handler|your function]] again and again and gets nothing else done.`,
    },
    'two-halves': {
      title: 'Fast and slow',
      body: `While the handler works, this processor core does nothing else. Even the mouse may freeze. So the work is split in two:

- the [[handler|first half]] says “I hear you” and leaves at once;
- the [[thread|second half]] is a separate thread that does everything slow.

Remember the rule from the lock lesson? Only those with a place in the queue of the scheduler may fall asleep.`,
    },
    replies: {
      title: 'Three replies of a handler',
      body: `Several devices may share one bell. So the [[handler|first half]] tells the kernel how it ended:

- **IRQ_NONE**: it was not for me;
- **IRQ_HANDLED**: I did everything myself;
- **IRQ_WAKE_THREAD**: I answered, wake the [[thread|second half]].`,
    },
    pause: {
      title: 'Two ways to wait',
      body: `When the lid closes, the contact of the sensor trembles: closed, open, closed again. We have to wait 20 milliseconds until it settles.

- **msleep(20)** sleeps. The processor works for others meanwhile.
- **mdelay(20)** spins in an empty loop. The processor is busy.

You have seen the difference in the scheduler lesson.`,
    },
    'write-handler': {
      title: 'Handle the closing lid',
      body: `Put both halves together. The device is a training one, the rules and the kernel messages are real.`,
    },
    summary: {
      title: 'What to remember',
      body: `- The device reports an event itself, no need to keep asking.
- In the first half: answer the device and leave. No sleeping.
- Everything long goes into the second half.
- If you see “scheduling while atomic”, somebody slept where they must not.`,
    },
  },
  annotations: {},
  quizzes: {
    'who-may-sleep': {
      question: 'Who is allowed to sleep here?',
      explain:
        '**lid_thread()** is an ordinary kernel thread. It can be put aside and continued later, and the system will not notice.',
      wrong: {
        aic: 'The controller is hardware, it only passes the signal.',
        handler:
          'It interrupted the work of someone else. If it sleeps, that work hangs too.',
      },
      tags: { thread: 'may sleep' },
    },
  },
  tasks: {
    'write-handler': {
      prompt:
        'Complete the handler so that the system learns about the closed lid.',
      goals: {
        event: 'The event reached the system',
        polite: 'The processor does not wait in vain',
      },
      hints: [
        'The first half needs an answer to the device: ACK.',
        'After the answer, ask the kernel to wake the second half.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'The keyboard, the touchpad and Wi-Fi work the same way.',
    },
  },
} satisfies LessonTexts<typeof lesson>
