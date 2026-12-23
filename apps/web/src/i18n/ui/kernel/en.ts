import type { KernelStrings } from './types'

export const kernelEn: KernelStrings = {
  taskHeading: 'Practice',
  taskHowTo:
    'Make as many mistakes as you like: each one tells you what went wrong.',
  pickHowTo: 'Press a block on the map.',
  solveFirst: 'Solve the task first',

  boardLabel: 'System map',
  layer: {
    user: 'Programs (user space)',
    boot: 'Boot',
    kernel: 'Kernel (kernel space)',
    driver: 'Drivers, part of the kernel',
    hw: 'Hardware',
  },
  replaySignal: 'Replay the path',

  benchTab: 'Code and run',
  slotOf: (index, count) => `Gap ${index} of ${count}.`,
  run: 'Run',
  fillFirst: count => `Gaps left: ${count}`,
  output: 'Run output',

  bisecting: (hash, left) =>
    `Git picked the middle: ${hash}. Tests left: ${left}.`,
  bootCommit: 'Build and boot this kernel',
  bootedGood: 'The kernel booted and the screen works.',
  bootedBad: 'The kernel booted, but the screen is black.',
  firstBad: (hash, subject) =>
    `Git names the first bad commit: ${hash} “${subject}”.`,

  labTab: 'Your terminal',
  onHost: 'On your computer',
  inVm: 'Inside the virtual machine',
  copy: 'Copy',
  copied: 'Copied',
  pasteOutput: 'Paste the output here',
  pasteStaysHere: 'The page checks the text itself, nothing is sent anywhere.',
  verifyOutput: 'Check the output',

  blockUnknown: name => `There is no “${name}” block on the map.`,
  noPractice: 'This step has no such action.',
  routeFinished: 'The path is already complete.',
  wrongTurn: (from, to) =>
    `After “${from}” it is too early for “${to}”. What comes between them?`,
  routeUnfinished: left => `The path is not finished, steps left: ${left}.`,
  notRun: 'Fill the gaps and press “Run”.',
  commitNotTested: 'Git is testing another commit now.',
  bisectUnfinished: left =>
    `The culprit is not found yet, tests left: ${left}.`,
  wrongCulprit: hash =>
    `Commit ${hash} is not to blame: one of the good or bad answers was wrong. Undo and compare with what the screen showed.`,
  notReported:
    'Run the commands, paste the output and press “Check the output”.',
}
