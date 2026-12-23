import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'First driver. A backlight from trace to patch',
  summary:
    'The finale: put a whole driver together and pick a real first task.',
  preview: {
    alt: 'Diagram: a first driver, all the parts of the course fold into one module and an even light turns on under the laptop keys',
  },
  labels: {
    'layer:user': { name: 'Research and testing' },
    'layer:kernel': { name: 'Agreements' },
    'layer:driver': { name: 'Code' },
    trace: { name: 'MMIO trace', note: 'learn the registers' },
    binding: { name: 'dt-bindings', note: 'describe the device' },
    driver: { name: 'Driver', note: 'teach the kernel' },
    dts: { name: 'Device tree', note: 'turn it on in the model' },
    test: { name: 'Test on a Mac', note: 'check by hand' },
    patch: { name: 'Patch series', note: 'send it' },
    'slot:bits': { name: 'The number for the CTRL register' },
    'slot:map': { name: 'How do you get the register address?' },
    'slot:defer': { name: 'There is no clock yet. What to return?' },
    'slot:last': { name: 'The last action of probe' },
    'slot:compat': { name: 'The name of the device' },
    'slot:node': { name: 'The state of the node in this model' },
    'run:raw': {
      name: 'The number from the device tree is a physical address. The kernel needs its own, and ioremap gives it.',
    },
    'run:off': {
      name: 'The node is off in the shared file of the chip. The model has to turn it on.',
    },
    'run:unbound': {
      name: 'The device is there, but the driver did not recognise its name.',
    },
    'run:unregistered': {
      name: 'probe finished, but the PWM subsystem never heard about the controller.',
    },
    'run:never-back': {
      name: 'It works now and then: probe lied to the kernel and was not called again.',
    },
    'run:dark': {
      name: 'The controller is on, but the output and the new values are not. You need three bits.',
    },
    'run:alive': {
      name: 'The keyboard glows on every boot. The driver is ready.',
    },
  },
  steps: {
    plan: {
      title: 'The whole way on one map',
      body: `You already know each part on its own. Together they are what porting is: [[trace|learn the registers]], [[binding|describe]], [[driver|write]], [[dts|turn on]], [[test|test]], [[patch|send]].`,
    },
    order: {
      title: 'Restore the order',
      body: 'We start with the [[trace|trace]]. What next? Think about what each next step needs to know.',
    },
    whole: {
      title: 'Put the driver together',
      body: `Six gaps, one per lesson. This is almost all of the real backlight driver, without the calculations.

If you forgot something, make a mistake: the log will help.`,
    },
    next: {
      title: 'Now for real',
      body: `First steps that do not require genius:

- read **drivers/pwm/pwm-apple.c** from start to end, you will understand almost everything;
- build your own kernel in a virtual machine: that is the next module;
- test a patch by somebody else on your MacBook and write what happened;
- find your model in github.com/aurora-silicon/hardware-validation: it shows what nobody has tested yet;
- join the project chat and ask where help is needed.

Testing patches is worth as much as code: developers do not own every model.`,
      more: {
        title: 'What this course leaves out',
        body: `- **DMA and IOMMU**: how a device reads memory by itself. Apple calls this block DART.
- **Networking**: the way of a packet through the kernel.
- **Containers**: how the kernel separates programs from each other.
- **Rust in the kernel**: the Apple graphics driver is written in it.

These are the next topics once a first driver makes sense.`,
      },
    },
  },
  annotations: {},
  tasks: {
    order: {
      prompt: 'Take the work from the trace to the patches.',
      goals: { arrived: 'The order is right' },
      hints: [
        'First people agree what the device is called, then they write code.',
        'The driver, then turning it on in the model, then testing.',
        'The next block is outlined on the map.',
      ],
      solvedNote:
        'In real life the steps go in circles, but this is the direction.',
    },
    whole: {
      prompt:
        'Fill the driver and the model file so that the light always works.',
      goals: {
        builds: 'The driver builds',
        glows: 'The keys glow on every boot',
      },
      hints: [
        'Run it and read the output: each error points at one gap.',
        'Three bits together give the number you saw in the trace.',
        'The right fragments are outlined.',
      ],
      solvedNote:
        'You have put together a driver that lives in the real kernel. Congratulations!',
    },
  },
  askAi: {
    lead: 'AI is good at explaining code. The signature under a patch is still yours, so ask it to explain, not to do the work for you.',
    template:
      'I am learning the Linux kernel. Explain the probe function from drivers/pwm/pwm-apple.c line by line in simple words: what the line does and what breaks without it. Do not write code for me. At the end ask me three questions to check that I understood.',
  },
} satisfies LessonTexts<typeof lesson>
