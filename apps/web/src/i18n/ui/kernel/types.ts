import type { Layer } from '../../../kinds/kernel/doc'

/** Тексты вида доски «ядро»: слои карты, практика с кодом и git bisect.
    Имена блоков и вывод ядра английские во всех языках. */
export type KernelStrings = Readonly<{
  // CARDS
  taskHeading: string
  taskHowTo: string
  pickHowTo: string
  solveFirst: string

  // MAP
  boardLabel: string
  layer: Readonly<Record<Layer, string>>
  replaySignal: string

  // BENCH
  benchTab: string
  slotOf: (index: number, count: number) => string
  run: string
  fillFirst: (count: number) => string
  output: string

  // BISECT
  bisecting: (hash: string, left: number) => string
  bootCommit: string
  bootedGood: string
  bootedBad: string
  firstBad: (hash: string, subject: string) => string

  // LAB
  labTab: string
  onHost: string
  inVm: string
  copy: string
  copied: string
  pasteOutput: string
  pasteStaysHere: string
  verifyOutput: string

  // MESSAGES
  blockUnknown: (name: string) => string
  noPractice: string
  routeFinished: string
  wrongTurn: (from: string, to: string) => string
  routeUnfinished: (left: number) => string
  notRun: string
  commitNotTested: string
  bisectUnfinished: (left: number) => string
  wrongCulprit: (hash: string) => string
  notReported: string
}>
