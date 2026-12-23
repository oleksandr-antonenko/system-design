import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Device tree. A map of the hardware for the kernel',
  summary:
    'How the kernel learns what is in the laptop and at which addresses.',
  preview: {
    alt: 'Diagram: a device tree branches from the processor to the devices of a laptop, one branch leads the kernel to a controller',
  },
  labels: {
    aura: { name: 'Aura', note: 'brings the map' },
    dtb: { name: 'Device tree', note: 'the list of devices' },
    ofcore: { name: 'Device core', note: 'looks for drivers' },
    driver: { name: 'PWM driver', note: 'knows how to control' },
    pwm: { name: 'PWM controller', note: 'powers the key light' },
    'slot:compatible': { name: 'What is the device called?' },
    'slot:reg': {
      name: 'At which address does it live? The node name is a hint.',
    },
    'slot:status': { name: 'Is it connected?' },
    'run:disabled': {
      name: 'The node is off, so the kernel walked past. That marks parts of the chip this model does not use.',
    },
    'run:no-driver': {
      name: 'The kernel saw the device, but no driver has this name. There is no error in the log either, just silence.',
    },
    'run:bad-address': {
      name: 'There is nothing at this address. The chip answered with an error and the kernel stopped.',
    },
    'run:found': {
      name: 'The name matches, the address is right: the driver found its device.',
    },
  },
  steps: {
    blind: {
      title: 'The kernel is blind',
      body: `A USB device says who it is. But the [[pwm|backlight controller]] inside the M1 chip is silent. The kernel can neither see it nor guess the address.

Trying every address is not an option: a wrong access brings the system down.`,
    },
    map: {
      title: 'It needs a map',
      body: `A **device tree** is a text that describes the hardware: what there is, where it is, what it is connected to.

People write it, one file for each model. The command make dtbs turns the text into a compact file, and [[aura|Aura]] hands it to the kernel at boot.`,
      more: {
        title: 'And on an ordinary PC?',
        body: 'There the firmware brings the map in the ACPI format, and devices on the PCI bus answer for themselves. The ARM world usually uses a device tree.',
      },
    },
    match: {
      title: 'The kernel introduces a device to a driver',
      body: `The [[ofcore|kernel]] reads the [[dtb|map]] record by record. Each one carries the name of a device.

Every [[driver|driver]] also has a list of names it understands. If the names match, the kernel gives the device to that driver. If nobody matches, the device is left alone, and there is no error in the log.`,
    },
    node: {
      title: 'One entry on the map',
      body: `An entry (a node) has three main fields:

- **compatible**: the names used to find a driver;
- **reg**: the address and the size;
- **status**: whether the device is on.

The M1 backlight has two names in compatible: first the exact “apple,t8103-fpwm”, then the general “apple,s5l-fpwm”. The driver itself lists only the general one.`,
    },
    address: {
      title: 'How an address is written',
      body: `The M1 backlight is at the address 0x235044000. A device tree splits numbers into parts of 32 bits, and this address is longer. So it is written as two numbers: the high part and the low part, the last eight digits.

An example with a made-up address: 0x712345000 becomes **0x7 0x12345000**. The size follows in the same way, as two numbers: **0x0 0x4000**.`,
    },
    'write-node': {
      title: 'Put the backlight on the map',
      body: `This is a real node from the kernel. The address is written in two halves: the high one, then the low one. The node name **pwm@235044000** tells you what the result should be.`,
    },
    summary: {
      title: 'What to remember',
      body: `- A device tree is a map of the hardware, not code.
- **compatible** connects a device and a driver.
- A new MacBook model with the same chip often means a new device tree file, not a new driver.`,
    },
  },
  annotations: {},
  quizzes: {
    'two-names': {
      question: 'Why does the device have two names?',
      options: {
        backup: 'The second is a spare in case of a typo',
        'new-chip': 'An old driver fits new chips too',
        mistake: 'It is redundant, one can go',
      },
      explain:
        'The kernel takes the names in order. The driver lacks the exact one but has the **general** one, so it fits. If the M1 turns out to be special, its exact name is added to the driver and the map stays the same.',
      wrong: {
        backup: 'Both names are right, one is just more exact.',
        mistake:
          'Without the exact name this chip could not be told apart later.',
      },
    },
  },
  tasks: {
    'write-node': {
      prompt:
        'Fill the node so that the driver finds the backlight controller.',
      goals: { found: 'The controller appears in /sys/class/pwm' },
      hints: [
        'The names in compatible are about the chip and the block, not about its purpose.',
        'The address 0x235044000 is 0x2 and 0x35044000.',
        'The right fragments are outlined.',
      ],
      solvedNote: 'This is how the kernel really describes it: see t8103.dtsi.',
    },
  },
} satisfies LessonTexts<typeof lesson>
