import { Array, Option, Record } from 'effect'

import type { Tone } from '../contract'
import {
  type Bisect,
  type CodeFile,
  type Commit,
  KernelGoal,
  KernelOp,
  type LabCommand,
  type Layer,
  bisectSolution,
} from './doc'

export { kernel } from './kind'

// Язык уроков вида «ядро»: карта, сцена, четыре вида практики и цели.

export type KernelSurface =
  | `bench:${string}`
  | `bisect:${string}`
  | `lab:${string}`

// STAGE

/** Элемент сцены шага: только показывает, документ не меняет. */
export type KernelStage =
  | Readonly<{ _tag: 'Highlight'; id: string; tone: Tone }>
  | Readonly<{ _tag: 'Signal'; path: ReadonlyArray<string> }>
  | Readonly<{ _tag: 'Annotate'; id: string; key: string; tone: Tone }>

export const highlight = (id: string, tone: Tone = 'info'): KernelStage => ({
  _tag: 'Highlight',
  id,
  tone,
})

/** Сигнал бежит по блокам в этом порядке; у каждого — номер. */
export const signal = (...path: ReadonlyArray<string>): KernelStage => ({
  _tag: 'Signal',
  path,
})

/** Подпись под блоком; текст — `annotations[key]` урока. */
export const annotate = <const Key extends string>(
  id: string,
  key: Key,
  tone: Tone = 'ink',
): Readonly<{ _tag: 'Annotate'; id: string; key: Key; tone: Tone }> => ({
  _tag: 'Annotate',
  id,
  key,
  tone,
})

// MAP

export const reset = (): KernelOp => KernelOp.ResetMap()

/** Блок карты. Имя английское во всех языках, как в документации ядра. */
export const block = (id: string, layer: Layer, name: string): KernelOp =>
  KernelOp.AddBlock({ block: { id, layer, name } })

export const remove = (id: string): KernelOp => KernelOp.RemoveBlock({ id })

/** Линии по цепочке: `chain('a', 'b', 'c')` — это a — b и b — c. */
export const chain = (...ids: ReadonlyArray<string>): ReadonlyArray<KernelOp> =>
  Array.map(Array.zip(ids, Array.drop(ids, 1)), ([from, to]) =>
    KernelOp.AddLink({ link: { from, to } }),
  )

// ROUTE

/** Задача «проведи сигнал»: первый блок уже пройден. */
export const route = (...path: ReadonlyArray<string>): KernelOp =>
  KernelOp.SetRoute({ path })

export const walk = (...path: ReadonlyArray<string>): ReadonlyArray<KernelOp> =>
  Array.map(Array.drop(path, 1), id => KernelOp.Visit({ id }))

// BENCH

export const file = (name: string, code: string): CodeFile => ({
  name,
  code: code.replace(/^\n/, '').trimEnd(),
})

type OutcomeInput = Readonly<{
  /** Фрагменты, при которых случается этот исход: один или любой из
      нескольких. Без `when` исход подходит всегда: таким бывает последний. */
  when?: Readonly<Record<string, string | ReadonlyArray<string>>>
  passes?: ReadonlyArray<string>
  log: string
}>

/** Стенд с кодом. `outcomes` проверяются по порядку: сначала ошибки, которые
    случаются раньше (сборка), потом загрузка, последним — успех. */
export const bench = (
  id: string,
  input: Readonly<{
    files: ReadonlyArray<CodeFile>
    slots: Readonly<Record<string, ReadonlyArray<string>>>
    outcomes: Readonly<Record<string, OutcomeInput>>
  }>,
): KernelOp =>
  KernelOp.SetBench({
    bench: {
      id,
      files: input.files,
      slots: Array.map(Record.toEntries(input.slots), ([slotId, options]) => ({
        id: slotId,
        options,
      })),
      outcomes: Array.map(
        Record.toEntries(input.outcomes),
        ([outcomeId, outcome]) => ({
          id: outcomeId,
          when: Record.map(outcome.when ?? {}, options =>
            typeof options === 'string' ? [options] : options,
          ),
          passes: outcome.passes ?? [],
          log: Array.filter(
            Array.map(outcome.log.split('\n'), line => line.trim()),
            line => line !== '',
          ),
        }),
      ),
      filled: {},
      maybeRun: Option.none(),
    },
  })

/** Решение стенда: фрагменты по пропускам и запуск. */
export const fillAndRun = (
  filled: Readonly<Record<string, string>>,
): ReadonlyArray<KernelOp> => [
  ...Array.map(Record.toEntries(filled), ([slot, option]) =>
    KernelOp.FillSlot({ slot, option }),
  ),
  KernelOp.RunBench(),
]

// BISECT

export const commit = (hash: string, subject: string): Commit => ({
  hash,
  subject,
})

export const bisectOf = (
  culprit: string,
  commits: ReadonlyArray<Commit>,
): Bisect => ({
  commits,
  culprit,
  goodIndex: 0,
  badIndex: commits.length - 1,
})

export const setBisect = (bisect: Bisect): KernelOp =>
  KernelOp.SetBisect({ bisect })

export const solveBisect = (bisect: Bisect): ReadonlyArray<KernelOp> =>
  bisectSolution(bisect)

// LAB

/** Команды на своём компьютере. */
export const onHost = (id: string, code: string): LabCommand => ({
  id,
  where: 'host',
  code: code.trim(),
})

/** Команды внутри виртуальной машины. */
export const inVm = (id: string, code: string): LabCommand => ({
  id,
  where: 'vm',
  code: code.trim(),
})

/** Работа в своём терминале. `outcomes` проверяются по порядку; последний,
    без `has`, ловит вывод, который урок не узнал. */
export const lab = (
  id: string,
  input: Readonly<{
    files?: ReadonlyArray<CodeFile>
    commands: ReadonlyArray<LabCommand>
    outcomes: Readonly<
      Record<
        string,
        Readonly<{
          has?: ReadonlyArray<string>
          passes?: ReadonlyArray<string>
          sample: string
        }>
      >
    >
  }>,
): KernelOp =>
  KernelOp.SetLab({
    lab: {
      id,
      files: input.files ?? [],
      commands: input.commands,
      outcomes: Array.map(
        Record.toEntries(input.outcomes),
        ([outcomeId, outcome]) => ({
          id: outcomeId,
          needles: outcome.has ?? [],
          passes: outcome.passes ?? [],
          sample: outcome.sample.trim(),
        }),
      ),
      maybeSeen: Option.none(),
    },
  })

export const reportOutput = (outcome: string): ReadonlyArray<KernelOp> => [
  KernelOp.ReportOutput({ outcome }),
]

// GOALS

export const Goal = KernelGoal
