import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Probe. The driver meets the device',
  summary:
    'The main function of any driver and what to do when things go wrong.',
  preview: {
    alt: 'Diagram: probe connects a driver and a controller while the neighbouring clock module is still waiting for its turn',
  },
  labels: {
    dtb: { name: 'Device tree', note: 'name and address' },
    core: { name: 'Device core', note: 'makes the pairs' },
    light: { name: 'light.c', note: 'your driver' },
    clock: { name: 'Clock driver', note: 'gives the frequency' },
    pwm: { name: 'PWM controller', note: 'powers the light' },
    'slot:match': { name: 'Which device tree name do we understand?' },
    'slot:check': { name: 'How do we know that getting the address failed?' },
    'slot:clock': { name: 'What to return when there is no clock yet?' },
    'run:no-match': {
      name: 'The device tree has no “light” name, so probe was not even called.',
    },
    'run:silent': {
      name: 'You returned 0, which means “all is well”. The kernel believed it and will not try again, but there is no light.',
    },
    'run:late-crash': {
      name: 'The function returned not NULL but an error code dressed as an address. The check missed it and the driver crashed later.',
    },
    'run:bound': {
      name: 'The driver works and calmly survives both troubles.',
    },
  },
  steps: {
    meeting: {
      title: 'Who calls your code?',
      body: `A driver has no main function. It tells the kernel: “I understand devices with this name”.

When the [[core|kernel]] finds the name in the [[dtb|device tree]], it calls the **probe** function.`,
    },
    checklist: {
      title: 'What probe does',
      body: `The device is there, but it cannot be used yet. The function probe gets it ready, and the steps are almost always the same:

- allocate memory for its own data;
- get access to the addresses of the device;
- switch on the clock and the power;
- tell the kernel: “the device is ready”.`,
    },
    cleanup: {
      title: 'Who cleans up after you',
      body: `Suppose the memory is allocated, the clock is on, and the last step failed. All of it has to be undone, or memory is lost and the chip wastes power. Such places used to be full of bugs.

Now there are functions with the prefix **devm_**. The kernel remembers what they took and gives it back by itself if probe fails or the driver is unloaded.`,
    },
    'too-early': {
      title: 'The neighbour is still asleep',
      body: `Drivers start in an unpredictable order. Yours needs a clock, but the [[clock|clock driver]] is not loaded yet. The kernel answers with the code **-EPROBE_DEFER**.`,
    },
    errors: {
      title: 'An error that looks like an address',
      body: `The function devm_platform_ioremap_resource returns the address where the chip is visible. And if it failed? An empty address would not explain why. So the error code is hidden in the address itself.

- **IS_ERR(x)** asks: is this an error?
- **PTR_ERR(x)** takes out its code.

The usual check “is the address empty?” misses such an error.`,
    },
    report: {
      title: 'Pass the error on',
      body: `If probe stumbles, it has to return the error code to the [[core|kernel]]. Returning 0 is a lie: “all is ready”.

The function **dev_err_probe** does two things at once: it writes the reason to the log and returns the code. If the code is -EPROBE_DEFER, it does not scare people with an error: this is ordinary waiting.`,
    },
    'write-probe': {
      title: 'Write probe',
      body: `This is the real backlight driver, shortened. Fill the gaps, and the run will test it in two unpleasant situations.

Many kernel functions return an error in place of an address. The **IS_ERR** macro recognises such an error and **PTR_ERR** takes out its code.`,
    },
    summary: {
      title: 'What to remember',
      body: `- The kernel calls probe when compatible matches.
- If something broke, return an error code. Returning 0 is lying to the kernel.
- -EPROBE_DEFER means “later”, not a disaster.
- Half of a good driver is careful handling of failures.`,
    },
  },
  annotations: {},
  quizzes: {
    defer: {
      question:
        'What does the kernel do if probe returns the code EPROBE_DEFER?',
      options: {
        fail: 'Gives up on the driver forever',
        wait: 'Stops booting and waits',
        later: 'Tries again later',
      },
      explain:
        'The kernel puts the device in a queue and repeats **probe** when new drivers appear. The order sorts itself out.',
      wrong: {
        fail: 'That is what an ordinary error like -EINVAL would do.',
        wait: 'Other devices should not have to wait.',
      },
    },
  },
  tasks: {
    'write-probe': {
      prompt:
        'Complete probe so that the driver works and does not crash on failures.',
      goals: {
        binds: 'The driver found its device',
        survives: 'Both troubles are handled',
      },
      hints: [
        'The name must match the general name from the device tree lesson.',
        'Tell the kernel honestly about the clock error.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'The kernel does it this way in drivers/pwm/pwm-apple.c.',
    },
  },
} satisfies LessonTexts<typeof lesson>
