import {
  Goal,
  bench,
  block,
  chain,
  file,
  fillAndRun,
  highlight,
  kernel,
  reset,
  route,
  signal,
  walk,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 23: всё вместе. Код — сокращённый drivers/pwm/pwm-apple.c, решение
// собрано с заголовками ядра 7.3. Подсказки короче, чем в уроках.

const WORK = ['trace', 'binding', 'driver', 'dts', 'test', 'patch'] as const

// Без линий: в задаче порядок ищет ученик.
const PARTS = [
  block('trace', 'user', 'MMIO trace'),
  block('binding', 'kernel', 'dt-bindings'),
  block('driver', 'driver', 'Driver'),
  block('dts', 'driver', 'Device tree'),
  block('test', 'user', 'Test on a Mac'),
  block('patch', 'kernel', 'Patch series'),
]

export default defineLesson(kernel, {
  slug: 'first-driver',
  labels: [
    'layer:user',
    'layer:kernel',
    'layer:driver',
    'trace',
    'binding',
    'driver',
    'dts',
    'test',
    'patch',
    'slot:compat',
    'slot:map',
    'slot:defer',
    'slot:bits',
    'slot:last',
    'slot:node',
    'run:unbound',
    'run:raw',
    'run:dark',
    'run:unregistered',
    'run:never-back',
    'run:off',
    'run:alive',
  ],
  steps: [
    {
      id: 'plan',
      ops: [...PARTS, ...chain(...WORK)],
      stage: [signal(...WORK)],
    },
    {
      id: 'order',
      ops: [reset(), ...PARTS, route(...WORK)],
      stage: [],
      task: {
        id: 'order',
        palette: [],
        goals: [{ id: 'arrived', goal: Goal.Arrived() }],
        solution: walk(...WORK),
      },
    },
    {
      id: 'whole',
      ops: [
        bench('whole', {
          files: [
            file(
              'pwm-light.c',
              `
static int light_apply(struct pwm_chip *chip, struct pwm_device *pwm,
                       const struct pwm_state *state)
{
    /* on and off are calculated here */
    writel(on, light->base + ON_CYCLES);
    writel(off, light->base + OFF_CYCLES);
    writel({{bits}}, light->base + CTRL);
    return 0;
}

static int light_probe(struct platform_device *pdev)
{
    light->base = {{map}};
    if (IS_ERR(light->base))
        return PTR_ERR(light->base);

    clk = devm_clk_get_enabled(dev, NULL);
    if (IS_ERR(clk))
        return {{defer}};

    chip->ops = &light_ops;
    return {{last}};
}

static const struct of_device_id light_match[] = {
    { .compatible = {{compat}} },
    { }
};`,
            ),
            file(
              't8103-j293.dts',
              `
&fpwm1 {
    status = {{node}};
};`,
            ),
          ],
          slots: {
            bits: ['0x4021', '0x0001'],
            map: ['0x235044000', 'devm_platform_ioremap_resource(pdev, 0)'],
            defer: ['dev_err_probe(dev, PTR_ERR(clk), "no clock\\n")', '0'],
            last: ['0', 'devm_pwmchip_add(dev, chip)'],
            compat: ['"apple,s5l-fpwm"', '"apple,macbook"'],
            node: ['"disabled"', '"okay"'],
          },
          outcomes: {
            raw: {
              when: { map: '0x235044000' },
              log: `
$ make
! error: incompatible integer to pointer conversion
# a physical address is not a kernel address`,
            },
            off: {
              when: { node: '"disabled"' },
              passes: ['builds'],
              log: `
$ boot
$ ls /sys/bus/platform/devices | grep pwm
! (empty)`,
            },
            unbound: {
              when: { compat: '"apple,macbook"' },
              passes: ['builds'],
              log: `
$ boot
$ ls /sys/bus/platform/devices | grep pwm
235044000.pwm
$ ls /sys/class/pwm
! (empty)`,
            },
            unregistered: {
              when: { last: '0' },
              passes: ['builds'],
              log: `
$ boot
$ ls /sys/bus/platform/drivers/light
235044000.pwm
$ ls /sys/class/pwm
! (empty)`,
            },
            'never-back': {
              when: { defer: '0' },
              passes: ['builds'],
              log: `
$ boot
+ first boot: the keys glow
$ boot
! second boot: the clock was late, the keys are dark`,
            },
            dark: {
              when: { bits: '0x0001' },
              passes: ['builds'],
              log: `
$ boot
$ ls /sys/class/leds
kbd_backlight
$ echo 128 > brightness
! keys: dark`,
            },
            alive: {
              passes: ['builds', 'glows'],
              log: `
$ boot
$ ls /sys/class/leds
+ kbd_backlight
$ echo 128 > brightness
+ keys: 50 %
$ boot, 20 times
+ the keys glow every time`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'whole',
        palette: [],
        surfaces: ['bench:whole'],
        goals: [
          { id: 'builds', goal: Goal.Passes({ check: 'builds' }) },
          { id: 'glows', goal: Goal.Passes({ check: 'glows' }) },
        ],
        solution: fillAndRun({
          bits: '0x4021',
          map: 'devm_platform_ioremap_resource(pdev, 0)',
          defer: 'dev_err_probe(dev, PTR_ERR(clk), "no clock\\n")',
          last: 'devm_pwmchip_add(dev, chip)',
          compat: '"apple,s5l-fpwm"',
          node: '"okay"',
        }),
      },
    },
    { id: 'next', ops: [], stage: [highlight('patch', 'ok')] },
  ],
})
