import {
  Goal,
  bench,
  block,
  chain,
  file,
  fillAndRun,
  highlight,
  kernel,
  signal,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 15: probe. Учебный light.c — сокращённый drivers/pwm/pwm-apple.c;
// решение собрано с заголовками ядра 7.3.

export default defineLesson(kernel, {
  slug: 'probe',
  labels: [
    'dtb',
    'core',
    'light',
    'clock',
    'pwm',
    'slot:match',
    'slot:check',
    'slot:clock',
    'run:no-match',
    'run:late-crash',
    'run:silent',
    'run:bound',
  ],
  steps: [
    {
      id: 'meeting',
      ops: [
        block('dtb', 'boot', 'Device tree'),
        block('core', 'kernel', 'Device core'),
        block('light', 'driver', 'light.c'),
        block('clock', 'driver', 'Clock driver'),
        block('pwm', 'hw', 'PWM controller'),
        ...chain('dtb', 'core', 'light', 'pwm'),
        ...chain('light', 'clock'),
      ],
      stage: [signal('dtb', 'core', 'light', 'pwm')],
    },
    {
      id: 'checklist',
      ops: [],
      stage: [highlight('light', 'info')],
    },
    { id: 'cleanup', ops: [], stage: [highlight('light', 'ok')] },
    {
      id: 'too-early',
      ops: [],
      stage: [highlight('clock', 'warn')],
      quiz: {
        id: 'defer',
        kind: 'Choice',
        candidates: ['fail', 'wait', 'later'],
        answer: 'later',
      },
    },
    { id: 'errors', ops: [], stage: [highlight('light', 'info')] },
    { id: 'report', ops: [], stage: [signal('light', 'core')] },
    {
      id: 'write-probe',
      ops: [
        bench('probe', {
          files: [
            file(
              'light.c',
              `
static int light_probe(struct platform_device *pdev)
{
    /* ... chip and light are allocated here ... */
    light->base = devm_platform_ioremap_resource(pdev, 0);
    if ({{check}})
        return PTR_ERR(light->base);

    clk = devm_clk_get_enabled(dev, NULL);
    if (IS_ERR(clk))
        return {{clock}};
    light->rate = clk_get_rate(clk);

    chip->ops = &light_ops;
    return devm_pwmchip_add(dev, chip);
}

static const struct of_device_id light_match[] = {
    { .compatible = {{match}} },
    { }
};`,
            ),
          ],
          slots: {
            check: ['!light->base', 'IS_ERR(light->base)'],
            clock: ['0', 'dev_err_probe(dev, PTR_ERR(clk), "no clock\\n")'],
            match: ['"light"', '"apple,s5l-fpwm"'],
          },
          outcomes: {
            'no-match': {
              when: { match: '"light"' },
              log: `
$ insmod light.ko
$ ls /sys/class/pwm
! (empty)`,
            },
            silent: {
              when: { clock: '0' },
              passes: ['binds'],
              log: `
# test: the clock driver is not loaded yet
$ insmod light.ko
$ ls /sys/bus/platform/drivers/light
235044000.pwm
$ ls /sys/class/pwm
! (empty, and nobody will try again)`,
            },
            'late-crash': {
              when: { check: '!light->base' },
              passes: ['binds'],
              log: `
$ insmod light.ko
$ ls /sys/class/pwm
+ pwmchip0
# test: the address is taken by another driver
light 235044000.pwm: can't request region for resource
$ echo 128 > brightness
! Unable to handle kernel NULL pointer dereference
! at virtual address 000000000000000c`,
            },
            bound: {
              passes: ['binds', 'survives'],
              log: `
$ insmod light.ko
$ ls /sys/class/pwm
+ pwmchip0
# test: the clock driver is not loaded yet
+ probe deferred, then repeated: pwmchip0
# test: the address is taken by another driver
+ probe failed with error -16, the system keeps running`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'write-probe',
        palette: [],
        surfaces: ['bench:probe'],
        goals: [
          { id: 'binds', goal: Goal.Passes({ check: 'binds' }) },
          { id: 'survives', goal: Goal.Passes({ check: 'survives' }) },
        ],
        solution: fillAndRun({
          check: 'IS_ERR(light->base)',
          clock: 'dev_err_probe(dev, PTR_ERR(clk), "no clock\\n")',
          match: '"apple,s5l-fpwm"',
        }),
      },
    },
    { id: 'summary', ops: [], stage: [highlight('light', 'ok')] },
  ],
})
