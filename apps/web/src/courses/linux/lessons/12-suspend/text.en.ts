import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Suspend. Why the laptop does not sleep',
  summary: 'What happens under a closed lid and who keeps it awake.',
  preview: {
    alt: 'Diagram: suspend, blocks next to a closed laptop go dark one after another and only one of them keeps glowing red',
  },
  labels: {
    lid: { name: 'systemd', note: 'noticed the closed lid' },
    pm: { name: 'Power management', note: 'sends everybody to sleep' },
    tasks: { name: 'Programs', note: 'freeze in place' },
    drivers: { name: 'Drivers', note: 'put devices to sleep' },
    hw: { name: 'Devices', note: 'use almost no power' },
    'slot:culprit': { name: 'Who refused to sleep?' },
    'slot:result': { name: 'What did the kernel do?' },
    'slot:fix': { name: 'How to fix it?' },
    'run:wrong-culprit': {
      name: 'The programs froze fine: it says completed. Look at the line right after.',
    },
    'run:wrong-result': {
      name: 'Read the last lines: the programs are running again, the sleep is over.',
    },
    'run:wrong-fix': {
      name: 'The programs are not to blame. The driver itself says what it cannot do.',
    },
    'run:solved': {
      name: 'One driver cancelled the sleep of the whole system. You found it in the log.',
    },
  },
  steps: {
    'not-off': {
      title: 'Sleep is not power-off',
      body: `Power-off clears the memory, and in the morning everything boots again. In sleep the memory stays powered: open windows and texts lie there until morning.

Almost everything else goes quiet. This is **suspend**. The laptop wakes up in a second, because there is nothing to boot.

But if some [[hw|device]] did not fall asleep, the battery is empty by morning.`,
    },
    freeze: {
      title: 'First the programs freeze',
      body: `The lid is closed. [[lid|systemd]] asks the [[pm|kernel]] to sleep.

First the kernel stops the [[tasks|programs]], each one where it was. Otherwise a program could ask for a file from a disk that is already asleep.`,
    },
    order: {
      title: 'Then the devices fall asleep',
      body: `The kernel does not know how to put your Wi-Fi or your screen to sleep. The [[drivers|drivers]] know. So the kernel goes round and calls the function **suspend** of each one.

The driver saves the settings of its [[hw|device]] and switches it off. The processor goes quiet last.`,
    },
    refuse: {
      title: 'One against all',
      body: `The function suspend returns a result. Zero means “the device sleeps”, a negative number means “it did not work”.

Sleeping with half of the hardware switched off is dangerous. So at the first error the kernel cancels the sleep and wakes everybody up. One unfinished [[drivers|driver]] is enough to keep a laptop awake.`,
    },
    wake: {
      title: 'Getting up in reverse',
      body: `A key is pressed. The [[hw|devices]] get power, and the kernel calls the function **resume** of each [[drivers|driver]]. The [[tasks|programs]] come alive last.

Resume has a delicate job. A chip that lost power forgets its settings. The driver has to write them again, or the device is on but silent.`,
    },
    log: {
      title: 'Sleep leaves traces',
      body: `The kernel writes each step of the sleep to the log:

- **PM: suspend entry**: we began to fall asleep;
- **Freezing … completed**: the programs are frozen;
- **PM: suspend exit**: we woke up.

PM means power management. The kind of sleep stands in brackets next to entry. **s2idle** is the simplest: all devices sleep, and the processor simply does nothing.

If something went wrong, the answer lies between entry and exit.`,
    },
    'read-log': {
      title: 'Find who is awake',
      body: `The sleep command worked, but the screen came back at once. Fill in the report from the log.

The log is real, from our virtual machine. We only shortened it.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Sleep goes through every driver. That is why it often breaks on a new laptop.
- It does not fall asleep: look in dmesg for PM lines and the word failed.
- Something is gone after sleep: look at the resume of that driver.`,
    },
  },
  annotations: {},
  quizzes: {
    'no-wifi': {
      question:
        'After sleep all works, but Wi-Fi is gone. It was there before. Who is the suspect?',
      options: {
        router: 'The home router',
        resume: 'The resume function of the Wi-Fi driver',
        battery: 'The battery: there was not enough charge',
      },
      explain:
        'The device worked before sleep and vanished after it. So the driver could not **wake** it or did not restore the settings.',
      wrong: {
        router: 'Then Wi-Fi would see networks but fail to connect.',
        battery: 'Everything else works, so there is enough power.',
      },
    },
  },
  tasks: {
    'read-log': {
      prompt: 'Fill in the report about the failed sleep.',
      goals: {
        culprit: 'The culprit is found',
        solved: 'It is clear what happened and how to fix it',
      },
      hints: [
        'Look for the first line where something is not supported or failed.',
        'The last two lines tell how it ended.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'A porting project is waiting for reports like this.',
    },
  },
} satisfies LessonTexts<typeof lesson>
