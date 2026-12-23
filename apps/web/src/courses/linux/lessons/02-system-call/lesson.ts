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

// Урок 2: программа входит в ядро только через system call. Практика —
// зажечь подсветку клавиатуры записью в файл sysfs.

const BRIGHTNESS = '/sys/class/leds/kbd_backlight/brightness'

export default defineLesson(kernel, {
  slug: 'system-call',
  labels: [
    'app',
    'syscall',
    'sysfs',
    'driver',
    'light',
    'slot:path',
    'slot:flags',
    'slot:call',
    'run:no-file',
    'run:read-only-file',
    'run:bad-fd',
    'run:wrong-call',
    'run:lit',
  ],
  steps: [
    {
      id: 'two-worlds',
      ops: [
        block('app', 'user', 'glow.c'),
        block('syscall', 'kernel', 'System call'),
        block('sysfs', 'kernel', 'sysfs'),
        block('driver', 'driver', 'Backlight driver'),
        block('light', 'hw', 'Keyboard backlight'),
        ...chain('app', 'syscall', 'sysfs', 'driver', 'light'),
      ],
      stage: [highlight('app', 'info')],
    },
    { id: 'goal', ops: [], stage: [signal('app', 'light')] },
    {
      id: 'direct',
      ops: [],
      stage: [],
      quiz: {
        id: 'direct-access',
        kind: 'Choice',
        candidates: ['works', 'killed', 'slow'],
        answer: 'killed',
      },
    },
    {
      id: 'door',
      ops: [],
      stage: [signal('app', 'syscall', 'sysfs', 'driver', 'light')],
    },
    { id: 'as-file', ops: [], stage: [highlight('sysfs', 'info')] },
    {
      id: 'glow',
      ops: [
        bench('glow', {
          files: [
            file(
              'glow.c',
              `
int main(void)
{
    int fd = open("{{path}}", {{flags}});

    {{call}};
    return close(fd);
}`,
            ),
          ],
          slots: {
            path: [
              '/dev/backlight',
              BRIGHTNESS,
              '/sys/class/leds/kbd_backlight/max_brightness',
            ],
            flags: ['O_RDONLY', 'O_WRONLY'],
            call: ['ioctl(fd, 128)', 'write(fd, "128", 3)'],
          },
          outcomes: {
            'no-file': {
              when: { path: '/dev/backlight' },
              log: `
$ strace ./glow
! openat(AT_FDCWD, "/dev/backlight") = -1 ENOENT (No such file or directory)`,
            },
            'read-only-file': {
              when: {
                path: '/sys/class/leds/kbd_backlight/max_brightness',
              },
              log: `
$ strace ./glow
! "max_brightness": -1 EACCES (Permission denied)`,
            },
            'wrong-call': {
              when: { call: 'ioctl(fd, 128)' },
              log: `
$ strace ./glow
openat(AT_FDCWD, "${BRIGHTNESS}") = 3
! ioctl(3, 128) = -1 ENOTTY (Inappropriate ioctl for device)`,
            },
            'bad-fd': {
              when: { flags: 'O_RDONLY' },
              log: `
$ strace ./glow
openat(AT_FDCWD, "${BRIGHTNESS}", O_RDONLY) = 3
! write(3, "128", 3) = -1 EBADF (Bad file descriptor)`,
            },
            lit: {
              passes: ['lit'],
              log: `
$ strace ./glow
openat(AT_FDCWD, "${BRIGHTNESS}", O_WRONLY) = 3
+ write(3, "128", 3) = 3
close(3) = 0`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'glow',
        palette: [],
        surfaces: ['bench:glow'],
        goals: [{ id: 'lit', goal: Goal.Passes({ check: 'lit' }) }],
        solution: fillAndRun({
          path: BRIGHTNESS,
          flags: 'O_WRONLY',
          call: 'write(fd, "128", 3)',
        }),
      },
    },
    {
      id: 'summary',
      ops: [],
      stage: [signal('app', 'syscall', 'sysfs', 'driver', 'light')],
    },
  ],
})
